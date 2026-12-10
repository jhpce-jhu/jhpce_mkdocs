---
title: Security Incident Response
description: How to report a security problem on JHPCE, what to do if your account may be compromised, and what to expect from us
---

# Security Incident Response

This page explains what to do if you suspect a security problem on JHPCE, and what we do when one is reported. It is a user-focused summary of the **JHPCE Incident Response Policy** (JHPCE-SEC-001, effective 2027-01-01).

!!! danger "Think something is wrong? Tell us right away."
    Email **[bitsupport@lists.jhu.edu](mailto:bitsupport@lists.jhu.edu)** and include whatever you know. **Don't wait to gather more details.** A quick, incomplete report is much more useful than a thorough one that arrives late.

## What counts as a security incident?

A security incident is anything that actually or potentially threatens the confidentiality, integrity, or availability of JHPCE systems or data, or that violates security or [acceptable use](https://jhpce.jhu.edu/aboutus/acceptable-use-policy/) policy. Examples:

- Logins, jobs, or files in your account that you don't recognize
- A lost or stolen laptop, phone, or other device you use to connect to JHPCE
- A phishing email or phone call that asked for your JHPCE or JHU credentials, especially if you responded
- Sharing of passwords or SSH keys, or exposure of a private key (for example, one posted in a code repository)
- Data on JHPCE that is accessible to people who shouldn't see it, or access to data that you shouldn't have
- Unusual system behavior, such as unexpected slowness, strange processes, or unexplained changes to files
- Possible malware on a machine you use to connect to JHPCE

If you aren't sure whether something qualifies, **report it anyway.** We would much rather look into something harmless than miss something real.

## How to report

| What | Where |
|---|---|
| **JHPCE (all issues, including urgent ones)** | [bitsupport@lists.jhu.edu](mailto:bitsupport@lists.jhu.edu) |
| **JHU Information Security** | [incident@jhu.edu](mailto:incident@jhu.edu) · [JHU IT Security](https://it.johnshopkins.edu/it-services/security/) |

If your **JHU credentials** (for example, your JHED password) may be compromised, also contact JHU Information Security.

A useful report includes, if you know them:

- **When** you noticed the problem (date and time)
- **What** system, account, or data is involved
- **What** you observed
- **What** you have already done (for example, changed a password)

!!! warning "Please don't investigate or 'clean up' on your own"
    If you suspect your account has been compromised, **do not delete files, kill unfamiliar processes, or try to track down the cause yourself.** Doing so can destroy evidence we need to understand what happened and protect you and other users. Report it and wait for our instructions.

## No blame for good-faith reports

Reporting a problem in good faith will **never** result in retaliation. If you report your own mistake, such as falling for a phishing email or accidentally exposing a key, we will treat it as you helping the community, not as a disciplinary matter, unless there was willful misconduct. Prompt reporting is what limits the damage.

## What to do if you think your account is compromised

1. **Report it immediately** using the contacts above.
2. **Stop using the affected account or device** until you hear from us, if you can do so safely.
3. **Change your password** from a device you trust. If you use SSH keys, assume the keys on any affected device are compromised.
4. **Don't delete anything** on JHPCE or on the affected device.
5. **Tell us about your usual connection devices and locations** so we can spot what doesn't belong.
6. **Follow our instructions.** We may ask you to reset credentials, regenerate keys, or verify your identity before access is restored.

## What we will do

When a report comes in, JHPCE staff will:

1. **Open an incident record** and assess the severity.
2. **Contain the problem** to prevent further damage.
3. **Preserve evidence** needed to understand what happened.
4. **Remove the cause** and fix what allowed it.
5. **Restore normal service** carefully and monitor for recurrence.
6. **Review what happened**, as a blameless review, and make improvements.

### How we prioritize

We classify incidents by their potential impact and respond accordingly:

| Severity | What it means | Examples |
|---|---|---|
| **Critical** | Likely compromise of sensitive data, privileged credentials, or core infrastructure; widespread outage or active attacker | Compromise of a login node; ransomware on storage; exposure of controlled-access data |
| **High** | Compromised accounts or nodes that could spread or expose data | Stolen SSH keys used from an unusual location; malware on a compute node |
| **Medium** | Policy violation or limited issue contained to one account or node | A cryptomining job; shared credentials |
| **Low** | Minor events or blocked attacks | Blocked brute-force attempts; a caught mistake |

When there is uncertainty, we treat an incident as more serious until we can rule that out. Any incident that might involve sensitive data is treated as at least High.

### Actions we may take immediately

To protect the system, other users, and data, JHPCE staff may take protective actions **without advance notice**, including:

- Disabling accounts and revoking SSH keys or sessions
- Cancelling or holding jobs
- Draining or isolating compute nodes
- Blocking network traffic
- Restricting access to affected data or taking services offline

We know these actions can interrupt your work. We weigh research impact against risk, but for serious incidents, protecting data and systems comes first.

## What to expect from us

**Communication.** We will notify affected users and PIs once there is something actionable to tell you, such as a password reset, data impact, or downtime. For incidents affecting the whole cluster, we will post announcements through our usual channels, and may also use email in case cluster services are unavailable. To avoid helping an attacker or compromising an investigation, early updates may be brief and light on technical detail. We will share more once it is safe and confirmed.

**Access restoration.** If we disable your account, we will contact you about how to verify your identity and reset credentials before access is restored.

**Follow-up.** After an incident is resolved, we will tell affected users what happened (in non-sensitive terms), what the impact was, what actions we took, and whether you need to do anything.

**External notifications.** Some incidents, especially those involving sensitive data, may carry legal, regulatory, or contractual reporting obligations (for example, HIPAA, state breach notification laws, data use agreements, funder requirements, or IRB reporting). JHPCE works with the JHU Office of General Counsel, Privacy Office, and Information Security on these. Only designated personnel can make external notifications about an incident, so if you are contacted by outside parties about an incident, please refer them to JHPCE and don't discuss it yourself.

## Your responsibilities

Everyone who uses JHPCE is part of its security. Please:

- **Protect your credentials.** Keep passwords and SSH private keys confidential, use a passphrase on private keys, and never share your account with anyone.
- **Report promptly.** Tell us right away about suspicious activity, lost or stolen devices, unexpected logins, or unauthorized access to data.
- **Know your data.** Don't store data on JHPCE that is prohibited by JHPCE data rules, and set file permissions appropriately. PIs are responsible for the data held by their projects.
- **Cooperate during an incident.** Follow our instructions, including password changes and temporary access restrictions.
- **Keep your devices secure.** Keep the software on any device you use to connect to JHPCE patched and protected.

??? note "Failure to report or interfering with a response"
    Violations of the incident response policy, including failing to report a known incident or interfering with a response, may result in suspension of JHPCE access and referral under applicable JHU policies and procedures.

## Related policies and resources

- [JHPCE Acceptable Use Policy](https://jhpce.jhu.edu/aboutus/acceptable-use-policy/)
- [JHU Information Security](https://it.johnshopkins.edu/it-services/security/)
- [JHU Information Technology Policies](https://it.johnshopkins.edu/wp-content/uploads/2021/07/Johns_Hopkins_Information_Technology_Policies.pdf)
- [JHU Sensitive Data Policy](https://uis.jhu.edu/qualtrics/sensitive-data-policies/)
- [Bloomberg School of Public Health IT Policies](https://livejohnshopkins.sharepoint.com/sites/MyBSPH-IT/PolicyDocuments/Forms/AllItems.aspx)

## Questions

For questions about this page or the incident response process, contact [bitsupport@lists.jhu.edu](mailto:bitsupport@lists.jhu.edu).

---

??? note "Document information"
    | | |
    |---|---|
    | **Policy ID** | JHPCE-SEC-001 |
    | **Owner** | JHPCE Director / Systems Administration Team / written largely by Claude|
    | **Effective date** | 2027-01-01 |
    | **Next review** | 2028-01-01 |
