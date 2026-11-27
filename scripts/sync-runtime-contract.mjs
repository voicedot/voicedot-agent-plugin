import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// One source of rules: the private runtime repository. `contract:sync --runtime <repo> --ref <commit>` copies, from
// that exact commit, the MCP contract, the agent guide, the knowledge snapshot and the skills with their manifest
// (integrations/mcp/skills/manifest.json, SHA-256 of every file) into this package: the OpenAI/Codex skills under
// skills/<name>/ and the Claude Code skills under adapters/claude-code/skills/<name>/. Nothing is written back.
// `contract:check` compares every copy with that commit; `contract:integrity` needs no runtime checkout: it checks the
// copies against the manifest and provenance recorded in contract/source.json.
const root = resolve(import.meta.dirname, '..');
const contractFile = resolve(root, 'contract/voicedot-mcp-contract.json');
const sourceFile = resolve(root, 'contract/source.json');
export const SKILLS_MANIFEST_SOURCE = 'integrations/mcp/skills/manifest.json';
export const SKILL_TARGETS = ['skills', 'adapters/claude-code/skills'];
const SKILL_URI = /^skill:\/\/voicedot\/([a-z0-9][a-z0-9-]*)\/((?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+)$/;
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const fail = (message) => { throw new Error(message); };

export function assertContractMatches(expected, actual) {
  if (!Buffer.from(expected).equals(Buffer.from(actual))) throw new Error('Runtime contract drift: refresh the package from the intended runtime commit, then regenerate and review.');
}
export function snapshotFiles(contract) {
  return [{ path: 'integrations/mcp/agent-guide.md', ...contract.guide }, ...contract.knowledge.files];
}
export function snapshotPath(path) {
  if (!path.startsWith('integrations/mcp/') || path.includes('..')) throw new Error('Invalid published snapshot path.');
  return `contract/${path.slice('integrations/mcp/'.length)}`;
}

/** Every file of every skill in a runtime skills manifest: its name, path inside the skill, size and SHA-256. */
export function skillFiles(manifest) {
  if (manifest?.extension !== 'io.modelcontextprotocol/skills' || !Array.isArray(manifest.skills) || !manifest.skills.length) fail('Skills manifest is invalid or empty.');
  const names = new Set();
  return manifest.skills.flatMap((skill) => {
    const [, name, entry] = SKILL_URI.exec(skill.uri) || [];
    if (!name || entry !== 'SKILL.md' || skill.frontmatter?.name !== name || names.has(name)) fail(`Skill entry is invalid: ${skill.uri}`);
    names.add(name);
    return skill.resources.map((resource) => {
      const [, owner, file] = SKILL_URI.exec(resource.uri) || [];
      if (owner !== name || !/^sha256:[0-9a-f]{64}$/.test(resource.digest) || !Number.isInteger(resource.size)) fail(`Skill resource is invalid: ${resource.uri}`);
      return { name, file, size: resource.size, sha256: resource.digest.slice('sha256:'.length), source: `integrations/mcp/skills/voicedot/${name}/${file}` };
    });
  });
}
export function skillNames(manifest) {
  return manifest.skills.map((skill) => skill.frontmatter.name);
}

function listFiles(path) {
  if (!existsSync(path)) return [];
  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    const child = resolve(path, entry.name);
    return entry.isDirectory() ? listFiles(child) : [child];
  });
}

/** Missing, changed and extra copies of the manifest's skills under each target; empty when every copy is exact. */
export function skillCopyProblems(manifest, base = root) {
  const files = skillFiles(manifest);
  const problems = [];
  for (const target of SKILL_TARGETS) {
    const expected = new Map(files.map((file) => [`${file.name}/${file.file}`, file]));
    const actual = listFiles(resolve(base, target)).map((path) => relative(resolve(base, target), path).split('\\').join('/'));
    for (const path of actual) if (!expected.has(path)) problems.push(`extra skill copy: ${target}/${path}`);
    for (const [path, file] of expected) {
      const location = resolve(base, target, path);
      if (!existsSync(location)) { problems.push(`missing skill copy: ${target}/${path}`); continue; }
      const bytes = readFileSync(location);
      if (bytes.length !== file.size || hash(bytes) !== file.sha256) problems.push(`changed skill copy: ${target}/${path}`);
    }
  }
  return problems;
}

/** The skills of an unpacked or in-memory package (path -> bytes) against the manifest: exact bytes, no extras. */
export function assertPackagedSkills(manifest, entries, prefix) {
  const files = skillFiles(manifest);
  const packaged = [...entries.keys()].filter((path) => path.startsWith(prefix));
  const expected = new Set(files.map((file) => `${prefix}${file.name}/${file.file}`));
  for (const path of packaged) if (!expected.has(path)) fail(`Package has an extra skill file: ${path}`);
  for (const file of files) {
    const path = `${prefix}${file.name}/${file.file}`;
    const bytes = entries.get(path);
    if (!bytes) fail(`Package lacks a skill file: ${path}`);
    if (bytes.length !== file.size || hash(bytes) !== file.sha256) fail(`Package skill differs from the manifest: ${path}`);
  }
}

export function readSkillsManifest() {
  return JSON.parse(readFileSync(resolve(root, snapshotPath(SKILLS_MANIFEST_SOURCE)), 'utf8'));
}

