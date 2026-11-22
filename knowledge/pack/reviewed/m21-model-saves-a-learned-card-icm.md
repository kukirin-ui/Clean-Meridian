# M21. How a model saves what it learned (LEARN_CARD, ICM)
- **Question:** How does a model save what it learned (LEARN_CARD, ICM) in Meridian, Termux, local AI, phones and PCs?
- **Also asked as:** zapamti ovo; spremi to kao karticu; how to save a learned card in Meridian
- **Answer:** A model saves learned knowledge only when it finds a real new method or fix in the conversation, by ending its reply with a LEARN_CARD block containing Title, Intent, Context, Method, Sources, and Category fields followed by END_CARD. The app removes the block and saves it through meridian-learn.js as a learned card (ICM layout: Intent, Context, Method, sources, date, evidence grade); nothing is auto-promoted, and only the app's toast counts, so a model saying "saved" without a block saves nothing.
- **Problem:** A model found a new fix or method in a conversation and it should be kept for next time, the same way in Chat, Parallel and NullCloud (the apps with a model); the same question is solved from scratch again, or a "learned" note was never saved.
- **Symptoms:** The same question is solved from scratch again, or a "learned" note was never saved; "zapamti ovo", "spremi to kao karticu".
- **Steps:**
  1. Only a real new method or fix found or checked in this conversation is saved; not small talk and not a copy of a card the model was given.
  2. The model ends its reply with a block, one field per line: `LEARN_CARD`, `Title:`, `Intent:`, `Context:`, `Method:`, `Sources:` (URLs or docs used, or UNFILLED), `Category:` (termux, local-ai, android, meridian, gaming, reading, windows or general), `END_CARD`.
  3. The app removes the block from the answer and saves it through `meridian-learn.js` as a **learned** card (ICM layout: Intent, Context, Method, sources, date, evidence grade). It is never proven.
  4. Refused, with a toast: no Title, no Intent, a Method under a line, a block cut off before END_CARD (or Category), the template's placeholder text, a password, key or token, an e-mail, phone or IBAN, a price, or a copy of a card from this turn.
  5. A close card (same title or intent) is improved instead of a duplicate. Evidence stays UNFILLED unless the app itself used that exact URL this turn (a page Chat read from its web results, the page NullCloud read); other sources are kept as "unverified:". Parallel has no such page, so its saves stay UNFILLED.
  6. A model can ignore the rule (small models often do), or say "saved" without a block: then nothing is saved. Only the app's toast counts.
- **Verify:** The toast says "Learned card saved: L-…" (or "updated"); the Recipe library's Learned filter shows the card; with Termux linked and a save from Chat, Parallel or NullCloud, `cat ~/meridian-library/learned/INDEX.md` lists it.
- **Why it works:** ICM policy: new knowledge stays learned or inbox until a real source or measurement and a review make it proven; nothing is auto-promoted.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (shared/web/meridian-learn.js (LEARN_CARD rules, categories, refusals)) on 2026-11-22. Not run on a phone for this check.
- **Open:** The card says a close card is improved instead of duplicated, but does not say how the app decides which existing card to update. The card lists categories termux, local-ai, android, meridian, gaming, reading, windows or general, but does not say how to choose between them.
- **Sources:** apex-recipes 00_core/ICM_POLICY.md; icm-bridge BRIDGE.md; app-knowledge recipes/_config/policy.md
- **Fixed by:** Meridian Family build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
