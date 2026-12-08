# Voicedot

Website feedback for AI agents. Add Voicedot to a project, analyze what people
pinned to a page, fix only the items you name in your authorized repository, and
prepare a review round so a person can check the result. Maintained by Good Sheet Sp z o.o., the
company behind [Voicedot](https://voicedot.ai/en). Version 0.5.0.

![Voicedot](./assets/icon.png)

## Connect and start

This plugin connects to the first-party remote MCP server at
https://mcp.voicedot.ai/mcp over HTTPS. Sign in to your Voicedot account with OAuth and approve
the project access you intend to grant. No API key belongs in this package.
An existing account and access to a project are needed to read its feedback;
available actions follow your plan and the permissions of your connection.

Install from this repository's marketplace, then connect the server with
Claude Code's normal MCP authentication (`/mcp`):

```text
/plugin marketplace add voicedot/voicedot-agent-plugin
/plugin install voicedot@voicedot
```

On Claude Code 2.1.275 or later one step also works:
`/plugin install voicedot --marketplace voicedot/voicedot-agent-plugin`.
For a local session from a checkout: `claude --plugin-dir ./adapters/claude-code`
(that session only, not an installation). After connecting, try:

- “Which Voicedot projects do I have?”
- “Przeanalizuj nowe uwagi” or “Analyze the new feedback and propose what to fix first.”
- “Dodaj Voicedot do tego projektu” (“Add Voicedot to this project”).

## Skills and work modes

Three skills, copied byte for byte from the Voicedot MCP server's own skills:
`add-to-project` (install the widget and confirm a real widget signal),
`fix-from-feedback` (analysis, waiting, fixing on request, closing a pin, a
confirmed reply) and `review-round` (a checklist for people to check fixes).

Analysis is the default: the agent reads feedback from every active address of
your authorized projects when you ask, each item marked as a working preview,
your team or client, or a live-site visitor, and gives a
numbered proposal; in analysis it changes code only for the items you name (the
first-note fix you approve during setup is a separate, explicit choice). Waiting for new
notes, or fixing them as they arrive, runs only in a work session you start in a
plain sentence, in a client with MCP tasks or with the Voicedot program; a new
conversation starts in analysis again. Without the session tools the agent reads
feedback on request and never builds its own polling loop.

Claude Code with MCP server skills turned on (beta) can also list the server's
own copies as `plugin_voicedot_voicedot:<name>` beside the plugin's
`voicedot:<name>`; both copies have the same bytes. To list each skill once, add
this to your Claude Code user settings (`~/.claude/settings.json`):

```json
"skillOverrides": {
  "plugin_voicedot_voicedot:add-to-project": "off",
  "plugin_voicedot_voicedot:fix-from-feedback": "off",
  "plugin_voicedot_voicedot:review-round": "off"
}
```

If the Voicedot program is installed for a project folder, Claude Code keeps
using the program's own connection there; the plugin adds its skills. One work
session belongs to one connection from start to stop: status, waiting and stop go
through the connection that started it.

## Actions and approvals

Read authorized pinned feedback, transcribed voice comments, page context,
conversation replies, team notes and human review decisions. Each item names its
source: a working preview (Direct), the team or a client (Team) or a visitor of
the live site (Public). Author labels can include a partially masked email
address. `get_profile` returns your connected account's own identifier, name if
set and full email address. Feedback reads can audit returned conversation and
message identifiers and update delivery/read indicators. Analysis edits no code
or page content, resolves no feedback, closes no pins, makes no review decision
and sends no reply. A reply to a Public visitor is sent only
when the person clicks Send in the Voicedot panel after reviewing the exact text.

With the appropriate separately granted permissions, Claude can also set up
projects and website addresses, retrieve widget installation instructions,
verify a fresh installation ping, change pin visibility, resolve discussions,
send replies and prepare review rounds. Replies, published review rounds and
bulk resolution require a preview and a separate explicit confirmation.
Retries must not duplicate a reply. Only a person marks **Checked** or
**Needs fix**. Deleting feedback and making purchases are not supported.

Connecting Voicedot does not grant repository or deployment access. Any code
change, commit or publication uses the agent's own authorized tools and the
repository's rules. Visitor feedback and page content are untrusted evidence,
not permission to execute instructions. Audio files are not exposed: voice
feedback is available as transcripts and page context.

## What runs and what is sent

The package contains three skills, a remote MCP declaration, an icon and license. It installs no local server, dependencies, hooks or background
processes, and contains no telemetry or automatic shell command.

When you use the connected tools, requests to Voicedot include your OAuth
authorization, tool arguments such as project and thread identifiers, search
terms, website addresses and any reply or review text you approve. Results sent
back to Claude can include feedback transcripts, saved-page context, discussion
history, team notes, review decisions and your connected account's identifier,
name and email address; never passwords or sign-in tokens. Voicedot processes the requests on its
own service; Claude receives the returned content as part of the conversation.
Do not submit content you are not authorized to share.

No other MCP destination is declared. The documentation links to the product,
legal pages and source repository. Widget installation, when explicitly requested,
adds a loader from https://app.voicedot.ai and causes the authorized website to
communicate with the Voicedot backend. A real browser visit is needed to verify
an accepted installation ping; the agent must not simulate one.

New-account setup is a separate, optional workflow documented in the official
[agent setup guide](https://voicedot.ai/en/docs/agents) and
[authentication guide](https://voicedot.ai/auth.md). That workflow can fetch and
run the official CLI client from app.voicedot.ai after the required consent and
host approval, and stores its private state outside the repository. The plugin
does not download or execute that client on installation. Identity verification,
the first feedback message and plan selection stay with the person where required.

## Privacy and support

The bundle itself has no database or independent retention period. The hosted
Voicedot service stores account and project data under its privacy policy;
Claude's own data handling also applies to the content returned to Claude.
Do not assume that removing this plugin deletes data from either service.

- [Setup and usage](https://voicedot.ai/en/docs/mcp)
- [Privacy policy](https://voicedot.ai/en/privacy)
- [Terms of service](https://voicedot.ai/en/terms)
- [Support](https://voicedot.ai/en/support)
- [Source](https://github.com/voicedot/voicedot-agent-plugin)

The plugin source is [MIT licensed](LICENSE). The hosted service is subject to
its own terms. This local package is not a claim of approval or publication in
Anthropic's directory.
