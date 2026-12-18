---
title: "LCS to PPAC: what I took home from Convergence 2026"
description: "Moving D365FO from LCS to the Power Platform admin center: Dataverse capacity, copies that carry code, backups and the decisions to take before migrating."
date: 2026-12-18
kind: article
track: platform
versions: ["D365FO"]
tags: ["d365fo", "ppac", "lcs", "dataverse", "alm"]
series: "convergence-2026"
seriesPart: 3
mergedFrom: []
pinned: false
draft: true
---

At [Convergence 2026](/articles/convergence-2026-miami/) in Miami I sat in a session on migrating Finance and Operations from Lifecycle Services (LCS) to the Power Platform admin center (PPAC). The speaker was Mo Baygi, a Dynamics 365 architect at a partner, and part of the session was about his own company's services. What follows leaves that aside and keeps the concepts that apply to anyone planning the move.

Little of this is new. Anyone who has followed PPAC for a while has heard most of these points several times: capacity instead of slots, copies that carry code, short backups. What felt different in Miami is that they no longer sound like a roadmap slide. The closer we get to the day of reckoning, the more real they look, so I wrote them down again in one place, as a checklist more than as news.

Moving to PPAC looks like a portal change, and for daily administration it mostly is. What really changes is the cost model, the refresh routine and the backup policy, and those belong to the business as much as to IT. I checked every platform fact on Microsoft Learn; where a point comes only from the talk, I say so.

## Where things stand

Since February 16, 2026, new Finance, Supply Chain Management and Project Operations customers can't create a cloud implementation project in LCS without an approved exception. Existing customers keep their LCS projects. Since September 2026 they also have a self-service migration, per environment, started from the environment page in LCS ([project creation freeze](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/lifecycle-services/lcs-project-creation-freeze)).

There is no retirement date for LCS for existing customers. The speaker said an earlier end-of-2026 target was dropped, and expects an announcement during 2027 with a grace period. That is a guess from someone close to the topic, not a Microsoft date: plan as if the move will become mandatory, without a deadline you can count on.

What doesn't change: the data, the X++ code and the URL users open. Learn confirms that migration changes the control plane, not the database, and that the environment URL and deployed code stay the same ([migration guide](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/lifecycle-services/migrate-lifecycle-services-environments-power-platform-admin-center)).

## Where each LCS feature goes

Most of what we did in LCS moves to PPAC. The rest is spread across tools most teams already have. The table follows Learn's list of LCS scenarios and their replacements:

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

The session also mentioned Electronic Reporting configurations moving to a Dataverse-based repository. I didn't find that in the migration guide, so check it against your own ER setup.

## Three environment types, no more tiers

PPAC has three unified environment types: UPE for production, USE for sandboxes (what tiers 2 to 5 were), and UDE for X++ development, which replaces the cloud-hosted VMs. A USE can't become a UDE, or the other way round ([environment types](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/unified-environment-types-and-templates)).

There is no tier 2, tier 4 or tier 5. Sandbox and production environments use elastic compute: a minimum of two AOS instances (one interactive, one batch), automatic scale-up, a ceiling set by the tenant's Power Platform Requests (PPR), and a maximum of 80 AOS per environment, 40 interactive and 40 batch ([elastic compute](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/elastic-compute)). A UDE always has one AOS.

Sandbox and production share the same performance model. That is good news for testing: what passes in a sandbox now says something about production. The other side is that you can't have a sandbox bigger than production any more. The performance test on an oversized tier 5 is gone.

One case to watch: few users and heavy integrations. PPR comes mostly from user licenses, so a tenant with a small user base that pushes large volumes through integrations gets little compute headroom. PPR add-on packs exist; put them in the cost discussion from day one.

## Dataverse capacity: the elephant in the room

This was the core of the session. We have all heard it before, and it is still the point I would check first.

