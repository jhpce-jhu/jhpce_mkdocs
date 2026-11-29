---
tags:
  - jade
  - topic-overview
  - in-progress
title: "Access JADE Overview"
---

# 20251226 THIS PAGE IS UNDER HEAVY REVISION !!!!!!!!!!!!!!
(This page was created by duplicating the [access overview page for the main
cluster](../../access/access-overview.md) and beginning to revise it. Our goal is to revise the main page to include information for both clusters that JHPCE manages -- the main one and JADE.)

# Accessing the JADE Cluster: Overview

JADE serves multiple user communities, each of which can have their own requirements when it comes to logging in, protecting files, or running SLURM jobs. {==The dbGAP & nist800171 users must, when using SSH or SFTP, connect to JADE from the [SAFE or SAFER Desktops](../../access/safe-safer-desktops.md).==} Why? The NIST 800-171 security standard includes numerous elements which are present in those platforms but which are challenging to replicate in JADE.

JADE can only be accessed from Hopkins networks (including the Hopkins VPN).

The JADE cluster consists of some Hopkins-network-facing hosts with the remaining computers "behind them" on private networks.

* **login**: jade01.jhsph.edu
* **web portal**: {==[jade-ondemand01.jhsph.edu](https://jade-ondemand01.jhsph.edu)==}
* **transfer**: {==SOME TIME IN 2027==} jade-transfer01.jhsph.edu

## Cluster structure

### Network Diagram

Key:

- orange = computers you wind up logged onto
- blue = access protocol you are using
- green = groups of users (by community)

```mermaid
graph TD                                                                        
   %% Define main boxes
   YOU[Your computer]
   HNET[\Hopkins network<br>or VPN\]
   SNET[\Secure JADE-dedicated<br>network\]
   LN[Login node]
   Cnodes@{ shape: procs, label: "Compute nodes" }
   OOD[Open OnDemand]
   SD[SAFE Desktop]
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
   HNET --> WEB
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
   classDef my_computer stroke:orange
   class YOU,LN,Cnodes,OOD,SD my_computer
   classDef my_protocol stroke:blue
   class SSH,WEB my_protocol
   classDef my_green stroke:green,stroke-width:2px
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
```

## Multi-factor authentication (MFA)
There are two basic "factors" required to log into a computer, whether your
laptop or a remote UNIX cluster login node -- your username and a password.
{==JADE requires the use of an additional factor==}, a [one-time
password](../../access/ssh.md#one-time-passwords) (OTP) six digit code. 

The use of [SSH key pairs](../../access/ssh.md#ssh-keys) is not allowed.

### One Time Passwords
When you SSH into JHPCE, you will be prompted for a “Verification Code:” This is your cue to enter in a one-time password six digit code.

Programs like `Google Authenticator` and `Micrsoft Authenticator` generate one-time password codes (OTP). These are only good for a single use, whether you successfully log in or not. Typically they are used to generate a _stream_ of time-based OTPs, or TOTPs. These are only good for one minute, adding another layer of difficulty for someone trying to impersonate you.

These programs are usually used on smartphones, but there are programs available to create them on laptops and desktops. The key with using ANY OTP program is to get it from a trusted source. We will default to mentioning the `Google Authenticator`.

After you log into JHPCE for the first time, you should immediately configure your OTP program using a "secret" accessible to you on the cluster via the `auth_util` program. Instructions for doing that are found in the [orientation documents](https://docs.google.com/presentation/d/1elMSTUdKws7FLVFK7vVV_AErA4brNSPX/pub){:target="_blank"}.







## SSH Is The Primary Method
Access to the JHPCE cluster requires the use of SSH.

SSH stands for Secure SHell. SSH is actually a set of internet standard protocols. Programs implementing these protocols include both command line interface (CLI) tools and those with graphic user interfaces (GUI).  They all enable you to make secure, encrypted connections from one computer to the next.

[This document](../../access/ssh.md) provides more information on SSH.

## Multi-factor authentication (MFA)
There are two basic "factors" required to log into a computer, whether your
laptop or a remote UNIX cluster login node -- your username and a password.
{==JHPCE requires the use of an additional factor==}, either a [one-time
password](../../access/ssh.md#one-time-passwords) (OTP) six digit code, or the use of
[SSH key pairs](../../access/ssh.md#ssh-keys). 

### One Time Passwords
When you SSH into JHPCE, you will be prompted for a “Verification Code:” This is your cue to enter in a one-time password six digit code.

Programs like `Google Authenticator` and `Micrsoft Authenticator` generate one-time password codes (OTP). These are only good for a single use, whether you successfully log in or not. Typically they are used to generate a _stream_ of time-based OTPs, or TOTPs. These are only good for one minute, adding another layer of difficulty for someone trying to impersonate you.

These programs are usually used on smartphones, but there are programs available to create them on laptops and desktops. The key with using ANY OTP program is to get it from a trusted source. We will default to mentioning the `Google Authenticator`.

After you log into JHPCE for the first time, you should immediately configure your OTP program using a "secret" accessible to you on the cluster via the `auth_util` program. Instructions for doing that are found in the [orientation documents](https://docs.google.com/presentation/d/1elMSTUdKws7FLVFK7vVV_AErA4brNSPX/pub){:target="_blank"}.


## X11/The X Window System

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

More information about them including links to application forms can be found in [our page](../access/safe-safer-desktops.md).

## File Transfers

We have a transfer server {==jhpce-transfer01.jhsph.edu==} for file transfers into and out of the cluster. It is connected by a 40G Ethernet link to Hopkins networks.
This computer also offers a Globus Endpoint service (described
[here](globus-jade.md)) for transfers from personal computers and other institutions.

Transferring data _into or out of the cluster_ is documented [here](../../access/file-transfer.md).

The login nodes SHOULD NOT be used for file transfers into and out of the cluster beyond extremely trivial cases. Their connections are four times slower and they are relied upon by all of your peers.

Please use compute nodes for transfers _WITHIN the cluster_. For example, copying significant volumes of files from one file system to another, such as `/dcs05/a-place/` to `/dcs07/somewhere-else/`. Information about doing that can be found [here](../../files/copying-files.md)

