#!/usr/bin/env node
// Opt-in setup script (#1600): before the agent starts, time a pull of
// rpm-ostree's buildroot into the agent's own Podman store, then a
// --pull=never smoke test. A diagnostic: every outcome exits 0, so the
// agent still runs. No target checkout, recipe, credential or registry change.
const { spawn } = require('node:child_process');
const { performance } = require('node:perf_hooks');

// quay.io/coreos-assembler/fcos-buildroot:testing-devel on 2026-12-10, the
// image rpm-ostree's CI builds in. A digest, so a moved tag cannot change it.
const IMAGE = 'quay.io/coreos-assembler/fcos-buildroot@sha256:8ad0f62663a20d723965380bd89f91b01f04e8c967e8becfcf43857c4111fb42';
// Threat: a stalled registry eating the 20 minutes agentic-job keeps
// between the agent step's limit and the job's, which also pay for setup
// and for `run`'s upload after a stop. All bounds and grace periods
// together come to 12.5 minutes; do not raise them.
const LIMITS = { inspect: 30, pull: 600, smoke: 60, grace: 10 };
const OUTPUT_TAIL = 500;

function podman(step, args) {
  return new Promise(resolve => {
    const start = performance.now();
    const output = { stdout: '', stderr: '' };
    let timedOut = false;
    let error;
    // Its own process group, so a timeout stops rootless podman's
    // re-executed child too; SIGTERM first lets podman clean up.
    const child = spawn('podman', args, { detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    const signal = name => { try { process.kill(-child.pid, name); } catch { /* already gone */ } };
    const limit = LIMITS[step] * 1000;
    const timers = [setTimeout(() => { timedOut = true; signal('SIGTERM'); }, limit),
      setTimeout(() => signal('SIGKILL'), limit + LIMITS.grace * 1000),
      // A process that left the group may still hold the pipes open.
      setTimeout(() => { child.stdout.destroy(); child.stderr.destroy(); }, limit + 2 * LIMITS.grace * 1000)];
    for (const name of ['stdout', 'stderr']) {
      child[name].setEncoding('utf8');
      child[name].on('data', data => { output[name] = (output[name] + data).slice(-OUTPUT_TAIL); });
    }
    child.on('error', e => { error = e; });
    // Podman's own exit decides the outcome and time; `close` only waits
    // for the rest of its output.
    let exited;
    child.on('exit', (code, sig) => { exited = { code, sig, at: performance.now() }; timers.slice(0, 2).forEach(clearTimeout); });
    child.on('close', (code, sig) => {
      timers.forEach(clearTimeout);
      const end = exited ?? { code, sig, at: performance.now() };
      const outcome = error ? 'error' : timedOut ? 'timeout' : end.code === 0 ? 'ok' : 'failed';
      resolve({ outcome, elapsed: ((end.at - start) / 1000).toFixed(3), exit: error?.code ?? end.sig ?? end.code,
        stdout: output.stdout.trim(), stderr: output.stderr.trim() });
    });
  });
}

async function probe(emit = line => console.log(line)) {
  const log = (fields, r) => emit(`buildroot-probe ${fields}` + (r ? ` outcome=${r.outcome} elapsed_s=${r.elapsed} exit=${r.exit}` +
    (r.outcome === 'ok' ? '' : ` stderr=${JSON.stringify(r.stderr)}`) : ''));
  const exists = await podman('inspect', ['image', 'exists', IMAGE]);
  const cache = exists.outcome === 'ok' ? 'warm' : exists.exit === 1 ? 'cold' : 'unknown';
  log(`image=${IMAGE} cache=${cache} pull_limit_s=${LIMITS.pull} smoke_limit_s=${LIMITS.smoke}`);
  const pull = await podman('pull', ['pull', '--quiet', IMAGE]);
  log(`step=pull id=${pull.outcome === 'ok' ? pull.stdout : '-'}`, pull);
  if (pull.outcome !== 'ok') return log('step=smoke outcome=skipped reason=pull-' + pull.outcome);
  const smoke = await podman('smoke', ['run', '--rm', '--pull=never', '--network=none', IMAGE, 'rpm', '--version']);
  log(`step=smoke version=${JSON.stringify(smoke.stdout.slice(0, 100))}`, smoke);
}

module.exports = { IMAGE, LIMITS, podman, probe };
// Even a probe bug only logs: the setup step must not fail the agent's run.
if (require.main === module) probe().catch(error => console.log(`buildroot-probe outcome=error ${JSON.stringify(String(error))}`));
