# HPC Storage & Compute Migration Guide: RHEL 9 ↔ RHEL 10

This document covers long-term coexistence and server retirement migrations across **RHEL 9** (`rsync 3.2.3`, protocol 31) and **RHEL 10** (`rsync 3.4.1`, protocol 32) compute nodes and ZFS storage servers (`dcs09`, `dcs10`, `dcs11`, etc.).

---

## 1. Mixed-OS Interoperability Over a Multi-Year Lifecycle

Existing RHEL 9 NFS servers will remain in service throughout their 5–7 year hardware lifespans while new RHEL 10 storage servers and compute nodes are introduced.

!!! success "No Flag Changes Required Across Mixed Client/Server Versions"
    The NFSv4 protocol (RFC 7530 / 8881) abstracts the underlying OS completely. Whether a RHEL 9 compute node mounts a RHEL 10 ZFS server, or a RHEL 10 compute node mounts a RHEL 9 ZFS server:

    * **Client-to-Client (NFSv4 ↔ NFSv4):** Always use **`rsync -aHX`** (omit `-A`).[^1]
    * **Server-to-Server (ZFS backend ↔ ZFS backend as `root`):** Always use **`rsync -aHAX`** because both RHEL 9 and RHEL 10 ZFS pools use `acltype=posix` + `xattr=sa`.[^2]

* **`rsync 3.4.1` ↔ `3.2.3` Protocol Negotiation:** When a RHEL 10 server pushes to or pulls from a RHEL 9 server over SSH, both binaries automatically negotiate protocol 31 compatibility without extra flags.
* **Wildcard Exception:** RHEL 10 (`3.4.1`) enables `--secluded-args` (`-s`) by default. If a migration script passes unquoted remote shell wildcards (e.g., `dcs09:/dcs09/pi/data/*.dat`), add `--old-args`.

---

## 2. Network Topology & Real-World Bandwidth Reference

Ethernet framing (8b/10b or 64b/66b) and TCP/IP/NFS headers consume ~6–10% of raw line rate, yielding real-world usable TCP throughput of ~90–94% of nominal link speed. Furthermore, **LACP (`802.3ad`) bonding of two 40GbE links (80GbE total)** hashes individual TCP flows across physical member links—meaning a **single `rsync` stream caps out at one 40GbE link (~4.5 GB/s)**, whereas parallel workers distribute across both links.

| Node / Server Role | Link Topology | Raw Line Rate | Real-World Max TCP Throughput | Single `rsync` Stream Practical Cap | Recommended Safe `--bwlimit` Budget (Live Cluster) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Compute Node** | 1× 10GbE | 10 Gbps | ~1,150 MB/s (~1.15 GB/s) | ~800–1,100 MB/s | **200–300 MB/s total** (1 stream at `200M` or 4 workers × `50M`–`75M`) |
| **Dedicated Transfer Node (DTN)** | 1× 40GbE | 40 Gbps | ~4,600 MB/s (~4.6 GB/s) | ~1,200–2,000 MB/s *(CPU bound)* | **1,000–1,500 MB/s total** (8 workers × `125M`–`185M`) |
| **New ZFS Storage Server** | 2× 40GbE LACP Bond | 80 Gbps | ~9,200 MB/s (~9.2 GB/s) | ~1,200–2,000 MB/s *(single TCP flow)* | **2,000–3,000 MB/s total** (12–16 workers × `150M`–`200M`) |

---

## 3. Migration Workflows: Slurm Batch vs. Admin Server-to-Server

