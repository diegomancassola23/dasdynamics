---
title: "LCS to PPAC: what I took home from Convergence 2026"
description: "Moving D365FO from LCS to the Power Platform admin center: Dataverse capacity, copies that carry code, backups and the decisions to take before migrating."
date: 2026-12-18
kind: article
track: platform
versions: ["D365FO"]
tags: ["d365fo", "ppac", "lcs", "dataverse", "alm"]
mergedFrom: []
pinned: false
draft: true
---

At [Convergence 2026](/articles/convergence-2026-miami/) in Miami I sat in a session by Mo Baygi, Dynamics 365 architect and founder of DevAnalytic365: "Migrating from LCS to PPAC: More Than Just a Platform Change". Moving Finance and Operations from Lifecycle Services (LCS) to the Power Platform admin center (PPAC) looks like a portal change, and for daily administration it mostly is. What really changes is the cost model, the refresh routine and the backup policy, and those belong to the business as much as to IT.

This is what I took home, checked on Microsoft Learn where Learn has something to say. Where a point comes only from the talk, I say so.

<!-- DIEGO: your take after the session: why this topic matters to you and to the partners and customers you work with (no customer names). -->

## Where things stand

Since February 16, 2026, new Finance, Supply Chain Management and Project Operations customers can't create a cloud implementation project in LCS without an approved exception. Existing customers keep their LCS projects. Since September 2026 they also have a self-service migration, per environment, started from the environment page in LCS ([project creation freeze](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/lifecycle-services/lcs-project-creation-freeze)).

There is no retirement date for LCS for existing customers. Mo Baygi said an earlier end-of-2026 target was dropped. His expectation, from sources he himself called unofficial, is an announcement in the first quarter of 2027 with a one-year grace period, which would put the end of LCS around the end of 2027. That is one well-informed person's guess, not a Microsoft date.

What doesn't change: the data, the X++ code and the URL users open. Learn confirms that migration changes the control plane, not the database, and that the environment URL and deployed code stay the same ([migration guide](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/lifecycle-services/migrate-lifecycle-services-environments-power-platform-admin-center)).

## Where each LCS feature goes

Mo put it as "almost 90% goes to PPAC". The rest is spread across tools most teams already have. The table follows Learn's list of LCS scenarios and their replacements:

| In LCS today | After the move |
|---|---|
| Deploy, refresh, update, maintenance mode | PPAC: provision, copy, servicing, administration mode |
| Cloud-hosted dev VMs | Unified developer environments (UDE) |
| Build environments, Asset library | Azure DevOps (Microsoft-hosted agents, pipeline artifacts) |
| Methodologies, project settings and users | Dynamics 365 Implementation Portal |
| Monitoring and diagnostics | Application Insights |
| Project roles | Entra ID and environment admin roles; partners through GDAP |
| Task recorder files in LCS | Saved locally |
| Solution management | Microsoft Marketplace |

Mo also said that Electronic Reporting configurations move to a Dataverse-based repository. I didn't find that in the migration guide, so check it against your own ER setup.

## Three environment types, no more tiers

PPAC has three unified environment types: UPE for production, USE for sandboxes (what tiers 2 to 5 were), and UDE for X++ development, which replaces the cloud-hosted VMs. A USE can't become a UDE, or the other way round ([environment types](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/unified-environment-types-and-templates)).

There is no tier 2, tier 4 or tier 5. Sandbox and production environments use elastic compute: a minimum of two AOS instances (one interactive, one batch), automatic scale-up, a ceiling set by the tenant's Power Platform Requests (PPR), and a maximum of 80 AOS per environment, 40 interactive and 40 batch ([elastic compute](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/elastic-compute)). A UDE always has one AOS. In the session the maximum was given as 80 interactive plus 40 batch; Learn says 80 in total.

Sandbox and production share the same performance model. Mo's point was that this is good news for testing: what passes in a sandbox now says something about production. The other side is that you can't have a sandbox bigger than production any more. The performance test on an oversized tier 5 is gone.

He also raised the case of few users and heavy integrations. PPR comes mostly from user licenses, so a tenant with 40 users that pushes large volumes through integrations gets the minimum compute and feels slow. The answer is PPR add-on packs, and that belongs in the cost discussion from day one.

## Dataverse capacity: the elephant in the room

This was the core of the session.

