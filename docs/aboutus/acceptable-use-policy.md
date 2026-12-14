---
title: Acceptable Use Policy
description: Rules and responsibilities for using the JHPCE cluster and related services
---

# JHPCE Acceptable Use Policy

!!! info "Login banner"
    When you log in to JHPCE, you see this notice:

    *"Use of this system constitutes agreement to adhere to all applicable JHU and JHSPH network and computer use policies."*

    This page explains what that means in practice on the JHPCE cluster. By logging in to or otherwise using JHPCE systems, you agree to follow this policy **and** the university policies it references.

## 1. Purpose and Scope

The JHPCE cluster is a shared high-performance computing resource serving researchers across multiple Johns Hopkins schools. This policy exists to keep the system secure, fair, and available for everyone, and to protect the data entrusted to it.

This policy applies to everyone who uses JHPCE, including faculty, staff, students, postdocs, and external collaborators, and to all JHPCE systems and services: login and transfer nodes, compute nodes, the job scheduler, storage, databases, web services, and the network connections that support them.

## 2. Governing Policies

Your use of JHPCE is governed by the following, in order of precedence:

1. Applicable law and contractual obligations (including data use agreements and sponsor terms)
2. JHU university-wide policies, including [JHU IT Policies and Standards](https://it.johnshopkins.edu/it-services/security)
3. JHSPH policies, including [JHSPH Computer and Network Use Policy](https://livejohnshopkins.sharepoint.com/sites/MyBSPH-IT/PolicyDocuments/Forms/AllItems.aspx?id=%2Fsites%2FMyBSPH%2DIT%2FPolicyDocuments%2FAcceptableUsePolicy%2Epdf&parent=%2Fsites%2FMyBSPH%2DIT%2FPolicyDocuments)
4. The policies of your home school, department, or lab, where applicable
5. This JHPCE Acceptable Use Policy and related JHPCE documents

If these conflict, the more restrictive requirement applies. This policy supplements, and does not replace, university policies.

## 3. Eligibility and Accounts

- **Accounts are personal.** Each account belongs to one individual, who is responsible for all activity under it.
- **Do not share** your password, SSH keys, or MFA devices with anyone, including your PI, labmates, or collaborators. If others need access, they should request their own account.
- **Use only your own account.** Do not attempt to access another user's account, files, or processes without authorization.
- **Keep your information current.** Notify us of changes to your affiliation, sponsoring PI, or contact details.
- **Accounts may expire.** Access ends when your affiliation or sponsorship ends, and accounts may be disabled after a period of inactivity.

## 4. Acceptable Use

JHPCE resources are provided to support university research, education, and related academic work. You may use JHPCE for:

- Research computation and data analysis within the scope of your approved project(s)
- Development, testing, and benchmarking of research software
- Storage of research data and results in accordance with Section 6
- Reasonable educational and training activities approved by JHPCE staff

## 5. Prohibited Activities

You must **not**:

**Security and access**

- Attempt to bypass, disable, or probe security controls, resource limits, or authentication mechanisms
- Scan the network, exploit vulnerabilities, or run penetration-testing or security tools without prior written approval from JHPCE
- Install or run malware, or knowingly introduce harmful software
- Intercept or monitor other users' communications or data
- Tunnel, proxy, or relay traffic to provide others with unauthorized access to JHPCE or JHU networks

**Misuse of resources**

- Run computationally intensive work on login nodes (use the scheduler; see [Using the Cluster](https://jhpce.jhu.edu/slurm/getting-started/)
- Using AI tools with overly broad access see [JHPCE AI Overview](https://jhpce.jhu.edu/ai/ai-overview/#some-specific-things-to-avoid)
- Circumvent the job scheduler, quotas, or fair-share policies, including running unscheduled processes on compute nodes
- Use JHPCE for cryptocurrency mining, commercial services, or personal or non-university work
- Hold resources idle (for example, reserving nodes or cores you do not use)
- Create excessive load on shared storage, networks, or databases that degrades service for others

**Data and content**

- Store, process, or transmit data in violation of law, a data use agreement, or JHPCE data rules (see Section 6)
- Violate copyright or software license terms
- Store or distribute illegal material, or content that violates JHU harassment, discrimination, or conduct policies

**General**

- Misrepresent your identity or affiliation
- Use JHPCE in a way that violates any applicable JHU or JHSPH policy or any law
- Assist or enable anyone else in doing any of the above

!!! tip "Not sure whether something is allowed?"
    Ask first. Contact us at [Bitsupport](mailto:bitsupport@lists.jhu.edu) before starting. We would much rather answer a question than clean up a problem.

## 6. Data Responsibilities

You are responsible for the data you bring to JHPCE.

- **Know your data.** Before uploading, determine whether your data is subject to restrictions such as HIPAA, FERPA, data use agreements, IRB requirements, or controlled-access terms (for example, dbGaP).
- **Follow JHPCE's data rules.** Not all data types may be stored on JHPCE. Review [Sensitive Data on JHPCE](https://jhpce.jhu.edu/joinus/hipaa/) *before* uploading any regulated or restricted data. Do not place prohibited data types on the cluster.
- **Set appropriate permissions.** Use file and directory permissions to restrict access to data that others should not see. Do not make home or project directories world-readable unless you intend to share the contents publicly.
- **Respect others' data.** Do not read, copy, modify, or delete files you do not own or have permission to use, even if the system technically allows it. If you find that you can access data you should not, report it (see Section 9).
- **PIs are accountable for their groups.** Principal investigators are responsible for the data held by their projects and for ensuring their group members understand and follow these rules.
- **Back up what matters.** Check the [Storage and Backup](https://jhpce.jhu.edu/storage/backups-restores/) page for what is and is not backed up. Storage is for active research data and is not an archive.
- **Clean up.** Remove data you no longer need and transfer important data out before your account closes.

## 7. Credentials and Security Practices

You must:

- Use a strong, unique password and protect your SSH private keys with a passphrase
- Enable and use multi-factor authentication where it is available or required [adjust to current JHPCE requirements]
- Keep the devices you use to access JHPCE patched, protected by up-to-date security software, and locked when unattended
- Never store passwords or private keys in shared locations, scripts, or code repositories
- Log out of sessions you are not using

If you believe your credentials, keys, or device may be compromised, **tell us immediately** (see Section 9) and change your password.

## 8. Monitoring, Privacy, and Enforcement

### Monitoring

JHPCE and JHU may monitor and log system activity, including logins, network traffic, job submissions, resource usage, and file-system activity, to operate the system, ensure security, enforce policy, and comply with legal obligations. **You should have no expectation of privacy** for activity on JHPCE systems beyond that provided by applicable law and university policy.

### Enforcement

JHPCE staff may take immediate action to protect the system, other users, or data, without advance notice, including:

- Terminating processes or jobs
- Suspending or disabling accounts
- Isolating systems or restricting network access
- Removing or quarantining files

Violations may also result in loss of JHPCE access and referral to your supervisor, department, school, or the appropriate university office, and, where law is implicated, to law enforcement. Responsibility for violations rests with the account holder.

### Exceptions

Exceptions to this policy require prior written approval from the JHPCE Director.

## 9. Reporting Problems and Incidents

Report promptly, and do not wait to gather details, if you notice:

- Unexpected logins, jobs, or files in your account
- Lost or stolen devices used to access JHPCE
- Unauthorized access to data, or file permissions that expose data inappropriately
- Suspicious emails asking for your JHPCE credentials
- Any other suspected security problem or policy violation

**How to report:**

| Situation | Contact |
|---|---|
| General security concern | bitsupport@lists.jhu.edu |
| Compromised JHU credentials | incident@jhu.edu |

Good-faith reports are always welcome. We will not penalize you for reporting your own mistake promptly. Please do not attempt to investigate or "clean up" a suspected compromise yourself, as that can destroy evidence. Our handling of incidents is described in the [JHPCE Incident Response Policy](https://jhpce.jhu.edu/).

## 10. Service Disclaimer

JHPCE is provided on a best-effort basis. While we work to keep the system reliable and data safe, we do not guarantee uninterrupted availability or the preservation of data. Maintenance, outages, and changes may occur, and we will announce planned work in advance when possible. Users are responsible for maintaining copies of critical data and code.

## 11. Changes to This Policy

JHPCE may update this policy as needs, technology, or university policies change. Significant changes will be announced to users. Continued use of JHPCE after changes take effect constitutes acceptance of the updated policy.

## 12. Questions

If you have questions about this policy, please contact us at [Bitsupport](mailto:bitsupport@lists.jhu.edu) or see our [Support page](https://jhpce.jhu.edu/help/help-basics/).

---

| Item | Value |
|---|---|
| **Policy owner** | JHPCE Director / Systems Administration Team |
| **Version** | [1.0] |
| **Effective date** | 2027-01-01 |
| **Last reviewed** | 2028-01-01 |

??? note "Revision history"
    | Version | Date | Description |
    |---|---|---|
    | 1.0 | [2027-01-01] | Initial publication - written largely by Claude |
