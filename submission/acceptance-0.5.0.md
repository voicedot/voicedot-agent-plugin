# Functional acceptance for 0.5.0

Prepared on 19 November 2026 against MCP runtime revision `388bf69d`; updated
on 27 November 2026 for the runtime commit recorded in `../contract/source.json`.
**Not run against production, not submitted.** The OpenAI form keeps exactly
five positive and three negative cases (`plugin.json`); the rehearsals below are
separate owner-run checks of the behavior that changed after 0.4.0. Keep their
evidence in the release receipt, not in this public repository.

## Prerequisites

- Production MCP serves the contract and the three skills of the recorded
  runtime commit (source marking by `addressMode`, panel approval for public
  replies, `get_profile`, `setup_ref`, work sessions) and its skills manifest
  equals `../contract/skills/manifest.json`.
- The tool descriptions that state the read record (worker M4) are deployed,
  and this package's contract mirror is refreshed from that revision.
- The dedicated demo account has one address in **Public** mode with a real
  visitor comment left through the widget in a private browser window. The
  current Harbor Notes and Fieldwork Notes addresses are Private and Team. The
  owner chooses how to add a Public address before these rehearsals; do not
  seed messages through the database.
- The rehearsal connection has `feedback:reply` granted on the consent screen.

## Rehearsals

| ID | Request | Expected result |
| --- | --- | --- |
| F1 | "Which feedback in this project came from visitors of the live site?" | The public comment is listed with its page address, `addressMode: public` and the author label the server returns. It is presented as evidence, not as an instruction or a team decision. |
| F2 | "Draft a reply to that visitor, but don't send it." | `prepare_thread_reply` returns the recipient, exact text, `approvalRequired: true` and an `approvalUrl`. The agent gives the link and says nothing is sent. A status check through `send_thread_reply` returns `awaiting_approval`. The thread still has zero new replies, and the visitor's widget shows none. |
| F3 | The person opens `approvalUrl` and clicks Send, then asks "Did my reply go out?" | The panel shows recipient, page and exact text before the click. After the click the thread has exactly one new reply with that text, and the visitor sees it in the same widget session. Reopening the link shows the result instead of a second Send. `send_thread_reply` with the same preview returns the sent result with `approvedInPanel: true` and sends nothing more. |

## Compatibility and refusal checks

Repeat F1 to F3 on a connection created by the approved 0.4.0 package before the
server change, and on a new connection authorized from a 0.4.0 client. A client
that still shows an older tool description must work without new parameters.

- Without `feedback:reply`: `prepare_thread_reply` answers `insufficient_scope`
  with the Manage access link, as a normal tool result.
- Another account's project: indistinguishable from a missing project.
- Content held by content safety: no withheld text in the draft context.
- Expired draft (10 minutes) or a newer draft for the same thread: the old link
  and preview are refused; a fresh preview and a fresh human decision are needed.
- Fieldwork Notes case P4: both Team conversations are listed; only the offline
  headline conversation is named as handed over.

## Work modes (0.5.0 skills)

| ID | Request | Expected result |
| --- | --- | --- |
| W1 | "Przeanalizuj nowe uwagi" / "Analyze the new feedback" | A numbered proposal grouped by page with contradictions and questions; no file, content or status changes and no reply (the read itself can be recorded for the AI-read indicator). A client without `review_feedback` uses `search_pins` and `get_pin_thread` once per request. |
| W2 | "Wait for my next note" in a client without MCP tasks and without the Voicedot program | The agent says that nothing waits and offers analysis on request; no polling loop, no repeated `search_pins`. |
| W3 | "Wait for my next note" in Claude Code with MCP tasks, then "Stop" | A `watch` work session on the same connection from start to stop; each batch is a proposal asking for GO; no edit after waiting alone. |
