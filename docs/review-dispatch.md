# Review-only dispatch caller

> This text is LLM generated.

forge-sync requires every repository in
[repos.json](../.github/forge-sync/repos.json) to have a
`.github/workflows/dispatch.yml` whose `jobs.review.uses` is exactly the
manifest's `review_call` (README, "Caller drift prerequisite for PR #1500").
Eight of them have no `dispatch.yml`: agent-board, agenthome, actions,
review, forge-infra, cgwalters-forge.github.io, atomic-linux-sandbox and
misctool. They need only the review lane, not tracker's other kinds, so
the caller below is tracker's `review-gate` and `review` jobs and nothing
else. It is not installed here; `just test-review-caller` checks it against
tracker's `dispatch.yml` and runs it through `just forge-sync-drift`.

## Installing it

Copy the block unchanged to `.github/workflows/dispatch.yml` in the target
repository, one pull request per repository, reviewed there. Do not set the
repository variable `REVIEW_DISPATCH`: the caller then refuses every review,
so merging it starts nothing. The inputs are exactly those agent-board's pass
sends for a review start, so a dispatch with any other input or kind is
refused by GitHub before a job runs. The run name is the one the pass finds
its starts by, `review OWNER/REPO#N HEAD (POOL)`. A change of the review pin
moves tracker's `dispatch.yml`, the manifest and this block together.

```yaml
# Review-only dispatch caller, from cgwalters-forge/tracker's
# docs/review-dispatch.md; keep it identical to that block.
name: dispatch
run-name: ${{ inputs.kind }} ${{ inputs.repo }}#${{ inputs.item }} ${{ inputs.head }} (${{ inputs.pool }})

on:
  workflow_dispatch:
    inputs:
      task:
        description: Not used; the pinned wrapper owns the review task
        type: string
        required: true
      repo:
        description: Public target repository, OWNER/NAME
        type: string
        required: true
      item:
        description: Pull request number in repo
        type: string
        required: true
      kind:
        description: Only review
        type: choice
        options: [review]
        required: true
      head:
        description: Required exact lowercase 40-hex expected PR head
        type: string
        required: true
      pool:
        description: Required key in trusted REVIEW_POOLS, resolved only by the pinned wrapper
        type: string
        required: true

permissions: {}
concurrency:
  group: dispatch-${{ inputs.kind }}-${{ inputs.repo }}-${{ inputs.item }}
  cancel-in-progress: false

jobs:
  # Threat: a manual/producer review dispatch could start duplicate, unpaced
  # inference while legacy events remain authoritative. Only a trusted repo
  # variable can activate this route; dispatch inputs cannot override it.
  review-gate:
    if: ${{ inputs.kind == 'review' }}
    runs-on: ubuntu-26.04
    timeout-minutes: 1
    permissions: {}
    steps:
      - name: Validate dormant review route
        env:
          ACTIVATION: ${{ vars.REVIEW_DISPATCH }}
          HEAD: ${{ inputs.head }}
        run: |
          node -e '
          if (process.env.ACTIVATION !== "enabled") throw Error("ordinary reviews are disabled");
          if (!/^[0-9a-f]{40}$/.test(process.env.HEAD) || process.env.HEAD.length !== 40) throw Error("review requires exact expected head");
          '

  review:
    needs: review-gate
    if: ${{ inputs.kind == 'review' }}
    # Immutable wrapper, not a release tag.
    uses: cgwalters-forge/actions/.github/workflows/cgwalters-agentic-job.yml@6493866de27367abf800e5be41b9e62508a33f0b
    permissions:
      contents: read
      issues: write
      pull-requests: write
      actions: read
      id-token: write
    with:
      kind: review
      repo: ${{ inputs.repo }}
      item: ${{ inputs.item }}
      head: ${{ inputs.head }}
      pool: ${{ inputs.pool }}
      task: Review the expected head using base-owned policy.
    # No secrets: publication uses this base repository's job token.
```

## agentic-job

agentic-job already has a `dispatch.yml`, its own `target` and `run` jobs
for every kind, review included, and a `workflow_call` interface that CI and
copies of it use. Replacing it would change all of that, so add the review
lane beside it instead, in one pull request there:

- Add `head` and `pool` to `workflow_dispatch` inputs only, both
  `type: string` with `default: ''`; `workflow_call` stays as it is.
- Add `if: ${{ inputs.head == '' }}` to `target`. `run` needs `target`, so
  both keep running exactly as now for every dispatch and call without a
  head, which is every existing one.
- Add the block's `review-gate` and `review` jobs with
  `if: ${{ inputs.head != '' }}` on both. The gate's script also refuses a
  `kind` other than `review`, so a head never reaches another kind, and any
  non-default `item-repo`, `base`, `source-comment`, `status-comment`,
  `session`, `idle-minutes` or `runner`, which the lane would otherwise drop
  silently.
- Fold the existing `run-name` into one expression, so a lane run gets the
  producer's title and every other run keeps exactly today's name (this is
  the 16 December `run-name` of agentic-job's main):

  ```text
  run-name: ${{ inputs.head && format('review {0}#{1} {2} ({3})', inputs.repo, inputs.item, inputs.head, inputs.pool) || format('{0} {1}#{2}{3}{4}{5}', inputs.kind, inputs.item-repo || inputs.repo, inputs.item, inputs.item-repo && format(' for {0}', inputs.repo) || '', inputs.session && ' session' || '', inputs.runner && format(' on {0}', inputs.runner) || '') }}
  ```

The lane makes agentic-job's own `dispatch.yml` call the actions wrapper,
which pins agentic-job: a cycle between pinned commits, not a moving one.
The file's header must then tell copiers to drop the lane. Of the actions and
agentic-job workflows, those tracker calls (the actions wrapper and the
reusable workflows it pins) run with tracker's secrets once merged; neither
new `dispatch.yml` is one of them, but review those pull requests with that
in mind.

## Before activation

Installing the caller is not enough to run a review. The pinned wrapper also
reads the base repository's review bounds and its `REVIEW_POOLS` variable;
those, `REVIEW_DISPATCH=enabled` and the pass's settings belong to the
cutover in [#1171](https://github.com/cgwalters-forge/tracker/issues/1171).

## Rollout order

1. The seven non-wrapper repositories (misctool, cgwalters-forge.github.io,
   atomic-linux-sandbox, forge-infra, agenthome, review, agent-board) install
   the block. Each merge drops one review drift line from the daily run.
2. actions installs the block, then agentic-job adds the lane above.
3. The five Dependabot and four Renovate discrepancies are fixed in their
   repositories, or reconciled once
   [#1736](https://github.com/cgwalters-forge/tracker/issues/1736) proves
   successor coverage; pending rollout is not a reason for an exemption.
4. [#1005](https://github.com/cgwalters-forge/tracker/issues/1005) closes
   when a scheduled forge-sync run passes.

None of this activates reviews. `REVIEW_DISPATCH`, the pass's review settings
and the legacy route's stand-down stay with
[#1171](https://github.com/cgwalters-forge/tracker/issues/1171) and #1500.
