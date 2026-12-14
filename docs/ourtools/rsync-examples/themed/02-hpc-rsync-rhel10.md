# HPC Data Transfer Guide: `rsync` on RHEL 10 (`rsync 3.4.1`)

This guide covers data transfers on **RHEL 10** compute nodes and ZFS storage servers (`dcs<N>`), which ship with **`rsync 3.4.1`** (protocol 32).

---

## 1. What Changed in RHEL 10 (`rsync 3.4.1`) vs. RHEL 9 (`3.2.3`)

RHEL 10 includes a modern `rsync 3.4.1` build with native `xxhash` (`xxh3` / `xxh128`), `zstd`/`lz4` compression, and recent security patches—eliminating any need to maintain custom `/usr/local/bin/rsync` builds.

!!! info "Key Behavioral Differences in `rsync 3.4.1`"
    * **`--secluded-args` (`-s`) Is Enabled by Default:** `rsync 3.4.1` protects remote filename arguments against unintended remote shell expansion by default. Spaces and special characters in remote paths no longer need double-escaping. However, if a script intentionally relies on remote wildcard expansion (e.g., `dcs10:/dcs10/pi/data/*.bam`), you must pass **`--old-args`** (or quote/expand locally).
    * **Kernel NFSv4 vs. ZFS Rules Are Unchanged:** NFSv4 client mounts still expose ACLs via `system.nfs4_acl` (**use `-aHX`**, omit `-A`), whereas ZFS server backends (`acltype=posix`, `xattr=sa`) use POSIX ACLs natively (**use `-aHAX`**).[^1]

!!! danger "Never Pass `-N` (`--crtimes`) on RHEL 10"
    Red Hat's RHEL 10 `rsync` RPM is still compiled **without** file birth/creation time (`--crtimes`) support. Passing `-N` causes `rsync` to exit immediately with an unsupported-option error.

---

## 2. Choosing the Right Flags by Scenario

=== "User: NFSv4 ↔ NFSv4"

    Use **`-aHX`** (and **omit `-A`**) when copying between `/dcs<N>/...` and `/dcs<M>/...` from a compute node.[^2]

    ```bash
    rsync -aHX -W --checksum-choice=xxh3 --numeric-ids --sparse --bwlimit=200M \
      /dcs12/smithlab/data/run_2026/ /dcs13/smithlab/data/run_2026/
    ```

=== "User: NFSv4 ↔ Local `/tmp`"

    Use **`-aH`** (**omit both `-A` and `-X`**) when staging data between `/dcs<N>/...` and local node scratch (`/tmp`).[^3]

    ```bash
    rsync -aH -W --checksum-choice=xxh3 --numeric-ids --sparse \
      /dcs12/smithlab/data/run_2026/ /tmp/\${USER}_run_2026/
    ```

=== "User: Local `/tmp` ↔ Local `/tmp`"

    Use **`-aHAX`** when copying strictly between local XFS directories on the same compute node.

    ```bash
    rsync -aHAX -W --checksum-choice=xxh3 --numeric-ids --sparse \
      /tmp/\({USER}_step1/ /tmp/\){USER}_step2/
    ```

=== "Admin (`root`): ZFS Server ↔ ZFS Server"

    Use **`-aHAX`** inside a `tmux` session when pushing directly between ZFS server backends over the 40GbE / bonded 80GbE storage fabric.

    ```bash
    rsync -aHAX -W --checksum-choice=xxh3 --numeric-ids --sparse --bwlimit=1000M \
      -e "ssh -T -c aes128-gcm@openssh.com -o Compression=no -x" \
      /dcs12/smithlab/data/ root@dcs13:/dcs13/smithlab/data/
    ```

---

## 3. Standard Slurm Batch Job Template (NFSv4 → NFSv4)

!!! warning "Watch Your Trailing Slashes (`SRC/` vs `SRC`)"
    Always include a trailing slash on `SRC/` (`.../data/run_2026/`) so `rsync` copies the **contents** of `run_2026` directly into `DST/`. Omitting the trailing slash creates a nested `DST/run_2026/` subdirectory.

??? tip "How to Recover If an `rsync` Batch Job Dies or Hits Walltime"
    1. Increase `#SBATCH --time=` in your script (e.g., from `1-00:00:00` to `4-00:00:00`).
    2. **Re-submit the exact same `sbatch` script.** `rsync` is completely idempotent: it skips every file whose `(size, mtime)` already matches on `DST` and resumes any interrupted file stored in `.rsync-partial`.
    3. To confirm 100% completion afterward, re-run with `-n` (`--dry-run`) and verify `Number of regular files transferred: 0`.

