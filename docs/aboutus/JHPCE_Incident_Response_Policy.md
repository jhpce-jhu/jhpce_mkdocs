# JHPCE Incident Response Policy

| | |
|---|---|
| **Document owner** | JHPCE Director / Systems Administration Team |
| **Policy ID** | JHPCE-SEC-001 |
| **Version** | 0.9 (DRAFT) |
| **Effective date** | 2027-01-01 |
| **Next review date** | 2028-01-01 |
| **Approved by** | Mark Miller, JHPCE Director |

---

## 1. Purpose

This policy defines how the Joint High Performance Computing Exchange (JHPCE) detects, reports, responds to, and learns from information security incidents affecting the JHPCE cluster and its supporting services. Its goals are to:

- Limit harm to users, data, and research operations.
- Restore normal service quickly and safely.
- Preserve evidence and meet legal, regulatory, contractual, and university reporting obligations.
- Improve JHPCE's security posture through documented lessons learned.

## 2. Scope

This policy applies to:

- **Systems:** login/transfer/compute nodes, the job scheduler (e.g., Slurm) and controller, authentication and identity services, shared and parallel file systems (including NFS/ZFS storage and backups), databases (e.g., MySQL/MariaDB), web services and portals, network equipment, management/out-of-band interfaces, and virtualization or container infrastructure operated by JHPCE.
- **People:** JHPCE staff and administrators, and all users of the cluster, including faculty, staff, students, and collaborators from JHU schools (e.g., SPH, SOM, WSE, Carey, KKI) and external partners with accounts.
- **Data:** all data stored, processed, or transmitted on JHPCE systems, including research data subject to data use agreements (DUAs), controlled-access datasets (e.g., dbGaP), and any regulated data permitted on the system.

## 3. Definitions

| Term | Definition |
|---|---|
| **Event** | Any observable occurrence in a system or network (e.g., a failed login, a node reboot). |
| **Security incident** | An event that actually or potentially compromises the confidentiality, integrity, or availability of JHPCE systems or data, or violates security policy or acceptable use. |
| **Data breach** | An incident resulting in unauthorized access to, or acquisition, use, or disclosure of, protected or sensitive data. |
| **IRT** | The JHPCE Incident Response Team (Section 5). |
| **Incident Commander (IC)** | The person with decision authority for a specific incident. |
| **Sensitive data** | Data subject to law, regulation, contract, or DUA (e.g., PHI, PII, FERPA records, controlled-access genomic data). |

## 4. Policy Statements

1. All suspected security incidents **must** be reported promptly, regardless of apparent severity.
2. Reporting in good faith will not result in retaliation. Users who report their own mistakes (e.g., a phished password) will be treated as helping, not as a disciplinary matter, unless there was willful misconduct.
3. JHPCE may take immediate protective actions without prior notice, including disabling accounts, killing jobs, isolating nodes, blocking network traffic, and taking services offline, when necessary to contain an incident.
4. Incident handling must follow the process in this policy, be documented, and be proportional to severity.
5. JHPCE will cooperate with JHU Information Security, Office of General Counsel, Privacy Office, Public Safety/law enforcement, and funding or data-provider agencies as required.
6. Only designated personnel may communicate externally about an incident (Section 9).

## 5. Roles and Responsibilities

| Role | Responsibilities |
|---|---|
| **JHPCE Director** | Executive owner of this policy; approves major containment decisions affecting availability (e.g., full cluster shutdown); serves as escalation point to school and university leadership. |
| **Incident Commander** | Declares and classifies the incident; directs response; assigns tasks; approves containment/recovery actions; ensures documentation; declares incident closed. Default: on-duty senior systems administrator, escalating to the Director for High/Critical incidents. |
| **Technical Lead(s)** | Perform investigation, containment, eradication, and recovery on affected systems (e.g., scheduler, storage, database, network, identity). |
| **Communications Lead** | Drafts and sends user and stakeholder notices; coordinates with school/university communications. Default: JHPCE Director or designee. |
| **Scribe** | Maintains the incident timeline and evidence log in real time. |
| **JHU / School IT Security** | Provides threat intelligence, forensic support, network-level blocking, and official incident tracking; receives all High/Critical incident reports.  |
| **Office of General Counsel / Privacy Office** | Determines legal and regulatory notification obligations; advises on evidence handling and external communication. |
| **Users / PIs** | Report suspected incidents; protect credentials; follow instructions during response; assist in determining data impact; PIs are responsible for the data held by their projects. |

