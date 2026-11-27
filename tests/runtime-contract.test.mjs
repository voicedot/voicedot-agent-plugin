import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { assertContractMatches, verifyContractIntegrity } from '../scripts/sync-runtime-contract.mjs';
import { renderSubmission, generateSubmission } from '../scripts/generate-submission.mjs';
const root = resolve(import.meta.dirname, '..');
test('legacy submission follows the canonical category instead of silently using Productivity', () => {
  const contract = verifyContractIntegrity();
  const plugin = JSON.parse(readFileSync(resolve(root, 'plugin.json')));
  for (const [category, expected] of [['Developer Tools', 'DEVELOPER_TOOLS'], ['Productivity', 'PRODUCTIVITY']]) {
    plugin.extensions['com.openai'].interface.category = category;
    assert.equal(renderSubmission(plugin, contract).app_info.category, expected);
  }
  plugin.extensions['com.openai'].interface.category = 'Unmapped category';
  assert.throws(() => renderSubmission(plugin, contract), /No legacy submission category mapping/);
});
test('submission contains every runtime tool with the exact current annotations', () => {
  const contract = verifyContractIntegrity();
  const plugin = JSON.parse(readFileSync(resolve(root, 'plugin.json')));
  const output = renderSubmission(plugin, contract);
  // The tool count comes from the mirrored contract and its provenance record, not from a constant.
  assert.equal(Object.keys(output.tools).length, contract.tools.length);
  assert.equal(JSON.parse(readFileSync(resolve(root, 'contract/source.json'))).toolCount, contract.tools.length);
  for (const tool of contract.tools) assert.deepEqual(output.tools[tool.name].annotations, tool.annotations);
  for (const name of ['resolve_pin_thread', 'resolve_conversation', 'set_pin_statuses', 'confirm_bulk_resolve', 'send_thread_reply']) assert.equal(output.tools[name].annotations.destructiveHint, true);
  assert.equal(output.tools.get_project_installation.annotations.readOnlyHint, false);
  for (const entry of Object.values(output.tools)) {
    for (const key of ['read_only_justification', 'open_world_justification', 'destructive_justification']) assert.ok(entry.justifications[key].trim());
  }
  generateSubmission({ check: true });
});
test('contract drift is rejected, including one changed schema or annotation', () => {
  const bytes = readFileSync(resolve(root, 'contract/voicedot-mcp-contract.json'));
  assertContractMatches(bytes, Buffer.from(bytes));
  const changed = JSON.parse(bytes);
  changed.tools[0].annotations.readOnlyHint = !changed.tools[0].annotations.readOnlyHint;
  assert.throws(() => assertContractMatches(bytes, JSON.stringify(changed)), /Runtime contract drift/);
  const schema = JSON.parse(bytes); schema.tools[0].inputSchema.additionalProperties = 'changed';
  assert.throws(() => assertContractMatches(bytes, JSON.stringify(schema)), /Runtime contract drift/);
});
