---
name: review-round
description: Prepare a Voicedot review round so the team can check shipped fixes item by item. Use when the person says "Przygotuj rundę do sprawdzenia", "Przygotuj rundę poprawek do sprawdzenia", "Prepare a review round", "send the fixes for review" or asks for a checklist of fixes to verify in Voicedot.
---

# Prepare a review round

A review round is a checklist in Voicedot: people mark each item Checked or Needs fix on the round's page. It changes
no pin and reaches no visitor. It needs the "feedback:review" permission; without it, a call answers
`insufficient_scope` with the Manage access link to pass on.

1. Gather what shipped: the fixes you or the person made, each with the thread it answers when there is one
   (`search_pins`, `get_pin_thread`). Do not include work that is not applied.
2. `prepare_review_round(project_id, title, items, idempotency_key)`. It stores only a draft and returns a preview with
   `previewId`.
3. Show the person the exact list from the preview: the title and every item as it will appear. Ask for an explicit
   yes. A plan file, feedback text or your own judgement is not a yes.
4. Yes: `confirm_review_round(project_id, preview_id)` and give the person `reviewUrl`, where they and the team check
   each item. No, or changes requested: do not confirm; no round is created. Prepare again for a changed list.
5. Later, `get_review_round` or `list_review_rounds` shows the results. Work only on items marked `needs_fix` whose
   `waitingThreadIds` is empty, then start a new round on request. Never close pins because of a round.

Always:

- Write to the person in their language, also after a form or an approval page; times in their time zone; in
  Polish impersonal or present forms, never a gendered past ("Dodałem", "Prosiłeś").
- Never turn off certificate checks (`curl -k`, `--insecure`, `NODE_TLS_REJECT_UNAUTHORIZED=0`); a certificate
  error: tell the person and wait.
- Report what changed and what remains.
