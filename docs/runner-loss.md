# Lost hosted runners

> This text is LLM generated.

Findings for [#2056](https://github.com/cgwalters-forge/tracker/issues/2056):
hosted agent jobs that end with "The hosted runner lost communication with
the server". The issue stays open: these records show neither a named cause
nor sustained recovery over a stated window.

## The diagnostic workflow

`runner-loss.yml` is started by hand with up to six space-separated
`RUN_ID:ATTEMPT` pairs, for example `47391494270:1 47429176627:1`. It runs on
a runner of its own with `actions: read` and `checks: read` only, and starts,
reruns or cancels nothing. Each pair must name an attempt of this
repository's `dispatch.yml`; any other run is reported as unknown without
further reads.

For the `run / agent / agent` (or, for a review, `review / agent / agent`)
job of each attempt it records the job's and
the `Run ./.agentic-job-source/run` step's times (a step the runner never
completed counts to the end of its job), the last completed step, the runner
labels and group, the category of each failure annotation, whether the job
log still exists (a HEAD request on the log redirect, so the log is never
downloaded), and whether the run kept the wrapper's `agent-run`,
`agent-transcript` and `safe-outputs` artifacts. Artifacts are listed per
run, so for a later attempt they may be an earlier attempt's. The report keeps no log
text, annotation text or environment: a step's `::error::` annotation can
hold anything it printed. It is uploaded as the `runner-loss-report`
artifact for 90 days and summarised in the job summary.

The class comes from the API alone. `runner-lost` needs an annotation that
starts with GitHub's lost-communication text, `timeout` a `timed_out`
conclusion or one that is GitHub's maximum-execution-time text, and
`failure` a failed step; the match is anchored, as in `poll.yml`'s
recovery, so a step that prints the same words is not a lost runner. Reads
stop after three minutes, leaving the rest unknown. Anything
else is `unknown`: an attempt, job list or annotation list that could not
be read, a job not yet completed, or a failure with neither a failed step
nor a known annotation. A missing log alone does not change the class. The
API gives no runner image version: that is in the "Set up job" section of
the job log, which lost runs do not keep, and their labels say only
`ubuntu-26.04`.

The step is tested in `ci.yml` against a fake API with the observed loss, a
longer successful Claude control, timeouts, an ordinary failure with a
step's look-alike annotation, a lost review runner, and missing or
malformed jobs, annotations, artifacts and logs.

## What the runs show (2026-12-05)

Read with the workflow's step from a sandbox, against these runs of
2026-12-04 and 2026-12-05:

