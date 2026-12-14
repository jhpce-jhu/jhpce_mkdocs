---
icon: material/eye
tags:
  - jade
  - transition
  - cms
title: Guide to differences between C-SUB and JADE for CMS users
---
# Guide to differences between C-SUB and JADE for CMS users
You will find working in JADE very similar to doing so in the C-SUB. The
operating system, modules such as SAS or STATA, and SLURM job scheduler are the same.

However, there are differences, and we attempt to identify them here.
Click on a topic to read more about it (and click again when finished to
close it). Three colors were used to indicate the likelihood of
that topic impacting the typical user.

{==Most items marked orange or red require only simple changes on your part,
or only apply to a subset of users.  The exception is embedded paths in text
files.  **We have created symbolic links in various locations to allow many
paths that were valid in the C-SUB to continue to work in JADE.** And we have
written a document about how to automate changing path strings where necessary.==}

## Resources for you

We are trying to create documentation to put in the JADE section of this web site
as quickly as we can. Please bear with us.  Because paths to files change in
JADE, there are multiple documents about that which attempt to present similar
information but in different layouts. Here are some key documents:

* This document contains vital information.
* Instructions on [changing existing text files](sed-tips-jade.md) to replace C-SUB-appropriate
paths with JADE-appropriate paths. (You can also use a text editor to do search
and replace operations, but that has to be done one file at a time.)
* [Summary of JADE paths & their purposes](../images/jade-path-summary-table.pdf) - one page PDF
chart. A reference document for all JADE users for the long run. Contains summary of what kind of data
is best for each location. Read this before the next document below.
* [Summary of path changes for CMS users](images/jade-path-summary-table-cms.pdf) - one page PDF chart. Side-by-side comparison of C-SUB & JADE. Mentions accommodations to hide most path changes. {==You will need to read
    this.==}
* [Text description of data locations](images/paths-csub-to-jade.pdf) what to use
them for, and specific changes C-SUB users need to make. Only describes paths. A
reference document. Was written first. Best description of why locations were
created.

<!-- ------------------------------------------------------------------------->
!!! tip "Color codes used for each topic"
    * red, danger - You must deal with/know about
    * orange, warning - You probably should know about
    * light blue, info - Less impactful changes

