# Renovate canary for the actions wrapper pins

> This text is LLM generated.

Part of [#1953](https://github.com/cgwalters-forge/tracker/issues/1953). The
question: could Renovate move callers' pins of the
`cgwalters-forge/actions` reusable workflows instead of the release train,
without ever moving a pin backward or overwriting a divergent one? Nothing
here enables Renovate, changes `.github/renovate.json`, or adds a token.

## The check

The `renovate-canary` job in `.github/workflows/ci.yml` runs Renovate 45.4.0
from its image, pinned by digest in `.github/renovate-canary/cases.json`,
with `--network=none`, the `local` platform and `dryRun=lookup`. The token it
is given is a placeholder that only gets past the manager's token check.

It builds a wrappers repository: main is c1..c5, annotated tags `v0.1.0` at
c2 and `v0.2.0` at c4, a `release` branch at c4 standing for the reviewed
checkpoint, and d1, a commit off c2 that main never merged. It then writes
one caller workflow per case in `cases.json`, plus an unrelated workflow
(`actions/checkout`, `cgwalters-forge/actions/tailscale@main`, a runner label)
and a copy of the train's non-YAML caller file, and runs Renovate once per
strategy. A rule in `offline` points Renovate's `github-tags` and
`github-digest` lookups at that repository through `git-tags` and `git-refs`.

From each lookup result it renders the changed line with Renovate's own
`replaceString` and replacement template, which `cases.json` pins so that a
Renovate upgrade changing it fails the check. It drops the update types the
strategy disables, as Renovate does when it flattens updates, and compares
the total with the count Renovate logs. The exact lines must match
`expected`; every proposal whose new commit does not descend from the old
one must be listed in `refused`, which is what an ancestry check at handoff
has to stop.

It also fails when a workflow here references a wrapper in a shape no case
covers, or when the train's caller files outside `.github/workflows` differ
from `nonYaml`.

## Results

Proposed moves (blank: left alone). Annotations are `v0.1.0`/`v0.2.0` for
the tag strategies and `release` for the branch one.

| Case | Pin | release-tag | release-tag-with-digest | named-branch |
|---|---|---|---|---|
| older | c2 | c4 | c4 | c4 |
| equal | c4 | | | |
| newer | c5, annotated as the checkpoint | | **c4, backward** | **c4, backward** |
| divergent | d1 `# side` | | | |
| mislabelled | d1, annotated as c2's ref | **c4, refused** | **c4 and c2, refused** | **c4, refused** |
| bare | c2, no comment | | | |
| train | c2 `# main, agentic-job v0.6.18 (actions#67)` | | | |
| main | `@main` | | | |

`release-tag` is the recommendation: tag annotations, with Renovate's
`digest` updates disabled for the wrappers. Without that rule Renovate
"corrects" a pin that is ahead of its annotated tag back to the tag's
commit. A named branch has only digest updates, so nothing in the
configuration can keep it forward-only; by the same rule, though no case
covers it, `@<sha> # main` would follow main's unreviewed tip.

No strategy stops the mislabelled case: Renovate trusts the annotation and
does not compare the pinned commit with it. The checks below must stay. The
divergent case shows less than its row suggests: the tag strategies disable
a `side` annotation, and on the branch strategy d1 is still `side`'s tip.
The check does not assert skip reasons or warnings, so a left-alone row means
only that Renovate proposed nothing.

Bare SHAs and the train's current annotation are both skipped as
`unversioned-reference`: Renovate does nothing for today's pins in
`review.yml` and `dispatch.yml` until they carry a tag annotation.
Intentional `@main` references, `actions/checkout`, the tailscale action,
runner labels and `config.rs` are left alone.

## Gaps

- **Datasources.** The real lookups go to GitHub (`github-tags`,
  `github-digest`); the canary replaces them with git lookups of a local
  repository. Tag peeling, pagination and API errors are untested. The
  onboarding run under
  [#1736](https://github.com/cgwalters-forge/tracker/issues/1736) has to show
  the same proposals against the real repository.
- **Lookup, not branches.** The `local` platform does no commits, so the
  diff is rendered from the lookup result, and the update-type filter is
  mirrored rather than observed, cross-checked only by count.
- **Snapshot check at handoff.** Nothing verifies that `@<sha> # vX.Y.Z` is
  the commit tag `vX.Y.Z` peels to. A caller check would have to read the
  tag at the PR's head and refuse a mismatch.
- **Ancestry check at handoff.** A Renovate PR needs the forward-only check
  the train got in
  [agent-board#1195](https://github.com/cgwalters-forge/agent-board/pull/1195):
  the compare of old and new pin on actions must be `ahead`. Without it the
  mislabelled case merges.
- **Tags.** Actions has no tags. The strategy needs one annotated tag per
  reviewed checkpoint, protected by a ruleset, because Renovate proposes
  whatever tag is highest. That is a release-policy decision not taken here.
- **Fixture synchronization.** `config.rs` repeats the `review.yml` pin and
  its `review_wrapper_uses_the_release_pin` test requires the two to match,
  so a Renovate PR that touches only `review.yml` fails CI. Either that test
  reads the pin from `review.yml` alone, or the pin moves stay with the
  train. The canary covers tracker's files only, not agent-board's callers.
- **Completion.** The train counts a release complete when every caller
  pins it. If Renovate writes tracker's pins, the train has to stop opening
  tracker's bump and only read its default branch, requiring the pin to be
  the release commit or a descendant of it.
- **Image updates.** Dependabot does not see the image in a `run` step; a
  bump is by hand, with the template and expectations rechecked.

## Rollout and rollback

Only after #1736 shows an approved onboarding run of the org Renovate on
the default branch, and the operator decides on the tags:

1. The train publishes protected annotated tags at reviewed checkpoints and
   annotates caller pins with them.
2. Tracker gets the snapshot and ancestry checks as required checks, and
   `config.rs` stops repeating the pin.
3. One tracker PR makes Renovate the single writer for these pins: the
   `release-tag` rules in `.github/renovate.json`, tracker removed from the
   train's `callers` (the train then only reads tracker's pin for
   completion), and a Dependabot `ignore` for `cgwalters-forge/actions*`,
   which would otherwise start proposing the same bumps once tags exist.
   Third-party actions stay with Dependabot until #1736 retires it.

Rollback is reverting that PR and closing open
`renovate/cgwalters-forge-actions-*` PRs, with no tag, attestation or
credential change. For the train to resume tracker's bumps, its `callers`
entry must again list only files that carry the full wrapper reference, so
either step 2's `config.rs` change is reverted too or the entry drops
`config.rs`. Whether the train accepts the tag annotations of step 1 is
untested here.
