# High-Throughput Parallel File Transfers (`fpsync`, `xargs -P`, & GNU `parallel`)

A single `rsync` process is single-threaded and typically caps out around **150–300 MB/s** on small-to-medium files or **~1.2–2.0 GB/s** on large sequential files. When moving multi-terabyte datasets or millions of files, parallelizing `rsync` across multiple worker streams dramatically reduces walltime.

---

## 1. Critical Slurm Rule: Single-Node Parallelism Only

!!! danger "Do NOT Use Multi-Node SSH (`-w node1,node2`) in `fpsync`"
    **`pam_slurm_adopt` is NOT enabled** on cluster compute nodes. Launching remote SSH workers onto sibling compute nodes bypasses Slurm cgroup accounting, creates unmonitored CPU/RAM load on other users' jobs, and leaves orphaned worker processes running if your job is canceled.

    **Always constrain parallel transfers to a single node** (`#SBATCH --nodes=1 --cpus-per-task=N`).

### Per-Worker Bandwidth Math (`--bwlimit`)
`rsync`'s `--bwlimit` applies **per worker process**. Always divide your target total bandwidth ceiling by the number of workers:

$$\text{Per-Worker } \texttt{--bwlimit} = \frac{\text{Target Total MB/s}}{\text{Number of Workers}}$$

* **10GbE Compute Node (Target ~240 MB/s total with 4 workers):** Set `--bwlimit=60M` per worker.
* **40GbE / Bonded 80GbE Storage Server (Target ~1,200 MB/s total with 8 workers):** Set `--bwlimit=150M` per worker.

---

## 2. Tool Comparison

| Tool | Availability | Strengths | Limitations |
| :--- | :--- | :--- | :--- |
| **`fpsync`** (`fpart` package) | EPEL (`dnf install fpart`) | Crawls directory trees and packs workers into balanced file-count and byte-size batches; handles millions of files in a single flat folder; built-in pause/resume (`-r`). | Hard links (`-H`) split across two different worker batches are copied as separate files.[^1] |
| **`find` + `xargs -P`** | Built-in (`findutils`) | Zero extra packages required; simple to audit. | Parallelizes by top-level subdirectory; poorly balanced if one subdirectory holds 90% of the data. |
| **GNU `parallel`** | EPEL (`dnf install parallel`) | Built-in job logs (`--joblog`), automatic retries (`--retries 2`), and clean argument quoting. | Parallelizes by input item (directory/file) rather than dynamically balancing byte sizes like `fpsync`. |

---

## 3. Parallel Slurm Batch Recipes

=== "`fpsync` (Recommended)"

    `fpsync` partitions the source tree into balanced chunks (`-f 5000` files or `-s 10G` bytes per batch) and dispatches them to `4` concurrent `rsync` workers inside your Slurm cgroup allocation.

    ```bash hl_lines="6 8 10 25"
    #!/bin/bash
    #SBATCH --job-name=fpsync_transfer
    #SBATCH --partition=shared
    #SBATCH --nodes=1
    #SBATCH --ntasks=1
    # Match --cpus-per-task to the -n worker count (1)
    #SBATCH --cpus-per-task=4
    # Request extra RAM for 4 concurrent file lists & cgroup v2 page cache (2)
    #SBATCH --mem=16G
    # Override 1-day default walltime; increase for multi-TB datasets (3)
    #SBATCH --time=2-00:00:00
    #SBATCH --mail-type=END,FAIL
    #SBATCH --mail-user=you@jhu.edu
    #SBATCH --output=fpsync_%j.out
    #SBATCH --error=fpsync_%j.err

    set -euo pipefail

    SRC="/dcs09/smithlab/data/big_project/"
    DST="/dcs11/smithlab/data/big_project/"

    # -n 4: 4 parallel rsync workers
    # -f 5000: max 5,000 files per worker batch
    # -s 10737418240: max 10 GiB per worker batch
    # -d /tmp/fpsync_\${SLURM_JOB_ID}: isolated local scratch state dir (<300 GB limit)
    # --bwlimit=60M per worker * 4 workers = 240 MB/s max cluster impact
    fpsync -n 4 \
      -f 5000 \
      -s 10737418240 \
      -d "/tmp/fpsync_\${SLURM_JOB_ID}" \
      -o "-aHX -W --checksum-choice=xxh3 --numeric-ids --sparse --bwlimit=60M" \
      "SRC" "{DST}"
    ```

    1. **CPU Scaling:** Request 1 core per `rsync` worker so `xxh3` checksum threads never contend.
    2. **Memory Sizing:** 4 concurrent workers hold 4 active file lists plus kernel page cache.
    3. **Walltime:** `shared` defaults to 1 day; increase `--time` for multi-TB trees.

