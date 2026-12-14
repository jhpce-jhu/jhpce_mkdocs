# HPC Data Transfer Guide: `rsync` on RHEL 10 (`rsync 3.4.1`)

This guide covers data transfers on **RHEL 10** compute nodes and ZFS storage servers (`dcs<N>`), which ship with **`rsync 3.4.1`** (protocol 32).

---

## 1. What Changed in RHEL 10 (`rsync 3.4.1`) vs. RHEL 9 (`3.2.3`)

RHEL 10 includes a modern `rsync 3.4.1` build with native `xxhash` (`xxh3` / `xxh128`), `zstd`/`lz4` compression, and recent security patches—eliminating any need to maintain custom `/usr/local/bin/rsync` builds.

Key behavioral differences to note on RHEL 10:
1. **`--secluded-args` (`-s`) Is Enabled by Default:** `rsync 3.4.1` protects remote filename arguments against unintended remote shell expansion by default. Spaces and special characters in remote paths no longer need double-escaping. However, if a script intentionally relies on remote wildcard expansion (e.g., `dcs10:/dcs10/pi/data/*.bam`), you must pass **`--old-args`** (or quote/expand locally).
2. **Kernel NFSv4 vs. ZFS Rules Are Unchanged:**
   * **NFSv4 Client Mounts (`/dcs<N>/<pi>/data/`):** Still expose ACLs as `system.nfs4_acl`. Use **`-aHX`** (omit `-A`).
   * **ZFS Server Backend (`acltype=posix`, `xattr=sa`):** Still uses POSIX ACLs natively. Sysadmins running on the server backend use **`-aHAX`**.
   * **Creation Times (`-N` / `--crtimes`):** Still omitted from Red Hat's Linux `rsync` build; do **not** pass `-N`.

---

## 2. Flag Selection Matrix (RHEL 10)

| Role | Source (`SRC`) | Destination (`DST`) | Recommended Flags | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **User** | NFSv4 (`/dcs<N>/...`) | NFSv4 (`/dcs<M>/...`) | `-aHX -W --checksum-choice=xxh3 --numeric-ids --sparse` | Standard user recipe for inter- and intra-server NFSv4 transfers. |
| **User** | NFSv4 (`/dcs<N>/...`) | Local `/tmp` (XFS) | `-aH -W --checksum-choice=xxh3 --numeric-ids --sparse` | **Omit `-A` and `-X`** to avoid `ENOTSUP` on `system.nfs4_acl`. |
| **User** | Local `/tmp` (XFS) | NFSv4 (`/dcs<N>/...`) | `-aH -W --checksum-choice=xxh3 --numeric-ids --sparse` | **Omit `-A` and `-X`**. |
| **User** | Local `/tmp` (XFS) | Local `/tmp` (XFS) | `-aHAX -W --checksum-choice=xxh3 --numeric-ids --sparse` | Preserves local POSIX ACLs (`-A`) and user xattrs (`-X`). |
| **Admin (`root`)** | ZFS Server (`dcs<N>`) | ZFS Server (`dcs<M>`) | `-aHAX -W --checksum-choice=xxh3 --numeric-ids --sparse` | Run in `tmux` on the ZFS server with `aes128-gcm@openssh.com`. |

---

## 3. Slurm Batch Job Template (RHEL 10 Compute Node, 10GbE)

On the **`shared`** partition (`1` core, `5 GB` RAM, `1-day` `DefaultTime` by default):
* Linux `cgroup v2` counts kernel I/O page cache against your job's `--mem` limit. Request `--mem=8G` to `16G` for large transfers or deep trees (>15M files) to maintain strong read-ahead caching.
* Always override `--time` for multi-terabyte transfers or millions of small files.

```bash
#!/bin/bash
#SBATCH --job-name=rsync_rhel10
#SBATCH --partition=shared
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=1
#SBATCH --mem=8G
#SBATCH --time=2-00:00:00          # Default is 1 day; increase for multi-TB datasets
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

if [[ -z "\({DRY_RUN}" && -d "\){DST}/.rsync-partial" ]]; then
  rmdir "\${DST}/.rsync-partial" 2>/dev/null || true
fi
```

---

## 4. Deletion Options & Recovery from Interrupted Jobs

* **No Deletions (Default):** Omit `--delete` (or pass `--max-delete=0` to block accidental deletion flags).
* **Incremental Mirroring (`--delete-during`):** Default when `--delete` is passed; deletes extraneous files directory-by-directory as `rsync` progresses. Fast and low-RAM, but leaves `DST` partially updated if canceled mid-run.
* **Atomic Post-Transfer Cleanup (`--delete-after`):** Defers all deletions until the entire transfer completes with zero errors. Recommended when directories were renamed/reorganized on `SRC` (request `--mem=16G`+ for large file counts).
* **Interrupted / Timed-Out Jobs:** Simply increase `#SBATCH --time=` and re-submit the exact same script. `rsync` skips matching `(size, mtime)` files and resumes partial files from `.rsync-partial`.

---

## 5. Sysadmin Server-to-Server Transfers (`tmux` on RHEL 10 ZFS Servers)

For direct ZFS-to-ZFS transfers over the **40GbE / 2×40GbE LACP** storage fabric, run as `root` inside `tmux` with SSH compression disabled and hardware-accelerated `aes128-gcm@openssh.com`:

```bash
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

