---
title: "ERP agents after Convergence 2026: MCP, Business Skills and context"
description: "What Convergence 2026 showed about agents in D365FO: the ERP MCP server, Business Skills in the AOT, AI descriptions and agent-specific security."
date: 2026-12-21
kind: article
track: ai
versions: ["D365FO"]
tags: ["d365fo", "copilot", "mcp", "agents", "business-skills"]
series: "convergence-2026"
seriesPart: 2
mergedFrom: []
pinned: false
draft: false
---

Last week I was at [Convergence 2026 in Miami](/articles/convergence-2026-miami/). One of the sessions was "What's new in ERP agent extensibility" by Jared Hall and Vanya Lebedev from Microsoft's ERP agent team.

The Dynamics 365 ERP MCP server has been around for about a year. This time the message was not "more tools". It was **context**. Microsoft said its evaluation team runs thousands of prompts every day against the MCP server, measuring accuracy and token use. Their conclusion: the agent can already reach the data and the business logic. What decides the quality of the answer is how much relevant context it gets.

For those of us who write X++, that becomes two concrete jobs. Make our solutions reachable by an agent through the right objects. And write down how the business works in a form an agent can read.

I went to Miami to ride the wave. This is a time when you need to see up close how the market is moving. It is a period of deep change, and the job is to find a balance between a world that shifts under your feet and the stability of organizations that are not ready for that change yet.

## How the agent reaches F&O

The MCP server gives the agent three families of tools, all documented on [Microsoft Learn](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/copilot-mcp):

- **Data tools** do CRUD through data entities: `data_find_entity_type`, `data_get_entity_metadata`, `data_find_entities` and the others.
- **Form tools** open menu items, set control values and click buttons. They work on the server-side view model, not in the browser client.
- **Action tools**, `api_find_actions` and `api_invoke_action`, call X++ classes that implement `ICustomAPI` and are secured through a menu item.

At Convergence the architecture slide had a fourth box next to these: **IQ tools**. That is where business skills come in. On Learn, the agent already reads a skill with the `iq_read_skill` tool.

The agent picks a tool from the metadata: labels, names, and the meaning of entities and fields. Whatever we deploy (extensions, new entities, personalization) is picked up dynamically and filtered by the roles of the signed-in user.

## Make your solution AI-ready

One slide put the order of preference in plain words. Its title was "Make your F&O solutions AI-ready":

1. **Data entities.** Preferred path: read and write business data directly.
2. **Custom APIs.** Also a preferred path: invoke business actions without navigating the UI.
3. **Forms.** Only to fill gaps where entity or API coverage is missing. In the slide's words, UI interaction is slow.

Under them were three actions: close entity coverage gaps, expose business actions, add AI descriptions. The slide ended with: start with one solution, identify the scenarios that still depend on forms, and build an entity or API path for each.

![Slide "Make your F&O solutions AI-ready": data entities and custom APIs as preferred paths, forms only where coverage is missing](/images/articles/erp-agents-mcp-business-skills-convergence-2026/ai-ready.jpg)

Learn says the same about data tools: for standard CRUD they perform better and need fewer tool calls than form tools. This matters for X++ solutions where the logic sits behind a form button or dialog. An agent can still reach it through form tools, but that is the slowest path. An entity or an `ICustomAPI` class makes the same logic reachable in one call. (I came across the form-context side of this in an earlier experiment, [extending Copilot chat in F&O](/articles/extending-copilot-chat-d365fo/).)

## Business Skills

A business skill is a set of instructions that tells the agent how *your organization* completes a task: which steps, which policies, which entities and actions to use. The slide gave the formula: **name + description + business process instruction + resources**.

![Slide "Business skills": a skill is name, description, business process instruction and resources, shared across agents and compatible with role-based access control](/images/articles/erp-agents-mcp-business-skills-convergence-2026/business-skills.jpg)

Jared explained why skills also belong in the ERP and not only in Copilot. A personal Copilot skill is like an Excel file sent around by e-mail: everyone ends up with their own copy. A business skill lives in the environment and is managed centrally. Every agent that connects through the ERP MCP server or Work IQ gets the same version, whether it runs in Copilot Studio, Cowork, VS Code or Claude.

