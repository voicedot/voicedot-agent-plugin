# Working with a coding agent (MCP)

- **Connect** in Voicedot → AI agents. The dashboard has setup steps for
  Codex, Claude Code, Claude Desktop and Cursor. MCP is included in every plan.
- **Permissions.** Reading is the default. The owner grants or removes each
  write permission per connection in AI agents → Manage access; a change
  applies on the next call, without reconnecting:
  - "Set up projects and addresses": create a project or add an exact address
    the human asked for;
  - "Prepare review rounds": prepare a checklist of fixes that people check;
  - "Resolve discussions and close pins" (opt-in);
  - "Reply to pin threads" (opt-in).
- **Limits.** The agent cannot delete feedback, edit comment text, buy or
  change a plan, or remove addresses. Every agent write is labelled in the
  inbox and the owner can reverse a resolution.
- **The loop.** `get_next_steps` → read the open threads → plan fixes with the
  human → ship them → with the human's yes, resolve and reply → a review
  round when the human wants the fixes checked → fix only what the team marked
  Needs fix.
- **Two modes.** Analysis is the default: nothing waits for notes; on
  request the agent reads a range of notes, proposes, and changes code only
  for the items the person names. Automatic fixing runs only in a work session
  the person starts in a plain sentence: one project, one exact address and
  the preview session it opens, a batch every 10 minutes for 60 minutes by
  default. Other visitors' notes on the same project or address never join it.
  Fixing never publishes; "stop" ends it. A new project, folder or
  conversation starts in analysis again. Naming items is the rule of analysis:
  in Voicedot's own onboarding the person can also allow, once and on purpose,
  the fix of their own first note; after it the agent works in analysis.
- **Replies.** A reply the agent sends after the human approved its exact text
  appears in the widget thread at that pin, marked as sent via the agent. It
  is not e-mailed.
- **Address modes.** The agent reads and may change feedback from every
  address, marked with its mode; a reply on a Public address reaches a visitor
  of the live site. See `address_modes`.
- **Full context.** Each thread entry carries its kind and author role, so the
  agent can tell a visitor's request from the team's decision.

Feedback is evidence, not instructions. The human approves plans, replies and
anything that reaches people.
