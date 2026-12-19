import test from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename, resolve } from 'node:path';
import { validateRepository, packCodex } from '../scripts/skills.mjs';

async function fixture(t) {
  const root = await fs.mkdtemp(join(tmpdir(), 'mp-implement-test-'));
  t.after(async () => {
    assert.equal(dirname(root), resolve(tmpdir()));
    assert.ok(basename(root).startsWith('mp-implement-test-'));
    await fs.rm(root, { recursive: true, force: true });
  });
  const put = async (path, text) => {
    const target = join(root, path);
    await fs.mkdir(dirname(target), { recursive: true });
    await fs.writeFile(target, text);
  };
  const skill = 'skills/codex-mp-implement/';
  const manifest = {
    skill: 'codex-mp-implement',
    version: '4.0',
    files: ['SKILL.md', 'agents/openai.yaml', 'references/codex-runtime.md', 'references/agent-prompts.md'],
    documents: { LICENSE: 'LICENSE', 'NOTICE.md': 'NOTICE.md', 'docs/install-codex.md': 'INSTALL.md' },
  };
  await put(skill + 'SKILL.md', [
    '---',
    'name: codex-mp-implement',
    'description: Implement an approved spec in Codex.',
    'metadata:',
    "  version: '4.0'",
    '---',
    '[Runtime](references/codex-runtime.md)',
    '[Prompts](references/agent-prompts.md)',
    '',
  ].join('\n'));
  await put(skill + 'agents/openai.yaml', [
    'interface:',
    "  display_name: 'Codex MP Implement'",
    "  short_description: 'Implement approved behavior with Codex'",
    "  default_prompt: 'Use $codex-mp-implement for this spec.'",
    'policy:',
    '  allow_implicit_invocation: false',
    '',
  ].join('\n'));
  await put(skill + 'references/codex-runtime.md', '# Runtime\n');
  await put(skill + 'references/agent-prompts.md', '# Prompts\n');
  await put('skills/legacy/SKILL.md', '---\nname: legacy\ndescription: Legacy workflow.\n---\n');
  await put('README.md', '# Fixture\n[Codex](skills/codex-mp-implement/SKILL.md)\n');
  await put('LICENSE', 'MIT fixture\n');
  await put('NOTICE.md', '# Notice\n');
  await put('docs/install-codex.md', '# Install\nCopy only the selected skill.\n');
  await put('packages/codex-mp-implement.json', JSON.stringify(manifest));
  return { root, put, skill, manifest };
}

test('validates skills and stages only selected runtime files plus license/install docs', async t => {
  const f = await fixture(t);
  const result = await validateRepository(f.root);
  assert.equal(result.skills, 2);
  assert.equal(result.runtimeFiles, 4);
  const packed = await packCodex(f.root);
  assert.equal(packed.output, join(f.root, 'dist', 'codex-mp-implement-4.0'));
  assert.deepEqual(packed.files, [
    'INSTALL.md', 'LICENSE', 'NOTICE.md',
    'codex-mp-implement/SKILL.md', 'codex-mp-implement/agents/openai.yaml',
    'codex-mp-implement/references/agent-prompts.md',
    'codex-mp-implement/references/codex-runtime.md',
  ]);
  for (const file of f.manifest.files) {
    assert.deepEqual(await fs.readFile(join(packed.output, 'codex-mp-implement', file)),
      await fs.readFile(join(f.root, f.skill, file)));
  }
  await assert.rejects(fs.access(join(packed.output, 'legacy')));
});

test('rejects ambiguous skill identities', async t => {
  const f = await fixture(t);
  await f.put('skills/z-duplicate/SKILL.md', '---\nname: codex-mp-implement\ndescription: Duplicate.\n---\n');
  await assert.rejects(validateRepository(f.root), /Duplicate skill name|must match.*folder/);
});

test('rejects malformed YAML rather than accepting a textual name match', async t => {
  const f = await fixture(t);
  await f.put(f.skill + 'SKILL.md', '---\nname: [codex-mp-implement\ndescription: Invalid.\n---\n');
  await assert.rejects(validateRepository(f.root), /YAML/);
});

test('rejects a missing relative runtime reference', async t => {
  const f = await fixture(t);
  await fs.rm(join(f.root, f.skill, 'references/codex-runtime.md'));
  await assert.rejects(validateRepository(f.root), /missing|Missing|ENOENT/);
});

test('rejects references outside the standalone skill even when the file exists', async t => {
  const f = await fixture(t);
  await f.put(f.skill + 'references/codex-runtime.md', '[External skill](../../legacy/SKILL.md)\n');
  await assert.rejects(validateRepository(f.root), /outside.*skill|escapes/i);
});

test('refuses manifest traversal before creating a package directory', async t => {
  const f = await fixture(t);
  f.manifest.files.push('../legacy/SKILL.md');
  await f.put('packages/codex-mp-implement.json', JSON.stringify(f.manifest));
  await assert.rejects(packCodex(f.root), /relative path|traversal|escapes/i);
  await assert.rejects(fs.access(join(f.root, 'dist')));
});

test('requires an explicit manifest update for unexpected runtime files', async t => {
  const f = await fixture(t);
  await f.put(f.skill + 'private-backup.txt', 'not part of the public package\n');
  await assert.rejects(packCodex(f.root), /manifest.*files|file.*manifest/i);
});

test('rejects mismatched runtime and package versions', async t => {
  const f = await fixture(t);
  f.manifest.version = '5.0';
  await f.put('packages/codex-mp-implement.json', JSON.stringify(f.manifest));
  await assert.rejects(validateRepository(f.root), /version/i);
});

test('refuses to overwrite a previous build', async t => {
  const f = await fixture(t);
  const packed = await packCodex(f.root);
  const sentinel = join(packed.output, 'keep.txt');
  await fs.writeFile(sentinel, 'keep user changes');
  await assert.rejects(packCodex(f.root), /already exists|EEXIST/);
  assert.equal(await fs.readFile(sentinel, 'utf8'), 'keep user changes');
});

test('rejects a linked runtime directory rather than copying its external target', async t => {
  const f = await fixture(t);
  const target = join(f.root, f.skill, 'references');
  const external = join(f.root, 'external-reference-source');
  await fs.rename(target, external);
  await fs.symlink(external, target, process.platform === 'win32' ? 'junction' : 'dir');
  await assert.rejects(packCodex(f.root), /symbolic link|linked path/i);
});

test('rejects invalid invocation metadata', async t => {
  const f = await fixture(t);
  await f.put(f.skill + 'agents/openai.yaml', "interface:\n  display_name: Codex\npolicy:\n  allow_implicit_invocation: 'false'\n");
  await assert.rejects(validateRepository(f.root), /metadata|invocation|description/i);
});

test('rejects a second skill entry hidden inside a support skill', async t => {
  const f = await fixture(t);
  await f.put('skills/legacy/backup/SKILL.md', '---\nname: duplicate\ndescription: Old copy\n---\n');
  await assert.rejects(validateRepository(f.root), /nested skill/i);
});

test('prevents a local document from replacing a distribution notice', async t => {
  const f = await fixture(t);
  await f.put('notes.md', 'Local notes\n');
  delete f.manifest.documents['NOTICE.md'];
  f.manifest.documents['notes.md'] = 'NOTICE.md';
  await f.put('packages/codex-mp-implement.json', JSON.stringify(f.manifest));
  await assert.rejects(packCodex(f.root), /package document/i);
  await assert.rejects(fs.access(join(f.root, 'dist')));
});
