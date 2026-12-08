---
verdict: bot-ok
ai-trailer: Assisted-by: AI for substantial assistance; Generated-by: AI for entirely generated work; no tool or model names
dco: no repository requirement found (no CONTRIBUTING.md); promote also checks live branch rules and checks
sources:
  - repo: bootc-dev/gh-agentic-workflows
    path: AGENTS.md
    sha: f2f4850e13c6679aab00fa484889eaa683201f5c
  - repo: bootc-dev/gh-agentic-workflows
    path: REVIEW.md
    sha: 0208e26761f9c1195205d42f9a1da8effd791b20
  - repo: bootc-dev/gh-agentic-workflows
    path: .claude
    sha: ea3212ee37b79e5ad335f63163d2f6a79656f088
  - repo: bootc-dev/gh-agentic-workflows
    path: .gemini
    sha: e74adbff6981febb684371fcd5c9a26add88638f
  - repo: bootc-dev/gh-agentic-workflows
    path: .github/agents
    sha: 6bbb2d214ab5c0dded74153f51268425e029088b
  - repo: bootc-dev/gh-agentic-workflows
    path: .agents
    sha: 2f6e584d86ec4dd03f4bdb4ee1ab864027485ad2
checked: 2026-12-08; default-branch sources rechecked against GitHub
rebase: any
---

# bootc-dev/gh-agentic-workflows contribution policy

> This text is LLM generated.

This repository carries the bootc-dev/infra common agent files, so its
policy matches [bootc's record](bootc.md). `.agents` holds only two org
skills (monthly-org-history, onboard-repo), neither about contributions.
[AGENTS.md](https://github.com/bootc-dev/gh-agentic-workflows/blob/main/AGENTS.md)
says "Human review is required for all code that is generated or assisted by
a large language model" and that only explicit human action adds a
Signed-off-by. It asks for `Assisted-by: AI` or `Generated-by: AI`, without
tool or model names. REVIEW.md's request for tool and model names conflicts;
follow the agent-specific AGENTS.md rule. There is no CONTRIBUTING.md.

Bot-written PR text is permitted, subject to the operator reviewing it. The
operator's promotion request authorizes their sign-off; this record does not
itself authorize adding one.