export function verifyContractIntegrity() {
  const bytes = readFileSync(contractFile);
  const source = JSON.parse(readFileSync(sourceFile, 'utf8'));
  const contract = JSON.parse(bytes);
  if (hash(bytes) !== source.sha256 || JSON.stringify(contract.guide) !== JSON.stringify(source.guide) || JSON.stringify(contract.knowledge) !== JSON.stringify(source.knowledge)) throw new Error('Contract mirror or provenance digest is stale.');
  // The number of tools comes from the contract of the recorded runtime commit, never from a constant here.
  const names = new Set(contract.tools.map((tool) => tool.name));
  if (!contract.tools.length || names.size !== contract.tools.length || source.toolCount !== contract.tools.length) throw new Error('Contract tool list is empty, has duplicates or differs from contract/source.json toolCount.');
  for (const tool of contract.tools) for (const flag of ['readOnlyHint', 'destructiveHint', 'openWorldHint']) {
    if (typeof tool.annotations?.[flag] !== 'boolean') throw new Error(`Missing annotation: ${tool.name}.${flag}`);
  }
  for (const file of snapshotFiles(contract)) {
    const bytes = readFileSync(resolve(root, snapshotPath(file.path)));
    if (bytes.length !== file.bytes || hash(bytes) !== file.sha256) throw new Error(`Published snapshot differs: ${file.path}`);
  }
  const manifestBytes = readFileSync(resolve(root, snapshotPath(SKILLS_MANIFEST_SOURCE)));
  if (!source.skills || source.skills.path !== SKILLS_MANIFEST_SOURCE || manifestBytes.length !== source.skills.bytes || hash(manifestBytes) !== source.skills.sha256) throw new Error('Skills manifest differs from contract/source.json.');
  const manifest = JSON.parse(manifestBytes);
  if (JSON.stringify(skillNames(manifest)) !== JSON.stringify(source.skills.names)) throw new Error('Skill names differ from contract/source.json.');
  const problems = skillCopyProblems(manifest);
  if (problems.length) throw new Error(`Skill copies differ from the runtime manifest:\n${problems.join('\n')}`);
  return contract;
}

export function syncRuntimeContract({ runtime = resolve(root, '..', 'voicedot'), ref, check = false } = {}) {
  if (!ref) fail('Name the exact runtime commit: --ref <commit>.');
  const source = JSON.parse(readFileSync(sourceFile, 'utf8'));
  const commit = execFileSync('git', ['rev-parse', '--verify', `${ref}^{commit}`], { cwd: runtime, encoding: 'utf8' }).trim();
  if (check && commit !== source.commit) fail(`contract/source.json records ${source.commit}, not ${commit}.`);
  const show = (path) => execFileSync('git', ['show', `${commit}:${path}`], { cwd: runtime, maxBuffer: 64 * 1024 * 1024 });
  const bytes = show(source.path);
  const contract = JSON.parse(bytes);
  const writes = new Map();
  for (const file of snapshotFiles(contract)) {
    const content = show(file.path);
    if (content.length !== file.bytes || hash(content) !== file.sha256) throw new Error(`Runtime snapshot metadata differs: ${file.path}`);
    writes.set(snapshotPath(file.path), content);
  }
  const manifestBytes = show(SKILLS_MANIFEST_SOURCE);
  const manifest = JSON.parse(manifestBytes);
  writes.set(snapshotPath(SKILLS_MANIFEST_SOURCE), manifestBytes);
  const skills = new Map();
  for (const file of skillFiles(manifest)) {
    const content = show(file.source);
    if (content.length !== file.size || hash(content) !== file.sha256) throw new Error(`Runtime skill differs from its manifest: ${file.source}`);
    for (const target of SKILL_TARGETS) skills.set(`${target}/${file.name}/${file.file}`, content);
  }
  if (check) {
    for (const [path, content] of writes) assertContractMatches(content, readFileSync(resolve(root, path)));
    assertContractMatches(bytes, readFileSync(contractFile));
    const problems = skillCopyProblems(manifest);
    if (problems.length) throw new Error(`Skill copies differ from runtime ${commit}:\n${problems.join('\n')}`);
  } else {
    for (const [path, content] of writes) { const target = resolve(root, path); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, content); }
    // Each skills tree holds exactly the runtime's skills: stale skills and extra files go.
    for (const target of SKILL_TARGETS) rmSync(resolve(root, target), { recursive: true, force: true });
    for (const [path, content] of skills) { const target = resolve(root, path); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, content); }
    writeFileSync(contractFile, bytes);
    writeFileSync(sourceFile, `${JSON.stringify({
      repository: source.repository, commit, path: source.path, sha256: hash(bytes), toolCount: contract.tools.length,
      guide: contract.guide, knowledge: contract.knowledge,
      skills: { path: SKILLS_MANIFEST_SOURCE, bytes: manifestBytes.length, sha256: hash(manifestBytes), names: skillNames(manifest) },
    }, null, 2)}\n`);
  }
  verifyContractIntegrity();
  console.log(`Runtime contract (${contract.tools.length} tools), guide, knowledge and ${manifest.skills.length} skills in ${SKILL_TARGETS.join(' and ')} match ${commit}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const value = (key) => args.includes(key) ? args[args.indexOf(key) + 1] : undefined;
  if (args.includes('--integrity')) {
    const contract = verifyContractIntegrity();
    console.log(`Contract mirror (${contract.tools.length} tools), snapshot and skill copies match contract/source.json.`);
  } else {
    const source = JSON.parse(readFileSync(sourceFile, 'utf8'));
    // --check without --ref compares with the recorded commit; the runtime checkout comes from --runtime or VOICEDOT_RUNTIME.
    syncRuntimeContract({ runtime: value('--runtime') || process.env.VOICEDOT_RUNTIME || undefined, ref: value('--ref') || (args.includes('--check') ? source.commit : undefined), check: args.includes('--check') });
  }
}