An on-call rotation and up-to-date contact list **must** be maintained (Appendix A).

## 6. Incident Classification

| Severity | Description | Examples | Initial response target | Escalation |
|---|---|---|---|---|
| **Critical (P1)** | Confirmed or highly likely compromise of sensitive data, privileged credentials, or core infrastructure; widespread outage or active attacker. | Root compromise of a head/login node; ransomware on storage; exfiltration of controlled-access data; compromised scheduler or identity service. | Immediate (within 30 min) | Director, JHU IT Security, General Counsel/Privacy immediately |
| **High (P2)** | Compromise of one or more user accounts or nodes with potential for lateral movement or data exposure; significant service degradation caused by malicious activity. | Stolen SSH keys used from unusual location; malware on compute node; unauthorized privilege escalation. | Within 1 hour | Director and JHU IT Security same day |
| **Medium (P3)** | Policy violation or limited-impact security event contained to a single account or node, no evidence of sensitive data exposure. | Cryptomining job on a compute node; shared account credentials; vulnerability exploited without data access. | Within 4 business hours | Director informed; JHU IT Security as required |
| **Low (P4)** | Minor event with negligible impact or attempted attacks that were blocked. | Blocked brute-force attempts; scans; single user mistake caught immediately. | Next business day | Logged and reviewed in periodic summary |

The Incident Commander may raise or lower severity as facts develop. **When uncertain, classify higher.** Any incident involving potential exposure of sensitive data is treated as at least High until ruled out.

## 7. Incident Response Process

### 7.1 Preparation (ongoing)

JHPCE will:

- Maintain current asset inventory, network diagrams, and data-flow documentation, including which projects hold sensitive data.
- Centralize and protect logs (authentication, scheduler accounting, shell/command auditing where feasible, file-system access, network flow, database audit logs) with a retention period of at least 365 days, stored where an attacker on a cluster node cannot alter them.
- Deploy and tune monitoring and alerting (e.g., failed login thresholds, anomalous job submission, unexpected outbound connections, privilege changes, integrity monitoring on critical hosts).
- Keep tested, offline or immutable backups of critical systems, configuration, and data, and document restore procedures.
- Apply security patches and configuration baselines on a defined schedule; track exceptions.
- Enforce strong authentication (e.g., MFA for login/administrative access where supported; SSH key hygiene).
- Maintain a documented "break-glass" administrative access method that does not depend on potentially compromised systems.
- Provide users with clear reporting instructions and security awareness guidance.
- Conduct tabletop exercises at least annually (Section 12).

### 7.2 Detection and Reporting

**Sources of detection** include automated alerts, administrator observation, user reports, notifications from JHU IT Security or external parties (e.g., other HPC centers, CERT/CSIRT, vendors), and law enforcement.

**Reporting.** Anyone who suspects an incident must report it immediately to:

- **JHPCE:** bitsupport@lists.jhu.edu
- **After hours / Critical:** bitsupport@lists.jhu.edu
- **JHU Information Security:** incident@jhu.edu and https://it.johnshopkins.edu/it-services/security/

A report should include, if known: date/time, affected system/account/data, what was observed, and actions already taken. **Do not delay reporting to gather more detail.** Users should not attempt to investigate, "clean up," or delete files on a suspected-compromised account.

### 7.3 Triage and Analysis

Upon receiving a report, the on-duty administrator will:

1. Open an incident record and assign a unique ID (e.g., `IR-YYYY-NNN`).
2. Validate whether the event is a genuine incident.
3. Assign initial severity and designate an Incident Commander.
4. Begin the timeline and evidence log (Appendix B).
5. Determine initial scope: affected accounts, hosts, services, projects, and data types.
6. Escalate according to Section 6 and Section 9.

### 7.4 Containment

