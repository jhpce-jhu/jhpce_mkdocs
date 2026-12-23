## Currently Install Module on JHPCE and JADE
```console

---------------------------------------------------- /jhpce/shared/jhpce/modulefiles ----------------------------------------------------
   DMFold/1.2                      cuda/12.1.1                jhuacg/14.0.1             quarto/1.10.18
   JADE_ROCKY9_DEFAULT_ENV         dcmtk/3.6.7                jrt-test                  rclone/1.69.1
   JHPCE_ROCKY9_DEFAULT_ENV (L)    encfs/1.9.5                julia/1.9.2        (D)    reportseff/2.3.2
   JHPCE_tools/3.0          (L)    ffmpeg/6.0                 julia/1.10.5              rstudio/2023.06.1
   R_test/4.3.2                    freesurfer/7.4.1           julia/1.11.1              rstudio/2024.04.2  (D)
   afni/23.3.09                    fresh/0.1.55               kakoune/2023-08-05        rstudio/2025.05.1
   alphafold/2.3.1          (D)    fsl/6.0.6.5                latex/20240117            rstudio/2026.08.2
   alphafold/3.0.0                 gcc/9.5.0                  matlab/R2023a             ruby/3.1.2
   anaconda/2023.03         (D)    gcc/13.1.0          (D)    matlab/R2023b             rust/1.76.0
   anaconda/2024.10                gdal/3.6.0                 matlab/R2025a      (D)    sas/9.0
   apptainer/1.5.3                 gh/2.46.0                  mpc/1.3.1                 sas/9.4            (D)
   aws/2.12.7                      ghostscript/10.02.1        mpfr/4.2.0                shapeit/5.1.1
   azcopy/10.24.0                  glpk/5.0                   node/24.11                singularity/3.11.4
   bcl2fastq/2.17.1                gmp/6.2.1                  ollama/0.30.8             singularity/4.5.1  (D)
   blast/2.16.0                    go/20.6             (D)    python/3.9.14      (D)    sra-toolkit/3.1.1
   bowtie/2.5.1                    go/22.1                    python/3.10.13            stata/17
   claude/24.11                    go/23.1                    python/3.11.8             tesseract/5.5.1
   code-server/4.112.0             go/26.1                    python/3.12.12            tex/20240117
   codex/24.11                     gurobi/11.0.3              python/3.13.4             texstudio/4.8.7
   conda/3-23.3.1-testing          gurobi/12.0.3       (D)    python/3.14.6             wine/7.11
   conda/3-23.3.1                  helix/23.10.0              python2/2.7.9      (D)
   conda/3-24.3.0           (D)    java/19             (D)    python2/2.7.18

-------------------------------------------------- /jhpce/shared/community/modulefiles --------------------------------------------------
   R/4.3              conda_R/devel    conda_R/4.3.x    conda_R/4.4.x        conda_R/4.5.x    conda_R/4.6.x
   bedtools/2.31.0    conda_R/test     conda_R/4.3      conda_R/4.4   (D)    conda_R/4.5      conda_R/4.6

---------------------------------------------------- /jhpce/shared/libd/modulefiles -----------------------------------------------------
   PRSice/2.2.13                cibersortx/04_04_2020         nda-tools/0.2.27           samui/1.0.1
   Salmon/1.2.1                 dissect/dc45940c              nda-tools/0.3.0            samui/1.1.0        (D)
   Salmon/1.10.1         (D)    fastqc/0.11.8                 nda-tools/0.5.0            spaceranger/2.1.0
   ai-singbox/0.5.0-dev         fastqc/0.12.1          (D)    nda-tools/0.6.0            spaceranger/3.0.0
   ai-singbox/0.5.1-dev  (D)    ficture/dev_a455e5c           nda-tools/0.7.0     (D)    spaceranger/3.1.1
   arioc/1.52                   ficture/0.0.3.1        (D)    nextflow/20.01.0           spaceranger/3.1.2
   aws/2.28              (D)    fusion_twas/github            nextflow/22.10.7           spaceranger/3.1.3
   bamtofastq/1.4.1             gatk/4.5.0.0                  nextflow/23.10.0           spaceranger/4.0.1
   bcftools/1.10.2              gffread/github                nextflow/24.10.5           spaceranger/4.1.0  (D)
   bcftools/1.18         (D)    gffread/0.12.7         (D)    nextflow/26.10.6    (D)    spagcn/1.2.0
   bfg/1.13.0                   git-lfs/3.4.0                 paste/1.3.0                spatula/f0e9936
   bin2cell/0.3.0               git-status-size/github        pdtcli/1.4.10              spatula/1.0.0
   bismark/0.23.0               graphst/da29b75               plink/1.90b                spatula/7fe7171    (D)
   bs/1.3.0                     harmony2/2.0.1                plink/2.00a4.6      (D)    stalign/1.0.1
   bustools/0.39.3              hergast/0.0.1                 plink2/2.0                 star/2.7.8a
   cell2location/0.1.3          hipstr/0.7                    qctool/2.2.5               subread/2.0.0
   cell2location/0.8a0   (D)    hisat2/2.2.1                  qtl_gtex/dae3369           synapse/2.7.2
   cellpose/2.0                 htslib/1.10.2                 r_nac/1.0                  synapse/3.1.1      (D)
   cellpose/2.2.2        (D)    htslib/1.18            (D)    regtools/0.5.33g           tangram/1.0.4
   cellprofiler/4.2.6           illumina_cli/1.0              resept/1.0.0               tensorqtl/1.0.8
   cellranger-atac/2.1.0        java/17                       rmate/1.5.10               trimgalore/0.6.6
   cellranger/7.0.0             java/18                       rseqc/3.0.1                trimmomatic/0.39
   cellranger/7.2.0             kallisto/0.46.1               ruby/3.2.2                 vampire/3.4.4
   cellranger/8.0.1             ldsc/1.0.1                    ruby/4.0.9          (D)    vcftools/0.1.16
   cellranger/9.0.0             leafcutter/0.2.9              rust/1.95.0         (D)    visium_hd/1.0
   cellranger/9.0.1             liana_plus/1.5.1              samblaster/0.1.26          wiggletools/1.2.1
   cellranger/10.0.0            liana_plus/1.7.1       (D)    samtools/1.10              wigtobigwig/2.9
   cellranger/10.1.0            liftover/1.0                  samtools/1.18       (D)    xeniumranger/1.7.1
   cellranger/11.0.0     (D)    magma/1.10                    samui/1.0.0-next.24        xeniumranger/2.0.0
   cellranger_arc/2.0.2         methyldackel/0.5.2            samui/1.0.0-next.45        xeniumranger/3.1.1
   cellranger_arc/2.2.0  (D)    methylpy/1.4.3                samui/1.0.0-next.49        xeniumranger/4.0.0 (D)

  Where:
   D:  Default Module
   L:  Module is loaded

If the avail list is too long consider trying:

"module --default avail" or "ml -d av" to just list the default modules.
"module overview" or "ml ov" to display the number of modules for each name.

Use "module spider" to find all possible modules and extensions.
Use "module keyword key1 key2 ..." to search for all possible modules matching any of the "keys".


```
Note: some modules may not be available on the login node or on the JADE nodes.

##### Updated: Wed Dec 23 01:29:05 PM EST 2026
