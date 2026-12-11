---
tags:
  - jade
  - topic-overview
  - in-progress
title: "Access JADE Overview"
---

# Accessing the JADE Cluster: Overview

JADE serves multiple user communities, each of which can have their own requirements when it comes to logging in, protecting files, or running SLURM jobs. {==The dbGap & nist800171 users must, when using SSH or SFTP, connect to JADE from the [SAFE or SAFER Desktops](../../access/safe-safer-desktops.md).==} Why? The NIST 800-171 security standard includes numerous elements which are present in those platforms but which are challenging to replicate in JADE.

JADE can only be accessed from Hopkins networks (including the Hopkins VPN).

The JADE cluster consists of some Hopkins-network-facing hosts with the remaining computers "behind them" on private networks.

* **login**: jade01.jhsph.edu
* **web portal**: {==[jade-ondemand01.jhsph.edu](https://jade-ondemand01.jhsph.edu)==}
* **transfer**: {==SOME TIME IN 2027==} jade-transfer01.jhsph.edu

## Cluster structure & impacts on your access methods

This network diagram attempts to show the important things about the paths your connections take to work in JADE, and what that means you need to do. 

Illustrated are networks, protocols (SSH and SFTP versus HTTPS (web browser), user communities, and computer roles.

The "Secure JADE-dedicated network" is a network managed by central IT@JH. It is deny-by-default, and only allows certain kinds of connections. It actively monitors outgoing connections started on the JADE side to try to determine which to allow (because they follow legitimate, acceptable patterns).

The first thing to think about is whether you're trying to log in with SSH (or SFTP) versus using the Open OnDemand web portal.

Second, if you're trying to use SSH/SFTP, figure out to which user community your account belongs. dbGaP and nist800171 accounts (which begin with 'd-' & 'n-' respectively) need to first log into a SAFE or SAFER Desktop Windows 11 computer using Citrix software.

**KEY to box and line colors:**

- orange rectangles == computers you wind up logged onto
- blue rounded rectangles == access protocol you are using
- green ovals == groups of users (by community)
- purple box == Users access compute nodes by submitting interactive or batch SLURM jobs, which are handled by a dedicated server.
- parallelograms == particularly important networks
- dark green arrows == the path web users take (as opposed to SSH/SFTP)

```mermaid
graph TD                                                                        
   %% Define main boxes
   YOU[Your computer]
   HNET[\Hopkins network<br>or VPN\]
   SNET[\Secure JADE-dedicated<br>network\]
   LN[Login node]
   Cnodes@{ shape: procs, label: "Compute nodes" }
   OOD[Open OnDemand]
   SD[SAFE Desktop<br>- Citrix -]
   SS[SLURM server]
   %% access protocols
   SSH(SSH / SFTP)
   WEB(WEB)
   %% User groupings
   UMOST([CMS/misc/sysadmin Users])
   UNIST([dbGaP/nist800171 Users])
   UALL([ALL USERS]) 
   
   %% Relationships
   %% First step
   YOU --> HNET
   HNET --> SSH
   HNET e4web@--> WEB
   %% ssh/sftp path
   SSH --> UMOST
   UMOST --> SNET
   SSH --> UNIST
   UNIST --> SD
   %% web access path
   WEB e2web@--> UALL
   
   %% Secure net sits in front of JADE
   SD --> SNET
   UALL e1web@--> SNET
   SNET --> LN
   SNET e3web@--> OOD
   %% everyone goes through SLURM
   OOD --> SS
   LN --> SS
   SS --> Cnodes       
   
   %% Styling      
   %% orange = computer
   %% blue = access protocol
   %% green = user groups
   classDef my_computer stroke:orange,stroke-width:2px
   class YOU,LN,Cnodes,OOD,SD my_computer
   classDef my_protocol stroke:blue,stroke-width:7px
   class SSH,WEB my_protocol
   classDef my_green stroke:green,stroke-width:5px
   class UMOST,UNIST,UALL my_green
   style SS stroke:purple
   %% line styling
   classDef web_path stroke:teal,stroke-width:5px
   %% A mermaid bug caused only 1 instance of a color-focused
   %% classDef to work. My workaround was defining multiple
   %% copies & only using each once.
   class e1web web_path
   class e2web web_path
   class e3web web_path
   class e4web web_path
```

## Multi-factor authentication (MFA)
There are two basic "factors" required to log into a computer, whether your
laptop or a remote UNIX cluster login node -- your username and a password.
{==JADE requires the use of an additional factor==}, a [time-based one-time
password](../../access/ssh.md#one-time-passwords) (TOTP) code. 

The use of [SSH key pairs](../../access/ssh.md#ssh-keys) is not allowed.

### Time-based One Time Passwords
When you SSH into JHPCE, you will be prompted for a “Verification Code:” This is your cue to enter in a one-time password six digit code.

Programs like `Google Authenticator` and `Microsoft Authenticator` generate a _stream_ of time-based one-time password codes (TOTP). {==These codes are only good for a single use, whether you successfully log in or not.==}  These codes are only good for 30 seconds, adding another layer of difficulty for someone trying to impersonate you.

These programs are usually used on smartphones, but there are programs available to create them on laptops and desktops. The key with using ANY OTP program is to get it from a trusted source. We will default to mentioning the `Google Authenticator`.

After you log in for the first time, you should immediately configure your TOTP program using a "secret" accessible to you on the cluster via the `auth_util` program. Instructions for doing that are found in the [orientation documents](https://docs.google.com/presentation/d/1elMSTUdKws7FLVFK7vVV_AErA4brNSPX/pub){:target="_blank"}.

## SSH Is The Primary Method
Most users will use the SSH protocol to access the cluster. SSH stands for Secure SHell. SSH is actually _a set of_ internet standard protocols. Programs implementing these protocols include both command line interface (CLI) tools and those with graphic user interfaces (GUI).  They all enable you to make secure, encrypted connections from one computer to the next. SFTP is a file transfer protocol which is part of the SSH standard.

[This document](../../access/ssh.md) provides more information on SSH.

## Windowing Systems

There are several which are used in JADE.

### Citrix
Users of the SAFE and SAFER Desktop platforms will wind up using Citrix, which works faster than X11 over multiple networks.

### VNC on Open OnDemand

***_TODO: Write description of this, when it is used, and what software you need to install._***

### X11/The X Window System

The [X Window System](https://en.wikipedia.org/wiki/X_Window_System) (aka X11, aka X) is the primary GUI system for UNIX computers. X allows a program (an X "client") running on a UNIX computer in the cluster to be displayed on a remote computer (running an X "server"[^2]) over the network. To use it, your local computer needs to have X server software installed on it.

SSH provides support for tunnelling X11 over an encrypted connection. You may need to tell SSH that you want that service, by, for example, adding the -X flag to an ssh command in a macOS Terminal.

[^2]:Note that X reverses the normal conception of client/server operation, which is that the remote computer is the "server". In X11, the "server" is the program receiving the keyboard and mouse inputs and displaying the output of remote "client" programs.

- macOS users need to install [XQuartz](https://en.wikipedia.org/wiki/XQuartz) from [xquartz.org](https://www.xquartz.org).
- Windows users need to use a program like MobaXterm (highly recommended) or
  [Cygwin](https://en.wikipedia.org/wiki/Cygwin). We have a page describing
  installing and using [MobaXterm](../../access/mobaxterm.md).
- Linux laptop or desktop users are already using X as their windowing system.

For more information, see [our X11 document](../../access/x11.md).

<!-- 20251215 - are we going to offer a way to change password etc?
## Web Portal
We have a web server named [jhpce-app02.jhsph.edu](https://jhpce-app02.jhsph.edu) configured to offer a growing number of services. Click on the links to learn more.

* Reset your password or generate a OTP ([learn more](../../portal/web-reset.md))
* Run applications on the cluster (RStudio, JupyterLab, VS Code) ([learn more](../../portal/web-apps.md))
* Inspect a catalog of research databases (under development) ([learn more](../../portal/datacatalog.md))
-->

## SAFE & SAFER Desktops
Hopkins central IT offers two services named SAFE and SAFER Desktop. These are virtual Windows computers which can be used by themselves or to access JHPCE clusters such as JADE.

Members of the dbGaP community **MUST** use one of these two services to access JADE in order to meet the requirements of the NIST 800-171 security standard.

More information about them including links to application forms can be found on [our page](../../access/safe-safer-desktops.md).

## File Transfers

JADE does not yet (20261129) have a dedicated transfer server. We plan on deploying one. That will take over the SFTP duties currently provided by the login node, and add a Globus Endpoint service (described [here](globus-jade.md)).

Transferring data _into or out of the cluster_ is documented [here](../../access/file-transfer.md).

The login nodes SHOULD NOT be used for file transfers into and out of the cluster beyond extremely trivial cases. Their connections are four times slower and they are relied upon by all of your peers.

Please use compute nodes for transfers _WITHIN the cluster_. For example, copying significant volumes of files from one file system to another, such as `/data/cms/c55548/shared/a-place/` to `/somewhere-else/`. Information about doing that can be found [here](../../files/copying-files.md)