The goal is to stop the spread and further damage while preserving evidence. Containment may be **short-term** (immediate isolation) and **long-term** (temporary fixes allowing continued operation). Decisions should weigh research impact against risk; for Critical incidents, protection of data and systems takes priority.

Typical actions:

- Disable or lock affected user accounts; revoke SSH keys, tokens, and sessions; force credential resets.
- Cancel, hold, or drain jobs from affected users; drain/offline affected compute nodes in the scheduler.
- Isolate hosts at the network level (VLAN, firewall rule, switch port) rather than powering off, when volatile evidence matters.
- Block malicious IPs/domains at the perimeter and host firewalls.
- Remove external access to affected services; restrict file-system exports or mounts.
- Rotate shared secrets, service-account credentials, database passwords, and keys that may have been exposed.
- Prevent further access to affected datasets (e.g., change permissions, unmount).

### 7.5 Evidence Preservation

- Before making changes where practical, capture volatile data (running processes, network connections, logged-in users) and take disk or snapshot images of affected systems.
- Copy relevant logs to protected storage; record hashes and who collected what, when (chain of custody).
- Do not reboot, reimage, or wipe affected systems until the IC confirms necessary evidence has been collected, unless doing so is needed to prevent imminent serious harm.
- Coordinate with JHU IT Security and General Counsel before any forensic work that may support legal or law-enforcement action.

### 7.6 Eradication

- Identify and remove the root cause: malware, persistence mechanisms (cron, systemd units, authorized_keys, modified binaries, rogue accounts), and exploited vulnerabilities.
- Rebuild compromised hosts from known-good images in preference to "cleaning" them.
- Patch and harden affected systems; review similar systems for the same weakness.
- Reset credentials for all accounts potentially exposed, including administrative and service accounts.

### 7.7 Recovery

- Restore systems and data from verified-clean backups where needed.
- Return nodes to service in stages, with enhanced monitoring for recurrence.
- Validate data integrity before releasing datasets or resuming dependent workflows.
- Confirm with users and PIs that services and data are functioning correctly.
- The IC authorizes return to normal operations.

### 7.8 Post-Incident Review

Within **14 business days** of closure for an incident, the IC will lead a blameless post-incident review during the weekly JHPCE status meeting covering:

- Timeline and root cause
- What worked and what did not (detection, tools, communication, decision-making)
- Impact (systems, data, users, downtime)
- Corrective and preventive actions, with owners and due dates

Results are documented in a written report, tracked to completion, and used to update this policy, procedures, and training.

## 8. Incident-Type Playbooks (Summary)

Detailed runbooks should be maintained separately; key first steps are summarized below.

| Scenario | Key first actions |
|---|---|
| **Compromised user account** (stolen password/SSH key, suspicious logins) | Lock account; kill sessions and jobs; revoke keys; review login history, commands, file access, and outbound transfers; check for lateral movement or persistence; notify user and PI; reset credentials before re-enabling. |
| **Unauthorized/malicious jobs** (e.g., cryptomining, scanning from compute nodes) | Cancel jobs; hold user's submissions; preserve job scripts, accounting records, and process info; identify how the user or account was compromised or misusing resources; apply acceptable-use process. |
| **Compromised compute or login node** | Drain/isolate node; capture memory/disk if feasible; look for privilege escalation and credential theft (e.g., harvested SSH keys, tokens); check other nodes and shared storage for related indicators; rebuild node. |
| **Compromised scheduler, identity, or admin infrastructure** | Treat as Critical. Assume credentials and keys across the cluster may be exposed; move to break-glass access; consider cluster-wide credential rotation and controlled shutdown; engage JHU IT Security immediately. |
| **Ransomware / destructive attack on storage** | Disconnect affected storage and clients from the network; protect backups and snapshots (verify they are unaffected and offline/immutable); do not pay or contact attackers; engage JHU IT Security, General Counsel, and law enforcement via university channels. |
| **Data exposure or exfiltration** (including misconfigured permissions) | Restrict access immediately; determine what data, whose data, and for how long; preserve access logs; engage Privacy Office and General Counsel; evaluate DUA, HIPAA, and breach-notification obligations (Section 9). |
| **Database compromise or SQL injection** (e.g., accounting/administrative databases) | Rotate DB credentials; review audit and query logs; assess whether records were read or altered; restore from backup if integrity is in doubt; patch the vulnerable application. |
| **Vulnerability disclosure / critical exploit in the wild** | Assess exposure; apply emergency mitigations or patches; hunt for prior exploitation using logs and indicators; communicate to users if action is required. |
| **Lost or stolen device with cluster access** | Revoke keys/tokens; require password reset; assess whether sensitive data was cached locally; report per university policy. |
| **Denial of service / major outage with suspected malicious cause** | Engage network team and JHU IT Security; apply rate limiting/filtering; preserve traffic data; communicate status to users. |

