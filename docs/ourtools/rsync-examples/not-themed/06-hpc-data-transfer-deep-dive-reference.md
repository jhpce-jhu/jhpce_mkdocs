# HPC Data Transfer Architecture: Technical Deep Dive ("The Why")

This companion document explains the underlying Linux kernel, NFSv4 protocol, ZFS filesystem, Slurm `cgroup v2`, and network behaviors behind the commands recommended in Guides `01` through `05`.

---

## 1. Why `rsync -aHAX` Fails on NFSv4 Mounts (and Works on ZFS Servers)

A common source of confusion on RHEL 9 and RHEL 10 clusters is why `rsync -aHAX` succeeds when run by an administrator directly on a ZFS storage server (`dcs<N>`), yet fails with `Operation not supported (ENOTSUP)` when run by a user on a compute node mounting that exact same filesystem over NFSv4.

### The Kernel VFS & Extended Attribute Translation Layer
* **On the ZFS Server Backend (`acltype=posix`, `xattr=sa`):**
  OpenZFS on Linux stores POSIX.1e Access Control Lists inside standard Linux system extended attributes (`system.posix_acl_access` and `system.posix_acl_default`), while `xattr=sa` stores extended attributes directly inside the ZFS dnode/inode bonus buffer for fast metadata I/O. When `rsync -A` runs locally on the ZFS server, it calls `libacl` (`acl_get_file()` / `acl_set_file()`), which reads and writes `system.posix_acl_access` natively.
* **On an NFSv4 Client Mount (`/dcs<N>/<pi>/data/`):**
  The NFSv4 wire protocol (RFC 7530 / RFC 8881) does not transport Linux POSIX.1e ACL structures; instead, the NFSv4 server translates ZFS POSIX ACLs into **NFSv4-style ACLs** (`ALLOW`/`DENY` Access Control Entries with inheritance flags).
  Crucially, the Linux NFSv4 client kernel module does **not** reverse-translate incoming NFSv4 ACLs back into POSIX ACLs for `libacl`. Instead, it exposes the raw XDR-encoded NFSv4 ACL as a binary extended attribute named **`system.nfs4_acl`**:
  * Passing **`-A`** on an NFSv4 mount forces `rsync` to call `libacl` on a filesystem that explicitly rejects POSIX ACL syscalls, triggering `ENOTSUP` errors.
  * Passing **`-X`** (without `-A`) instructs `rsync` to copy extended attributes directly—which transparently reads `system.nfs4_acl` from the source NFSv4 mount and writes it to the destination NFSv4 mount.
* **Crossing Between XFS (`/tmp`) and NFSv4:**
  Local XFS on compute nodes only accepts `system.posix_acl_*` and `user.*` extended attributes. If `rsync -X` attempts to write `system.nfs4_acl` onto XFS (without `--fake-super`), the XFS kernel driver rejects the unknown `system.*` namespace with `Operation not supported (95)`.

---

## 2. Why Red Hat `rsync` Rejects `-N` (`--crtimes`)

On macOS (`APFS`/`HFS+`), files track four timestamps: modification (`mtime`), access (`atime`), inode metadata change (`ctime`), and birth/creation time (`crtime`), which Homebrew `rsync` preserves via `-N`.

Although modern Linux kernels (`statx()` syscall) and ZFS/XFS store file birth times (`btime`), Red Hat compiles its RHEL 9 (`3.2.3`) and RHEL 10 (`3.4.1`) `rsync` RPMs without the third-party `crtimes` patchset. Passing `-N` causes `rsync` on RHEL to exit immediately with `rsync: This rsync does not support --crtimes (-N)`.

---

## 3. Why `--whole-file` (`-W`) and `--checksum-choice=xxh3` Are Faster on HPC LANs

### Rolling Delta-Transfer vs. Whole-File Streaming (`-W`)
`rsync` was originally engineered for slow dial-up/WAN links where network bandwidth was the primary bottleneck. By default, when a destination file already exists with a different size or `mtime`:
1. The receiver reads the entire existing file from disk and breaks it into blocks.
2. The receiver computes two hashes per block (a weak rolling Adler-32 checksum and a strong checksum) and sends them back to the sender.
3. The sender reads its source file, searches for matching block hashes, sends only changed byte ranges, and the receiver reconstructs a new temporary file from old + new blocks.

On a **10GbE or 40GbE HPC network**, disk/NFS read I/O and checksum generation on the server are far more expensive than sending bytes over Ethernet.
* Passing **`--whole-file` (`-W`)** skips the receiver's block-read and rolling-checksum pass entirely, streaming the updated file sequentially from source to destination.
* **Important:** `-W` does **not** force `rsync` to re-copy unchanged files. Files whose `size` and `mtime` already match on `DST` are still skipped immediately without reading data.
* **Exception:** Only omit `-W` when updating small modified regions inside massive multi-terabyte files (e.g., appended logs or checkpoint containers).

### MD5 vs. XXH3 Checksums (`--checksum-choice=xxh3`)
Legacy `rsync` versions defaulted to MD5 for end-to-end file verification. On modern x86_64/ARM64 server CPUs, single-core MD5 throughput tops out around **500–700 MB/s**—meaning a single `rsync` process becomes CPU-bound on checksum math before it can even saturate a 10GbE link (~1,150 MB/s).
* **`xxh3`** (compiled into both RHEL 9 and RHEL 10 `rsync` via `libxxhash`) uses SIMD vector instructions to hash data at **10+ GB/s on a single core**, ensuring checksum verification is never the bottleneck.

