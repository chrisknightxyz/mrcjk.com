# Shared AI operating standard (proposal v0.1)

Applies to Claude Code, Codex, Cursor and human contributors. This is project-local, versioned guidance, not a replacement for existing project rules. Follow the owner's current instructions, then repository and scoped instructions; stop and clarify genuine conflicts. Do not silently reinterpret locked decisions.

## Start
1. Read root instructions, scoped AGENTS.md files where relevant, project source-of-truth docs and current task/PR.
2. Verify the exact repository, branch, commit, clean/dirty state and target environment. Never overwrite another agent's work. Use a dedicated branch or Git worktree per task; no force-push, reset, clean, or shared worktree editing.
3. Identify user, problem, intended outcome, constraints, risks, acceptance tests and dependencies. Check existing decisions before proposing change. Unknown facts stay unknown.

## Work and review
- Reuse project design, copy, data, accessibility and engineering conventions; do not copy a reference brand's proprietary UI or assets. No invented claims or metrics. Use the existing package manager and scripts.
- For nontrivial work: frame problem, plan, implement smallest coherent slice, run tests, independently review diff, verify actual UI/flows where applicable. Use a fresh agent/model context for independent review where practical. Record findings and evidence, not scores without tests.
- gstack routing when available: office-hours, plan-ceo-review, plan-eng-review, plan-design-review; review for diff; qa-only/qa for runtime; cso for security-sensitive work; document-release/retro for learning. Read the relevant SKILL.md for the current host. Locate the approved installation via GSTACK_ROOT or the host's skill folders. If required and unavailable, report the blocker; do not claim it ran. Don't install or upgrade unpinned remote scripts automatically. Never invoke land-and-deploy or any automatic merge, production promotion, paid evaluation or external-action skill without explicit approval. Where ship may push or deploy, inspect its behavior first and use review-only alternatives if necessary.
- Verify lint, typecheck, tests, build as applicable; use local mocks or approved sandbox accounts for auth, billing, forms, jobs and data writes. For UI changes check mobile/desktop, keyboard and accessibility, reduced motion, theme, states, SEO/AEO factual accuracy and performance. Record skipped checks and why.
- Open a draft PR with baseline commit, scope, test evidence, risks/rollback, unresolved questions and explicit owner approval gate. Never merge, push to the production branch, promote, change DNS, send real messages, trigger real checkout, migrate live data, enable live jobs or spend money without approval. Preview CI may run automatically; verify its boundary.
- Secrets, customer data, client-sensitive commercial information and local session tokens stay out of commits, logs, handoffs and cross-project context. Use approved scoped access.

## Shared memory and handoff
Keep stable truth in the existing project's product/design/architecture docs; use an established decision ledger or ADR for approved decisions and supersessions. Use the issue/PR as current task status, not a parallel roadmap. At each handoff update the PR (or project handoff doc if already maintained) with:
- task/issue and outcome, branch/commit/PR, changed files and why
- decisions and links, current state and exact next action
- checks actually run and results, blockers, risk, rollback, approval needed
- owner of next step and date
A new agent reads the repo and PR, independently checks evidence and continues on its own worktree. Native model conversation histories, local memory and installed tools are not synchronized. Never assume they are. Avoid duplicate copies of truth; resolve disagreements via git history and owner decision.

## Shared standards version
This is the self-contained initial snapshot. Proposed future central private repository: ai-operating-system. Promote updates by reviewed PRs pinned to a central version/commit, never by live fetching mutable instructions at agent startup. Keep project-specific rules authoritative and keep shared content generic; no client details in shared standards.
