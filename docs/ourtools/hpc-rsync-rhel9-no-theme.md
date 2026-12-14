# HPC Data Transfer Guide: `rsync` on RHEL 9 (`rsync 3.2.3`)

This guide covers standard and high-fidelity data transfers using `rsync` (`3.2.3`, protocol 31) on **RHEL 9** compute nodes and storage servers (`dcs09`, `dcs10`, `dcs11`, etc.).

---

## 1. Storage Architecture & Flag Selection Matrix

* **NFS Storage Servers (`dcs<N>`):** Backed by ZFS RAIDZ2 pools configured with `acltype=posix` and `xattr=sa`, exported over **NFSv4** as `/dcs<N>/<pi-or-project>/data/`.
* **Compute Nodes:** Connected via **10GbE** Ethernet with up to **300 GB** local scratch in `/tmp` (XFS/tmpfs).
* **Why Flags Differ Between Clients and Servers:**
  * On **NFSv4 client mounts**, the Linux kernel translates ZFS POSIX ACLs into NFSv4 ACLs exposed via the `system.nfs4_acl` extended attribute. You must pass **`-X`** (extended attributes) and **omit `-A`** (POSIX ACLs) so `rsync` does not fail with `Operation not supported (ENOTSUP)`.
  * Directly on **ZFS storage servers** (admin `tmux` sessions), the kernel accesses ZFS datasets natively (`acltype=posix`), so **`-aHAX`** preserves everything 1-to-1.
  * **Never pass `-N` (`--crtimes`):** Red Hat's RHEL 9 `rsync` build does not support creation times and will exit immediately with an error.

| Role | Source (`SRC`) | Destination (`DST`) | Recommended Flags | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **User** | NFSv4 (`/dcs<N>/...`) | NFSv4 (`/dcs<M>/...`) | `-aHX -W --checksum-choice=xxh3 --numeric-ids --sparse` | Preserves NFSv4 ACLs (`system.nfs4_acl`), hard links, symlinks, and timestamps. |
| **User** | NFSv4 (`/dcs<N>/...`) | Local `/tmp` (XFS) | `-aH -W --checksum-choice=xxh3 --numeric-ids --sparse` | **Omit `-A` and `-X`** (`system.nfs4_acl` cannot be written to XFS without `--fake-super`). |
| **User** | Local `/tmp` (XFS) | NFSv4 (`/dcs<N>/...`) | `-aH -W --checksum-choice=xxh3 --numeric-ids --sparse` | **Omit `-A` and `-X`**. |
| **User** | Local `/tmp` (XFS) | Local `/tmp` (XFS) | `-aHAX -W --checksum-choice=xxh3 --numeric-ids --sparse` | Full POSIX ACLs (`-A`) and user xattrs (`-X`) supported natively. |
| **Admin (`root`)** | ZFS Server (`dcs<N>`) | ZFS Server (`dcs<M>`) | `-aHAX -W --checksum-choice=xxh3 --numeric-ids --sparse` | Run in `tmux` on the storage server with custom SSH flags (Section 5). |

---

## 2. Slurm Resource Sizing & `cgroup v2` I/O Caching

On the default **`shared`** partition:
* **Defaults:** `1` CPU core, `5 GB` RAM, `1-day` (`24:00:00`) walltime limit.
* **`cgroup v2` Page Cache Behavior:** Linux charges kernel file I/O read/write buffers (page cache) directly against your job's `memory.max` cgroup limit. Once your job fills its 5 GB RAM allocation with cached file blocks, the kernel does **not** kill the job—it simply reclaims clean page cache pages synchronously, which slows down NFS read-ahead and write-back efficiency.
* **Sizing Guidelines:**
  * **CPU (`--cpus-per-task`):** A single `rsync` process is single-threaded; **1 core** is sufficient.
  * **RAM (`--mem`):** `rsync 3.x` uses ~100–200 MB of RSS memory per 1 million files. The default **5 GB** handles up to ~10–15 million files comfortably. Request `--mem=16G` (or `32G`) if transferring **>15 million files**, using **`--delete-after`**, or moving large multi-hundred-GB files where extra page cache improves throughput.
  * **Walltime (`--time`):** The `shared` partition defaults to **1 day**. For multi-terabyte transfers or millions of small files, explicitly request longer walltime (e.g., `--time=3-00:00:00` or `--time=5-00:00:00`).

---

## 3. Standard Slurm Batch Job Template (NFSv4 to NFSv4)

> **Trailing Slash Rule:** Always include a trailing slash on `SRC/` (`.../data/projectA/`) so `rsync` copies the *contents* of `projectA` directly into `DST/` rather than creating a nested `DST/projectA/` folder.

