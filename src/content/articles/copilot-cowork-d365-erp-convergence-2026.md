---
title: "Copilot Chat and Cowork in D365 ERP: what it is, what it costs, how to start"
description: "From Convergence 2026: Copilot Chat inside D365FO, Copilot Cowork working across ERP and Microsoft 365, the licences and Copilot Credits behind it, and the setup Microsoft Learn asks for."
date: 2026-12-21
kind: article
track: ai
versions: ["D365FO"]
tags: ["d365fo", "copilot", "cowork", "mcp", "agents"]
series: "convergence-2026"
seriesPart: 4
mergedFrom: []
pinned: false
draft: true
---

The last session I want to write about from [Convergence 2026](/articles/convergence-2026-miami/) was "Get more done in Dynamics 365 ERP with Copilot and Cowork", with Shelly Bakke and Tina van Heerden from Microsoft and a customer showing its own use. I saw only part of it, so this article is built from the [public slide deck](https://convergence365.com/wp-content/uploads/2026/12/conv26deck-get-more-done-in-dynamics-365-erp-with-copilot-and-cowork-1.pdf) and checked against Microsoft Learn where Learn covers it.

It changes the cards on the table again. Until recently, getting an agent to work on your ERP took real skills to build one. Now a Cowork client with the right skills, through the ERP MCP server, does much of the same job. What I take from it is that you need an open mind all the time: don't get discouraged by every new thing, and keep changing your own mindset.

## Two experiences: Chat and Cowork

The session split Copilot for ERP into two things.

**Copilot Chat in ERP**, marked *public preview* in the slides, comes in two forms:

- **Embedded chat in ERP**: a side pane inside the Dynamics 365 form, to "ask, check and act" on the record in front of you.
- **ERP plugin for Chat**: ERP data and actions inside Microsoft 365 Copilot Chat.

**Copilot Cowork** is the agentic experience inside Microsoft 365 Copilot. You describe the outcome, Cowork plans the steps, works across ERP, mail, meetings, files and chats, and checks in along the way. It reaches Finance and Operations through a plugin, and [Learn](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/enable-copilot-cowork-erp) confirms how: "The Dynamics 365 ERP apps plugin connects Copilot Cowork to your finance and operations apps environment through the Dynamics 365 ERP MCP server." That is the same MCP server I wrote about in [part 2](/articles/erp-agents-mcp-business-skills-convergence-2026/).

The slide that compares them is the most useful one in the deck:

| | Chat | Cowork |
|---|---|---|
| Best for | A question or task about the record in front of you; a single action | Multi-step work across ERP, mail, files and people |
| Takes | Seconds | Minutes |
| You get | An answer, a summary, a next step or a single record change | A finished job: workbook, drafts, plan, follow-ups |

The session's own summary: Copilot for the moment, Cowork for the multi-step job.

![Slide "Chat or Cowork?": Chat & Dynamics 365 ERP (preview) for a question or task about the record in front of you, in seconds; Copilot Cowork & Dynamics 365 ERP for multi-step work across ERP, mail, files and people, in minutes](/images/articles/copilot-cowork-d365-erp-convergence-2026/chat-or-cowork.jpg)
*Source: [session slide deck](https://convergence365.com/wp-content/uploads/2026/12/conv26deck-get-more-done-in-dynamics-365-erp-with-copilot-and-cowork-1.pdf), Convergence 2026.*

## Who decides what

The deck puts responsibility in four places. Cowork reasons and drafts. People approve in the flow of work: per the slides, nothing is sent or changed without a yes. Dynamics 365 enforces business logic and each person's security roles. Admins govern sign-in, admin center controls and audit.

The security part is on Learn too: the plugin "exposes only the entities, forms, fields, actions, and business data that the authenticated user's finance and operations apps security roles permit." Cowork can't do anything the person couldn't already do in D365.

## What it costs

This is where the two experiences differ most.

- **Copilot in ERP (the chat)**: per the slides, included in the ERP licence for Finance, SCM, Commerce, Project Operations and HR full users, Premium included. It needs Copilot Chat access; a Microsoft 365 Copilot licence adds grounding in mail, chats and files.
- **Cowork**: a Microsoft 365 Copilot licence per person, a qualifying finance and operations licence for each user (Learn lists which ones qualify), and Copilot Credits for every task.

![Slide "What each Copilot experience needs": Copilot in ERP (preview) is included in the ERP licence; Cowork needs a Microsoft 365 Copilot licence, a qualifying finance and operations licence and Copilot Credits](/images/articles/copilot-cowork-d365-erp-convergence-2026/licences.jpg)
*Source: [session slide deck](https://convergence365.com/wp-content/uploads/2026/12/conv26deck-get-more-done-in-dynamics-365-erp-with-copilot-and-cowork-1.pdf), Convergence 2026.*

The slides explain that each Cowork task is priced from four inputs: the model used, context retrieval, tool calls and runtime. They give rough sizes:

| Task | What it looks like | Estimated credits |
|---|---|---|
| Light | Few sources, light reasoning, one short output | 100–300 |
| Medium | Many sources, structured reasoning, 2+ outputs | 300–700 |
| Heavy | Broad aggregation, deep reasoning, many outputs | over 700 |

These are the session's estimates, not a price list. To keep the cost predictable, the session suggested:

1. A spending policy that selects Cowork. It is what grants access, not only a budget.
2. A monthly limit per user. The guidance given was at least 2,000 credits.
3. Alerts to admins and users before limits are reached.
4. Model templates that set which models Cowork can use.
5. The cost management dashboard for admins, and `/cost` inside Cowork for each person: credits for the session, for the month, percentage left and reset date.

## What you need to start

From [Learn](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/enable-copilot-cowork-erp), for Cowork with ERP:

- **Version**: at least 10.0.47, 10.0.46 PQU-2 or 10.0.45 PQU-7.
- **Environment**: Tier 2 or above, or a unified developer environment. Cloud-hosted environments (CHE) and on-premises aren't supported.
- **Tenant**: Copilot Cowork enabled in the Microsoft 365 admin center, usage-based billing and Copilot Credits configured, and "Business Applications data in Work IQ available to Copilot" turned on under Copilot > Settings. Learn notes it can take up to an hour to propagate, and that in some EU regions the Dataverse setting is off by default.
- **Finance and Operations**: the Dynamics 365 ERP MCP server enabled in Feature management (it is on by default), and Cowork added on the **Allowed MCP Clients** page.
- **Users**: install "Dynamics 365 ERP apps" from Cowork, then configure the Finance & Operations connector and pick the environment. Admins can also deploy the plugin to users or groups from the Microsoft 365 admin center.

One gotcha from the same page: don't use the Dynamics 365 ERP apps plugin and the Business apps plugin together. Enabling the Business apps plugin disables the ERP one.

## Choosing the first use case

The part I liked most was not about technology. The session gave two questions to test any scenario:

1. **Who will type the prompt or act on the result?** If you can't name the person, it's a demo, not a use case.
2. **Can this person already do the task in D365?** Cowork inherits their roles. If they lack the right, the scenario breaks in a real tenant.

Good candidates are repetitive (invoice matching, collections, PO status), follow clear and documented rules (expense policy checks, vendor onboarding), or need to sift through a lot of data (reconciliations, supplier risk review). The red flags: one-off decisions that rely on judgment, no process owner or baseline data, a process that is still changing, data with no API or MCP access, and high risk with no human in the loop.

That fourth red flag is the same point I made in part 2: every function has to be reachable through an API, or an agent can't use it.

For prompts, the slides gave three tips: be specific about the company ("in USMF"), use the application's terms ("vendor invoice", "customer credit limit"), and break complex tasks into steps.

The closing advice fits in one line: start small, on purpose. One process, one pilot group, one spending policy, and track value per run against credits per run from the first pilot.

## References

- [Session slide deck (PDF)](https://convergence365.com/wp-content/uploads/2026/12/conv26deck-get-more-done-in-dynamics-365-erp-with-copilot-and-cowork-1.pdf), Convergence 2026.
- [Enable the Dynamics 365 ERP apps plugin for Copilot Cowork](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/enable-copilot-cowork-erp) — prerequisites, setup steps, security, common issues.
- [Use Model Context Protocol for finance and operations apps](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/copilot-mcp) — the ERP MCP server behind the plugin.

Session: "Get more done in Dynamics 365 ERP with Copilot and Cowork", Shelly Bakke and Tina van Heerden, Convergence 2026.
