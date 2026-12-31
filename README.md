# AgentDesk

> An approval queue for AI agent work, so a human sees the decision before anything sends.

Your agent can draft the message in seconds. The harder question is who says yes before it leaves the system.

🚀 **Live Interactive Demo:** [Launch App](https://agentdesk.productbyronee.me)  
🌐 **Full Executive Portfolio:** [productbyronee.me](https://productbyronee.me)

If this helps your work, a star helps other builders find it.

[![CI](https://github.com/roneemedhi/agentdesk-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/roneemedhi/agentdesk-dashboard/actions/workflows/ci.yml)

![AgentDesk home screen, Agents in orbit, You hold the keys, with the agent team orbit diagram and approval navigation](docs/preview-desktop.jpg)

![AgentDesk approval flow in three steps, open the live demo, pick a fictional approval, then approve, edit or reject it locally](docs/approval-flow.gif)

![AgentDesk on a phone, Agents in orbit, You hold the keys, with Planner and Approvals navigation and the agent orbit diagram below](docs/preview-phone.jpg)

## Try it in 60 seconds

Open the [live demo](https://agentdesk.productbyronee.me). Pick a fictional approval from the queue. Approve it, edit it, or reject it, then read the decision the queue records.

Nothing sends. The point is the human decision before anything leaves the system.

## Who it is for

Founders, product leaders and operators who want to plan agent work, see how a small agent team would hand it over, and approve or reject each external action themselves.

## What it does

- **Task Planner:** turn a goal into steps with owners, deadlines, suggested tools and approval points.
- **Multi-Agent Team Simulator:** watch Researcher, Planner, Writer, Reviewer and Operator roles hand work to each other in a simulated run log.
- **Approval Queue:** add an action awaiting a decision, then approve or reject it locally. Nothing external happens without a human yes.
- **Research Brief Builder:** turn a question into sources to check, an outline and a deliverable checklist.
- **Routines and Connectors:** list daily or weekly routine templates and catalogue the connector types you use, with status you set yourself.
- **Share your plan:** copy the plan summary or share it on WhatsApp when you choose to.
- **Agent workflow walkthrough:** orbit the five agent roles and the approval gate, with hotspots, a guided tour, minimap, zoom, reset and a plain station list. Reduced-motion and low-power devices start flat.
- **Approval capacity:** estimate human review time for a queue, with numbers kept between 0 and 1,000,000 and edge cases explained in plain language.

## What to try first

1. Enter a goal in the Task Planner and build a plan with owners, deadlines and approval points.
2. Run the Multi-Agent Team Simulator and watch the five roles hand work to each other.
3. Add an action to the Approval Queue, then approve or reject it locally. Nothing is sent or published.

## How approval works

```mermaid
flowchart LR
    A[Agent drafts action] --> B[Approval Queue]
    B --> C{Human decision}
    C -->|Approve| D[Action can proceed]
    C -->|Reject| E[Action stops]
    C -->|Edit| A
    D --> F[Result recorded locally]
    E --> F
```

In this demo the decision and result stay in your browser. Nothing is sent, published or charged.

### Approval Queue examples

These fictional examples show what a reviewer might check in the [Approval Queue](#how-approval-works).

- **Email.** An agent drafts a launch announcement for everyone on a mailing list. Some recipients opted out. The reviewer rejects the send, so the draft stays private.
- **Refund.** An agent proposes a refund for a delayed order. The amount exceeds the team's approval limit. The reviewer edits the action to request a manager's review, leaving the refund pending.
- **Deployment.** An agent proposes deploying a fix during peak traffic. A restart could interrupt active sessions. The reviewer checks the rolling deployment plan and approves the release. The queue records the decision.

## More from this set

[Awesome AI Product Tools](https://github.com/roneemedhi/awesome-ai-product-tools) is the catalogue of free live demos.

[AI Feature ROI Calculator](https://github.com/roneemedhi/ai-feature-roi-calculator) puts an AI feature's cost and payback on one page before you build it.

## Status

Free dashboard, runs locally in your browser, no account needed. AgentDesk Pro is listed at ₹499, enquiry only, with no payment link in the app. Enquire via [productbyronee.me](https://productbyronee.me).

## Run locally in under 3 minutes

```bash
git clone https://github.com/roneemedhi/agentdesk-dashboard.git
cd agentdesk-dashboard
npm install
npm run dev
```

Then open the local URL Vite prints. Production build:

```bash
npm run build
```

## Tech stack

Vite, vanilla JavaScript and CSS. Responsive, WCAG AA dark and light themes set before first paint from your saved choice or system preference, external scripts only under the live CSP. Tests: `npm test`. Deployed on Cloudflare Pages at agentdesk.productbyronee.me.

## Contributor start here

New here? Start with a good first issue, keep the change small, and describe how you tested it. Maintainer review target is 1 working day. Please do not commit secrets, API keys, personal data or real customer examples. Fictional examples are welcome and should be labelled fictional.

Good first areas: keyboard focus, empty states, Markdown export, reduced motion, accessible names and approval scenario docs.

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first, keep changes focused, and describe how you tested them. Never commit secrets, API keys or personal information.

## Licence

MIT, see [LICENSE](LICENSE)