```bash
#!/bin/bash
#SBATCH --job-name=rsync_transfer
#SBATCH --partition=shared
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=1
#SBATCH --mem=8G
#SBATCH --time=2-00:00:00          # Default is 1 day; increase for multi-TB or high-file-count trees
#SBATCH --mail-type=END,FAIL
#SBATCH --mail-user=you@jhu.edu
#SBATCH --output=rsync_%j.out
#SBATCH --error=rsync_%j.err

set -euo pipefail

SRC="/dcs09/smithlab/data/projectA/"
DST="/dcs11/smithlab/data/projectA/"
LOGFILE="rsync_details_\${SLURM_JOB_ID}.log"

# Dry run first! Uncomment the line below to test without modifying DST:
# DRY_RUN="-n"
DRY_RUN=""

rsync -aHX \${DRY_RUN} \
  --whole-file \
  --checksum-choice=xxh3 \
  --numeric-ids \
  --sparse \
  --partial --partial-dir=.rsync-partial \
  --bwlimit=200M \
  --itemize-changes \
  --stats \
  --log-file="\${LOGFILE}" \
  "SRC" "{DST}"

# Clean up partial staging directory upon successful completion (exit code 0)
if [[ -z "\({DRY_RUN}" && -d "\){DST}/.rsync-partial" ]]; then
  rmdir "\${DST}/.rsync-partial" 2>/dev/null || true
fi
```

### Key Performance & Fidelity Flags Explained
* **`--whole-file` (`-W`):** Disables rolling block-delta comparisons and streams updated files sequentially. Much faster on 10GbE/40GbE LANs than forcing the NFS server to read old blocks and compute rolling hashes. *(Omit `-W` only when updating tiny changes inside multi-TB monolithic files).*
* **`--checksum-choice=xxh3`:** Replaces legacy MD5 (~500 MB/s per core) with SIMD-accelerated **XXH3** (10+ GB/s per core) so integrity checks never bottleneck your network.
* **`--numeric-ids`:** Preserves exact numeric UID/GID values across systems.
* **`--sparse`:** Preserves sparse regions in disk images, checkpoints, and scientific containers without allocating zero-filled blocks on ZFS.
* **`--partial --partial-dir=.rsync-partial`:** Keeps partially transferred large files in a hidden folder on `DST` if the job hits walltime or encounters a network interruption, allowing clean resumption.
* **`--bwlimit=200M`:** Caps throughput at **200 MB/s** (~1.6 Gbps) so a single batch job does not saturate a shared 10GbE compute node or degrade NFS latency for the ~100 compute nodes.

---

## 4. Deletion Safety (`--delete-during` vs. `--delete-after` vs. `--max-delete=0`)

By default, `rsync` **never deletes files** on `DST` that were removed from `SRC`. Only add deletion flags if you specifically need an exact mirror:

* **Safest Guardrail (`--max-delete=0`):** Prevents `rsync` from deleting anything even if called from a wrapper script that passes `--delete`.
* **Fastest Mirroring (`--delete-during`, default when passing `--delete`):** Deletes extraneous files directory-by-directory as `rsync` walks the tree. Uses minimal RAM and avoids a second directory scan.
  * *Risk on Mid-Run Failure:* If you renamed a large directory on `SRC` (`mv dir_old dir_new`) and the job fails or hits walltime mid-run, `rsync` may have already deleted `dir_old` on `DST` before finishing `dir_new`.
* **Safest Mirroring for Reorganized Trees (`--delete-after`):** Waits until *all* file transfers complete cleanly before scanning `DST` to delete extraneous files. Uses more RAM (`--mem=16G`+ recommended) and takes longer, but guarantees nothing is deleted if the job fails mid-transfer.

---

## 5. Recovering from Timed-Out or Failed Jobs

If a Slurm `rsync` job hits `--time` (`TIMEOUT`) or fails due to a transient error:
1. Increase `#SBATCH --time=` (e.g., from `1-00:00:00` to `3-00:00:00`).
2. **Re-submit the exact same batch script.** `rsync` is completely idempotent: it skips every file whose size and modification timestamp (`mtime`) already match on `DST` and resumes any interrupted file saved in `.rsync-partial`.
3. To verify 100% completion after a run, run a dry-run (`-n`): `Number of regular files transferred: 0` confirms `SRC` and `DST` match completely.

---

## 6. Sysadmin Server-to-Server Transfers (`tmux` on `dcs<N>`)

When systems administrators transfer data directly between two ZFS storage servers (`dcs<N>` $\rightarrow$ `dcs<M>`) over the **40GbE / bonded 80GbE** storage network:
* Run inside **`tmux`** (or `screen`) as `root` on the source ZFS server so SSH disconnects do not abort the transfer.
* Use **`-aHAX`** (since both endpoints are local ZFS datasets with `acltype=posix` + `xattr=sa`).
* Optimize SSH to eliminate TTY overhead, X11 forwarding, double-compression, and heavy cipher latency:
  `-e "ssh -T -c aes128-gcm@openssh.com -o Compression=no -x"`
* **Never pass `--inplace`** when writing directly to a live exported ZFS dataset—modifying active files in place on the server backend can trigger `ESTALE` errors on mounted compute nodes.

```bash
# Run as root inside tmux on dcs09 (pushing directly to dcs11 ZFS backend)
rsync -aHAX \
  --whole-file \
  --checksum-choice=xxh3 \
  --numeric-ids \
  --sparse \
  --partial --partial-dir=.rsync-partial \
  --bwlimit=1000M \
  --itemize-changes \
  --stats \
  --log-file="/root/rsync_dcs09_to_dcs11_\$(date +%F).log" \
  -e "ssh -T -c aes128-gcm@openssh.com -o Compression=no -x" \
  /dcs09/smithlab/data/ root@dcs11:/dcs11/smithlab/data/
```

