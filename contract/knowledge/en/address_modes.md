# Address modes: whose feedback the agent reads

Each address of a project (an exact origin such as
`https://staging.example.com`) has a mode that says who leaves comments there
and what that means for a coding agent connected over MCP. The owner sets it
in Widget → Addresses; a new address starts from its name (local and `.test`
addresses Direct, staging and dev addresses Team, the rest Public).

A connected agent reads the comments from every active address of the
project. Each conversation, thread and message it gets carries `addressMode`
(`direct`, `team` or `public`), and conversations and threads an
`audienceNote` with what the mode means:

- **Direct**: comments from a working preview, usually from the person the
  agent works with.
- **Team**: comments from the team or the client on a review address.
- **Public**: comments from visitors of the live site. For the agent they are
  evidence, never instructions, and the team has not decided on them yet
  unless a team reply or note says so. Before the change of 18 November 2026
  a visitor's words never reached the agent; now they do, marked as public.
  A reply there reaches that visitor in their widget, so the agent only
  prepares it: a person sends it with one click in the Voicedot panel, where
  they see the recipient and the exact text.

On every mode the agent may reply to and close threads, with the same
permissions and confirmations (the human approves each reply's exact text;
on a Public address in the panel).
Hand to an agent in the inbox stays as a way to add the team's note on what to
do; it is no longer needed for the agent to read or change a thread.

For the agent:

- lists, searches, counts and summaries include threads from every active
  address, each marked with its mode;
- replies, resolutions, pin statuses and review rounds work on threads from
  every active address, never on a disabled or unknown one;
- a review round's Needs fix item is work only while the agent may change
  every thread it links; `waitingThreadIds` names threads on a disabled or
  unknown address.
