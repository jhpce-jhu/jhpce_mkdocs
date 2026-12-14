# High-Throughput Transfers with `rclone` on NFSv4 & ZFS Storage

`rclone` is a single-binary, multi-threaded file transfer utility written in Go. Because it avoids `rsync`'s per-process fork overhead and executes parallel directory walks and file streams natively inside one process, it can achieve very high throughput on directories containing millions of small files.

!!! warning "Object-Storage Semantics vs. POSIX/NFSv4 Fidelity"
    `rclone` is designed around cloud object-storage semantics rather than full POSIX/NFSv4 filesystem semantics. Always verify that your directory subtree does not rely on custom NFSv4 ACLs or hard links before using `rclone`.

---

## 1. Critical Metadata Caveats (What `rclone` Drops)

When copying between two NFSv4 mounts (`/dcs09/...` → `/dcs11/...`) or over SFTP:

NFSv4 ACLs Are Always Lost
:   `rclone` has **no ACL support** on Linux local or NFS mounts. Even if you pass `--metadata` (`-M`), `rclone`'s Linux local backend strictly filters extended attributes to the `user.*` namespace. Because Linux exposes NFSv4 ACLs as `system.nfs4_acl`, **`rclone -M` silently ignores all NFSv4 ACLs**.[^1]

Hard Links Are Unlinked (Duplicated)
:   `rclone` does not track inodes or hard links. If two paths in `SRC/` are hard-linked to the same file, `rclone` copies them as two independent files on `DST/`, doubling storage usage.

Symbolic Links Require `--links`
:   By default, `rclone` skips symlinks with a warning unless you pass **`--links`** (`-l`), which preserves symlinks as symlinks without dereferencing their targets.

!!! tip "When `rclone` Is Safe to Use Deeper in `/dcs<N>/<pi>/data/`"
    Many lab filesystems place gateway/group ACLs only on `/dcs<N>/<pi>/data/` (or one level below it), while deeper subdirectories (`/dcs<N>/<pi>/data/project_A/raw_fastq/`) inherit standard UNIX owner/group modes (`0755`/`0644`). Running `rclone` on those deeper subtrees is safe once verified with the pre-flight check below.

---

## 2. Mandatory Pre-Flight Check for NFSv4 ACLs

On Linux NFSv4 mounts, `ls -l` does **not** display a `+` symbol when an NFSv4 ACL is attached. Before running `rclone` on a directory tree, run `nfs4_getfacl` to check for custom Access Control Entries (ACEs).

A standard UNIX permission mode (`0755` or `0644`) translates into **3 default ACEs** (`OWNER@`, `GROUP@`, `EVERYONE@`). Any file or directory with **more than 3 non-comment lines** has custom ACLs that `rclone` will drop:

=== "Fast Directory-Only Check (Recommended First)"

    Scans inherited directory ACLs across a subtree in seconds:

    ```bash
    find /dcs09/smithlab/data/project_A -type d -exec sh -c '
      for d; do
        count=\$(nfs4_getfacl "\(d" 2>/dev/null \vert{} grep -cve "^#" -e "^\)")
        [ "\$count" -gt 3 ] && printf "CUSTOM ACL (%s rules): %s\n" "count" "d"
      done
    ' sh {} +
    ```

=== "Full Check (All Files & Directories)"

    Scans every individual file and directory in the subtree:

    ```bash
    find /dcs09/smithlab/data/project_A -exec sh -c '
      for p; do
        count=\$(nfs4_getfacl "\(p" 2>/dev/null \vert{} grep -cve "^#" -e "^\)")
        [ "\$count" -gt 3 ] && printf "CUSTOM ACL (%s rules): %s\n" "count" "p"
      done
    ' sh {} +
    ```

* **Zero output:** No custom NFSv4 ACLs exist in that subtree—safe to use `rclone`.
* **Any `CUSTOM ACL` output:** Use `rsync -aHX` or `fpsync` instead (see `01-hpc-rsync-rhel9.md` or `04-hpc-parallel-copy-tools.md`).

---

