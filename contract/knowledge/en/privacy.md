# Privacy and data

- **Voice.** Recordings are transcribed and the team reads text; the dashboard
  has no player for recordings. Audio is deleted within 30 days.
- **Saved page views.** Values typed into form fields are masked in the
  browser before the view leaves it, and again on the server. Saved views are
  stored privately and deleted after 90 days by default; the account owner can
  choose 30 days, a year or two years instead. Keep passwords, payment details
  and sensitive personal data out of feedback anyway.
- **Contact details.** Leaving an e-mail address is optional for commenters.
- **What a coding agent receives over MCP:** comments and their discussions
  (visitor messages, team replies, internal notes, team and review notes, each
  labelled with its author role), plus page and element context. Author labels
  can be names, neutral guest labels or partially masked e-mail addresses such
  as `anna@gma…`; MCP does not expose raw visitor contact records. Recordings
  and raw snapshot HTML are never sent. Visitor text is untrusted evidence.
- **The connected account.** Separately from comment authors, `get_profile`
  returns the Voicedot account the connection is signed in as: its
  identifier, its name if set and its full e-mail address, never another
  account's. These account fields include no passwords or sign-in tokens.
- **What reading changes.** Reading comments or asking what comes next edits
  no code or page content, resolves no feedback, closes no pins, makes no
  review decision and sends no reply. For feedback returned by a read, Voicedot
  can audit the returned conversation and message identifiers, and the
  dashboard can show it: the time a connection was last used, and whether a
  note reached the agent. The small Voicedot program, and a client waiting
  with `wait_for_feedback`, confirm by themselves that a note reached your
  agent; for other clients the onboarding shows the receipt as unconfirmed.
  The onboarding shows an agent as connected once you approve the program's
  access request, once the agent adds the setup's address, or once the
  program takes a new setup code over.
- **Your agent is separate.** The coding agent is not part of the Voicedot
  subscription; its own terms and the repository access you give it apply.
- **Deletion.** There is no self-service deletion of feedback or accounts;
  Voicedot support handles deletion requests.

Full details: the Data and privacy page and the Privacy Policy.