=== "`find` + `xargs -P` (Zero Extra Packages)"

    Best when your dataset is divided into dozens or hundreds of roughly comparable top-level subdirectories under `SRC/`:

    ```bash hl_lines="6 8 10"
    #!/bin/bash
    #SBATCH --job-name=xargs_rsync
    #SBATCH --partition=shared
    #SBATCH --nodes=1
    #SBATCH --ntasks=1
    # Match --cpus-per-task to -P 4
    #SBATCH --cpus-per-task=4
    # Request extra RAM for 4 concurrent workers
    #SBATCH --mem=16G
    # Override 1-day default walltime
    #SBATCH --time=2-00:00:00
    #SBATCH --mail-type=END,FAIL
    #SBATCH --mail-user=you@jhu.edu
    #SBATCH --output=xargs_rsync_%j.out
    #SBATCH --error=xargs_rsync_%j.err

    set -euo pipefail

    SRC="/dcs09/smithlab/data/cohort_runs/"
    DST="/dcs11/smithlab/data/cohort_runs/"
    mkdir -p "\${DST}"

    # 4 workers * 60 MB/s = 240 MB/s max throughput
    find "\${SRC}" -mindepth 1 -maxdepth 1 -print0 | \
      xargs -0 -n 1 -P 4 -I {} \
      rsync -aHX -W --checksum-choice=xxh3 --numeric-ids --sparse --bwlimit=60M \
      "{}" "\${DST}/"
    ```

    !!! note "Top-Level Regular Files"
        `find -mindepth 1 -maxdepth 1` processes subdirectories cleanly, though if top-level regular files sit directly inside `SRC/`, run a second pass with `find "${SRC}" -maxdepth 1 -type f` or use `fpsync` instead.

=== "GNU `parallel` (Retries & Job Log)"

    GNU `parallel` adds per-directory exit status tracking (`--joblog`) and automatic retries (`--retries 2`) if a transient NFS timeout occurs:

    ```bash hl_lines="6 8 10"
    #!/bin/bash
    #SBATCH --job-name=gnuparallel_rsync
    #SBATCH --partition=shared
    #SBATCH --nodes=1
    #SBATCH --ntasks=1
    # Match --cpus-per-task to -j 4
    #SBATCH --cpus-per-task=4
    # Request extra RAM for 4 concurrent workers
    #SBATCH --mem=16G
    # Override 1-day default walltime
    #SBATCH --time=2-00:00:00
    #SBATCH --mail-type=END,FAIL
    #SBATCH --mail-user=you@jhu.edu
    #SBATCH --output=parallel_rsync_%j.out
    #SBATCH --error=parallel_rsync_%j.err

    set -euo pipefail

    SRC="/dcs09/smithlab/data/cohort_runs/"
    DST="/dcs11/smithlab/data/cohort_runs/"
    mkdir -p "\${DST}"

    find "\${SRC}" -mindepth 1 -maxdepth 1 -print0 | \
      parallel -0 -j 4 --retries 2 --joblog "parallel_rsync_\${SLURM_JOB_ID}.log" \
      rsync -aHX -W --checksum-choice=xxh3 --numeric-ids --sparse --bwlimit=60M \
      {} "\${DST}/"
    ```

---

## 4. Admin Server-to-Server Parallel Transfers (`tmux` on `dcs<N>`)

When running as `root` directly on a ZFS storage server over **40GbE / bonded 80GbE** (`acltype=posix`, `xattr=sa`), use `-aHAX` and pass the low-overhead SSH options inside `-o`:

```bash
# Run as root inside tmux on dcs09 -> dcs12 (8 workers * 150 MB/s = 1,200 MB/s max)
fpsync -n 8 \
  -f 10000 \
  -s 21474836480 \
  -o "-aHAX -W --checksum-choice=xxh3 --numeric-ids --sparse --bwlimit=150M -e 'ssh -T -c aes128-gcm@openssh.com -o Compression=no -x'" \
  /dcs09/smithlab/data/ root@dcs12:/dcs12/smithlab/data/
```

[^1]: Because each `fpsync` worker runs an independent `rsync` process over a subset of the file list, `rsync -H` only detects hard links shared within the same worker batch.

