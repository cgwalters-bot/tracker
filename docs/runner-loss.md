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

## Dec 7 follow-up and Dec 10 recurrence

The Dec 7 rows verify the three cases in the [Dec 7 follow-up](https://github.com/cgwalters-forge/tracker/issues/2056#issuecomment-7497672077)
against the Actions records. In both tables below, runners are in the
`GitHub Actions` group with the `ubuntu-26.04` label; runner numbers are
the suffixes of their names. Elapsed times are minutes and seconds.

| Run / agent job | Attempt | Runner | Workflow / phase | Pool | Annotation category | Job elapsed | Run step to job end | Surviving evidence |
|---|---|---|---|---|---|---|---|---|
| Dec 7 [47728069007](https://github.com/cgwalters-forge/tracker/actions/runs/47728069007/job/146332589210) | 1 | 1000412158 | dispatch / triage | Astra | `runner-lost` | 48:01 | 47:28 | Policy artifact only |
| Dec 7 [47782419517](https://github.com/cgwalters-forge/tracker/actions/runs/47782419517/job/146506839331) | 1 | 1000413870 | dispatch / fix | OpenAI | `runner-lost` | 93:03 | 92:30 | Policy artifact only |
| Dec 7 [47798265617](https://github.com/cgwalters-forge/tracker/actions/runs/47798265617/job/146560222584) | 1 | 1000414126 | dispatch / session | OpenAI | `runner-lost` | 49:01 | 48:22 | Policy artifact only |
| Dec 10 [48454353099](https://github.com/cgwalters-forge/tracker/actions/runs/48454353099/job/148840652522) | 1 | 1000421313 | dispatch / session | OpenAI | `runner-lost` | 48:00 | 47:29 | Policy, task and binary artifacts |

All four kept job and step metadata and GitHub's lost-communication
annotation. The setup script was the last step to finish; the Run step
started without a recorded completion and no post step started. All four
agent logs returned 404, and none kept `agent-run`, `agent-transcript` or
`safe-outputs`. The Astra triage loss is outside the original pool, and the
OpenAI fix loss is well past the earlier job-end band. The elapsed times
don't establish when the runner disconnected, whether it hit a timeout, or
why it was lost.

### Successful comparisons

Start with [48197551459](https://github.com/cgwalters-forge/tracker/actions/runs/48197551459/job/147943673898):
it succeeded on the same work item, workflow, phase and pool as the Dec 10
loss, with the same wrapper and policy revisions. Its job and Run step
were 39:50 and 39:59 shorter, respectively, so it doesn't test the late
window.

The search covered dispatch runs **created from 2026-12-07 00:00:00 through
2026-12-10 09:00:00 UTC**. The Actions API listed 300 runs; their titles
identified 23 OpenAI sessions, 52 OpenAI fixes and 9 Astra triages. Checking
the latest listed attempt's agent job and Run step gave 20, 45 and 8
successes respectively. None lasted as long on both measures as its
corresponding loss, including the shorter Dec 10 session loss. The search
did not cover older attempts of rerun workflows, runs created outside the
window, or other workflows, phases or pools. The comparison is not a
measured recovery window.

| Run / agent job | Attempt | Runner | Workflow / phase | Pool | Job elapsed | Run step elapsed | Why shown |
|---|---|---|---|---|---|---|---|
| [48197551459](https://github.com/cgwalters-forge/tracker/actions/runs/48197551459/job/147943673898) | 1 | 1000420059 | dispatch / session | OpenAI | 8:10 | 7:30 | Same item as Dec 10 |
| [47845806646](https://github.com/cgwalters-forge/tracker/actions/runs/47845806646/job/146724652053) | 1 | 1000415132 | dispatch / session | OpenAI | 15:14 | 14:37 | Longest session Run step |
| [47775620797](https://github.com/cgwalters-forge/tracker/actions/runs/47775620797/job/146484017910) | 1 | 1000413719 | dispatch / fix | OpenAI | 63:33 | 62:36 | Longest fix Run step |
| [48016561538](https://github.com/cgwalters-forge/tracker/actions/runs/48016561538/job/147309223553) | 1 | 1000417984 | dispatch / triage | Astra | 4:28 | 3:36 | Longest Astra triage Run step |
| [47978956451](https://github.com/cgwalters-forge/tracker/actions/runs/47978956451/job/147185883480) | 1 | 1000417277 | dispatch / fix | OpenAI | 44:16 | 42:45 | Sampler present; step past minute 40 |
| [47854118053](https://github.com/cgwalters-forge/tracker/actions/runs/47854118053/job/146754522639) | 1 | 1000415222 | dispatch / fix | OpenAI | 41:41 | 40:36 | Sampler present; step past minute 40 |

These jobs succeeded with warning annotations only. All six kept a readable
agent log and all three handback artifacts, as well as policy, checked
outputs and applied artifacts.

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

### Dec 7 and Dec 10 deployment and activation

Actions' resolved reusable-workflow records identify the wrapper and policy
revisions below. At each revision the policy outputs its workflow SHA as
the source SHA, and the wrapper checks out and runs that source. The three
Dec 7 losses ran before the [sampler commit](https://github.com/cgwalters-forge/agentic-job/commit/40c67dfc22ec2a94f2a7e57bca20b874ac2ac999)
reached the deployed source, even though it had already landed upstream.

| Runs | Resolved Actions wrapper | Resolved agentic-job source | Sampler in source |
|---|---|---|---|
| Three Dec 7 losses, `47845806646`, `47775620797` | [`81c8446f6bf9`](https://github.com/cgwalters-forge/actions/commit/81c8446f6bf9ea56d64582764a30bd5cce5741ce) | [`cc95cd667064`](https://github.com/cgwalters-forge/agentic-job/commit/cc95cd66706489618c19568a12f7e991520efe02) | No |
| `48016561538`, `47978956451`, `47854118053` | [`6a8a242e04d4`](https://github.com/cgwalters-forge/actions/commit/6a8a242e04d4e4d4329716e16c6e1319e773e376) | [`ce21ddb3af81`](https://github.com/cgwalters-forge/agentic-job/commit/ce21ddb3af81f0b1b77bfbd347311aee867be2e2) | Yes |
| Dec 10 loss and `48197551459` | [`078f8ac26801`](https://github.com/cgwalters-forge/actions/commit/078f8ac268019a6801dbbd5de45f131f7f0a070d) | [`597ef5d517f7`](https://github.com/cgwalters-forge/agentic-job/commit/597ef5d517f7141584dad949e29ca3b35b82b212) | Yes |

The Dec 10 loss kept neither a log nor a transcript, so activation is
unknown even though the sampler was present. A read-only marker check of
the six successful job logs found no documented `resources #N` marker.
Of the successful comparisons with the sampler in source, only the two
OpenAI fixes ran past minute 40. Neither retained a `resources.jsonl`
member in its transcript. The shorter OpenAI session and Astra triage
checks couldn't exercise the late marker. Effective activation remains
unknown for all four successes with the sampler in source: marker absence
does not establish the effective setting, and a successful handback does
not show what evidence a lost runner would have retained.