| Run | Pool | Class | Agent job min | Run step min | Log | Handback |
|---|---|---|---|---|---|---|
| [47391494270](https://github.com/cgwalters-forge/tracker/actions/runs/47391494270) | openai | runner-lost | 47 | 46.4 | missing | none |
| [47448040795](https://github.com/cgwalters-forge/tracker/actions/runs/47448040795) | openai | runner-lost | 48 | 47.4 | missing | none |
| [47441431829](https://github.com/cgwalters-forge/tracker/actions/runs/47441431829) | openai | runner-lost | 48 | 47.4 | missing | none |
| [47408116880](https://github.com/cgwalters-forge/tracker/actions/runs/47408116880) | openai | runner-lost | 50 | 47.6 | missing | none |
| [47329091989](https://github.com/cgwalters-forge/tracker/actions/runs/47329091989) | openai | runner-lost | 48 | 47.1 | missing | none |
| [47300210226](https://github.com/cgwalters-forge/tracker/actions/runs/47300210226) | openai | runner-lost | 49 | 47.1 | missing | none |
| [47421117851](https://github.com/cgwalters-forge/tracker/actions/runs/47421117851) | openai | success | 50.7 | 49.7 | available | kept |
| [47429176627](https://github.com/cgwalters-forge/tracker/actions/runs/47429176627) | claude | success | 68.5 | 67.8 | available | kept |
| [47456681055](https://github.com/cgwalters-forge/tracker/actions/runs/47456681055) | claude | success | 57.9 | 57.4 | available | kept |

For six OpenAI losses, 46.4 to 47.6 minutes elapsed from the start of the
run step to the recorded job end, not to a known disconnect time. The last
completed step was the setup script; none kept a log or handback artifact.
The other OpenAI successes read
(47432410360, 47434268294, 47343314764, 47308307294) ran their step 34 to 39
minutes. One openai run outlived that window by two minutes, so the evidence
does not show a fixed limit; the narrow band is still the thing to explain.
Claude runs well past it survived.

## What the runs show (2026-12-09)

Read from existing Actions run, job, check annotation, log availability and
artifact records. All rows are attempt 1 on `ubuntu-26.04` in the `GitHub
Actions` runner group; the runner column gives the numeric suffix of the
runner name. The supervisor's session settings step was skipped in both
rows; its [configured pool](https://github.com/cgwalters-forge/tracker/blob/747f69a24ed9b254c399102de7c066232f424f4c/.github/supervisor/config.json)
for that path was Claude.

| Run | Workflow / phase | Pool | Runner | Outcome | Job elapsed | Run step elapsed | Agent log | Handback |
|---|---|---|---|---|---|---|---|---|
| [48239533780](https://github.com/cgwalters-forge/tracker/actions/runs/48239533780) | dispatch / triage | OpenAI | 1000420576 | `runner-lost` | 48:00 | 47:25 to job end | missing (404) | none |
| [48263669188](https://github.com/cgwalters-forge/tracker/actions/runs/48263669188) | supervisor / research | Claude | 1000420722 | `runner-lost` | 63:00 | 62:17 to job end | missing (404) | none |
| [48204354700](https://github.com/cgwalters-forge/tracker/actions/runs/48204354700) | dispatch / triage | OpenAI | 1000420134 | success | 6:24 | 4:11 | available | kept |
| [48356226609](https://github.com/cgwalters-forge/tracker/actions/runs/48356226609) | supervisor / research | Claude | 1000420959 | success | 5:44 | 5:02 | available | kept |
| [48211079855](https://github.com/cgwalters-forge/tracker/actions/runs/48211079855) | dispatch / implement | OpenAI | 1000420204 | success | 50:33 | 49:43 | available | kept |

Both failed agent jobs had GitHub's lost-communication failure annotation,
not a timeout annotation. The setup script was the last step to finish;
the wrapper's run step started but had no completion timestamp, and its
post steps did not start. The elapsed figures are minutes and seconds, not
disconnect times. Neither loss kept `agent-run`, `agent-transcript` or
`safe-outputs`; the triage run kept a policy artifact and the supervisor run
kept policy, task, binary and `supervisor-health` artifacts from other jobs.
The controls kept all three handback artifacts. The missing agent logs
leave the cause of both losses unknown.

The Dec 9 OpenAI triage loss falls in the earlier job-end band. The Claude
supervisor loss was later and in a different workflow. Among successful
runs on Dec 4–9 UTC, no OpenAI dispatch triage or Claude supervisor control
was verified at or beyond its loss's elapsed time. The short successes above
match workflow, phase and pool, but don't test the late window. The OpenAI
implement job outlasted the triage loss on the same workflow and pool, but
ran a different phase. Neither comparison establishes recovery.

## Comparing the next loss

Use naturally occurring runs; don't start or rerun workloads to get a control.
Use the dispatch-only diagnostic for `dispatch.yml` attempts. For
`supervisor.yml`, read Actions metadata directly: the run and attempt's
agent job, its check annotations, log availability and run artifact list.
Do not broaden the diagnostic to accept supervisor runs.

First look for a nearby success in the same workflow, phase and pool whose
agent job and run step lasted at least as long as the recorded loss window.
If none can be verified, state the dates searched and what differs in the
closest comparisons. Record the runner, annotation category, elapsed job
and step times, and surviving evidence. Check the wrapper revision and
effective sampling opt-in separately; do not infer either a disconnect time
or a cause from a missing log or handback.

## Resource samples before a loss

Both Dec 9 runs resolved the Actions wrapper at `078f8ac26801` and the
agentic-job policy source at `597ef5d517f7`. The wrapper runs the
policy-selected source, which contains the
[opt-in sampler](https://github.com/cgwalters-forge/agentic-job/blob/597ef5d517f7141584dad949e29ca3b35b82b212/docs/harness.md#resource-samples)
from [agentic-job#5366](https://github.com/cgwalters-forge/agentic-job/issues/5366).
That verifies the sampler was present in the deployed source, not that it ran.
The supervisor caller's pinned
[`supervisor.toml`](https://github.com/cgwalters-forge/tracker/blob/747f69a24ed9b254c399102de7c066232f424f4c/.github/agentic-job/supervisor.toml)
does not set `[session] sample-resources`, which defaults to off. The triage
workflow can use an `AGENT_CONFIG` override; the effective opt-in for that
attempt wasn't verified.

When enabled, this version writes late samples to the live agent log and
packs them into the transcript if the run hands back. It does not upload
live sample artifacts. Neither loss left a log or transcript to check for
samples. Work on retaining evidence remains in the
[existing PR](https://github.com/cgwalters-forge/agentic-job/pull/5450).