On Learn the feature is [Business skills for Dynamics 365 ERP](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/mcp/erp-business-skills), and it is **in preview**. It is listed as a new feature in the [10.0.50 platform update](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/fin-ops/get-started/whats-new-platform-updates-10-0-50) and you turn it on in Feature management. In the Q&A, Microsoft said it is in 10.0.50 and is being backported to 10.0.49 and 10.0.48. I have not found the backport on Learn yet.

There are two kinds of skill.

![Slide "Business skill sources": built-in skills authored in the AOT, custom skills authored in the ERP application or by an agent](/images/articles/erp-agents-mcp-business-skills-convergence-2026/skill-sources.jpg)

**Custom skills** are created in the application, under System administration > Setup > Business skills (preview). Learn describes three ways to create one: on that page, from a Task recorder recording, or by asking an agent to turn a finished task into a skill. The demo used the agent route. Jared asked for his top ten customers by credit limit, asked for a pie chart, and then told the agent to save the whole thing as a business skill. Both speakers made the same point: you should almost never write a skill by hand. Work through the task with the agent until the result is right, then ask it to write the skill.

Custom skills are shared by security role and by legal entity. To share one you need the **Business skill maintainer** role, and you can only share with roles you hold yourself. For our customers, that raises a governance question: who may write instructions that change how, say, the AP team's agents behave?

**Built-in skills** are the part for developers. A skill is now an AOT element. Learn covers it in [Create built-in business skills](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/mcp/built-in-business-skills). In Visual Studio, choose Add > New item > **Skill**. You get an `AxSkill` element with a required `SKILL.md` and optional resources. It builds into your model and ships in the same package as the tables, forms and classes it describes. After deployment, a sync adds it to the business skills catalog.

The point of this design is to avoid version skew. A skill that names entities and forms ships together with them, so it never refers to an object that isn't in the environment. Microsoft said it ships 39 built-in skills and suggested running them in Copilot as examples of good skills. I have not seen that list on Learn.

Some rules that affect how skills get written:

- **Built-in skills are available to everyone.** You can't restrict a built-in skill to a role. Anything sensitive or specific to one customer belongs in a custom skill.
- **Editing a built-in skill forks it.** Its source changes to "Built-in (modified)" and it stops receiving updates from the publisher. **Restore** brings back the base version.
- **The description drives discovery.** The agent reads the descriptions to choose a skill. Say what the skill does, which requests should trigger it, and what it is *not* for.
- **Use prefixes.** Vanya compared it with ISV classes: prefix skills and resources to avoid name collisions. Learn asks for a lowercase kebab-case name that starts with the module, such as `sales-create-order`.
- **Refer to ERP objects, not MCP tool names.** Tool names can change. A skill should talk about entities, forms and actions.

For the structure, Vanya used the term **progressive disclosure**. Keep `SKILL.md` short, put the steps in separate markdown files under Resources, and link them with relative paths. The agent loads a step only when it needs it. Resources can also hold scripts, for clients that run them in a sandbox, and HTML templates for the output. He said support for Word and Excel templates is coming.

Learn adds a detail that the demo didn't show. For a built-in skill, the name and description are properties of the AOT element, so `SKILL.md` starts directly at a `##` heading. A minimal sketch, with made-up content:

```markdown
## Create a purchase requisition from a vendor quotation

1. Read the quotation and identify vendor, items, quantities and prices.
2. Follow [line rules](rules/line-rules.md) to build the lines.
3. Show the draft to the user and ask for confirmation before you save.
```

**Built-in skill extensions** were marked as *coming soon*. In the demo, Vanya right-clicked a skill and chose "Create extension", as you would for a table or a class. Only `SKILL.md` and markdown or text resources can be extended, and a file with the same name is concatenated with the base. Scripts and HTML are locked. An extension can also insert instructions after a specific step of the base skill. Partners and ISVs could then adapt Microsoft's skills to a customer's process without forking them.

