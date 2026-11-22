# M20. Where the recipe library and the learned cards are
- **Problem:** You or the model do not know where the Meridian recipe library and the learned cards are kept, or how the model gets them.
- **Symptoms:** "where is the library", "gdje je knjižnica", the model asks you to paste a card, or it quotes old paths such as recipes/ or proven-index.tsv.
- **Steps:**
  1. The library is built into Chat, Parallel and NullCloud as `meridian-knowledge.js` (the same file in all three; Core and Gaming have none). Open it: Chat menu > Recipe pack, Parallel Tools > Recipe library, NullCloud About > Recipe library.
  2. Filters: Proven (reviewed), Inbox (unreviewed), Method (APEX ways of working) and Learned (saved by models or Doctor).
  3. Learned cards are in each app (`m-learned`) and in Meridian Core's shared data (namespace `learned.c`, one row per card), so a card saved in Chat, Parallel or NullCloud shows in the other two once Core is installed.
  4. With Termux linked, cards saved in Chat, Parallel and NullCloud are also written as files: `~/meridian-library/learned/<category>/<title>-<id>.md`, one line each in `~/meridian-library/learned/INDEX.md`.
  5. The model never gets the whole library and remembers nothing by itself: for each task the app adds 1-3 matching cards, or INDEX SEARCH: NO CARD, plus any matching learned cards (marked unreviewed).
- **Why it works:** One pack file is built by `knowledge/pack/build_knowledge.py` for the three model apps, and the Meridian agent layer (`knowledge/pack/FAMILY_PREFIX.txt`) tells every model where it is. Sharing through Core is checked with bridge mocks in `tests/agenttest.js`, not yet on the phone.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (shared/web/meridian-learn.js; the shared.lock.json of each app) on 2026-11-22. Not run on a phone for this check.
- **Verify:** Open the Recipe library in two apps and search the same card id (for example M20): both show it. After a learned card is saved, the Learned filter shows it in the other app with Core installed; `ls ~/meridian-library/learned` lists its file when Termux is linked and the card was saved in Chat, Parallel or NullCloud.
- **Sources:** knowledge/pack/build_knowledge.py; shared/web/meridian-learn.js
- **Fixed by:** Meridian Family build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
