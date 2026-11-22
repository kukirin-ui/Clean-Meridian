# M17. Find a recipe card by hand in a Meridian app
- **Question:** How do I find a recipe card by hand in a Meridian app?
- **Also asked as:** find recipe card by id; search recipe library; recipe pack search
- **Answer:** Open the recipe library in your Meridian app (Chat: menu > Recipe pack, or Recipes > Browse the recipe pack; Parallel: Tools > Recipe library; NullCloud: About > Recipe library), then type the card id or topic words to search; Croatian words work too. Narrow results with a helper (Meridian, Termux, Local AI, Android, Windows, Coding, Reference, Methods) and a status (Proven, Inbox, Method), then open a card to read Steps and Verify and copy it.
- **Problem:** You want to read a fix yourself instead of asking a model, or check what the library contains; you remember a card id (for example T16) or a topic, but not where it is.
- **Symptoms:** You remember a card id (for example T16) or a topic, but not where it is.
- **Steps:**
  1. Chat: the menu > Recipe pack (or Recipes > Browse the recipe pack). Parallel: Tools > Recipe library. NullCloud: About > Recipe library. Core and Gaming have no library.
  2. Type words from the error or the card id; Croatian words work too (greška, ne radi, instaliraj).
  3. Narrow with a helper (Meridian, Termux, Local AI, Android, Windows, Coding, Reference, Methods) and a status (Proven, Inbox, Method).
  4. Open a card to read Steps and Verify; copy it; in Chat "Ask with this card" puts the card id in your message, in Parallel a command runs only after you read it and tap Run.
- **Verify:** Typing `t16` opens T16 at the top of the list.
- **Why it works:** The whole pack is on the phone (offline); the library view searches the same index the models use.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (knowledge-engine.js (helpers, card ids); Chat Recipe pack; Parallel Tools; NullCloud About) on 2026-11-22. Not run on a phone for this check.
- **Sources:** meridian-knowledge.js (Meridian Family knowledge pack).
- **Fixed by:** Meridian Family knowledge pack notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