For me this changes a lot. With Business Skills the agents start to speak your language. Your business was always the missing piece to make the agentic part work: agents have to speak your language, not a generic one that can change every time. That, together with customizing skills locally, is what will make my agents work the way I would.

## A concrete example: 19 notebooks

The clearest example of a business skill came the next day, in "Copilot and Cowork in Dynamics 365 ERP". Marcel Aurnhammer, speaking for a customer, showed purchase requisitions created by Copilot in ERP from a vendor quotation. The draft requisition was ready in seconds.

Then he ordered 19 notebooks. Without a skill, the agent created one line with quantity 19. With their business skill ("if the item is serialized, create one line per unit, quantity 1") it created 19 lines with quantity 1, so the serial number and asset data had a line to go on.

The customer's own numbers: after they lowered the PR/PO threshold from €5,000 to €500, 90% more purchases go through PR/PO and 34% more of their total spend is under control. Their closing line was: Copilot gives speed, business skills steer consistency, people stay accountable.

## AI descriptions

The second new kind of context is **AI descriptions**: short text written for agents and attached to data entities, entity fields and forms. Vanya's reasoning: F&O has about 5,000 tables and more than 10,000 columns, and labels alone don't always tell the agent which object to use.

His example came from his own team. They needed agents to be able to share skills with security roles, but the security role entities are on the MCP server's restricted list. So they built a custom action that looks up the roles a user can assign. The agent still didn't find it. It started working only after they added an AI description that pointed the agent to that action.

The demo didn't show how this looks in Visual Studio, but Learn does: [Add AI descriptions for the Dynamics 365 ERP MCP server](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/mcp/mcp-ai-descriptions). It is plain X++: a `public static void` method with `[McpAiDescriptionProviderAttribute]` that takes an `McpIAiDescriptionBuilder`. You put it on your own entity, or in a class extension of a standard entity or form. Entity and field names here are illustrative:

```xpp
[ExtensionOf(dataEntityViewStr(CustCustomerV3Entity))]
public final class CustCustomerV3Entity_MyIsv_Extension
{
    [McpAiDescriptionProviderAttribute]
    public static void describeMyIsv(McpIAiDescriptionBuilder _builder)
    {
        _builder.appendDescription(
            'Loyalty memberships for a customer are in the MyIsvLoyaltyMembers entity.');

        _builder.appendFieldDescription(fieldStr(CustCustomerV3Entity, CustomerAccount),
            'To find loyalty memberships, filter MyIsvLoyaltyMembers by this value.');
    }
}
```

Some details on Learn are easy to miss, because they fail silently:

- A method with the wrong signature is skipped, with no error.
- The text from all providers is joined, in no guaranteed order.
- The joined text is cut at 1,500 characters for an entity or form and at 500 for each field.
- A field description appears only for fields the user can read.

AI descriptions say *what an object is*. Skills say *how the process runs*.

## Security: one person, several permission sets

The MCP server enforces F&O roles, duties and privileges, so an agent can never do more than its user. The [security page on Learn](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/mcp/mcp-security) states this, and Jared repeated it in the session. The **Allowed MCP clients** page controls which agent platforms may connect at all.

The roadmap goes further. One slide, "Separate permissions for agent access", was marked *coming soon*. It used Alex, an AP clerk, as the example:

- in the web client, Alex has the full AP clerk permissions;
- through Copilot, "Alex + Copilot" can inquire into vendor invoices;
- through Cowork, "Alex + Cowork" can view vendor invoices;
- through a custom agent, "Alex + Custom agent" can maintain vendor invoices.

![Slide "Separate permissions for agent access": the same AP clerk gets a different permission set in the web client, Copilot, Cowork and a custom agent](/images/articles/erp-agents-mcp-business-skills-convergence-2026/agent-permissions.jpg)

Behind it, Microsoft described a new security context: the user plus an application ID. The plan is for it to appear on records too, so createdBy and modifiedBy show which surface made the change.

For auditing, the slide listed MCP events exported to Application Insights and the ERP MCP server onboarded to Agent 365, which Jared called work in progress. **MCP configurations** are also coming. An administrator or partner will be able to change the restricted list of entities, forms and actions, and set limits for specific scenarios. Today that list is fixed in code: security and feature management are excluded, and Learn lists the excluded forms.

