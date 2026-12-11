---
tags:
  - in-progress
title: Running R in JHPCE clusters
---  
# Running R in JHPCE

## R and Friends Basics

There are a number of ways to run R on the JHPCE clusters:

-  A text-based version of R, which is available via a [module](https://jhpce.jhu.edu/sw/modules) called `conda_R`.
-  You can run `rstudio` over the X11 Windows graphic interface.
-  You can run the `RStudio Server` integrated development environment (IDE) through an ssh tunnel. 
-  You can run `RStudio Server` in a web browser through one of our web portals (the JHPCE Web Application Server [https://jhpce-app02.jhsph.edu](https://jhpce-app02.jhsph.edu) or the JADE Open OnDemand server [https://jade-ondemand01.jhsph.edu](https://jade-ondemand01.jhsph.edu).

!!! Caution
    - {==Our command line R program is not a 'clean' default compiled R program.==} It is a customized version, which is only available when you load the `conda_R` [module](https://jhpce.jhu.edu/sw/modules).
    - If you need a clean copy of raw `R`, you will need to compile it yourself.
    - `conda_R` was built by a community member with many frequently-used packages loaded, so that users don't need to find or build those themselves. They took care to include packages which are compatible with others in terms of version numbers.
    - We have other R-related modules which may or may not include the same version of R or the packages found in `conda_R`.
    - There are multiple versions of all of these modules available. You may need to use one that is not the current default (meaning you need to specify the version that is loaded, such as this command which loads an older version `module load conda_R/4.3`).
    
## Getting help with conda_R module issues
JHPCE maintains two mailing lists for those seeking assistance. `bitsupport@lists.jh.edu` is the primary place to ask questions or make requests of systems administrators. However, more complex issues with topics like R programming when using `conda_R` are best sent instead to `bithelp@lists.jh.edu` -- that email traffic is watched by the maintainers who have contributed module packages.

<!--
20261208 JRT commented out this paragraph b/c he (1) suspects that the latest class scripts for the jhpce cluster haven't been sync'd to the named directory and (2) the C-SUB is retired & he probably made changes to C-SUB files when creating new JADE
accounts.

There is a copy of the latest set of those in the directory /jhpce/shared/jhpce/class-scripts/.  We have one set for users of the main cluster and a second for users of the C-SUB.  You can copy the latest files into your home directory with this command, replacing "*clustername*" with either "jhpce" or "c-sub"
`rsync -av /jhpce/shared/jhpce/slurm/class-scripts/clustername/ $HOME/class-scripts/`
For that rsync command to work correctly, there needs to be a trailing slash on the path to the originals of the class-scripts.
-->

## Ways to run R on JHPCE

### Using the text-based version of R

There are 2 ways to make use of the text-based version of R on the cluster.  You can either run R interactively, and enter your R code at the R prompt, or you can submit an non-interactive batch program that uses R.

#### Running R Interactively

```console
[test@login31 ~]$ srun --pty bash
srun: job 3176550 queued and waiting for resources
srun: job 3176550 has been allocated resources
[test@compute-152 ~]$ module load conda_R
Loading conda_R/4.3.x
(4.3.x)[test@compute-152 ~]$ module list

Currently Loaded Modules:
  1) JHPCE_ROCKY9_DEFAULT_ENV   2) JHPCE_tools/3.0   3) conda/3-23.3.1   4) conda_R/4.3.x

(4.3.x)[test@compute-152 ~]$ R

R version 4.3.2 Patched (2024-02-08 r85876) -- "Eye Holes"
Copyright (C) 2024 The R Foundation for Statistical Computing
Platform: x86_64-conda-linux-gnu (64-bit)
...
Type 'demo()' for some demos, 'help()' for on-line help, or
'help.start()' for an HTML browser interface to help.
Type 'q()' to quit R.
...
> 
```

#### Running R in batch mode

During new user orientation, participants are shown a number of example files stored in a `$HOME/class-scripts` directory copied into new account home directories.

In `$HOME/class-scripts/R-demo` there is an example of submitting an R job on the cluster.  Please note that there are two required files here: a SLURM batch job script and an R program file. Here is an example of creating & running a simple R batch job.

1. Write your R source in a file with .r extension (e.g. plot1.r). Here is what the example file looks like:

```console
[test@login31 R-demo]$ cat plot1.r
# Set output file name
pdf("plot1-R-results.pdf")

# Define 2 vectors
cars <- c(1, 3, 6, 4, 9)
trucks <- c(2, 5, 4, 5, 12)

# Graph cars using a y axis that ranges from 0 to 12
plot(cars, type="o", col="blue", ylim=c(0,12))

# Graph trucks with red dashed line and square points
lines(trucks, type="o", pch=22, lty=2, col="red")

# Create a title with a red, bold/italic font
title(main="Autos", col.main="red", font.main=4)
```

2. Write a batch job script (e.g. `plot1.sh`)

```console
[test@login31 R-demo]$ cat plot1.sh 
#!/bin/bash

#SBATCH --mem=2G
#SBATCH --time=2:00

module load conda_R
R CMD BATCH plot1.r
```

3. Submit your R job
```console
[test@login31 ~]$ sbatch plot1.sh 
Submitted batch job 3177833
```

4. Monitor the job status
```console
[test@login31 ~]$ squeue --me
             JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)
           3177833    shared plot1.sh    test  R       0:03      1 compute-095
```

5. When the job is finished, the output files are (by default, unless you have used a SLURm directive like `--output`) created in same directory as you were located when you submitted the batch job. In this example, that is your home directory.
```console
-rw-r--r--    1 test test        22 Mar 13 16:29  slurm-3177833.out
-rw-r--r--    1 test test      4988 Mar 13 16:29  plot1-R-results.pdf
```

6. Look at the result file, `plot1-R-results.pdf`; you can use `xpdf` to view it if you have set X11 forwarding when logging in (see below).
   Otherwise, you need download the file to your local machine to view it.
```console
[test@login31 ~]$ xpdf plot1-R-results.pdf
```

### Running the X11 version of RStudio

!!! Note "Note"
    In order to run the X11 version of Rstudio, you need to have X11 support configured on your computer.
    - For Windows, MobaXterm has an X server built into it and SSH Sessions by default enable X11.
    - For Mac, you need to have the `XQuartz` program installed (which requires a reboot, so plan accordingly), and you need to add the "-X" option to ssh on the `Terminal.app` command line:  
    ```console
    ssh -X yourusername@jhpce01.jhsph.edu
    ```
    - See more detailed info on X11 [here](../access/x11.md)

If you prefer the graphical version of R, you can the X11 version of Rstudio. Here is an example of running the X11 version of Rstudio:
```console
[test@login31 ~]$ srun --mem 10G --x11 --pty bash
srun: job 3244190 queued and waiting for resources
srun: job 3244190 has been allocated resources
[test@compute-097 ~]$ module load R
Loading R/4.3
(4.3)[test@compute-097 ~]$ module load rstudio
(4.3)[test@compute-097 ~]$ rstudio
```

When you run rstudio, you should see the familiar graphical Rstudio interface come up.

#### Resetting the Rstudio environment

We have occasionally seen cases where Rstudio will fail to launch.  This can occur when the Rstudio environment either gets to large for your session to handle, or the environment becomes inconsistent in some way. There are 2 approaches to resolving this.

1.) You can request more RAM for your session.  We recommend 10G to start with, but the size of your data files will determine how much you actually need. SLURM interactive and batch jobs will die if you use more memory than you specified.
```console
[test@login31 ~]$ srun --mem 20G --x11 --pty bash
srun: job 3244191 queued and waiting for resources
srun: job 3244191 has been allocated resources
[test@compute-143 ~]$ module load R
Loading R/4.3
(4.3)[test@compute-143 ~]$ module load rstudio
(4.3)[test@compute-143 ~]$ rstudio
```
2.) You may need to remove, or rename, the Rstudio environment and cache directories, because their files are corrupted or too large, or something else.  That will cause Rstudio to start running with a clean slate. Consider renaming if you want to preserve accumulated settings and session info. This example uses the conservative approach of preserving your files:

```console
[test@login31 ~]$ srun --mem 20G --x11 --pty bash
srun: job 3244192 queued and waiting for resources
srun: job 3244192 has been allocated resources
[test@compute-065 ~]$ module load R
Loading R/4.3
(4.3)[test@compute-065 ~]$ module load rstudio
(4.3)[test@compute-065 ~]$ mv ~/.local/share/rstudio ~/.local/share/rstudio-backup
(4.3)[test@compute-065 ~]$ mv ~/.config/rstudio ~/.config/rstudio-backup
(4.3)[test@compute-065 ~]$ rstudio
```

If this resolves the issue, you can remove the ~/.local/share/rstudio-backup and ~/.config/rstudio-backup directories.

### Running RStudio Server via web portal - JHPCE cluster

You can run `RStudio Server` via the [JHPCE Application Portal](https://jhpce-app02.jhsph.edu/) by logging in with your JHED ID and JHED password ({==not your JHPCE account credentials==}). You must have a valid JHED account and connect from a Hopkins network (which includes the VPN).
Please see [our page](../portal/web-apps.md) about using the JHPCE Web Portal.

### Running RStudio Server via Open OnDemand web portal - JADE cluster

You can run `RStudio Server` via the JADE Open OnDemand server [https://jade-ondemand01.jhsph.edu](https://jade-ondemand01.jhsph.edu). On this server you log in with your JADE account credentials, but must connect from a Hopkins network (which includes the VPN).

!!! Warning "Correctly quitting the application"
    Closing the RStudio application or the browser tab {==does not end the HPC job==}. ⁠ To properly terminate the session and release compute resources, you must manually delete the job _through the Open OnDemand interface_. Otherwise the job will keep running until it reaches the wall-time limit, costing your group money and preventing other jobs from using your allocated resources.
    
    Follow these steps to end your session:
    1. **Quit the RStudio Session:** Inside the RStudio interface, go to the File menu and select `Quit Session...` (or click the power/stop icon). This closes the application but keeps the job running. 
    2. **Delete the Interactive Session:** Return to the Open OnDemand dashboard and click on the My Interactive Sessions tab. Find your running RStudio job and click the red Delete (or Cancel) button.

### Running RStudio Server via a script - JHPCE cluster
<!--
We create a short anchor tag name to use instead of all of the text in the section name:
-->
[](){#rstudioserverscript}
<!--
Depending on which cluster you are using, run one of the following two scripts after starting an interactive session and landing on a compute node. (The discussion below assumes that you are on the jhpce cluster.) 

- jhpce-rstudio-server
- csub-rstudio-server
-->

RStudio Server is a web based environment for developing R programs.  On the JHPCE cluster we have put together a script called `jhpce-rstudio-server` which will allow you to run your own personal copy of RStudio Server on a compute node and access it from a browser on your laptop or desktop.

When the `jhpce-rstudio-server` program is run, it starts an instance of the RStudio Server web server within a `Singularity` image _on a unique port number_, and then provides instructions for setting up an _ssh tunnel_ to allow you to access your instance of the RStudio Server running on a compute node from your local system. The tunnel allows your connection to traverse the cluster's login node.

The need to work with the SSH tunnel is what makes this task more complicated than running other X11 applications.

At a high level, the steps are:

1. logging into the cluster (using a specific ssh option),
2. launching an interactive SLURM job to a compute node (allocating enough memory & CPU cores to be able to accommodate the data you are about to process),
3. running the `jhpce-rstudio-server` script.
4. The script will tell you the name of the compute node that SLURM allocated to your job, and the remote web server's TCP/IP port number that is listening on that node for your connection.
5. You use that info to add a tunnel to the ssh session.
6. You enter into your browser a URL which will traverse the tunnel.
7. You do your research.
8. Finally you quit the script.

!!! Caution
    - The unique TCP/IP port number used is based on the `uid` number of your account. You cannot run two sessions in parallel.
    - You will need to add a tunnel to your _existing_ ssh session to the JHPCE cluster, and know how to work with the tunnel.
    - The latter depends on the program you use to make the SSH connection (for example the command line (aka CLI) versus a GUI program like MobaXterm).
    - We have a number of versions of the script -- you might need to use an older one because of R version issues. (Run this command to change directory so you can inspect those other scripts: cd `which jhpce-rstudio-server`)

#### SSH CLI: For Mac or Linux computers:
[](){#rstudioserverscript-cli}

Tunnels (aka 'local forwards') are added to existing connections by telling the SSH program to pause sending your keystrokes to the remote computer and go to an `ssh>` prompt. This is done by using a specific key combination, which is an _SSH escape sequence_.

That _sequence does not work_ in more recent versions of OpenSSH, (such as found in macOS 15.7 and later) and in the Windows Powershell _unless_ your original login into the cluster included the specific option `-o EnableEscapeCommandline=yes`. (You can add `EnableEscapeCommandline yes` to your `~/.ssh/config` (inside a `Host` stanza) on your computer so it is always on.)

To add this tunnel, first type `~C` (while holding down SHIFT, press “~” then “C”  ++tilde+shift+c++).  This escape sequence takes you to the  “ssh>” prompt.  There you activate the tunnel by typing  `-L XXX:compute-YYY:XXX`.  This will allow your laptop/desktop to access the compute node compute-YYY on port XXX (fill in your particular specifics).

When you have finished your work, you tell the `jhpce-rstudio-server` script to end by entering ++control+c++.

!!! tip "The capitalization of the letter c"
    The letter 'c' is capitalized when used in an ssh escape sequence, but not when sending signal sequences.
    In the UNIX command line, such as `Terminal.app` on a Mac, you send "interrupt signals" to a running "foreground" program using the key combination ++control+c++ This is historically written as `^C` or `CTRL-C` (or `CONTROL-C` etc).  {==Note that you DO NOT actually use the SHIFT key to capitalize the C.==}
    The way it is written is misleading. It is simply a historical convention dating back to the time when computer keyboards and software *only used capitalized letters*.  However this `^C` is the way it has been written for decades, and we will do so. You will see this notation in web pages and web search results.

#### SSH in a GUI: For the Windows MobaXterm or other such programs:
[](){#rstudioserverscript-gui}

If you connected to the JHPCE cluster with MobaXterm from a Windows-based system or SAFE desktop, you should ignore the first step used on command lines (entering `~C` and adding the local tunnel). 

Instead, you will need to  add a tunnel from MobaXterm. Other GUI SSH programs will have their own way (or not support tunneling).

Before setting up the tunnel you may find it helpful to set up an SSH key using the steps at [this page about ssh](../access/ssh.md#ssh-keys)   While not a requirement, this will eliminate the need to login using your password and Google Verification Code.  Note that if you are setting up the tunnel for the C-SUB, you will not be able to use SSH keys due to the enhanced security of the C-SUB.

To start, click on the “Tunneling” icon at the top of MobaXterm, and you should see the window below:

![MobaXterm screenshot](images/Screen-Shot-2019-05-28-at-4.05.48-PM-3.png)

Click on “New SSH Tunnel”, and you should see:

![SSH tunnel diagram](images/Screen-Shot-2019-05-29-at-11.48.46-AM.png)

Enter the following in the window:

*   For “Forwarded Port”, enter the port number displayed (this is 12345 in the example)
*   For “Remote Server”, enter the compute node (compute-012 in the example)
*   For “Remote Port”, enter the port number (12345 in the example)
*   For “SSH Server”, enter “jhpce01.jhsph.edu” or “jhpce03.jhsph.edu” (whichever one you logged into).
*   For “SSH Login”, enter your JHPCE cluster login name (jdoe1 in the example)
*   For “SSH Port”, enter “22”

Then click “Save”, and you’ll be take back to the “MobaSSHTunnel” screen with your new tunnel displayed.

![screenshot listing newly created SSH tunnel](images/Screen-Shot-2019-05-28-at-4.08.55-PM.png)

Next, click on the yellow “Key” icon  [![key icon from mobaXterm](images/yellow_key.png)](images/yellow_key.png) and browse to the location of your private key (the “.ppk” file).  Now start your tunnel by clicking on the Green triangle icon[![triangle icon from mobaXterm](images/green_triangle.png)](images/green_triangle.png) in the “Start/Stop” column.

Now that the tunnel is established, you can then access RStudio Server from your laptop/desktop by using a web browser, and connecting to the url, **http://localhost:XXXXX** .  Once connected you will be prompted for your login and password, and you will need to enter you your JHPCE login and password at this point.

![RStudio username and password prompt](images/Screen-Shot-2019-05-28-at-3.01.05-PM.png)

Once you enter your login and password, you should see Rstudio running in your browser.

![RStudio web browser session example screenshot](images/Screen-Shot-2019-05-28-at-3.02.11-PM-1.png)


#### Shutting down the RStudio Server
[](){#rstudioscript-quitting}
When you have finished using Rstudio Server, you should close the browser tab or window that you are using to run RStudio Server, and then return to the ssh session where you ran the “jhpce-rstudio-server” command.

To quit the RStudio Server, type “^C” ++control+c++.

You will then be given a few additional steps to run to deactivate the port forward. As with the establishment of the tunnel, these steps are for MacOS and Linux based desktops/laptops.  You will again be prompted to type “~C”, and then enter “-KL XXXXX” at the “ssh>” prompt to stop the forwarding (NOTE: you’ll need to hit <enter> once before typing “~C”).  The session should look similar to:

```console title="Rstudio Server Example"
$ srun --pty --x11 --mem=10G bash
Last login: Wed May 1 17:02:29 2019 from login31.cm.cluster
Loading conda_R/3.5.x
[compute-012 /users/jdoe1] $ jhpce-rstudio-server
------------
1) Establish your SSH tunnel.
* Windows users see: https://jhpce.jhu.edu/sw/rstudio-server/
* Mac or Linux Desktop users, please type:
~C
-L 12345:compute-012:12345

2) From the browser running on your local system or SAFE desktop, go to:

  http://localhost:12345

3) When prompted for Username, enter your JHPCE ID:  jdoe1
4) When prompted for Password, enter your JHPCE password.

When you are finished using RStudio Server, type <CTRL>-C

~C
ssh> -L 12345:compute-012:12345
Forwarding port.

****Cleaning up...
------------
Now type:
~C
-KL 41354

[compute-012 /users/jdoe1] $
[compute-012 /users/jdoe1] $**~C**
ssh> **-KL 12345**
Canceled forwarding.
[compute-012 /users/jdoe1] $ exit
[login31 /users/jdoe1] $ exit
```

## R on JHPCE - Common Considerations

### Installing R Packages

In all cases, there are a number of R packages preinstalled in each of the R environments.

When running the text based version of R or the X11 based version of R, you will be making use of
one of the R modules. This module is named conda_R and is managed by Dr. Kasper Hansen in the
Biostatistics department in the BSPH.  Dr. Hansen preloads a 

You can see the various version of the conda_R packages that are available (as of April 2025)
with the "module avail conda_R" command. 

```console
[mmill116@compute-112 ~]$ module avail conda_R

--------------------- /jhpce/shared/community/modulefiles ----------------------
   conda_R/devel    conda_R/4.3.x    conda_R/4.4.x
   conda_R/test     conda_R/4.3      conda_R/4.4   (D)

```

Dr. Kasper Hansen preinstalls a ton of R packages in these R modules.  If you find that you need to
install your own modules, you can also install your own R packages to your home directory.  By
default, these packages will be installed in the the R directory in your home directory.

```R
[mmill116@jhpce01 ~]$ srun --pty --X11 bash
[mmill116@compute-112 ~]$ module load conda_R
(/jhpce/shared/community/core/conda_R/4.4) [mmill116@compute-112 ~]$ R
R version 4.4.0 Patched (2024-05-22 r86590) -- "Puppy Cup"
Copyright (C) 2024 The R Foundation for Statistical Computing
. . .
> install.packages("sf")
> library('sf')
> q()
(/jhpce/shared/community/core/conda_R/4.4) [mmill116@compute-112 ~]$ ls -la R/4.4
total 61
drwxr-xr-x  4 mmill116 mmi  4 Apr 10 10:58 .
drwxr-xr-x 19 mmill116 mmi 20 May 15  2024 ..
drwxr-xr-x 19 mmill116 mmi 25 Apr 10 10:58 sf

```
The same directory is used for both the text-based version of R and the X11 version of Rstudio, since they rely on the same "conda_R" packages.

However for the RStudio Server options mentioned above the R version will be contained in the
singularity used to run RStudio Server.  So, any R packages that were installed under the
conda_R will need to be reinstalled under the RStudio Server environment.  Any R packages you
install will be installed in the directory $HOME/R/packages/singularity-R$VERSION.

In all of the above cases, when you change the version of R that you are using, you will need
to reinstall any R packages.

When installing R packages from source with compiled programs, you can add custom compiler flags in ~/.R/Makevars. Adding optimization flags may provide a boost in performance for some packages. 
```console
STDFLAGS = -O2 -pipe -Wall 
```
We have a wide variety of CPU architecture across the cluster, so you probably don't want to add to STDFLAGS `-march=` and `-mtune=` arguments.

### Positron - From Lieber

If you would like to use Positron on the JHPCE cluster, please refer to the
documentation that the Lieber group has put together at this
[Google Doc]( https://docs.google.com/document/d/1lGbZfl-FjrzQXnVsJKIEMTN8ecnFNzE0M0zKFNnVCCA/edit?tab=t.0#heading=h.vw66t5j2xvrq)

The Lieber group has also put together a [Youtube Video]( https://www.youtube.com/watch?v=CnmaJG8VPp8&list=PLNNI62fcZPdB3G8Nl87gUlAQTEe2EH5K4&index=20)
which goes through the Positron setup.

### Installing your own R 

If you find that you have a specific need in R that is not available in our current offerings, you can compile your own
instance of R in your home directory. We don't have a guide for doing this, but if you are
at this point, you probably have compiled R before, and know what specific settings and customizations you need, and know what you're doing more than we do :-)
Here is one example from the [Iowa Biostat Site](https://iowabiostat.github.io/hpc/12.html)


## From Lieber - Working with SLURM via R and slurmjobs 
[](){#rstudioscript-lieber}

The Lieber group has put together some tools for working with R on the JHPCE cluster

[slurmjobs](http://research.libd.org/slurmjobs/articles/slurmjobs.html#basics) provides helper functions for interacting with SLURM-managed high-performance-computing environments from R. It includes functions for creating submittable jobs (including array jobs), monitoring partitions, and extracting info about running or complete jobs.

R is an open-source statistical environment which can be easily modified to enhance its functionality via packages. 

slurmjobs is a R package available via the [Bioconductor](http://bioconductor.org/) repository for packages. R can be installed on any operating system from [CRAN](https://cran.r-project.org/) after which you can install slurmjobs 

For more information about slurmjobs, see

[http://research.libd.org/slurmjobs/articles/slurmjobs.html](http://research.libd.org/slurmjobs/articles/slurmjobs.html#basics)

For Windows desktops/laptops, you should also use “^C” to terminate the RStudio Server, but to stop the tunnel you will need to return to the MobaSSHTunnel screen, and use the “Stop” icon  in the Start/Stop column.  You can keep this tunnel configuration in MobaSSHTunnel, and reuse it the next time you run RStudio Server, however you will need to edit the tunnel configuration and change the “Remote Server” to match the compute node you are running on.

### FAQs/Comments

Q) Why did you do this?  R works just fine for me on the cluster!

A) On the JHPCE cluster we have historically had several ways to run R programs.  Often  people will use the text-based version of R to run programs, and that works well for a lot of people.  Some people prefer to work in a graphical environment, so we also have the X11-based “RStudio” available on the cluster, which is great, except that on a slower network connection, this can get quite laggy.  The web based RStudio Server provides the same graphical version available in RStudio, but over a much lighter network protocol than the X11-based RStudio, so it is much faster and more responsive to use.

Q) Why not just set up a dedicated web server to run RStudio Server like I had back at ZZZZ?

A) RStudio Server does not play well with clusters.  For us to run a dedicated RStudio Server server, we would need to purchase a fairly large system with lots of RAM and CPU power.  This was considered, but in the end was deemed cost prohibitive, and it didn’t allow the use of the JHPCE clusters' distributed resources to run R programs.  This solution allows the nice web-based RStudio Server to be used, while making use of the existing CPU and RAM resources available on the cluster.

Q) My program can’t run because it needs XXX package!

A) The R that is run within the RStudio Server is completely separate  from the default version of R that is used on the JHPCE cluster, therefore you may need to install packages using the install.packages() function, or through the RStudio Server GUI .

Q) I forgot to cleanly disconnect from the RStudio Server/My session got disconnected.

A) This should be fine.  Your interactive srun session will eventually time out and will kill the RStudio Server that was running.  You may get warning messages about ports being in use – if so, please wait a few minutes and try again.

Q) When I try to add the port forward, I get an error message about “Port is in use”.  How do I fix this?

A) You can only run one instance of RStudio Server. You likely have another SSH session running that has the port forward lingering.  If you had been using RStudio Server in another SSH session, you will need to either need to log out of that ssh session, or run the “~C” “-KL XXXXX” command to tear down the port forward.

If you have any questions  about using RStudio Server, please feel free to email us at bitsupport.