=== "Method A: Slurm Batch Job (Standard Retirement Workflow)"

    When retiring an older RHEL 9 server (`dcs09`) and migrating lab datasets (`/dcs09/<pi>/data/`) to a new RHEL 10 server (`dcs12`) via Slurm compute nodes:

    1. **Initial Bulk Copy (Live Source):** Run the batch job **without `--delete`** while users are still finishing work on `dcs09`.
    2. **Cutover / Final Sync:** Set `dcs09` exports read-only (or pause user jobs), then re-run the exact same Slurm script (optionally adding `--delete-after` if files were reorganized during migration) to capture final deltas.

    ```bash hl_lines="7 9 21"
    #!/bin/bash
    #SBATCH --job-name=migrate_dcs09_dcs12
    #SBATCH --partition=shared
    #SBATCH --nodes=1
    #SBATCH --ntasks=1
    #SBATCH --cpus-per-task=1
    # Override 5 GB default RAM for large file lists & cgroup v2 page cache (1)
    #SBATCH --mem=16G
    # Override 1-day default walltime for multi-TB server migrations (2)
    #SBATCH --time=5-00:00:00
    #SBATCH --mail-type=END,FAIL
    #SBATCH --mail-user=you@jhu.edu
    #SBATCH --output=migrate_%j.out
    #SBATCH --error=migrate_%j.err

    set -euo pipefail

    SRC="/dcs09/smithlab/data/"
    DST="/dcs12/smithlab/data/"
    LOGFILE="migrate_dcs09_dcs12_\${SLURM_JOB_ID}.log"

    # --bwlimit=250M keeps shared 10GbE compute node impact low (3)
    rsync -aHX \
      --whole-file \
      --checksum-choice=xxh3 \
      --numeric-ids \
      --sparse \
      --partial --partial-dir=.rsync-partial \
      --bwlimit=250M \
      --itemize-changes \
      --stats \
      --log-file="\${LOGFILE}" \
      "SRC" "{DST}"

    rmdir "\${DST}/.rsync-partial" 2>/dev/null || true
    ```

    1. **RAM Sizing:** `16G` accommodates multi-million-file lists and `cgroup v2` page caching without frequent page eviction stalls.
    2. **Walltime:** `shared` defaults to 1 day; set `5-00:00:00` (or re-submit if timed out—`rsync` resumes cleanly).
    3. **Throttling:** Caps throughput at `250 MB/s` (~2 Gbps) on the 10GbE compute node.

=== "Method B: Direct Admin Transfer (`tmux` on `dcs<N>`)"

    When administrators need higher throughput directly over the **40GbE / 2×40GbE LACP** storage network without traversing 10GbE compute nodes:

    * Run as `root` inside **`tmux`** on the retiring RHEL 9 server (`dcs09`) pushing directly to the new RHEL 10 ZFS backend (`dcs12`).
    * Use **`-aHAX`** because both endpoints are local ZFS datasets (`acltype=posix`, `xattr=sa`).

    ```bash hl_lines="8"
    # Run as root inside tmux on retiring RHEL 9 server (dcs09) -> new RHEL 10 server (dcs12)
    rsync -aHAX \
      --whole-file \
      --checksum-choice=xxh3 \
      --numeric-ids \
      --sparse \
      --partial --partial-dir=.rsync-partial \
      --bwlimit=1200M \
      --itemize-changes \
      --stats \
      --log-file="/root/migrate_dcs09_to_dcs12_\$(date +%F).log" \
      -e "ssh -T -c aes128-gcm@openssh.com -o Compression=no -x" \
      /dcs09/smithlab/data/ root@dcs12:/dcs12/smithlab/data/
    ```

---

## 4. Post-Migration Verification Checklist

1. **Zero-Delta Dry Run:** Re-run the transfer command with `-n` (`--dry-run`) and verify `Number of regular files transferred: 0` and `Number of created files: 0`.
2. **Verify Gateway Group & ACLs on `/dcs<M>/<pi>/data/`:**
   * From an NFSv4 client: `nfs4_getfacl /dcs12/smithlab/data/`
   * On the ZFS server backend: `getfacl /dcs12/smithlab/data/`
3. **Verify ZFS Dataset Properties on Destination:** Confirm `zfs get acltype,xattr,compression dcs12/<pi>` matches cluster standards (`acltype=posix`, `xattr=sa`).

[^1]: Linux NFSv4 clients expose ACLs via `system.nfs4_acl` extended attributes rather than `libacl` POSIX ACL calls.
[^2]: Direct ZFS backend transfers bypass NFSv4 protocol translation and preserve POSIX ACLs (`-A`) and ZFS bonus-buffer xattrs (`-X`) natively.