## 9. Communication and Notification

### 9.1 Internal escalation

- Notify the JHPCE Director immediately; notify JHU/School IT Security per university policy.
- Any incident possibly involving sensitive data: notify the Privacy Office and Office of General Counsel immediately.
- Provide status updates to stakeholders at an interval set by the IC (e.g., every 2–4 hours for P1 during active response).

### 9.2 User and stakeholder communication

- Notify affected users and PIs promptly once there is something actionable (e.g., password reset, data impact, downtime), without disclosing details that would aid an attacker or compromise investigation.
- Use pre-approved templates (Appendix C). Out-of-band channels (e.g., email, status page) should be considered in case cluster systems are unavailable or compromised.
- Cluster-wide announcements for P1/P2 incidents require approval from the Director or designee.

### 9.3 External notification

Only the Director, Office of General Counsel, Privacy Office, or University Communications may authorize external notifications. Depending on the facts, obligations may include:

- **HIPAA** and applicable JHU privacy policies (if PHI is involved)
- **State breach notification laws** (e.g., Maryland Personal Information Protection Act) and laws of other states where affected individuals reside
- **Data Use Agreements and funder requirements** (e.g., NIH/dbGaP, other data providers, sponsor terms), which often specify short notification windows
- **Institutional Review Board (IRB)** reporting where human subjects data is affected
- **Law enforcement** — through university-designated channels only

Notification deadlines run from discovery; the IC must therefore record the time of discovery and promptly flag potentially reportable incidents to Legal/Privacy.

## 10. Documentation and Records

- Every incident must have a record containing: ID, reporter, detection source, timestamps (UTC), severity history, affected assets and data, actions taken (who/what/when), evidence inventory, communications, root cause, resolution, and post-incident actions.
- Incident records and evidence are classified as **Confidential** and stored in a restricted-access system separate from the cluster.
- Records are retained for at least **5 years** or as required by university records policy or legal hold.
- Metrics (time to detect, contain, and recover; incident counts by type) are reviewed quarterly by the Director.

## 11. User Responsibilities (Summary for Users)

All JHPCE users must:

- Keep passwords and SSH private keys confidential; never share accounts; use passphrases on private keys.
- Report immediately any suspicious activity, lost or stolen device, unexpected login, or unauthorized access to data.
- Not store data on JHPCE that is prohibited under JHPCE's data-use rules.
- Comply with instructions during an incident, including password changes and temporary access restrictions.
- Keep their software and devices used to connect to JHPCE patched and protected.

## 12. Training, Testing, and Maintenance

- **Training:** IRT members receive incident response training upon joining and annually. Users receive security awareness information at account creation and periodically thereafter.
- **Exercises:** At least annually, conduct a tabletop exercise covering a realistic scenario (e.g., compromised user account leading to storage exposure). Document findings and corrective actions.
- **Tool and contact verification:** Test on-call contact lists, escalation paths, backup restoration, and break-glass access at least annually.
- **Policy review:** Review this policy at least annually and after every significant change to infrastructure, regulations, or university policy.

## 13. Compliance and Enforcement

Violations of this policy, including failure to report a known incident or interfering with response, may result in suspension of JHPCE access and referral under applicable JHU policies and procedures. Exceptions to this policy require written approval from the JHPCE Director and, where applicable, JHU IT Security.

## 14. Related Documents

