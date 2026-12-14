# HPC Data Transfer Guide: `rsync` on RHEL 9 (`rsync 3.2.3`)

This guide covers standard and high-fidelity data transfers using `rsync` (`3.2.3`, protocol 31) on **RHEL 9** compute nodes and ZFS storage servers (`dcs09`, `dcs10`, `dcs11`, etc.).

---

## 1. Choosing the Right Flags by Scenario

Our storage servers (`dcs<N>`) are backed by ZFS RAIDZ2 pools (`acltype=posix`, `xattr=sa`)[^1] exported over **NFSv4** as `/dcs<N>/<pi-or-project>/data/`, while compute nodes provide up to **300 GB** of local XFS/tmpfs scratch in `/tmp`.

!!! danger "Never Pass `-N` (`--crtimes`) on RHEL 9"
    Red Hat's RHEL 9 `rsync` RPM is compiled **without** file birth/creation time (`--crtimes`) support. Passing `-N` causes `rsync` to abort immediately with `rsync: This rsync does not support --crtimes (-N)`.

=== "User: NFSv4 ↔ NFSv4"

    Use **`-aHX`** (and **omit `-A`**) when copying between `/dcs<N>/...` and `/dcs<M>/...` from a compute node.[^2]

    ```bash
    rsync -aHX -W --checksum-choice=xxh3 --numeric-ids --sparse --bwlimit=200M \
      /dcs09/smithlab/data/projectA/ /dcs11/smithlab/data/projectA/
    ```

=== "User: NFSv4 ↔ Local `/tmp`"

    Use **`-aH`** (**omit both `-A` and `-X`**) when staging data between `/dcs<N>/...` and local node scratch (`/tmp`).[^3]

    ```bash
    rsync -aH -W --checksum-choice=xxh3 --numeric-ids --sparse \
      /dcs09/smithlab/data/projectA/ /tmp/\${USER}_projectA/
    ```

=== "User: Local `/tmp` ↔ Local `/tmp`"

    Use **`-aHAX`** when copying strictly between local XFS directories on the same compute node.

    ```bash
    rsync -aHAX -W --checksum-choice=xxh3 --numeric-ids --sparse \
      /tmp/\({USER}_run1/ /tmp/\){USER}_run2/
    ```

=== "Admin (`root`): ZFS Server ↔ ZFS Server"

    Use **`-aHAX`** inside a `tmux` session when pushing directly between ZFS server backends over the 40GbE / bonded 80GbE storage fabric.

    ```bash
    rsync -aHAX -W --checksum-choice=xxh3 --numeric-ids --sparse --bwlimit=1000M \
      -e "ssh -T -c aes128-gcm@openssh.com -o Compression=no -x" \
      /dcs09/smithlab/data/ root@dcs11:/dcs11/smithlab/data/
    ```

---

## 2. Standard Slurm Batch Job Template (NFSv4 → NFSv4)

!!! warning "Watch Your Trailing Slashes (`SRC/` vs `SRC`)"
    Always include a trailing slash on `SRC/` (`.../data/projectA/`) so `rsync` copies the **contents** of `projectA` directly into `DST/`. Omitting the trailing slash creates a nested `DST/projectA/` subdirectory.

??? tip "How to Recover If an `rsync` Batch Job Dies or Hits Walltime"
    1. Increase `#SBATCH --time=` in your script (e.g., from `1-00:00:00` to `4-00:00:00`).
    2. **Re-submit the exact same `sbatch` script.** `rsync` is completely idempotent: it skips every file whose `(size, mtime)` already matches on `DST` and resumes any interrupted file stored in `.rsync-partial`.
    3. To confirm 100% completion afterward, re-run with `-n` (`--dry-run`) and verify `Number of regular files transferred: 0`.

```bash hl_lines="6 7 8 22 28"
#!/bin/bash
#SBATCH --job-name=rsync_transfer
#SBATCH --partition=shared
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=1
#SBATCH --mem=8G                    # Override 5 GB default RAM for large file lists & I/O caching (1)!
#SBATCH --time=2-00:00:00           # Override 1-day default walltime; increase for multi-TB jobs (2)!
#SBATCH --mail-type=END,FAIL
#SBATCH --mail-user=you@jhu.edu
#SBATCH --output=rsync_%j.out
#SBATCH --error=rsync_%j.err

set -euo pipefail

SRC="/dcs09/smithlab/data/projectA/"
DST="/dcs11/smithlab/data/projectA/"
LOGFILE="rsync_details_\${SLURM_JOB_ID}.log"

# Uncomment DRY_RUN="-n" to preview changes before writing to DST:
# DRY_RUN="-n"
DRY_RUN=""

rsync -aHX \${DRY_RUN} \
  --whole-file \
  --checksum-choice=xxh3 \
  --numeric-ids \
  --sparse \
  --partial --partial-dir=.rsync-partial \
  --bwlimit=200M \                  # Cap bandwidth to 200 MB/s on shared 10GbE compute nodes (3)!
  --itemize-changes \
  --stats \
  --log-file="\${LOGFILE}" \
  "SRC" "{DST}"

# Clean up partial staging directory upon successful completion (exit code 0)
if [[ -z "\({DRY_RUN}" && -d "\){DST}/.rsync-partial" ]]; then
  rmdir "\${DST}/.rsync-partial" 2>/dev/null || true
fi
```