```bash hl_lines="7 9 25"
#!/bin/bash
#SBATCH --job-name=rsync_rhel10
#SBATCH --partition=shared
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=1
# Override 5 GB default RAM for large file lists & cgroup v2 page cache (1)
#SBATCH --mem=8G
# Override 1-day default walltime; increase for multi-TB datasets (2)
#SBATCH --time=2-00:00:00
#SBATCH --mail-type=END,FAIL
#SBATCH --mail-user=you@jhu.edu
#SBATCH --output=rsync_%j.out
#SBATCH --error=rsync_%j.err

set -euo pipefail

SRC="/dcs12/smithlab/data/run_2026/"
DST="/dcs13/smithlab/data/run_2026/"
LOGFILE="rsync_details_\${SLURM_JOB_ID}.log"

# Uncomment DRY_RUN="-n" to preview changes before writing to DST:
# DRY_RUN="-n"
DRY_RUN=""

# --bwlimit=200M caps throughput on shared 10GbE compute nodes (3)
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

1. **RAM & `cgroup v2` Caching:** Default `shared` jobs receive `5 GB`. Request `8G`–`16G` for >15M files or large datasets so Linux has headroom for I/O page caching.
2. **Walltime Override:** The `shared` partition `DefaultTime` is **1 day** (`24:00:00`). Increase `--time` for multi-terabyte transfers.
3. **Cluster Fairness Cap:** Caps throughput at **200 MB/s** (~1.6 Gbps) so a single job does not saturate a shared 10GbE compute node.

??? info "Deep Dive: How Slurm `cgroup v2` Counts File I/O Memory"
    On the `shared` partition, jobs default to **1 CPU core**, **5 GB RAM**, and a **1-day** walltime limit. Under Linux `cgroup v2`, kernel file read/write buffers (page cache) are charged directly against your job's `--mem` ceiling:

    * **No OOM-Kill for Page Cache:** When page cache fills your 5 GB cgroup limit, the kernel does **not** terminate your job—it synchronously reclaims older clean cache pages, which slightly reduces NFS read-ahead efficiency.
    * **When to Request More RAM:** Request `--mem=16G` or `--mem=32G` if your tree exceeds **15 million files** (~100–200 MB RSS per million files) or if you use `--delete-after`.

---

## 4. Key Performance & Deletion Flags

`--whole-file` (`-W`)
:   Streams updated files sequentially instead of performing rolling block-delta reads over NFS. Unchanged files (`size` + `mtime` match) are still skipped completely.

`--checksum-choice=xxh3`
:   Uses SIMD-accelerated **XXH3** hashing (10+ GB/s per core) instead of legacy MD5 (~500 MB/s per core).

`--numeric-ids` & `--sparse`
:   Preserves exact numeric UID/GID ownership and sparse blocks in disk images or checkpoints without allocating zero-filled blocks on ZFS.

`--max-delete=0`
:   Safety guardrail that aborts `rsync` if any wrapper script attempts to delete files on `DST`.

`--delete-during` vs. `--delete-after`
:   `--delete-during` (default when `--delete` is passed) deletes extraneous files directory-by-directory as `rsync` traverses the tree (fastest, lowest RAM, but leaves `DST` partially updated if canceled mid-run after a directory rename). `--delete-after` defers all deletions until the entire transfer completes cleanly (recommended when directories were reorganized on `SRC`; request `--mem=16G`+).

---

## 5. Sysadmin Server-to-Server Transfers (`tmux` on RHEL 10 ZFS Servers)

!!! danger "Never Use `--inplace` on Live NFS Exports"
    Modifying active files in place directly on the destination ZFS backend while compute nodes have those files open over NFSv4 can cause `ESTALE` (Stale File Handle) errors or silent data corruption in running user jobs.

```bash hl_lines="8"
# Run as root inside tmux on source RHEL 10 ZFS server
rsync -aHAX \
  --whole-file \
  --checksum-choice=xxh3 \
  --numeric-ids \
  --sparse \
  --partial --partial-dir=.rsync-partial \
  --bwlimit=1000M \
  --itemize-changes \
  --stats \
  --log-file="/root/rsync_server_transfer_\$(date +%F).log" \
  -e "ssh -T -c aes128-gcm@openssh.com -o Compression=no -x" \
  /dcs12/smithlab/data/ root@dcs13:/dcs13/smithlab/data/
```

[^1]: OpenZFS stores POSIX ACLs in system extended attributes and `xattr=sa` embeds them directly inside the ZFS dnode bonus buffer for fast metadata I/O.
[^2]: On Linux NFSv4 mounts, the kernel exposes NFSv4 ACLs via the `system.nfs4_acl` extended attribute rather than `libacl` POSIX ACL syscalls; passing `-A` triggers `Operation not supported (ENOTSUP)`.
[^3]: Local XFS rejects the `system.nfs4_acl` namespace unless `--fake-super` is used by an administrator.