- JHU Information Security Policy / Standards — https://it.johnshopkins.edu/it-services/security/
- JHU Acceptible Use Policy - https://it.johnshopkins.edu/wp-content/uploads/2021/07/Johns_Hopkins_Information_Technology_Policies.pdf
- JHU Sensitive Data Policy - https://uis.jhu.edu/qualtrics/sensitive-data-policies/
- Bloomberg School of Public Health IT policies — https://livejohnshopkins.sharepoint.com/sites/MyBSPH-IT/PolicyDocuments/Forms/AllItems.aspx
- JHPCE Acceptable Use Policy https://jhpce.jhu.edu/aboutus/acceptable-use-policy/

## 15. Revision History

| Version | Date | Author | Description |
|---|---|---|---|
| 0.9 | 2026-12-10 | Mark Miller | Initial draft |

---

## Appendix A: Contact List (maintain separately and keep current)

| Role / Organization | Name | Primary contact | Backup contact |
|---|---|---|---|
| JHPCE Director | Mark Miller | bitsupport@lists.jhu.edu | jhpce@jhu.edu |
| JHPCE On-call administrator | Bitsupport List | bitsupport@lists.jhu.edu | - |
| JHU / School IT Security | JHU Support | https://it.johnshopkins.edu/it-services/security | incident@jhu.edu |
| Office of General Counsel | JHURA | jhura@jhu.edu | 443-927-3073 |
| Privacy Office / HIPAA Officer | Carol M. Richardson | crichar6@jhmi.edu | 410-614-9493|
| Public Safety / Law Enforcement liaison | Office of Public Safety | 667-208-1200 | 410-955-5585 |

## Appendix B: Incident Record Template

```
Incident ID:              IR-YYYY-NNN
Reported by / date-time:
Detected by (source):
Date-time of discovery (UTC):
Severity (initial / final):
Incident Commander:
Technical leads:
Affected systems / accounts / projects:
Data involved (type, sensitivity, DUA/regulatory flags):
Description:

Timeline (UTC):
  [time] - [action / observation] - [who]

Containment actions:
Evidence collected (location, hashes, custodian):
Root cause:
Eradication / recovery actions:
Notifications made (who, when, by whom):
Impact summary (users, downtime, data):
Lessons learned / corrective actions (owner, due date):
Date closed / approved by:
```

## Appendix C: Communication Templates

**C1. Initial user notice (account compromise)**

> Subject: [JHPCE] Action required: security issue affecting your account
>
> Our team detected unusual activity involving your JHPCE account on [date]. As a precaution, we have [disabled the account / terminated active sessions]. Please contact [contact] to verify your identity and reset your credentials before regaining access. Do not delete files or attempt to investigate the activity yourself. Please also let us know of any devices or locations from which you normally connect. Thank you for your help.

**C2. Cluster-wide advisory (service impact)**

> Subject: [JHPCE] Security-related maintenance / service disruption
>
> JHPCE is responding to a security issue affecting [systems]. Until further notice, [login nodes are unavailable / jobs have been paused / users must reset passwords]. We will provide updates at [channel] by [time]. If you believe you have information relevant to this issue, contact [security contact]. Your data's safety is our priority; we will share further details once they can be confirmed.

**C3. Post-incident summary (user-facing)**

> Subject: [JHPCE] Incident resolved
>
> The security incident reported on [date] has been resolved as of [date]. Summary: [brief, non-sensitive description]. Impact: [description]. Actions taken: [summary]. What you need to do: [if applicable]. We will be making the following improvements: [summary].

## Appendix D: First-Hour Checklist for Incident Commander

- [ ] Open incident record and assign ID
- [ ] Note time of discovery (UTC)
- [ ] Assign severity and confirm IC, Technical Lead, Scribe, Communications Lead
- [ ] Notify Director (P1/P2) and JHU IT Security per policy
- [ ] Identify potentially sensitive data involved; notify Privacy/Legal if so
- [ ] Capture volatile evidence and logs before disruptive changes
- [ ] Implement short-term containment (disable accounts, isolate hosts, drain nodes)
- [ ] Establish out-of-band communication channel for the response team
- [ ] Decide on user communication and timing
- [ ] Schedule next status update
