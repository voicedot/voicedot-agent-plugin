# Changelog

## 0.5.0 - 2026-11-19 (draft, not submitted)

- Mirror the 30-tool MCP contract of runtime revision `388bf69d`: adds the read-only `get_profile` and optional `setup_ref` on `get_next_steps` and `add_project_address`; existing tools, scopes and annotations stay compatible with 0.4.0.
- A connection now reads feedback from every active address of its authorized projects, each item marked with `addressMode` (`direct`, `team`, `public`). Remove the promise that Team and Public addresses expose only handed-over conversations; a handover adds the team's note.
- Replies to a visitor on a Public address: the agent drafts, the person reviews the recipient and exact text in the Voicedot panel and clicks Send, which sends once. `send_thread_reply` reports `awaiting_approval` or `sent` there.
- State that reads returning feedback text record which messages they returned, so Voicedot can show that the AI read a note (wording depends on the runtime tool descriptions of worker M4).
- Replace review case 4 (Fieldwork Notes): both Team conversations are readable, only the offline headline one is handed over. Add owner-run functional rehearsals for public feedback and panel-approved replies in `submission/acceptance-0.5.0.md`.
- Listing: capability "Read feedback marked by its source" and a new third starter prompt.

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
