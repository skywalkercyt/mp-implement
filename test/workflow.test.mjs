import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Exercise the actual Workflow template. Model answers and the host are simulated.
const source = await readFile(new URL('../skills/mp-implement/phase3-workflow.md', import.meta.url), 'utf8');
const body = source.split('```js')[1].split('```')[0].replace('export const meta', 'const meta');
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
const workflow = new AsyncFunction('args', 'agent', 'parallel', 'log', body);
const accepted = { compliant: true, missing: [], extra: [], misread: [] };
const clean = { approved: true, critical: [], important: [], minor: [] };
const implemented = { status: 'DONE', summary: 'Added import' };
const verified = { pass: true, commandsRun: ['npm test'], exitCodes: [0], outputTail: ['exit 0, 1 test passed'] };

async function run(override = () => undefined, options = {}) {
  const calls = [];
  const agent = async (prompt, { label }) => {
    const kind = label.split(':')[0];
    calls.push(kind);
    const answer = override(kind, calls);
    if (answer !== undefined) return answer;
    if (kind === 'impl' || kind.startsWith('fix-')) return implemented;
    if (kind === 'spec') return accepted;
    if (kind.startsWith('qual-')) return clean;
    if (kind === 'verify') return verified;
    throw new Error('Unexpected agent ' + label);
  };
  const args = {
    baseBranch: 'main', commitAllowed: true, maxFixRounds: 1, testCommands: ['npm test'],
    slices: [{ id: '42', worktree: 'checkout', branch: 'feat/import', baseSha: 'abc123',
      title: 'Import', brief: 'Import exactly one record. Do not add a compatibility layer.' }],
    ...options,
  };
  const result = await workflow(args, agent, tasks => Promise.all(tasks.map(fn => fn())), () => {});
  return { slice: result.wave[0], calls };
}

test('green slice reviews its original scope once and verifies once', async () => {
  const { slice, calls } = await run();
  assert.equal(slice.outcome, 'READY');
  assert.equal(calls.filter(k => k === 'spec').length, 1);
  assert.equal(calls.filter(k => k === 'verify').length, 1);
});

test('dispatch requires local commit authority and usable checks', async () => {
  for (const options of [{ commitAllowed: false }, { commitAllowed: undefined },
    { testCommands: undefined }, { testCommands: [null] }, { testCommands: [] }]) {
    const { slice, calls } = await run(undefined, options);
    assert.equal(slice.outcome, 'BLOCKED');
    assert.equal(slice.stage, 'preflight');
    assert.deepEqual(calls, []);
  }
});

test('each requested command needs its own successful result', async () => {
  const commandsRun = ['npm test', 'npm run smoke'];
  const good = await run(kind => kind === 'verify'
    ? { pass: true, commandsRun, exitCodes: [0, 0], outputTail: ['exit 0, test passed', 'exit 0, smoke passed'] } : undefined,
    { testCommands: commandsRun });
  assert.equal(good.slice.outcome, 'READY');
  for (const outputTail of [['test passed'], ['test passed', '  ']]) {
    const { slice } = await run(kind => kind === 'verify'
      ? { pass: true, commandsRun, exitCodes: [0, 0], outputTail } : undefined, { testCommands: commandsRun });
    assert.equal(slice.outcome, 'VERIFY_FAILED');
  }
});

test('a green summary cannot override a missing or nonzero exit code', async () => {
  for (const exitCodes of [[1], [null], [], undefined]) {
    const { slice } = await run(kind => kind === 'verify'
      ? { ...verified, exitCodes, outputTail: ['2 failed'] } : undefined);
    assert.equal(slice.outcome, 'VERIFY_FAILED');
  }
});

test('a quality fix that adds extra behavior cannot reach verification', async () => {
  const { slice, calls } = await run((kind, seen) => {
    if (kind === 'qual-correctness' && !seen.includes('fix-qual')) {
      return { ...clean, approved: false, critical: ['import drops the record'] };
    }
    if (kind === 'spec' && seen.includes('fix-qual')) {
      return { ...accepted, compliant: false, extra: ['unrequested compatibility layer'] };
    }
  });
  assert.equal(slice.outcome, 'SPEC_STUCK');
  assert.equal(calls.filter(k => k === 'fix-qual').length, 1);
  assert.ok(!calls.includes('verify'));
});

test('spec and quality fixes share the same per-slice allowance', async () => {
  const { slice, calls } = await run((kind, seen) => {
    if (kind === 'spec' && !seen.includes('fix-spec'))
      return { ...accepted, compliant: false, missing: ['import behavior'] };
    if (kind === 'qual-correctness')
      return { ...clean, approved: false, critical: ['incorrect encoding'] };
  });
  assert.equal(slice.outcome, 'QUALITY_STUCK');
  assert.equal(slice.fixRoundsRemaining, 0);
  assert.equal(calls.filter(k => k.startsWith('fix-')).length, 1);
  assert.ok(!calls.includes('verify'));
});

test('missing review coverage stays visible without repeating unrelated lenses', async () => {
  const { slice, calls } = await run(kind => kind === 'qual-robustness' ? null : undefined);
  assert.equal(slice.outcome, 'AGENT_LOST');
  assert.deepEqual(slice.lensGaps, ['robustness']);
  assert.equal(calls.filter(k => k === 'qual-robustness').length, 2);
  assert.equal(calls.filter(k => k === 'qual-simplicity').length, 1);
  assert.ok(!calls.includes('verify'));
});

test('a pass claim with incomplete command evidence never returns READY', async () => {
  for (const missing of [{ commandsRun: [] }, { outputTail: ['  '] }]) {
    const { slice } = await run(kind => kind === 'verify' ? { ...verified, ...missing } : undefined);
    assert.equal(slice.outcome, 'VERIFY_FAILED');
  }
});

test('a valid quality fix preserves concerns and passes the scope recheck', async () => {
  const { slice, calls } = await run((kind, seen) => {
    if (kind === 'impl') return { ...implemented, status: 'DONE_WITH_CONCERNS', concerns: ['inspect encoding'] };
    if (kind === 'qual-correctness' && !seen.includes('fix-qual')) {
      return { ...clean, approved: false, important: ['incorrect encoding'] };
    }
  });
  assert.equal(slice.outcome, 'READY');
  assert.equal(slice.implStatus, 'DONE_WITH_CONCERNS');
  assert.deepEqual(slice.concerns, ['inspect encoding']);
  assert.equal(calls.filter(k => k === 'spec').length, 2);
  assert.equal(calls.filter(k => k === 'verify').length, 1);
});
