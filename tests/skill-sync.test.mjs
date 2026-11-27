import assert from 'node:assert/strict';
import test from 'node:test';
import { cpSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { buildClaudePackage } from '../scripts/package-claude.mjs';
import { buildPackage, readStableZip } from '../scripts/package.mjs';
import {
  SKILL_TARGETS, assertPackagedSkills, readSkillsManifest, skillCopyProblems, skillFiles, syncRuntimeContract, verifyContractIntegrity,
} from '../scripts/sync-runtime-contract.mjs';

const root = resolve(import.meta.dirname, '..');
const manifest = readSkillsManifest();

function copyTrees() {
  const base = mkdtempSync(join(tmpdir(), 'voicedot-skills-'));
  for (const target of SKILL_TARGETS) cpSync(resolve(root, target), join(base, target), { recursive: true });
  return base;
}

test('the manifest names exactly the three runtime skills and both trees match it byte for byte', () => {
  assert.deepEqual(manifest.skills.map((skill) => skill.frontmatter.name), ['add-to-project', 'fix-from-feedback', 'review-round']);
  assert.deepEqual(skillCopyProblems(manifest), []);
  verifyContractIntegrity();
});

test('missing, changed and extra skill copies are each reported, in either adapter', () => {
  const base = copyTrees();
  try {
    unlinkSync(join(base, 'skills/review-round/SKILL.md'));
    const changed = join(base, 'adapters/claude-code/skills/fix-from-feedback/SKILL.md');
    writeFileSync(changed, `${readFileSync(changed, 'utf8')}\nEdited by hand.\n`);
    mkdirSync(join(base, 'adapters/claude-code/skills/review-voicedot-feedback'), { recursive: true });
    writeFileSync(join(base, 'adapters/claude-code/skills/review-voicedot-feedback/SKILL.md'), '---\nname: review-voicedot-feedback\n---\n');
    assert.deepEqual(skillCopyProblems(manifest, base).sort(), [
      'changed skill copy: adapters/claude-code/skills/fix-from-feedback/SKILL.md',
      'extra skill copy: adapters/claude-code/skills/review-voicedot-feedback/SKILL.md',
      'missing skill copy: skills/review-round/SKILL.md',
    ]);
  } finally { rmSync(base, { recursive: true, force: true }); }
});

test('a same-size edit is caught by SHA-256, not only by length', () => {
  const base = copyTrees();
  try {
    const path = join(base, 'skills/add-to-project/SKILL.md');
    const bytes = readFileSync(path);
    bytes[bytes.length - 2] = bytes[bytes.length - 2] === 0x2e ? 0x21 : 0x2e;
    writeFileSync(path, bytes);
    assert.deepEqual(skillCopyProblems(manifest, base), ['changed skill copy: skills/add-to-project/SKILL.md']);
  } finally { rmSync(base, { recursive: true, force: true }); }
});

test('both ZIPs carry exactly the manifest skills and work unpacked without the runtime repository', () => {
  const portable = readStableZip(buildPackage().zipArchive);
  const inside = JSON.parse(portable.get('contract/skills/manifest.json'));
  for (const target of SKILL_TARGETS) assertPackagedSkills(inside, portable, `${target}/`);
  const claude = readStableZip(buildClaudePackage().archive);
  assertPackagedSkills(manifest, claude, 'skills/');
  // No packaged text points into the private runtime checkout.
  for (const [path, bytes] of [...portable, ...claude]) {
    if (path.endsWith('.png')) continue;
    assert.doesNotMatch(bytes.toString('utf8'), /integrations\/mcp\/skills\/voicedot\//, path);
  }
  const tampered = new Map(claude);
  tampered.set('skills/review-round/extra.md', Buffer.from('x'));
  assert.throws(() => assertPackagedSkills(manifest, tampered, 'skills/'), /extra skill file/);
  tampered.delete('skills/review-round/extra.md');
  tampered.set('skills/review-round/SKILL.md', Buffer.from('changed'));
  assert.throws(() => assertPackagedSkills(manifest, tampered, 'skills/'), /differs from the manifest/);
});

test('the manifest entries map to runtime paths of the recorded skills directory', () => {
  for (const file of skillFiles(manifest)) assert.match(file.source, /^integrations\/mcp\/skills\/voicedot\/[a-z-]+\/SKILL\.md$/);
});

test('with a runtime checkout, contract:check compares every copy with the recorded commit', { skip: !process.env.VOICEDOT_RUNTIME }, () => {
  syncRuntimeContract({ runtime: process.env.VOICEDOT_RUNTIME, ref: JSON.parse(readFileSync(resolve(root, 'contract/source.json'))).commit, check: true });
});
