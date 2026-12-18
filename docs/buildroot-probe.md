# Buildroot pull diagnostic

> This text is LLM generated.

Part of #1600: an rpm-ostree run spent most of an hour in one `podman run`
of the fcos-buildroot image, largely pulling it. Before planning a fetch
phase or a ghcr.io mirror, this measures how long the pull takes where the
agent runs.

Dispatching with `config=buildroot-probe` (dispatch.yml) selects
`.github/agentic-job/buildroot-probe.toml`, which is `hosted.toml` plus
`setup.script = "workflow/buildroot-probe.cjs"`; config-test holds the copy.
Dispatches that don't select `buildroot-probe` run no probe. agentic-job runs
the setup script after hardening, as the runner user in the agent's home,
so the pull lands in the same rootless Podman store the agent later uses.

The script pulls `quay.io/coreos-assembler/fcos-buildroot` by digest
(`testing-devel` on 2026-12-10, the image rpm-ostree's CI uses) with
`--quiet`, bounded at 600 seconds, then only after a successful pull runs
`podman run --rm --pull=never --network=none IMAGE rpm --version`, bounded
at 60 seconds. On expiry podman's process group gets SIGTERM, then SIGKILL
10 seconds later, and its pipes are closed 10 seconds after that. With the
30-second cache check, the probe takes at most 12.5 minutes of the 20 that
agentic-job keeps between the agent step's limit and the job's. It extends
no cap, but those 20 minutes also pay for the rest of setup and for `run`'s
upload after a stop, so the bounds must not grow. It logs one `buildroot-probe` line
each for the image and cache state (`cold`, `warm` or `unknown`, from
`podman image exists`), the pull and the smoke test, with `outcome` `ok`,
`failed` (non-zero exit), `timeout` or `error` (podman could not start),
the elapsed seconds, the exit status and the tail of stderr on failure; a
failed pull logs the smoke test as `skipped`. It always exits 0: a
diagnostic outcome never stops the agent. It reads nothing from the target
repository and changes no credential, egress, TLS or registry setting.
CI's `Test buildroot probe` step covers these outcomes with a fake podman,
real timeouts included.

The setup phase runs with only `HOME`, `LANG` and `PATH` set, and its
first podman command starts rootless podman's pause process, which the
agent's podman may then join. The store is the same, since it is under
`HOME`, but the agent's podman is not exactly an unprobed run's.

## Hosted acceptance run (not yet run)

Only an operator-approved dispatch from the default branch after merge
counts; this change dispatched nothing. Start one ordinary `research` run on
tracker#1600 with `config=buildroot-probe` and a task that asks the agent,
without running any target recipe, to report `podman images --digests`
and `podman info`'s graph root and run root, then time `podman pull` of the
same digest and the same `rpm --version` smoke test, and comment the
results. Confirm just before dispatching that the digest still resolves.
Record:

- the run URL, the caller commit and the resolved wrapper and agentic-job
  commits;
- from the job log's "The setup script" step, the cold observation: the
  image line (expect `cache=cold` on a fresh runner), the pull's outcome,
  elapsed seconds and image ID, and the smoke test's outcome and output;
- from the agent's comment, the warm observation: whether the image is
  already present (proving the shared store) and the warm pull and smoke
  timings;
- that the agent step then ran normally.

A cold pull at or near 600 seconds, a `timeout`, or a smoke failure is a
result to record, not a reason to raise a bound in the same run.

## What is verified

Offline: the CI step above and config-test's parity and dispatch tests.
Real runs of the script inside a hosted agent's sandbox on 2026-12-12, not
in the setup phase, pulled the image cold in 31.2 seconds and warm in 0.6
(image ID `e5cad46fe2d0…`). Both smoke tests failed with an OCI runtime
error (exit 126, a crun sd-bus call); no container, alpine included,
starts in that sandbox.
Whether the setup phase can start containers, and whether the agent sees
the pulled image, is what the acceptance run is for.

Once the acceptance run is recorded on #1600, delete the script, its
configuration and dispatch choice, and its exception to CI's shrink check.
The `just fetch-dependencies` recipe in the rpm-ostree fork and the ghcr.io
layer mirror wait for these timings and separately tracked follow-ups.