In LCS you bought environment slots. In PPAC there are no slots: each new environment needs at least 1 GB available of both Operations and Dataverse database capacity, and capacity comes from licenses plus a default entitlement, pooled at tenant level ([unified admin overview](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/finance-operations-apps-overview), [F&O storage capacity](https://learn.microsoft.com/en-us/power-platform/admin/finance-operations-storage-capacity)). A migrated environment's LCS slot isn't returned: the environment consumes capacity like any other.

Every full copy of production takes about as much space as production itself. The speaker's experience was 150 to 300 GB per migrated environment; your numbers will differ, but a few full-size sandboxes add up quickly at list price.

What happens when you run out is documented. Learn lists the operations that are blocked when the required capacity isn't available: create an environment, copy, restore, recover, convert a trial, add Dataverse to an environment ([capacity-based storage](https://learn.microsoft.com/en-us/power-platform/admin/capacity-storage)). Production keeps running. But you can't create even a UDE, and you can't refresh a test environment when a production issue needs reproducing. The migration itself checks database capacity before it starts.

Today going over the F&O entitlement doesn't affect availability, says the F&O storage page. Learn also shows where Dataverse is heading: an upcoming storage validation rollout with an overage lifecycle, where sandboxes over capacity are limited to administrators after 30 days and disabled after 90. Tenants with finance and operations apps are excluded from that rollout for now, so it doesn't apply to us yet, but it shows the direction.

### Sizing it yourself

You don't need a tool to get a first picture:

1. Open the capacity report in PPAC and note used and available capacity, Operations and Dataverse separately.
2. List the environments you want after the move, and count each full copy of production at roughly the size of production.
3. Remember the 1 GB minimum per new environment and the warning PPAC raises when less than 15% remains.
4. The difference between what you need and what you have is either a storage purchase or a clean-up plan.

The lesson from the session was that available capacity matters more than the number of environments.

### Reducing what you use

1. **Decide which environments to keep, merge or delete** before migrating, not after.
2. **Clean F&O data**: batch history, DMF staging tables, database log (with a retention period, and only where you truly need it), workflow history. Microsoft documents [clean-up routines](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/sysadmin/cleanuproutines) for this.
3. **Clean Dataverse data**: system jobs and audit logs. Attachments usually weigh less than people fear, because they sit in file storage, not in the database.
4. **Set retention** for transactional history and integration logs.
5. **Archiving**: Microsoft's long-term retention helps, but in the speaker's view more for performance than for cost. Test it on your data before you count on it.
6. **Transaction-less copy** for refreshes: configuration and master data come over, transaction tables are truncated in the target ([transaction-less copy](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/tutorial-perform-transactionless-copy)).
7. **Monitor capacity** and act on the warnings, not when an operation is already blocked.

<!-- DIEGO: your take on capacity: what you see in the tenants you know, and what you would tell a customer to check first. -->

## Gotchas

**Copies carry code.** In LCS, a database refresh moved data and left code alone. In PPAC, a copy brings data and code together, and Learn says so explicitly ([migration guide](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/lifecycle-services/migrate-lifecycle-services-environments-power-platform-admin-center)). It is the whole platform, Dataverse solutions included: anything you were testing in the target environment gets overwritten. Every refresh procedure written for LCS needs rewriting.

**Copy direction has rules.** A USE or UPE can be copied to a UDE; a UDE can't be copied to a USE or UPE, and a cloud-hosted environment can't be copied to any unified environment ([copy scenarios](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/tutorial-copy-lifecycle-services-environment-unified-environment)).

**Backups: 7 days, 28 at most.** System and manual backups are kept seven days. Only a production *managed* environment can extend that to 14, 21 or 28 days. Backups can't be downloaded as `.bak` or `.bacpac` ([back up and restore](https://learn.microsoft.com/en-us/power-platform/admin/backup-restore-environments)). For customers with regulatory retention requirements, or who need to investigate data from months ago, this alone is a problem. Decide on managed environments, and on what you tell the auditors, before the move.

**The migration button is one-way.** After migration the environment is read-only in LCS and can't be moved back. A more cautious route is to create a new USE in parallel, bring the data over, and keep the LCS sandbox until you are sure. Learn adds a subtler trap: production in LCS is updated by promoting from a sandbox in the same project, so it recommends keeping at least one sandbox in LCS until production moves, to avoid an unplanned code freeze.

**Production.** In the session, production migration was described as not yet generally available, possible by asking Microsoft. The Learn migration guide, updated on December 11, now lists self-service production migration as supported, to be done last after sandbox validation. Check the page on the day you plan it.

**Commerce.** Self-service migration doesn't support environments that use Commerce, and the prerequisite check doesn't detect Commerce usage, so the check is on you. Commerce in PPAC is in public preview, without migration from LCS-managed Commerce ([Commerce in PPAC](https://learn.microsoft.com/en-us/dynamics365/commerce/dev-itpro/commerce-power-platform-admin-center)). For retail customers this is, for now, a stop.

**Add-ins.** If the environment uses Electronic Invoicing, Expense Management or Optimize year-end close, plan to install them again after migration.

**Local Visual Studio, many tenants.** Developers now run Visual Studio on their own machine and connect to a UDE in the cloud. For a partner, switching the target environment takes a few clicks, so deploying one customer's code to another customer's tenant is easier than it should be. That needs a procedure. It also means source code on developer machines: involve security early, and check that the machines can run Visual Studio at all. If developers need VMs instead, that's a cost to count.

**Start early.** The speaker told of a large company using a customer-managed key: documented as supported, it didn't work in their migration and took months of tickets with Microsoft to resolve. They had started early, so it cost time, not a crisis.

## Decisions that belong to the business

The migration is not only an IT project. Each of these needs an owner outside IT:

![Slide "Five decisions the business owns": capacity budget, timing, governance, risk appetite and sourcing, each with its business owner](/images/articles/lcs-to-ppac-convergence-2026/five-decisions.jpg)

1. **Capacity budget** (Finance with IT): buy storage or clean up data first. Without enough capacity, the migration can't start.
2. **Timing** (Finance and Operations): a window that avoids year-end close, peak season and audits.
3. **Governance** (IT): who administers environments, and how partners get access through GDAP.
4. **Risk appetite** (management): migrate now or wait. Even if you wait for production, an assessment and a first sandbox cost little and show the problems early.
5. **Who does the work**: your own team, your partner, or a mix. In every case your team has to learn PPAC, because they will run it afterwards.

## A phased approach

A sensible order, consistent with the sequence Learn recommends:

![Slide "Phased approach": readiness assessment, proof of concept, sandbox migration, production and handover, each closed by a go/no-go gate](/images/articles/lcs-to-ppac-convergence-2026/phased-approach.jpg)

1. **Assessment**: capacity (storage and compute), Commerce use and add-ins, pipelines and their owners, backup retention needs. Outcome: a capacity plan and a go/no-go.
2. **Proof of concept**: one UDE with pipelines that produce unified packages, one less critical sandbox migrated, an environment copy tested, admins trained.
3. **Sandboxes**: the remaining sandboxes, keeping one in LCS until production moves. Outcome: the new release process proven.
4. **Production**: last, away from period close; then retire the LCS-based routines.

## What I think

The journey that started years ago is coming to its end. I still see some road ahead before Microsoft can turn off the taps on LCS, and the thorniest stretch of it is capacity in GB. That remains the crux of the whole migration: everything else in this article is a procedure to rewrite or a habit to change, while capacity is a bill.

I keep hoping the model changes, so that the smaller customers don't risk being cut out. But that is another story.

## References

- [Migrate finance and operations environments from Lifecycle Services to Power Platform admin center](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/lifecycle-services/migrate-lifecycle-services-environments-power-platform-admin-center) — one-way migration, supported environments, LCS alternatives, recommended sequence, add-ins.
- [Lifecycle Services project creation freeze](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/lifecycle-services/lcs-project-creation-freeze) — February 16, 2026; self-service migration since September 2026.
- [Overview of unified admin experience for finance and operations apps](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/finance-operations-apps-overview) — capacity model, 1 GB rule, copy and backup terminology.
- [Unified environment types and templates](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/unified-environment-types-and-templates) — UPE, USE, UDE.
- [Elastic compute for finance and operations apps](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/elastic-compute) — PPR, minimum and maximum AOS.
- [Finance and operations storage capacity](https://learn.microsoft.com/en-us/power-platform/admin/finance-operations-storage-capacity) — entitlement, deficit, clean-up.
- [Dataverse capacity-based storage details](https://learn.microsoft.com/en-us/power-platform/admin/capacity-storage) — blocked operations, notifications, storage overage lifecycle.
- [Back up and restore environments](https://learn.microsoft.com/en-us/power-platform/admin/backup-restore-environments) — 7 and 28 days, managed environments, no download.
- [Tutorial: Copy a Lifecycle Services environment to a unified environment](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/tutorial-copy-lifecycle-services-environment-unified-environment) — copy options and directions.
- [Tutorial: Perform a transaction-less copy](https://learn.microsoft.com/en-us/power-platform/admin/unified-experience/tutorial-perform-transactionless-copy)
- [Clean-up routines in Finance and Supply Chain Management](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/sysadmin/cleanuproutines)
- [Manage Dynamics 365 Commerce deployments in Power Platform admin center (preview)](https://learn.microsoft.com/en-us/dynamics365/commerce/dev-itpro/commerce-power-platform-admin-center)

Session: "Migrating from LCS to PPAC: More Than Just a Platform Change", Mo Baygi, Convergence 2026, December 10.
