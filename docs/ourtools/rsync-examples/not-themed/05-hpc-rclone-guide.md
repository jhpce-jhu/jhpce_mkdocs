# High-Throughput Transfers with `rclone` on NFSv4 & ZFS Storage

`rclone` is a single-binary, multi-threaded file transfer tool written in Go. Because it avoids `rsync`'s per-process fork overhead and executes parallel directory walks and file streams natively inside one process, it can achieve very high throughput on directories containing millions of small files.

**However, `rclone` uses object-storage semantics rather than full POSIX/NFSv4 filesystem semantics.** Read the metadata caveats below carefully before using `rclone` on `/dcs<N>/<pi-or-project>/data/`.

---

## 1. Critical Metadata Caveats (What `rclone` Drops)

When copying between two NFSv4 mounts (`/dcs09/...` $\rightarrow$ `/dcs11/...`) or over SFTP:

1. **NFSv4 ACLs Are Always Lost:**
   * `rclone` has **no ACL support** on Linux local or NFS mounts.
   * Even if you pass `--metadata` (`-M`), `rclone`'s Linux local backend strictly filters extended attributes to the `user.*` namespace. Because Linux exposes NFSv4 ACLs as `system.nfs4_acl`, **`rclone -M` silently ignores all NFSv4 ACLs**.
   * *Where `rclone` IS safe:* Many lab directories place gateway/group ACLs only on `/dcs<N>/<pi>/data/` (or one level down), while deeper subdirectories (`/dcs<N>/<pi>/data/project_A/raw_fastq/`) rely solely on standard UNIX owner/group modes (`0755`/`0644`). Running `rclone` on those deeper subtrees is safe once verified with the pre-flight check in Section 2.
2. **Hard Links Are Unlinked (Duplicated):**
   * `rclone` does not track inodes or hard links. If two paths in `SRC/` are hard-linked to the same file, `rclone` copies them as two independent files on `DST/`, doubling storage usage.
3. **Symbolic Links Require `--links`:**
   * By default, `rclone` skips symlinks with a warning unless you pass **`--links`** (`-l`), which preserves symlinks as symlinks without dereferencing their targets.

---

## 2. Mandatory Pre-Flight Check for NFSv4 ACLs

On Linux NFSv4 mounts, `ls -l` does **not** display a `+` symbol when an NFSv4 ACL is attached. Before running `rclone` on a directory tree, run `nfs4_getfacl` to check for custom Access Control Entries (ACEs).

A standard UNIX permission mode (`0755` or `0644`) translates into **3 default ACEs** (`OWNER@`, `GROUP@`, `EVERYONE@`). Any file or directory with **more than 3 non-comment lines** has custom ACLs that `rclone` will drop:

```bash
# Fast directory-only check (scans inherited directory ACLs in seconds)
find /dcs09/smithlab/data/project_A -type d -exec sh -c '
  for d; do
    count=\$(nfs4_getfacl "\(d" 2>/dev/null \vert{} grep -cve "^#" -e "^\)")
    [ "\$count" -gt 3 ] && printf "CUSTOM ACL (%s rules): %s\n" "count" "d"
  done
' sh {} +

# Full check across all files and directories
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

## 3. Slurm Batch Job Template (NFSv4 to NFSv4 on 10GbE Compute Node)

Unlike `rsync`'s per-worker `--bwlimit`, `rclone`'s **`--bwlimit` is a global cap** across all concurrent `--transfers` streams combined.

```bash
#!/bin/bash
#SBATCH --job-name=rclone_transfer
#SBATCH --partition=shared
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=4           # Supports concurrent checkers, transfers, and checksums
#SBATCH --mem=8G                    # cgroup v2 page cache + directory listing buffers
#SBATCH --time=2-00:00:00           # Default is 1 day; increase for multi-TB datasets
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

# --transfers=8: 8 parallel file transfer streams
# --checkers=16: 16 parallel metadata stat/directory threads
# --bwlimit=250M: global bandwidth ceiling (250 MB/s total across all 8 streams)
# --links: preserves symlinks as symlinks
# --metadata: preserves standard POSIX mode bits, timestamps, and user.* xattrs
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

---

## 4. Network Transfers Over SSH/SFTP (`--sftp-ciphers`)

`rclone` uses its own built-in Go SSH/SFTP library rather than the external `ssh` binary, so `-e "ssh ..."` does not apply. To minimize encryption CPU overhead when transferring to/from a Dedicated Transfer Node (40GbE) or storage server over SFTP, specify hardware-accelerated **`aes128-gcm@openssh.com`**:

```bash
rclone copy \
  --transfers=12 \
  --checkers=24 \
  --bwlimit=1000M \
  --links \
  --sftp-host=dcs12 \
  --sftp-user="\$USER" \
  --sftp-key-file="\$HOME/.ssh/id_ed25519" \
  --sftp-ciphers="aes128-gcm@openssh.com" \
  /dcs09/smithlab/data/project_A/raw_data/ :sftp:/dcs12/smithlab/data/project_A/raw_data/
```
*(Note: SFTP transfers do not preserve POSIX/NFSv4 ACLs, extended attributes, or hard links.)*

---

## 5. Verification & `rclone sync` Warning

* **Always prefer `rclone copy` over `rclone sync`:** `rclone sync` deletes any files on `DST` that do not exist on `SRC`. Never use `rclone sync` unless you have tested with `--dry-run` first.
* **Verify Transfer Completeness:** Run `rclone check "${SRC}" "${DST}" --size-only --one-way` (or full checksum verification without `--size-only`) to confirm all source files exist on `DST` with matching sizes/hashes.