---

## 4. How `ssh -T -c aes128-gcm@openssh.com -o Compression=no -x` Reduces Overhead

When `rsync` runs over SSH (such as admin server-to-server transfers between `dcs<N>` nodes):
* **`-c aes128-gcm@openssh.com`:** OpenSSH on RHEL 9/10 defaults to `chacha20-poly1305@openssh.com` or `aes256-gcm@openssh.com`. Modern Intel/AMD server CPUs include dedicated **AES-NI / VAES** hardware instructions that execute 128-bit AES-GCM (authenticated encryption in a single pass) at multi-gigabyte-per-second speeds with minimal CPU utilization.
* **`-o Compression=no`:** Disables OpenSSH's `zlib` stream compression. Compressing pre-compressed scientific formats (`.gz`, `.bam`, `.cram`, `.hdf5`, `.zst`) or raw data over a 40GbE LAN burns 100% of a CPU core while slowing throughput down to ~100–200 MB/s.
* **`-T` and `-x`:** Disables pseudo-TTY allocation and X11 forwarding, cutting connection setup latency and preventing interactive shell login banners from corrupting `rsync`'s binary protocol stream.

---

## 5. Slurm `cgroup v2` Memory Accounting & I/O Page Cache

On RHEL 9 and RHEL 10 clusters configured with **`cgroup v2`**, memory accounting is unified: a job's cgroup memory limit (`--mem=5G` by default on the `shared` partition) tracks **both** anonymous process memory (heap/stack) **and** Linux kernel file I/O page cache generated by that job.

* **What happens during a large transfer:** As `rsync` or `rclone` reads gigabytes of files from `/dcs09` and writes them to `/dcs11`, the Linux kernel caches those file pages in RAM inside your job's cgroup.
* **No OOM Kill for Page Cache:** When the job reaches its 5 GB `--mem` ceiling, the kernel does **not** invoke the Out-Of-Memory (OOM) killer—page cache is clean/reclaimable memory. Instead, the kernel synchronously evicts older cached file pages to make room for new ones.
* **Why requesting `--mem=8G` or `--mem=16G` helps:** Giving a transfer job slightly more RAM allows the kernel to maintain larger read-ahead windows and dirty write-back buffers without constant page reclamation stalls, improving sustained throughput on large files and deep directory trees.

---

## 6. Why `pam_slurm_adopt` Matters for Multi-Node Parallel Transfers

When a user runs `fpsync -n 4` on a **single node** (`#SBATCH --nodes=1 --cpus-per-task=4`), `fpsync` forks 4 local `rsync` child processes. Because they are direct child processes of the batch script, Linux `cgroup v2` automatically binds all 4 workers to the job's allocated CPU cores and memory limit.

However, if a user passes `-w node1,node2` to `fpsync`, `fpsync` uses `ssh` to spawn `rsync` workers on `node2`.
* On clusters **without `pam_slurm_adopt`** enabled in PAM/SSHD, incoming SSH sessions land in `user.slice` rather than `slurmstepd`'s job cgroup—meaning those workers run outside Slurm's CPU/RAM limits, bypass job accounting, and are **not** terminated if the Slurm job is canceled (`scancel`) or hits walltime.
* Keeping parallel jobs constrained to `#SBATCH --nodes=1` ensures 100% of worker processes remain cleanly governed by Slurm.

---

## 7. Deletion Timing Trade-Offs (`--delete-during` vs. `--delete-after`)

* **`--delete-during` (default with `--delete`):** `rsync` compares and deletes extraneous destination files *directory by directory* as it traverses the tree. Because the directory's inodes are already hot in kernel cache, this requires minimal RAM and only one directory walk. However, if a user renamed a top-level folder on `SRC` (`mv old_run new_run`) and the job is killed mid-run, `rsync` may have already deleted `old_run` on `DST` before finishing `new_run`.
* **`--delete-after`:** `rsync` completes all file transfers first, holding the full file list in RAM, and then executes a second pass over `DST` to delete extraneous files. If the job hits Slurm walltime or fails due to a transient NFS error mid-transfer, **zero files are deleted** on `DST`.

---

## 8. Why LACP Bonding (2×40GbE = 80GbE) Requires Parallel Workers

Your ZFS storage servers (`dcs<N>`) connect to the 100GbE core switch via **two bonded 40GbE links (80GbE aggregate)** using IEEE `802.3ad` (LACP).
* LACP hashes traffic onto physical member links based on packet headers (typically Layer 3/4: Source IP + Destination IP + Source Port + Destination Port).
* Because a **single `rsync` session** uses a single TCP socket pair (one source port, one destination port), all of its packets hash onto **one** of the two 40GbE cables, capping theoretical network throughput at 40 Gbps (~4.6 GB/s).
* Running **multiple parallel workers** (`fpsync -n 8` or `rclone --transfers=12`) opens multiple independent TCP sockets with distinct ephemeral ports, allowing LACP to distribute traffic across **both** 40GbE links simultaneously.