In LCS you bought environment slots. In PPAC there are no slots: each new environment needs at least 1 GB available of both Operations and Dataverse database capacity, and capacity comes from licenses plus a default entitlement, pooled at tenant level ([unified admin overview](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/finance-operations-apps-overview), [F&O storage capacity](https://learn.microsoft.com/en-us/power-platform/admin/finance-operations-storage-capacity)). Learn also confirms that a migrated environment's LCS slot isn't returned: the environment consumes capacity like any other.

Mo's numbers from his projects: each migrated environment takes roughly 150 to 300 GB, and every copy of production takes about as much again. At the list price he used, $40 per GB per month, a few full-size sandboxes add up quickly.

What happens when you run out is documented. Learn lists the operations that are blocked when the required capacity isn't available: create an environment, copy, restore, recover, convert a trial, add Dataverse to an environment ([capacity-based storage](https://learn.microsoft.com/en-us/power-platform/admin/capacity-storage)). Production keeps running. But you can't create even a UDE, and you can't refresh a test environment when a production issue needs reproducing. The migration itself checks database capacity before it starts.

Mo's warning was that today nobody pays for the overage, and that this is only a matter of time. Learn shows where Dataverse is heading: an upcoming storage validation rollout with an overage lifecycle, where sandboxes over capacity are limited to administrators after 30 days and disabled after 90. Tenants with finance and operations apps are excluded from that rollout for now, and the F&O storage page still says that exceeding entitlements doesn't affect availability today. So it doesn't apply to us yet, but it shows the direction.

The clean-up strategies he listed:

1. **Decide which environments to keep, merge or delete** before migrating, not after.
2. **Clean F&O data**: batch history, DMF staging tables, database log (with a retention period, and only where you truly need it), workflow history. Microsoft documents [clean-up routines](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/sysadmin/cleanuproutines) for this.
3. **Clean Dataverse data**: system jobs and audit logs. According to Mo, attachments weigh less than people fear, because they sit in file storage, not in the database.
4. **Set retention** for transactional history and integration logs.
5. **Long-term retention and archiving**: Mo's opinion was that Microsoft's solution works only in part, helping performance more than cost.
6. **Transaction-less copy** for refreshes: configuration and master data come over, transaction tables are truncated in the target ([transaction-less copy](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/tutorial-perform-transactionless-copy)). Learn's copy tutorial says the PPAC copy pane defaults to it when you copy everything.
7. **Monitor capacity** and act on the warnings. PPAC sends banners and e-mails when less than 15% remains.

To size the problem, Mo built an [LCS to PPAC savings calculator](https://explore.devanalytic365.com/lcs-to-ppac-savings-calculator). You enter capacity used and available, your cloud-hosted VMs and your tier 2–5 sandboxes; it estimates what you save and what you pay. In an extreme demo, a tenant already at 100% capacity with many environments, it showed about $340,000 extra. His conclusion: available capacity matters more than the number of environments.

<!-- DIEGO: your take on capacity: what you see in the tenants you know, and what you would tell a customer to check first. -->

## Gotchas

**Copies carry code.** In LCS, a database refresh moved data and left code alone. In PPAC, a copy brings data and code together, and Learn says so explicitly ([migration guide](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/lifecycle-services/migrate-lifecycle-services-environments-power-platform-admin-center)). Someone in the room added that it's the whole platform, Dataverse solutions included: anything you were testing in the target environment gets overwritten. Every refresh procedure written for LCS needs rewriting.

**Copy direction has rules.** A USE or UPE can be copied to a UDE; a UDE can't be copied to a USE or UPE, and a cloud-hosted environment can't be copied to any unified environment ([copy scenarios](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/tutorial-copy-lifecycle-services-environment-unified-environment)).

**Backups: 7 days, 28 at most.** System and manual backups are kept seven days. Only a production *managed* environment can extend that to 14, 21 or 28 days. Backups can't be downloaded as `.bak` or `.bacpac` ([back up and restore](https://learn.microsoft.com/en-us/power-platform/admin/backup-restore-environments)). Mo had customers with regulatory requirements for whom this alone was a problem, and others asking how to investigate data from two months ago. Decide on managed environments, and on what you tell the auditors, before the move.

**The migration button is one-way.** After migration the environment is read-only in LCS and can't be moved back. Mo prefers to create a new USE in parallel, bring the data over, and keep the LCS sandbox until he is sure. Learn adds a subtler trap: production in LCS is updated by promoting from a sandbox in the same project. Migrate the last LCS sandbox while production is still in LCS and you can't deploy to production any more. Keep one sandbox in LCS until production moves.

**Production.** In the session, production migration was described as not yet generally available, possible by asking Microsoft. The Learn migration guide, updated on December 11, now lists self-service production migration as supported, to be done last after sandbox validation. Check the page on the day you plan it.

**Commerce.** Self-service migration doesn't support environments that use Commerce, and the prerequisite check doesn't detect Commerce usage, so the check is on you. Commerce in PPAC is in public preview, without migration from LCS-managed Commerce ([Commerce in PPAC](https://learn.microsoft.com/en-us/dynamics365/commerce/dev-itpro/commerce-power-platform-admin-center)). For retail customers this is, for now, a stop.

**Local Visual Studio, many tenants.** Developers now run Visual Studio on their own machine and connect to a UDE in the cloud. Mo warned that for a partner, switching the target environment takes a few clicks, so deploying one customer's code to another customer's tenant is easier than it should be. That needs a procedure. It also means source code on developer machines: involve security early, and check that the machines can run Visual Studio at all. If developers need VMs instead, that's a cost the calculator doesn't show.

## Five decisions the business owns

Each decision on this slide has an owner, and it's not only IT:

1. **Capacity budget** (Finance with IT): buy storage or clean up data first. Without enough storage, the migration can't start.
2. **Timing** (Finance and Operations): a window that avoids year-end close, peak season and audits, and how test and change-freeze dates shift.
3. **Governance** (IT): who administers environments, and how partners get access through GDAP.
4. **Risk appetite** (executive sponsor): start migrating now or wait for general availability. Mo's advice: don't wait, at least start.
5. **Sourcing** (executive sponsor): full migration, a proof of concept only, or your own team with expert support.

Mo told a story about why "start early" matters. A large pharma company used a customer-managed key. Documented as supported, it didn't work in their migration, and it took four months of tickets with Microsoft to resolve. They had started early, so it cost time, not a crisis.

## Four phases, each with a gate

His approach is four steps, not one big move, in the order Learn recommends:

1. **Readiness assessment**: storage and compute capacity, Commerce use and add-ins, pipelines and their owners, backup retention limits. Gate: a capacity plan and a go/no-go. Mo's minimum for everyone, even teams too busy for the rest.
2. **Proof of concept**: one UDE with pipelines, one less critical sandbox migrated, an environment copy tested, admins and IT trained. Gate: executive approval.
3. **Sandbox migration**: the remaining sandboxes, keeping one in LCS until production moves. Gate: the new release process proven.
4. **Production and handover**: when Microsoft recommends it and away from period close; then retire the LCS-based routines. Gate: LCS no longer needed.

In phase 1, read Learn's add-in list too: Electronic Invoicing, Expense Management and Optimize year-end close must be installed again after migration.

## The first 90 days

- **Days 1–30**: list every LCS environment, check storage in the PPAC capacity report, check that your add-ins work in PPAC, name who signs off on cost and timing.
- **Days 31–60**: a proof of concept with one UDE and one USE, the team learning PPAC on it, release pipelines set up, one or two sandboxes kept in LCS. Visual Studio running locally, with security involved.
- **Days 61–90**: review the proof of concept, train the team on PPAC, decide when to move the other sandboxes, plan production or request early access to move it.

## What I think

<!-- DIEGO: your closing reflection: what you take home, what you would do first, what you are still unsure about. -->

Mo Baygi and DevAnalytic365 go deeper on capacity in a webinar with Dynamics Communities, "D365 F&O LCS to PPAC: The Storage Capacity Decisions You Need to Make", on January 26 at 12:00 ET. Mo said he will release a script there that shows where your Dataverse capacity goes.

## References

- [Migrate finance and operations environments from Lifecycle Services to Power Platform admin center](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/lifecycle-services/migrate-lifecycle-services-environments-power-platform-admin-center) — one-way migration, supported environments, LCS alternatives, recommended sequence, add-ins.
- [Lifecycle Services project creation freeze](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/lifecycle-services/lcs-project-creation-freeze) — February 16, 2026; self-service migration preview in September 2026.
- [Overview of unified admin experience for finance and operations apps](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/finance-operations-apps-overview) — capacity model, 1 GB rule, copy and backup terminology.
- [Unified environment types and templates](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/unified-environment-types-and-templates) — UPE, USE, UDE.
- [Elastic compute for finance and operations apps](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/elastic-compute) — PPR, minimum and maximum AOS, sandbox and production parity.
- [Finance and operations storage capacity](https://learn.microsoft.com/en-us/power-platform/admin/finance-operations-storage-capacity) — entitlement, deficit, clean-up.
- [Dataverse capacity-based storage details](https://learn.microsoft.com/en-us/power-platform/admin/capacity-storage) — blocked operations, notifications, storage overage lifecycle.
- [Back up and restore environments](https://learn.microsoft.com/en-us/power-platform/admin/backup-restore-environments) — 7 and 28 days, managed environments, no download.
- [Tutorial: Copy a Lifecycle Services environment to a unified environment](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/tutorial-copy-lifecycle-services-environment-unified-environment) — copy options and directions.
- [Tutorial: Perform a transaction-less copy](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/tutorial-perform-transactionless-copy)
- [Clean-up routines in Finance and Supply Chain Management](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/sysadmin/cleanuproutines)
- [Manage Dynamics 365 Commerce deployments in Power Platform admin center (preview)](https://learn.microsoft.com/en-us/dynamics365/commerce/dev-itpro/commerce-power-platform-admin-center)

Credits: the session "Migrating from LCS to PPAC: More Than Just a Platform Change", Convergence 2026, December 10, by Mo Baygi (Dynamics 365 Architect, founder of DevAnalytic365). The five decisions, the four phases, the 90-day plan and the [savings calculator](https://explore.devanalytic365.com/lcs-to-ppac-savings-calculator) are his material.