## 3. Slurm Batch Job Template (NFSv4 → NFSv4 on 10GbE Compute Node)

Unlike `rsync`'s per-worker `--bwlimit`, `rclone`'s **`--bwlimit` is a global cap** across all concurrent `--transfers` streams combined.

```bash hl_lines="7 9 11 25"
#!/bin/bash
#SBATCH --job-name=rclone_transfer
#SBATCH --partition=shared
#SBATCH --nodes=1
#SBATCH --ntasks=1
# Request 4 cores for concurrent checkers, transfers, and hashing (1)
#SBATCH --cpus-per-task=4
# Request 8 GB RAM for directory listing buffers & cgroup v2 page cache (2)
#SBATCH --mem=8G
# Override 1-day default walltime; increase for multi-TB datasets (3)
#SBATCH --time=2-00:00:00
#SBATCH --mail-type=END,FAIL
#SBATCH --mail-user=you@jhu.edu
#SBATCH --output=rclone_%j.out
#SBATCH --error=rclone_%j.err

set -euo pipefail

# Copy a deeper subdirectory verified to have no custom NFSv4 ACLs
SRC="/dcs09/smithlab/data/project_A/raw_data/"
DST="/dcs11/smithlab/data/project_A/raw_data/"
LOGFILE="rclone_\${SLURM_JOB_ID}.log"

# Uncomment DRY_RUN="--dry-run" to test without writing to DST:
# DRY_RUN="--dry-run"
DRY_RUN=""

# --bwlimit=250M sets a global 250 MB/s ceiling across all 8 streams combined (4)
rclone copy \${DRY_RUN} \
  --transfers=8 \
  --checkers=16 \
  --bwlimit=250M \
  --links \
  --metadata \
  --stats=60s \
  --log-level=INFO \
  --log-file="\${LOGFILE}" \
  "SRC" "{DST}"
```

1. **CPU Scaling:** 4 cores support 8 transfer streams and 16 metadata checker threads without CPU contention.
2. **Memory Sizing:** `8G` accommodates directory listings and `cgroup v2` page caching.
3. **Walltime Override:** `shared` defaults to 1 day; increase `--time` for multi-TB trees.
4. **Global Bandwidth Cap:** Unlike `rsync`, `rclone`'s `--bwlimit` throttles the aggregate total across all `--transfers` streams.

---

## 4. Network Transfers Over SSH/SFTP (`--sftp-ciphers`)

`rclone` uses its own built-in Go SSH/SFTP library rather than the external `ssh` binary, so `-e "ssh ..."` does not apply. To minimize encryption CPU overhead when transferring to/from a Dedicated Transfer Node (40GbE) or storage server over SFTP, specify hardware-accelerated **`aes128-gcm@openssh.com`**:[^2]

```bash
rclone copy \
  --transfers=12 \
  --checkers=24 \
  --bwlimit=1000M \
  --links \
  --sftp-host=dcs12 \
  --sftp-user="\${USER}" \
  --sftp-key-file="\${HOME}/.ssh/id_ed25519" \
  --sftp-ciphers="aes128-gcm@openssh.com" \
  /dcs09/smithlab/data/project_A/raw_data/ :sftp:/dcs12/smithlab/data/project_A/raw_data/
```

---

## 5. Verification & `rclone sync` Warning

!!! danger "Prefer `rclone copy` Over `rclone sync`"
    `rclone sync` makes `DST` identical to `SRC` by **deleting** any files on `DST` that do not exist on `SRC`. Never use `rclone sync` unless you have verified the exact behavior with `--dry-run` first.

* **Verify Transfer Completeness:** Run `rclone check` after copying to verify that all source files exist on `DST` with matching sizes and checksums:
  ```bash
  rclone check "SRC" "{DST}" --one-way
  ```

[^1]: `rclone --metadata` (`-M`) only preserves POSIX mode bits, timestamps, and `user.*` namespace extended attributes on Linux local/NFS mounts.
[^2]: SFTP transfers do not preserve POSIX/NFSv4 ACLs, extended attributes, or hard links.

