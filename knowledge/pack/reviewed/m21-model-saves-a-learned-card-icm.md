# M21. How a model saves what it learned (LEARN_CARD, ICM)
- **Problem:** A model found a new fix or method in a conversation and it should be kept for next time, the same way in every Meridian app.
- **Symptoms:** The same question is solved from scratch again, or a "learned" note was never saved; "zapamti ovo", "spremi to kao karticu".
- **Steps:**
  1. Only a real new method or fix found or checked in this conversation is saved; not small talk and not a copy of a card the model was given.
  2. The model ends its reply with a block, one field per line: `LEARN_CARD`, `Title:`, `Intent:`, `Context:`, `Method:`, `Sources:` (URLs or docs used, or UNFILLED), `Category:` (termux, local-ai, android, meridian, gaming, reading, windows or general), `END_CARD`.
  3. The app removes the block from the answer and saves it through `meridian-learn.js` as a **learned** card (ICM layout: Intent, Context, Method, sources, date, evidence grade). It is never proven.
  4. Refused, with a toast: no Title, no Intent, a Method under a line, a block cut off before END_CARD (or Category), the template's placeholder text, a password, key or token, an e-mail, phone or IBAN, a price, or a copy of a card from this turn.
  5. A close card (same title or intent) is improved instead of a duplicate. Evidence stays UNFILLED unless the app itself used that exact URL this turn (a page Chat read from its web results, the page NullCloud read); other sources are kept as "unverified:". Gaming and Parallel have no such page, so their saves stay UNFILLED.
- **Why it works:** ICM policy: new knowledge stays learned or inbox until a real source or measurement and a review make it proven; nothing is auto-promoted.
  6. A model can ignore the rule (small models often do), or say "saved" without a block: then nothing is saved. Only the app's toast counts.
- **Verify:** The toast says "Learned card saved: L-…" (or "updated"); the Recipe library's Learned filter shows the card; with Termux linked and a save from Chat, Parallel or NullCloud, `cat ~/meridian-library/learned/INDEX.md` lists it.
- **Sources:** apex-recipes 00_core/ICM_POLICY.md; icm-bridge BRIDGE.md; app-knowledge recipes/_config/policy.md
- **Fixed by:** Meridian Family build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
