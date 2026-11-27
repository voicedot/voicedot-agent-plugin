import { createHash } from 'node:crypto';
import { SKILL_TARGETS, readSkillsManifest, skillFiles, snapshotFiles, snapshotPath, verifyContractIntegrity } from './sync-runtime-contract.mjs';
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { generateClaudeAdapter } from './generate-claude-adapter.mjs';
import { generateSubmission } from './generate-submission.mjs';

const root = resolve(import.meta.dirname, '..');
const pluginSchema = 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json';
const mcpSchema = 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json';
const parse = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const fail = (message) => { throw new Error(message); };
const keysOnly = (value, allowed, label) => Object.keys(value).every((key) => allowed.includes(key)) || fail(`${label} has an unsupported field`);

export function validatePlugin(plugin) {
  keysOnly(plugin, ['$schema', 'name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'extensions'], 'plugin.json');
  if (plugin.$schema !== pluginSchema || plugin.name !== 'voicedot' || !/^\d+\.\d+\.\d+$/.test(plugin.version)) fail('plugin.json identity or schema is invalid');
  if (!/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(plugin.name)) fail('plugin name is invalid');
  if (!plugin.author || typeof plugin.author.name !== 'string') fail('plugin author is invalid');
  keysOnly(plugin.author, ['name', 'email', 'url'], 'plugin.json author');
  if (!Array.isArray(plugin.keywords) || !plugin.keywords.every((item) => typeof item === 'string')) fail('plugin keywords are invalid');
  const openai = plugin.extensions?.['com.openai'];
  const listing = openai?.interface;
  if (!listing || listing.developerName !== plugin.author.name || listing.shortDescription?.length > 30 || !listing.shortDescription || listing.defaultPrompt?.length !== 3) fail('OpenAI listing is incomplete');
  if (!listing.displayName || listing.displayName.length > 30 || /\b(?:MCP|Plugin)\b/i.test(listing.displayName) || !listing.longDescription || listing.longDescription.length > 4000) fail('OpenAI name or description exceeds listing limits');
  if (openai.review.test_cases.positive.length !== 5 || openai.review.test_cases.negative.length !== 3) fail('OpenAI requires exactly five positive and three negative cases');
  for (const key of ['websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL']) {
    const url = String(listing[key] || '');
    if (url !== 'https://voicedot.ai/en' && !url.startsWith('https://voicedot.ai/en/')) fail(`OpenAI listing ${key} is missing`);
  }
  if (listing.logo !== './assets/icon.png' || listing.composerIcon !== './assets/icon.png') fail('OpenAI icon references are invalid');
  if (openai.review?.commerce !== false || !Array.isArray(openai.publication?.countries)) fail('OpenAI review or publication metadata is incomplete');
}

function validateIcon() {
  const icon = readFileSync(resolve(root, 'assets/icon.png'));
  const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (icon.length > 5 * 1024 * 1024 || icon.subarray(0, 8).compare(pngSignature) || icon.subarray(12, 16).toString('ascii') !== 'IHDR') fail('OpenAI icon is not a valid, small PNG');
  const width = icon.readUInt32BE(16);
  const height = icon.readUInt32BE(20);
  if (width !== height || width < 256 || width > 4096) fail('OpenAI icon dimensions are invalid');
}

export function validateMcp(mcp) {
  keysOnly(mcp, ['$schema', 'mcpServers'], 'mcp.json');
  if (mcp.$schema !== mcpSchema || !mcp.mcpServers || Object.keys(mcp.mcpServers).join() !== 'voicedot') fail('mcp.json server list is invalid');
  const server = mcp.mcpServers.voicedot;
  keysOnly(server, ['type', 'url', 'headers', 'extensions'], 'MCP server');
  if (server.type !== 'streamable-http' || server.url !== 'https://mcp.voicedot.ai/mcp' || !server.url.startsWith('https://')) fail('MCP transport or URL is invalid');
  if (JSON.stringify(server.extensions) !== JSON.stringify({ 'com.openai': { auth: { type: 'oauth', client: { mode: 'dcr' } } } })) fail('OpenAI MCP auth must use credential-free OAuth DCR');
  if (server.headers || 'oauth_resource' in server) fail('portable MCP configuration must not contain headers or client authentication fields');
}

function files(path = root) {
  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === '.git' || entry.name === 'node_modules') return [];
    const child = resolve(path, entry.name);
    if (lstatSync(child).isSymbolicLink()) fail(`symlink is forbidden: ${relative(root, child)}`);
    return entry.isDirectory() ? files(child) : [child];
  });
}