![Slide "Auditing": agent user identity on records, MCP events exported to Application Insights, ERP MCP server onboarded to Agent 365](/images/articles/erp-agents-mcp-business-skills-convergence-2026/auditing.jpg)

## Where it runs

ERP data also reaches [Work IQ](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/erp-in-work-iq), in preview and from 10.0.50. There are two parts:

- **Ask** is read-only and searches a fixed set of commonly used entities. I count 42 in the configuration published on Learn, which matches the number given in the session.
- **ERP MCP in Work IQ** is the full MCP server, exposed through the Work IQ MCP server.

| Client | ERP data in Ask | ERP MCP in Work IQ |
|---|---|---|
| Copilot Studio | Supported | Supported |
| GitHub Copilot in VS Code | Supported | Supported |
| Third-party MCP clients (e.g. Claude) | Supported | Supported |
| Microsoft 365 Copilot Chat | Supported | Not supported |
| Copilot Cowork | Supported | Supported |

On the user side, [Copilot in Dynamics 365 ERP apps](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/copilot-erp-enable) is in preview and off by default. Full users with eligible Finance, SCM, Commerce, Project Operations or HR licenses get the basic embedded experience without an extra Microsoft 365 Copilot license. Grounding in mail, chats and files needs that extra entitlement.

The MCP server itself has a cost on clients other than Copilot Studio: 0.1 Copilot Credits per tool call, with Finance Premium and Supply Chain Management Premium licenses exempt ([MCP page](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/copilot-mcp)). Every tool call counts, which is one more reason for an entity read over a long walk through a form.

## What changes in how we build

I came home with two rules for our development cycle.

**Skills are part of the development cycle.** A built-in skill is an AOT element: it builds into the model and ships in the same package as the code it describes. So we treat it like code. When we design a feature, we also design the skill that tells an agent how the process runs, and it goes through the same review, the same branch and the same release. A feature without its skill is a feature that an agent will use badly, or not at all.

**Every function must be reachable through an API.** If a piece of logic sits only behind a form button, an agent can reach it only the slow way, through form tools. From now on, every function we build gets a data entity or an `ICustomAPI` path, with an AI description that tells the agent when to use it.

This is not only about agents. The same path is what automated tests need. A test that drives F&O through the MCP server calls the same entities and actions an agent would, so it checks the business logic and the agent-readiness of a feature at the same time.

In practice, for our extensions:

- a pass to find the scenarios reachable only through forms, and an entity or API path for each;
- AI descriptions on our entities and on the standard entities we extend;
- skills written next to the objects they describe, with a module prefix and a precise description, tested on a 10.0.50 sandbox.

## References

Sessions at Convergence 2026, Miami:

- "What's new in ERP agent extensibility" (deck: "Dynamics 365 ERP agent extensibility: Managing agent context"), Jared Hall and Vanya Lebedev, Microsoft, 9 December 2026.
- "Copilot and Cowork in Dynamics 365 ERP" (deck: "Get more done in Dynamics 365 ERP with Copilot and Cowork"), Shelly Bakke and Tina van Heerden, Microsoft, with Marcel Aurnhammer, 10 December 2026.
- "Manage cost and security for your AI deployments", Microsoft, 10 December 2026.

Microsoft Learn:

- [Use Model Context Protocol for finance and operations apps](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/copilot-mcp)
- [Security for Dynamics 365 ERP MCP](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/mcp/mcp-security)
- [Business skills for Dynamics 365 ERP (preview)](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/mcp/erp-business-skills)
- [Create built-in business skills (preview)](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/mcp/built-in-business-skills)
- [Add AI descriptions for the Dynamics 365 ERP MCP server](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/mcp/mcp-ai-descriptions)
- [Dynamics 365 ERP in Work IQ (preview)](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/erp-in-work-iq)
- [Turn on Copilot in Dynamics 365 ERP apps (preview)](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/copilot/copilot-erp-enable)
- [Platform updates for version 10.0.50](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/fin-ops/get-started/whats-new-platform-updates-10-0-50)
