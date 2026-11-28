# Planning guidance

> This text is LLM generated.

Triage and epic-planning runs for issues in this repository read this file
through the `guidance` key in [.github/pass.json](../.github/pass.json); see
agent-board's [repository guidance](https://github.com/cgwalters-forge/agent-board/blob/fedd059e0dca8bb23c4f162330e9626ed4e58ebb/docs/pass.md#repository-guidance).
Issues and epics in work repositories do not get this file.

## CI repairs

This adapts agent-board's [CI repair plans](https://github.com/cgwalters-forge/agent-board/blob/fedd059e0dca8bb23c4f162330e9626ed4e58ebb/docs/job-plans.md#ci-repair-plans).
For a CI incident in a work repository that a tracker issue or epic covers,
verify the failures, then group only causes shown to belong to that incident
into one implement plan. List each cause and its evidence in the brief, and
ask the implement job to document each cause as its own commit. Initial
publication carries one commit, so there each cause gets its own paragraph
of the commit message. Never disable
checks. If the evidence links a new cause to a repair already in progress for
the same incident, report it for operator follow-up instead of proposing a
sibling repair. An open PR or a body marker alone is not proof of a shared
incident.

## Epic decomposition

Open one child issue per verified recurring failure, with its evidence: the
job, the first error and how often it fails. Include implement plans only for
work that can run hosted now. Give P1 to work that blocks an epic's
acceptance and P2 to hardening.