1. **RAM & `cgroup v2` Caching:** Default `shared` jobs receive `5 GB`. Request `8G`–`16G` for >15M files or large datasets so Linux has headroom for I/O page caching.
2. **Walltime Override:** The `shared` partition `DefaultTime` is **1 day** (`24:00:00`). Increase `--time` for multi-terabyte transfers.
3. **Cluster Fairness Cap:** Caps throughput at **200 MB/s** (~1.6 Gbps) so a single job does not saturate a shared 10GbE compute node.

??? info "Deep Dive: How Slurm `cgroup v2` Counts File I/O Memory"
    On the `shared` partition, jobs default to **1 CPU core**, **5 GB RAM**, and a **1-day** walltime limit. Under Linux `cgroup v2`, kernel file read/write buffers (page cache) are charged directly against your job's `--mem` ceiling:

    * **No OOM-Kill for Page Cache:** When page cache fills your 5 GB cgroup limit, the kernel does **not** terminate your job—it synchronously reclaims older clean cache pages, which slightly reduces NFS read-ahead efficiency.
    * **When to Request More RAM:** Request `--mem=16G` or `--mem=32G` if your tree exceeds **15 million files** (~100–200 MB RSS per million files) or if you use `--delete-after`.

---

## 3. Key Performance & Data Fidelity Flags

`--whole-file` (`-W`)
:   Disables rolling block-delta comparisons and streams updated files sequentially from `SRC` to `DST`. Much faster on 10GbE/40GbE LANs than forcing the NFS server to read old blocks and compute rolling checksums. Unchanged files (`size` + `mtime` match) are still skipped completely. *(Omit `-W` only when updating small regions inside multi-TB monolithic files).*

`--checksum-choice=xxh3`
:   Replaces legacy MD5 (~500 MB/s per core) with SIMD-accelerated **XXH3** (10+ GB/s per core) so integrity hashing never throttles your network.

`--numeric-ids`
:   Preserves exact numeric UID/GID ownership values across nodes without name-lookup mismatches.

`--sparse`
:   Preserves sparse holes in disk images, checkpoints, and scientific containers without allocating zero-filled blocks on ZFS.

`--partial --partial-dir=.rsync-partial`
:   Saves partially transferred files inside a hidden staging directory on `DST` if a job hits walltime or encounters a transient NFS error, allowing clean resumption on the next run.

`--bwlimit=200M`
:   Throttles transfer speed to 200 MB/s so batch jobs coexist smoothly with the ~100 compute nodes sharing the ZFS storage servers.

---

## 4. Deletion Safety

=== "Safe Defaults (Recommended)"

    By default, `rsync` **never deletes files** on `DST` that were removed from `SRC`.

    * **Omit `--delete`:** Best practice for routine backups and data staging.
    * **`--max-delete=0`:** Explicit guardrail that forces `rsync` to abort if any wrapper script attempts to delete files on `DST`.

=== "Mirroring Deletions (`--delete-during` vs `--delete-after`)"

    Only use deletion flags when you intentionally want `DST` to mirror deletions on `SRC`—always test with **`--dry-run` (`-n`)** first:

    * **`--delete-during` (Default when `--delete` is passed):** Deletes extraneous files directory-by-directory as `rsync` traverses the tree. Fast and low-RAM, but if you renamed a large folder on `SRC` (`mv old_dir new_dir`) and the job fails mid-run, `old_dir` may already be deleted before `new_dir` finishes copying.
    * **`--delete-after`:** Waits until **all** file transfers finish cleanly before deleting extraneous files on `DST`. Uses more RAM (`--mem=16G`+ recommended) and takes longer, but guarantees zero deletions if the job fails mid-run.

---

## 5. Sysadmin Server-to-Server Transfers (`tmux` on `dcs<N>`)

When systems administrators migrate data directly between two ZFS storage servers (`dcs<N>` → `dcs<M>`) over the **40GbE / bonded 80GbE** storage network:

!!! danger "Never Use `--inplace` on Live NFS Exports"
    Modifying active files in place directly on the destination ZFS backend while compute nodes have those files open over NFSv4 can cause `ESTALE` (Stale File Handle) errors or silent data corruption in running user jobs. Always allow `rsync` to use its default atomic `temp-file -> rename` workflow on live exports.

```bash hl_lines="9"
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

[^1]: OpenZFS stores POSIX ACLs in system extended attributes and `xattr=sa` embeds them directly inside the ZFS dnode bonus buffer for fast metadata operations.
[^2]: On Linux NFSv4 mounts, the kernel exposes NFSv4 ACLs via the `system.nfs4_acl` extended attribute rather than `libacl` POSIX ACL syscalls; passing `-A` triggers `Operation not supported (ENOTSUP)`.
[^3]: Local XFS rejects the `system.nfs4_acl` namespace unless `--fake-super` is used by an administrator.

