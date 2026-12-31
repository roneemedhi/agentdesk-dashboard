# Changelog

All notable changes to AgentDesk are documented here.

## [1.1.0] - 2026-12-31

### Added
- Agent workflow walkthrough with orbit stations, hotspots, guided tour, minimap, zoom, reset, accessible station list and reduced-motion or low-power flat fallback.
- Approval capacity estimator clamping numbers to 0 to 1,000,000 with plain explanations and illustrated edge cases.
- Pre-paint external theme script, WCAG AA light and dark tokens, 48px controls, equal-height cards and CSP, edge-case and contrast tests.

### Fixed
- Inline styles and the inline JSON-LD block removed for the live CSP, footer styling moved to CSS with the footer text unchanged.
- Stored approvals and routines are repaired instead of trusted, and approval ids can no longer collide.

## [1.0.0] - 2026-12-26

### Added
- Task Planner that turns a goal into agent steps, suggested tools, a schedule and approval points.
- Multi-Agent Team Simulator with Researcher, Planner, Writer, Reviewer and Operator roles.
- Scheduled Routines, Connectors Overview and Research Brief Builder.
- Approval Queue for local approve/reject decisions, with nothing sent or published.
- Allowance-Saving Tips and plan sharing.
- README preview, examples, contributing guidance and Discussions for questions and use cases.
- Repository standardisation: documentation, community files, CI and smoke tests.

### Notes
- AgentDesk runs locally in the browser and does not access accounts or bypass service limits.
- AgentDesk Pro is enquiry-only at ₹499. Online payments are currently unavailable in the app.
