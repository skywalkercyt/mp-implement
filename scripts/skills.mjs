import { promises as fs, constants } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';

const repository = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function requireValue(condition, message) {
  if (!condition) throw new Error(message);
}

function relativePath(value) {
  requireValue(typeof value === 'string' && value.length > 0
    && !value.includes('\\') && !value.includes(':') && !value.startsWith('/')
    && value.split('/').every(part => part && part !== '.' && part !== '..'),
  'Invalid relative path (traversal is not allowed): ' + value);
  return value;
}

async function checkedFile(root, path) {
  let cursor = root;
  for (const part of relativePath(path).split('/')) {
    cursor = join(cursor, part);
    const info = await fs.lstat(cursor);
    requireValue(!info.isSymbolicLink(), 'Refusing linked path: ' + cursor);
  }
  requireValue((await fs.stat(cursor)).isFile(), 'Expected file: ' + cursor);
  return cursor;
}

async function filesUnder(dir, prefix = '') {
  const result = [];
  for (const entry of (await fs.readdir(dir, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    requireValue(!entry.isSymbolicLink(), 'Refusing symbolic link: ' + join(dir, entry.name));
    const name = prefix + entry.name;
    if (entry.isDirectory()) result.push(...await filesUnder(join(dir, entry.name), name + '/'));
    else if (entry.isFile()) result.push(name);
    else throw new Error('Unsupported filesystem entry: ' + name);
  }
  return result.sort();
}

function yaml(text, source) {
  const document = parseDocument(text, { strict: true, uniqueKeys: true });
  requireValue(document.errors.length === 0, 'Invalid YAML in ' + source + ': ' + document.errors.map(e => e.message).join('; '));
  return document.toJS();
}

async function frontmatter(file) {
  const text = await fs.readFile(file, 'utf8');
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  requireValue(match, 'Missing YAML frontmatter: ' + file);
  const data = yaml(match[1], file);
  requireValue(data && typeof data === 'object'
    && typeof data.name === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.name)
    && data.name.length <= 64 && typeof data.description === 'string'
    && data.description.trim().length > 0, 'Invalid skill name/description: ' + file);
  return data;
}

async function linksIn(file, boundary) {
  const markdown = (await fs.readFile(file, 'utf8')).replace(/^\s*```[^\n]*\n[\s\S]*?^\s*```\s*$/gm, '');
  const links = /!?\[[^\]\n]*\]\((?:<([^>]+)>|([^\s)]+))(?:\s+['"][^)]*['"])?\)/g;
  for (const match of markdown.matchAll(links)) {
    const href = match[1] || match[2];
    if (/^(?:[a-z][a-z0-9+.-]*:|#)/i.test(href)) continue;
    const local = decodeURIComponent(href.split(/[?#]/)[0]);
    if (!local) continue;
    const target = resolve(dirname(file), local);
    const path = relative(boundary, target);
    requireValue(path && !path.startsWith('..' + sep) && path !== '..' && !path.startsWith(sep)
      && !/^[A-Za-z]:/.test(path), 'Reference escapes repository or standalone skill: ' + href + ' in ' + file);
    // Validate each component so a local link cannot follow a junction outside the package.
    let cursor = boundary;
    for (const part of path.split(sep)) {
      cursor = join(cursor, part);
      const info = await fs.lstat(cursor).catch(error => {
        if (error.code === 'ENOENT') throw new Error('Missing relative reference: ' + href + ' in ' + file);
        throw error;
      });
      requireValue(!info.isSymbolicLink(), 'Refusing linked path: ' + cursor);
    }
  }
}

async function packageDefinition(root, skills) {
  const manifestPath = await checkedFile(root, 'packages/codex-mp-implement.json');
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  requireValue(manifest.skill === 'codex-mp-implement', 'Package must select codex-mp-implement');
  requireValue(typeof manifest.version === 'string' && /^\d+\.\d+(?:\.\d+)?$/.test(manifest.version), 'Invalid package version');
  const skill = skills.get(manifest.skill);
  requireValue(skill && skill.data.metadata?.version === manifest.version, 'Skill/package version mismatch');
  requireValue(Array.isArray(manifest.files) && manifest.files.length > 0, 'Manifest files must be nonempty');
  manifest.files.forEach(relativePath);
  const declared = manifest.files.slice().sort();
  requireValue(new Set(declared.map(f => f.toLowerCase())).size === declared.length, 'Duplicate manifest files');
  const skillRoot = join(root, 'skills', manifest.skill);
  const actual = await filesUnder(skillRoot);
  requireValue(JSON.stringify(declared) === JSON.stringify(actual), 'Runtime files do not match manifest files');
  requireValue(declared.includes('SKILL.md') && declared.includes('agents/openai.yaml'), 'Package lacks skill entry or invocation metadata');
  const metadata = yaml(await fs.readFile(join(skillRoot, 'agents/openai.yaml'), 'utf8'), 'agents/openai.yaml');
  const ui = metadata?.interface;
  requireValue(typeof ui?.display_name === 'string' && ui.display_name.trim()
    && typeof ui?.short_description === 'string' && ui.short_description.length >= 25 && ui.short_description.length <= 64
    && typeof ui?.default_prompt === 'string' && ui.default_prompt.includes('$' + manifest.skill)
    && metadata?.policy?.allow_implicit_invocation === false, 'Invalid UI/invocation metadata');
  const entries = [];
  for (const file of declared) {
    const source = await checkedFile(skillRoot, file);
    if (file.endsWith('.md')) await linksIn(source, skillRoot);
    entries.push({ source, destination: manifest.skill + '/' + file });
  }
  requireValue(manifest.documents && typeof manifest.documents === 'object'
    && !Array.isArray(manifest.documents), 'Missing package documents');
  const documents = new Map([['LICENSE', 'LICENSE'], ['NOTICE.md', 'NOTICE.md'], ['docs/install-codex.md', 'INSTALL.md']]);
  for (const [from, to] of Object.entries(manifest.documents)) {
    requireValue(documents.get(from) === to, 'Unexpected package document: ' + from);
    entries.push({ source: await checkedFile(root, from), destination: to });
  }
  const names = entries.map(e => e.destination.toLowerCase());
  requireValue(new Set(names).size === names.length, 'Duplicate package destinations');
  requireValue(names.includes('license') && names.includes('notice.md') && names.includes('install.md'), 'Missing license, attribution, or installation document');
  return { manifest, entries };
}

export async function validateRepository(root = repository) {
  root = resolve(root);
  const skillRoot = join(root, 'skills');
  requireValue(!(await fs.lstat(skillRoot)).isSymbolicLink(), 'Refusing linked path: ' + skillRoot);
  const skills = new Map();
  for (const entry of await fs.readdir(skillRoot, { withFileTypes: true })) {
    requireValue(!entry.isSymbolicLink(), 'Refusing symbolic link: ' + entry.name);
    if (!entry.isDirectory()) continue;
    const file = await checkedFile(skillRoot, entry.name + '/SKILL.md');
    const data = await frontmatter(file);
    requireValue(!skills.has(data.name), 'Duplicate skill name: ' + data.name);
    requireValue(data.name === entry.name, 'Skill name must match its folder: ' + entry.name);
    skills.set(data.name, { data, file });
    for (const path of await filesUnder(join(skillRoot, entry.name))) {
      requireValue(!/\/SKILL\.md$/i.test(path), 'Nested skill entry: ' + join(entry.name, path));
      if (path.endsWith('.md')) await linksIn(join(skillRoot, entry.name, path), root);
    }
  }
  const definition = await packageDefinition(root, skills);
  for (const entry of await fs.readdir(root, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.md')) await linksIn(join(root, entry.name), root);
  }
  for (const directory of ['docs', 'evals']) {
    const dir = join(root, directory);
    try {
      for (const path of await filesUnder(dir)) if (path.endsWith('.md')) await linksIn(join(dir, path), root);
    } catch (error) {
      if (error.code !== 'ENOENT' || (await fs.stat(dir).catch(() => null))) throw error;
    }
  }
  return { skills: skills.size, runtimeFiles: definition.manifest.files.length, ...definition };
}

export async function packCodex(root = repository) {
  root = resolve(root);
  const checked = await validateRepository(root);
  const dist = join(root, 'dist');
  await fs.mkdir(dist, { recursive: true });
  requireValue(!(await fs.lstat(dist)).isSymbolicLink(), 'Refusing linked path: ' + dist);
  const output = join(dist, checked.manifest.skill + '-' + checked.manifest.version);
  await fs.mkdir(output).catch(error => {
    if (error.code === 'EEXIST') throw new Error('Package output already exists; inspect it before rebuilding: ' + output);
    throw error;
  });
  for (const entry of checked.entries) {
    const target = join(output, entry.destination);
    await fs.mkdir(dirname(target), { recursive: true });
    await fs.copyFile(entry.source, target, constants.COPYFILE_EXCL);
  }
  const expected = checked.entries.map(e => e.destination).sort();
  const actual = await filesUnder(output);
  requireValue(JSON.stringify(actual) === JSON.stringify(expected), 'Package content mismatch');
  return { output, files: actual };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv[2] === 'validate') {
      const result = await validateRepository();
      console.log('Validated ' + result.skills + ' skills; standalone Codex package contains ' + result.runtimeFiles + ' runtime files.');
    } else if (process.argv[2] === 'pack') {
      console.log(JSON.stringify(await packCodex(), null, 2));
    } else {
      throw new Error('Usage: node scripts/skills.mjs validate|pack');
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
