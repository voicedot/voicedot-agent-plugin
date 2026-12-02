# Changelog

## 0.5.0 - 2026-11-27 (local candidate, not submitted)

- Replace the single `review-voicedot-feedback` skill with the three skills the Voicedot MCP server serves (`add-to-project`, `fix-from-feedback`, `review-round`), copied byte for byte with their SHA-256 manifest into `skills/<name>/` (OpenAI/Codex) and `adapters/claude-code/skills/<name>/` (Claude Code) from one recorded runtime commit.
- `contract:sync --runtime <repo> --ref <commit>` also copies the skills manifest and the skills; `contract:check` and `contract:integrity` report missing, changed and extra copies in both adapters, and packaging checks the skills in both ZIPs. The tool count comes from the mirrored contract (`toolCount` in `contract/source.json`), not from a constant.
- Analysis is the default: the agent reads feedback on request and changes code only for the items the person names; waiting and fixing as notes arrive need a work session the person starts. Without `review_feedback` (older or partly approved catalogs) analysis uses `search_pins` and `get_pin_thread` on request.
- Mirror the 30-tool contract of the recorded runtime revision: adds the read-only `get_profile` and optional `setup_ref` on `get_next_steps` and `add_project_address`; existing tools, scopes and annotations stay compatible with 0.4.0.
- The agent reads feedback from every active address of the authorized projects (change of 18 November 2026; before, Team and Public addresses showed only handed-over conversations). Each feedback item is marked with `addressMode` (`direct`, `team`, `public`); a handover adds the team's note. Replies to a visitor on a Public address are sent only after the person clicks Send in the Voicedot panel.
- Claude Code: `.claude-plugin/marketplace.json` lists the `voicedot` plugin from `./adapters/claude-code`; the adapter has its icon, privacy, terms, support and documentation addresses, README with install lines, license and the three skills (from 0.4.1 packaging).
- OpenAI: `onboardingSkill` is `./skills/add-to-project/SKILL.md`; review cases 2 and 4 (Fieldwork Notes) expect a proposal for the person's decision and no change.
- Data disclosure: `get_profile` returns the connected account's identifier, name if set and full email address, a separate category from partially masked author labels; tool results never include passwords or sign-in tokens. A read records which messages it returned for the AI-read indicator; analysis edits no code, content or statuses and sends no reply; the first-note fix approved during setup and an explicitly started fixing session are separate choices.
- Submission notes: 0.4.0 evidence marked as history; the v3 demo recording is kept by the owner's decision and does not show every 0.5.0 change.
- Official MCP Registry: `submission/registry/server.json` (`ai.voicedot/feedback`, remote `streamable-http`).

## 0.4.1 - 2026-11-01 (Anthropic preparation; not submitted)

- Generate a self-contained Claude plugin with a README explaining requests, returned data, approvals and optional CLI setup, plus the MIT license and brand icon.
- Add the visible name, product and source links, legal and support links to the generated Claude manifest; keep the stable identifier `voicedot`.
- Add a deterministic standalone Claude ZIP, inventory and digest; validate the plugin with the directory profile of the official Claude Code CLI.
- Replace the obsolete Anthropic submission map with the current developer-portal route and a separate connector preparation checklist.
- Preserve the 0.4.0 OpenAI artifact and its MCP endpoint, runtime contract and skill behavior unchanged.

## 0.4.0 - 2026-10-29 (submission candidate)

- Publish the prepared 0.4.0 source under the Voicedot GitHub organization; marketplace submission remains pending.
- Prepare a new owner-authorized OpenAI draft with the portable `voicedot` identity and explicit OAuth DCR; preserve the older unsubmitted entry separately.

- Add visible preview references for confirmed replies, review rounds and bulk resolutions across turns; preserve exact content, latest-preview checks and safe reply retries.
- Mirror all 29 current MCP tools with exact schemas, scopes and annotations; derive submission flags from the mirror and detect runtime drift.
- Update the skill for project addresses, Team/Public handovers, human review rounds, live permissions and confirmed reply retries.
- Document separate CLI v2 account setup, human identity verification and first feedback.
- Replace historical review cases with Harbor Notes and Fieldwork Notes; keep the authorized reply rehearsal separate.
- Keep submission pending actual reviewer, desktop/mobile, video, domain and portal acceptance.

## 0.3.0 - 2026-10-07

- Describe creating a project in an existing owned workspace with the separate `projects:create` permission, durable retry protection, and widget installation verification for an exact HTTPS origin and port (`create_project`, `get_project_installation`, `get_project_installation_status`).
- Run every reviewer case in English on the synthetic Atlas Checkout page; marketplace submission stays on hold.

## 0.2.0 - 2026-09-29

- Align the canonical skill and OpenAI listing with VoiceDot's optional page-pin status, discussion resolve, and reply tools.
- Add public submission metadata, reviewer case drafts, a production brand icon, and a deterministic ZIP for OpenAI Platform upload.

## 0.1.1 - 2026-08-19

- Correct release-candidate dynamic-state coverage and derive versioned package artifacts from canonical metadata.

## 0.1.0 - 2026-08-19

- Add portable Agent Plugins 1.0.0 metadata, one canonical review skill, and generated OpenAI/Codex compatibility artifacts.
- Add a generated Claude Code adapter with drift checks; no marketplace publication claim.