<!-- ------------------------------------------------------------------------->
??? tip "Please take note of these path element symbols"
    [](){#key-to-path-elements}

    In this document and others, we use the terms shown below when describing
    conventions about aspects of the cluster, such as the path to expect for
    this or that purpose.

    ***&lt;dua&gt;*** = for example, 59614 or 55548<br>
    ***&lt;cdua&gt;*** = for example, c59614 or c55548<br>
    ***&lt;comm&gt;*** = for example, cms or dbGap<br>
    ***&lt;comm_letter&gt;*** = for example, c or d<br>
    ***&lt;username&gt;*** = for example, c-jli89-10401<br>
    <br>
    E.g. `/transfer/in/<comm>/<cdua>/<username>/`<br>
         `/transfer/in/cms/c55548/c-jxu123-55548

<!-- ------------------------------------------------------------------------->
??? info "User Communities on JADE"
    [](){#cms-user-community}
    {==If you have been using the C-SUB, you are a member of the "CMS community" on JADE.==}

    There are three communities (so far) in JADE. Each one has a unique name
    and a single character equivalent. You will see both appear in cluster
    configuration, such as the first letter of a username (`c-jhedid-dua`), 
    in paths to files (`/transfer/in/cms/`) and in names of SLURM partitions
    (`c-shared`, `c-sas`).

    ```Shell
    Character       Name
    ----------      ---------- 
    c               cms
    d               dbGap
    s               sysadmin
    ```
<!-- ------------------------------------------------------------------------->
??? info "Unchanged: Usernames, verification codes, and passwords (except 10201)"
    [](){#cms-credentials-unchanged}

    {==Most C-SUB users will continue using their usernames, verification codes,
    and passwords with JADE.==}

    C-SUB users with 10201 in their usernames will switch to new 10401 accounts.
    For each such user, systems administrators will make a copy of the C-SUB
    10201 home directory and place it into the JADE 10401 home directory with
    the name `csub-homedir`.

    10401 users can then look through `csub-homedir`, move files out of it they want
    to keep, and then delete the rest if they want to save disk space. (Some
    directories like ~/.cache/ can contain large amounts of material.)
<!-- ------------------------------------------------------------------------->
??? danger "Login node"
{: aria-label="Login node" }
    [](){#login-node}
    {==You must change your settings or commands to use the JADE login server.==}

    JADE:   **jade01.jhsph.edu**<br>
    
    === "Windows users"
        If you are on a Windows system, you will need to create new MobaXterm SSH and SFTP "Sessions" for the jade01.jhsph.edu login node. There are notes for doing this on page 18 of the [C-SUB orientation](../../orient/images/latest-csub-orient.pdf), (though you would substitute **jade01.jhpce.edu** for jhpcecms01.jhsph.edu).
        
    === "Mac & Linux users"
        You will need to adjust your ssh and sftp commands to use **jade01.jhsph.edu** instead of jhpcecms01.jhsph.edu.
<!-- ------------------------------------------------------------------------->
??? danger "Paths have changed"
    [](){#paths-have-changed}
    {==A variety of paths have changed. Please review the details.==}

    The need to more carefully control data access in JADE, as well as
    reflection upon the design lessons learned from the C-SUB implementation, has
    resulted in a variety of path changes.  **We have created symbolic links in
    various locations to allow many (but not all) paths that were valid in the C-SUB
    to continue to work in JADE.**

    There are four things you might need to change in SLURM batch job
    scripts:<br>
    (1) paths involving data,<br>
    (2) paths involving your home directory,<br> 
    (2) SLURM partition names (i.e. "sas" to "c-sas" or "lau" to "c-lau"),
    [described here](#partition-names), <br>
    (4) optionally changing SLURM standard output and error paths [described here](#slurmout).

    {==We have a document explaining how to replace strings in files
    programmatically, on the command line, using [the sed
    utility](sed-tips-jade.md).==}

    When you need to modify existing files, such as SLURM batch job scripts, you
    can do it one at a time in a text editor. The value of learning some sed
    commands is that you can implement changes across many files at a time
    so they will work in JADE.

    [This
    document](images/jade-path-summary-table-cms.pdf) is a one page summary
    table comparing paths on the C-SUB and JADE. {==You will need to read
    this.==}

    [This
    document](../images/jade-path-summary-table.pdf) is a one page summary
    table describing JADE paths and what kinds of data they are best used for.

    [This document](images/paths-csub-to-jade.pdf) is longer, and provides details
    about each kind of data
    location available in JADE. It describes changes which impact CMS users and data
    moderators. The document you are reading now and the summary documents
    mentioned above probably replace the longer document. The longer document
    does include more text *explaining the motivation for creating each
    location.*


<!-- ------------------------------------------------------------------------->
??? info "Unix group changes"
    [](){#group-changes}
    {==This change should be invisible.==}

    Each C-SUB user has a 'primary' group and one or more 'secondary' groups.
    When users are migrated to JADE, we will change both primary & secondary
    group memberships. Your primary will become `j-c-users` and your secondary
    will match your account's DUA number, e.g. `j-c55548`.
<!-- ------------------------------------------------------------------------->
??? warning "SLURM partition name changes"
    [](){#partition-names}
    {==If your batch job scripts specified the name of the partition to use, you
    will need to modify them so they work on JADE.==}

    In C-SUB, the default partition was named "cms", the SAS one "sas", and a
    PI-specific private partition was named "lau".

    In JADE, each community now has its own default partition. The CMS default is
    named "c-shared". Also, "sas" was renamed to be "c-sas" and "lau" was
    renamed to be "c-lau".

    | C-SUB | JADE |
    | ----- | ---- |
    | cms | c-shared |
    | sas | c-sas |
    | lau | c-lau |

    If you do not specify a partition when submitting an interactive or batch
    job, then it is assigned to the cluster's default partition. Because the C-SUB
    contained very few SLURM partitions, we expect that very few batch jobs
    explicitly specified "cms".

    {==We have added a modification to your home directory to accommodate the change
    in the name of the CMS community's default partition.==} **The file
    `~/.slurm/defaults` contains a line specifying "c-shared" as the default.**

    The command `slurmpic -a` will show you all of the currently defined nodes
    and partition names. (`scontrol show node <node_name>` will show you all of
    the info about a particular node, and `scontrol show partition
    <partition_name>` will display the full partition definition.)

    We have a document explaining how to replace strings in documents using `sed`
    [here](sed-tips-jade.md).
<!-- ------------------------------------------------------------------------->
??? warning "Contents of ~/proposed/ directory are not automatically propagated"
    [](){#proposed-not-migrated}
    {==If you have active files in ~/proposed/ you will need to copy them to a new location.==}

    (The tilde character '~' is a special character in UNIX shells. It represents
    your home directory. Symbolic links are special "alias" files.)

    `~/proposed` -- In the C-SUB this was a directory. In JADE this is a
    symbolic link to the new location for this type of files.  (See the [Summary
    of path changes for CMS users](images/jade-path-summary-table-cms.pdf)
    document.)

    When your account is migrated to JADE, the original ~/proposed directory is renamed
    `~/proposed.csub` (you will not lose those files !) and a symbolic link is
    created which points to `/proposed/cms/<cdua>/<username>`.

    You can continue to use `~/proposed` as if it were a directory, in terms of copying files into it or listing it. {==If you have files being reviewed by data moderators, then you should cp them from `~/proposed.csub/` to `~/proposed/`.==}
<!-- ------------------------------------------------------------------------->
??? danger "Incoming/Outgoing files will not be copied from C-SUB to JADE"
    [](){#transfer-files-not-migrated}
    {==Files found in /cms01/incoming/ and /cms01/outgoing/ are not going to be
    copied over to JADE.==}

    Please copy any of them that you want to keep into your
    home directory before your group is migrated from the C-SUB to JADE.
<!-- ------------------------------------------------------------------------->
??? info "~/slurmout/ - a place for your transient SLURM output files"
    [](){#slurmout}
    JADE home directories are equipped with a ~/slurmout/ subdirectory. You can
    choose to use this or ignore or delete it. The motivation for creating it is
    that using it allows you to look in one place for all output files.

    By default, SLURM will create a file for each job containing its output,
    named "slurm-<jobID>.out" *in the directory from which the job was
    submitted.*  That file contains both the "standard output" and the "standard
    error" content.  You can change the default behavior using the following 
    `#SBATCH` directives in your job script or command-line options when 
    submitting jobs: `--output=<filename_pattern>` and, if you want to break out
    output from error, `--error=<filename_pattern>`.

    You may want your output/error files to appear next to the data files, as a
    form of documentation. But you have to have write ability on the enclosing
    directory, and you may also view these files as transient. The `~/slurmout/`
    directory might be useful to you, at least for some jobs.
    You can specify your choices in three places, in ascending priority: 

    1. ~/.slurm/defaults -- with a line like:
      `sbatch:*:output=~/slurmout/%j.out` (%j is replaced with the jobID)
    2. in a batch script -- using `#SBATCH --output=<filename_pattern>`
    3. on the command line -- as mentioned above

<!-- ------------------------------------------------------------------------->
??? danger "SFTP data transfers - path changes"
{: aria-label="SFTP changes" }
    [](){#sftp-changes}
    {==JADE uses the same TCP/IP networking ports as were used on the C-SUB:==}<br><br>
    Data going **into** the cluster: **22011**<br>
    Data coming **out of** the cluster: **22027**

    JADE uses different paths to store this kind of data. 
    We cannot create symbolic links to hide this change.

    C-SUB

        Incoming   /cms01/incoming/<username>
        Outgoing   /cms01/outgoing/<username>

    JADE

        Incoming   /users/cms/<cdua>/<username> (your home directory)
        Outgoing   /transfer/out/cms/<cdua>/<username>

        Example:
        Incoming   /users/cms/c55548/c-jxu123-55548
        Outgoing   /transfer/out/cms/c55548/c-jxu123-55548

    **There are two ways you work with these new paths - when inside an SFTP
    transaction and when you are accessing files in the operating system.**
    Click on each tab below to learn more.

    === "During SFTP"
        When you connect with SFTP to JADE, the SFTP server program places you
        inside the directory appropriate for your community. You can only see
        files below that point.

        So you "start from" either `/users/cms/<cdua>/<username>` or `/transfer/out/cms/`

        ** When pulling files out of JADE, to reach your own files, you need to cd into your group's directory (it is named with a leading 'c' character followed by your DUA number), then into your own personal directory. **

        For example: `cd c55548/c-jxu123-55548`

        If you use the MobaXterm SFTP program, there is a place in the session's
        settings where you can specify your directory. If you configure that
        once, you will automatically "land" in your final destination without
        having to issue any cd commands every time.

    === "While in the operating system"
        After you transfer files into JADE, you will look for them wherever you chose to put them. You could have put them in your home directory or you might have changed directory and placed them somewhere else. This is true whether using your shell prompt or a graphic interface, such
	as the file manager `thunar`.
        
        {==On the C-SUB, you used `/cms01/incoming/<username>`<br>
        On JADE, you use any directory where you had write ability. ==}

<!-- ------------------------------------------------------------------------->
??? danger "Data moderation process - differs only for moderators"
    [](){#moderation-process}

    {==Users do not need to change their procedure==}<br>
    {==The data moderation (DM) team needs to use two new paths - where you find
    proposed files and where you put them after approving them.==}
    
    We cannot create symbolic links to hide this change.
    
    Data moderators: After you have reviewed the files users have proposed for
    egress, you copy those files into the user-specific directory where they can
    access them from outside.

    On the C-SUB, you {==found user files to review in==} `/users/<dua>/<username>/proposed/`<br>
    On JADE, you will find user files to review in `/proposed/cms/<cdua>/<username>/`<br>


    On the C-SUB, you {==placed approved files into==} `/cms01/outgoing/<username>/`<br>
    On JADE, you will use `/transfer/out/cms/<cdua>/<username>/`<br>

    {==The data moderation process:==}

    1. Users create their files
    1. Users copy the ones that they want to export out of JADE to a proposed
    directory in their home directory, as they did before. However, in JADE we
    have replaced that actual directory with a symbolic link pointing to the
    actual location: `/proposed/cms/<cdua>/<username>/` Users can just work within
    `~/proposed/` as long as they don’t delete the link.  (DM reviewers cannot use
    the “proposed” symbolic links, e.g. they cannot say “cd ~c-tbrow261-55548/proposed”.
    They cannot do that because, in JADE, home directories are unreadable by anyone
    except the user. Which is the way it should be.)
    1. Users contact DM reviewer team asking for review
    1. DM reviewer (who is a member of the `j-c10401` group) changes directory to the
    "/proposed" directory for that user, and does what they do. 
    1. DM reviewer copies the approved files to `/transfer/out/cms/<cdua>/<username>/`
    1. DM reviewer notifies user
    1. User, from outside of JADE, `sftp -P 22027 <username>@jade01.jhsph.edu`
    1. User issues command “cd <cdua>/<username>” and “get file1”
    1. User quits sftp session.
    1. Files older than 30 days are automatically deleted from `/transfer/out/cms/<cdua>/<username>/`
    1. It is up to users to clean up their `~/proposed/` files.

<!-- ------------------------------------------------------------------------->
??? info "Mailing lists"
    [](){#mailing-lists}
    {==The mailing list to reach all CMS users in a cluster has changed.==}

    C-SUB: c-sub-users@lists.jh.edu<br>
    JADE: jade-cms-users@lists.jh.edu

    This is a moderated list. CMS users are also members of the jhpceuser@lists.jh.edu mailing list.

<!-- ------------------------------------------------------------------------->
??? info "Operating system has been updated"
    [](){#os-updated}
    {==This change should be invisible. But you may run into version dependencies.==}

    Both clusters use the Rocky 9.x operating system. The C-SUB uses 9.4 while
    JADE uses 9.6.  The Rocky OS is designed to be stable, so dot releases
    (e.g. .4 to .6) within major releases (e.g. 8.x vs 9.x) add mainly bug
    fixes. However, they also incorporate some upgrades to components, such as
    Python going from 3.9.18 to 3.9.21.

    Please notify the systems administration team at bitsupport@lists.jh.edu of
    issues you find of this type. We will seek workarounds and be better able to
    help others. Thanks.

??? info "LibreOffice program names have changed"
    {==Program names have changed slightly; a much newer version is installed.==}

    The graphic user interface [LibreOffice](https://www.libreoffice.org) is a 
    free, open-source office suite.  JADE is using a much newer version than the C-SUB.  

    Many LibreOffice programs have a single letter prefix. In C-SUB that was 'o'
    while in JADE it has changed to be 's'.

    "ooffice" is now "soffice", "ocalc" is now "scalc", etc.

    These LibreOffice programs are found in the /user/local/bin/ directory
    (which is in your default PATH). You can see a list of them with the
    command<br>
    `ls -l /usr/local/bin/ | grep -i libre`
<!-- ------------------------------------------------------------------------->
??? warning "Compute node names have changed"
    [](){#compute-node-names}
    {==If your batch job scripts specify the name of one or more compute nodes 
    to use, you will need to modify them so they work on JADE.==}

    Compute nodes in C-SUB had the prefix "compute-" and a suffix in the range
    132 to 139.
    
    Compute nodes in JADE have the prefix **"jcompute-"** and a suffix in the range
    032 and higher.

    There is a direct mapping of C-SUB compute-132 to JADE jcompute-032, etc.
    To convert, add a "j" and change the leading "1" to "0".

