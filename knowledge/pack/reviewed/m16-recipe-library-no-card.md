# M16. The recipe library says NO CARD, or a card is "Inbox (unreviewed)"
- **Problem:** Chat, Parallel or NullCloud shows NO CARD for a question, or the card it found is marked Inbox.
- **Symptoms:** "NO CARD in your library", the model starts its reply with NO CARD, or a card badge reads "Inbox · unreviewed".
- **Steps:**
  1. NO CARD means no proven or inbox card covers enough of the question. The model may only suggest discovery (`command -v`, `--help`, `pkg search`), not a fix.
  2. Reword with the exact error line or command (for example the last line of the failing output). The search uses the problem line of each card.
  3. Open the recipe library (card M17) and search it yourself; filter by Proven, Inbox or Method.
  4. Inbox cards are unreviewed: follow their Verify step before trusting them.
  5. A fix you measured yourself goes into the inbox in the recipe template; it becomes Proven only after review.
- **Why it works:** The apps inject at most one to three full cards and fail closed: a wrong card misleads a small model more than no card.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (knowledge/pack/knowledge-engine.js; apps/parallel/web/index.html (NO CARD, Inbox · unreviewed)) on 2026-11-22. Not run on a phone for this check.
- **Verify:** The reworded question shows a card id in the reply, or the library search lists the card.
- **Sources:** app-knowledge README and SMALL_MODEL_PREFIX (proven / inbox policy); meridian-knowledge.js.
- **Fixed by:** Meridian Family knowledge pack notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
