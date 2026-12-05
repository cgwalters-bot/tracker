# Lost hosted runners

> This text is LLM generated.

Findings for [#2056](https://github.com/cgwalters-forge/tracker/issues/2056):
openai-pool agent jobs that end with "The hosted runner lost communication
with the server". The issue stays open until a comparable openai run survives
or a cause is identified; nothing here names a cause yet.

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

Six openai losses lost the runner 46.4 to 47.6 minutes into the run step, the
last completed step each time being the setup script just before it, and
none kept a log or handback artifact. The other openai successes read
(47432410360, 47434268294, 47343314764, 47308307294) ran their step 34 to 39
minutes. One openai run outlived that window by two minutes, so the evidence
does not show a fixed limit; the narrow band is still the thing to explain.
Claude runs well past it survived.

## Comparing the next loss

When the next openai dispatch run fails with a lost runner, start the
workflow with its `RUN_ID:ATTEMPT`, a Claude dispatch run of the same kind
from the same day whose agent job ran at least as long, and one openai run
that succeeded, and add the rows here. A loss in the same band with nothing
kept strengthens the pattern; a loss well outside it, or a long openai
success, weakens it. Do not start runs for this: wait for naturally
occurring ones.

## Resource samples before a loss

No approved channel was verified that keeps CPU, load, memory or disk samples
from a runner that is then lost. The job log is the only one live during the
step, and all six lost jobs' logs were gone (the log redirect's blob answers
404), so step output and annotations written during the step are lost with
it. The job summary and artifacts are written by later steps on the same
runner, which never ran: the lost jobs' post steps never started. The
tailnet inference endpoint the agent job reaches is for inference, not
telemetry, and an observer on another runner cannot see the agent runner's
resources.

So periodic sampling depends on the actions wrapper:
`cgwalters-forge/actions/.github/workflows/cgwalters-agentic-job.yml`, whose
agent job runs the step, would have to send samples to a sink off the
runner while it runs. No such sink exists today, and none is added here.