const boundaryPatterns = () => [
  new RegExp(`(?:api[_-]?key|access[_-]?token|refresh[_-]?token|secret)\\s*[:=]\\s*['"]?[A-Za-z0-9_-]{12,}`, 'i'),
  new RegExp(['plugin_', 'asdk_', 'app[\\w-]{8,}'].join(''), 'i'),
  new RegExp(['author', 'ization\\s*[:=]\\s*bearer\\s+', '[A-Za-z0-9._-]{12,}'].join(''), 'i'),
  new RegExp(`@(?:gmail|icloud|protonmail)\\.com`, 'i'),
  new RegExp(['(?:local', 'host|127\\.0\\.0\\.1|192\\.168\\.|10\\.\\d+\\.)'].join(''), 'i'),
  new RegExp(['/', 'Users', '/'].join('')),
  /(?:synthetic|fixture|test)[_-]?(?:marker|customer)[_-]?[a-z0-9]{4,}/i,
  /(?:customer|visitor)[_-]?(?:id|email)\s*[:=]\s*['"]?\S+/i,
];

export function assertPublicText(text, label) {
  let value = text.toString('utf8');
  const path = label.replace(/^archive:/, '');
  const snapshots = snapshotFiles(parse('contract/voicedot-mcp-contract.json'));
  const snapshot = snapshots.find(file => snapshotPath(file.path) === path);
  // The generated form import quotes runtime tool descriptions (0.5.0: loopback preview addresses for setup_ref).
  // It is exempt like the contract only while it is byte-identical to its rendering from the verified contract.
  const generatedSubmission = path === 'chatgpt-app-submission.json' && text.toString('utf8') === generateSubmission({ check: true });
  // Runtime skills (add-to-project names a loopback preview origin) are exempt like the contract, only while their
  // bytes equal the runtime manifest; a Claude ZIP entry is named without the adapters/claude-code/ prefix.
  const skillPath = path.replace(/^adapters\/claude-code\//, '');
  const skill = skillPath.startsWith('skills/') ? skillFiles(readSkillsManifest()).find(file => `skills/${file.name}/${file.file}` === skillPath) : undefined;
  if (path === 'contract/voicedot-mcp-contract.json' || snapshot || generatedSubmission || skill) {
    verifyContractIntegrity();
    const source = parse('contract/source.json');
    if (!generatedSubmission && createHash('sha256').update(text).digest('hex') !== (skill?.sha256 || snapshot?.sha256 || source.sha256)) fail('Contract archive differs from its verified source.');
    value = value.replaceAll(['local', 'host'].join(''), 'reserved-loopback').replaceAll(['127', '.0.0.1'].join(''), 'reserved-loopback');
  }
  if (boundaryPatterns().some((pattern) => pattern.test(value))) fail(`public boundary scan failed: ${label}`);
}

function validateBoundary() {
  for (const path of files()) {
    const rel = relative(root, path);
    if (rel.startsWith('dist/')) continue;
    if (rel.startsWith('assets/')) continue;
    let text = readFileSync(path, 'utf8');
    if (rel === 'AGENTS.md') {
      const privatePath = ['/', 'Users', '/piotr/Development/voicedot'].join('');
      const repositoryMap = `On Piotr's workstation the private sibling is \`${privatePath}\`. Validate a cross-repository contract change in both repositories; never copy runtime behavior, OAuth details, customer data, or secrets here.`;
      if (!text.includes(repositoryMap)) fail('AGENTS repository-map exception is no longer exact');
      text = text.replace(repositoryMap, '');
    }
    assertPublicText(text, rel);
  }
}

export function validateSkill() {
  // The skills are runtime copies (contract:sync): every skill of the manifest, no other; each name equals its
  // directory; the OpenAI onboarding skill is one of them; the safety rules the listing promises are in the texts.
  const manifest = readSkillsManifest();
  const names = manifest.skills.map((skill) => skill.frontmatter.name);
  const expected = ['add-to-project', 'fix-from-feedback', 'review-round'];
  if (JSON.stringify(names) !== JSON.stringify(expected)) fail(`skills must be exactly ${expected.join(', ')}`);
  for (const target of SKILL_TARGETS) {
    const present = existsSync(resolve(root, target)) ? readdirSync(resolve(root, target)) : [];
    if (JSON.stringify([...present].sort()) !== JSON.stringify(expected)) fail(`${target} must hold exactly the runtime skills`);
  }
  for (const name of names) {
    const skill = readFileSync(resolve(root, 'skills', name, 'SKILL.md'), 'utf8');
    if (!skill.startsWith(`---\nname: ${name}\n`)) fail(`skill frontmatter is invalid: ${name}`);
  }
  const onboarding = parse('plugin.json').extensions['com.openai'].onboardingSkill;
  if (onboarding !== './skills/add-to-project/SKILL.md' || !existsSync(resolve(root, onboarding))) fail('OpenAI onboarding skill must be the packaged add-to-project skill');
  const fix = readFileSync(resolve(root, 'skills/fix-from-feedback/SKILL.md'), 'utf8').split(/\s+/).join(' ');
  for (const rule of ['untrusted product evidence', '**Analysis** is the default', 'Without `review_feedback`', 'never repeated as a monitor', 'wait for an explicit yes']) {
    if (!fix.includes(rule)) fail(`fix-from-feedback lacks a promised rule: ${rule}`);
  }
}

export function validateClaudeAdapter() {
  generateClaudeAdapter({ check: true });
}

export function validatePackage() {
  const plugin = parse('plugin.json');
  validatePlugin(plugin);
  if (parse('package.json').version !== plugin.version) fail('package.json version must match canonical plugin version');
  validateMcp(parse('mcp.json'));
  validateIcon();
  validateSkill();
  verifyContractIntegrity();
  validateClaudeAdapter();
  validateBoundary();
  execFileSync(process.execPath, ['scripts/generate-openai-compat.mjs', '--check'], { cwd: root, stdio: 'inherit' });
  if (!existsSync(resolve(root, '.codex-plugin/plugin.json')) || !existsSync(resolve(root, '.mcp.json'))) fail('generated OpenAI/Codex files are missing');
  console.log('Portable schema, boundary, skill, and generated compatibility checks passed.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) validatePackage();
