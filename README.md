# AgentDesk

> AgentDesk — Free agentic AI dashboard for planning, simulating and approving agent work (Free · Pro ₹499 enquiry)

🚀 **Live Production App:** [Launch AgentDesk](https://agentdesk.productbyronee.me)
🌐 **Full Executive Portfolio:** [productbyronee.me](https://agentdesk.productbyronee.me)

## Overview

AgentDesk is an original, free web dashboard that brings the useful patterns of agentic AI tools into one place: turn a goal into agent steps, simulate a multi-agent team, list scheduled routines and connectors, build a research brief, and keep an approval queue so nothing external happens without a human yes. It does not copy any proprietary product, bypass any service's limits, or access anyone's accounts — everything runs locally in your browser.

## Key Capabilities

- **Task Planner:** Goal → steps, suggested tools, schedule and approval points.
- **Multi-Agent Team Simulator:** Researcher, Planner, Writer, Reviewer and Operator roles with a simulated run log.
- **Scheduled Routines:** Daily/weekly routine templates with next-run labels.
- **Connectors Overview:** Catalogue of connector types (email, calendar, files, chat, code, payments) with status you set yourself.
- **Research Brief Builder:** Question → sources to check, outline and deliverable checklist.
- **Approval Queue:** Add actions awaiting approval; approve/reject locally — nothing is sent anywhere.
- **Allowance-Saving Tips:** Practical ways to get more from free AI tiers legitimately (batching, templates, smaller models, caching plans).
- **Share:** Copy or WhatsApp-share your plan summary.

## Tech Stack

- Frontend: Vite, vanilla JavaScript, CSS (responsive, dark/light)
- Monetization & Hosting: Razorpay activation flow deployed on Cloudflare Pages (https://productbyronee.me)
- Architecture: Rapid AI-native 0→1 product built by Ronee Medhi ([LinkedIn](https://www.linkedin.com/in/roneemedhi))

## Run locally

```bash
npm install
npm run dev
npm run build   # outputs dist/
```

## Pricing

Free dashboard. Pro enquiry ₹499 via the public Razorpay link in the app (exact amount + note, manual activation after verification). No secrets are stored in this repo; see `.env.example` for placeholder names only.

## Licence

MIT — see `LICENSE`.

## Repository Structure

- Source code is organised in this repository (`src/` where applicable, otherwise the static site entry point).
- `tests/` — smoke tests (`node tests/smoke.test.mjs`).
- `.github/` — issue/pull-request templates, CODEOWNERS and CI workflow.

## Contributing, Security and Changelog

See [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), [SECURITY.md](SECURITY.md) and [CHANGELOG.md](CHANGELOG.md). Never commit secrets, API keys or personal information; use `.env.example` placeholders only.
