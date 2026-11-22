# M10. NullCloud answers slowly or not at all with a local model
- **Problem:** NullCloud has no model loaded, or loads a second copy next to Chat's.
- **Symptoms:** Summary never arrives; RAM runs out when both apps use a model.
- **Steps:**
  1. Load one model in Chat (Local models). NullCloud uses Chat's loaded model through the family link.
  2. In NullCloud pick its own model only if Chat is not used at the same time.
  3. Keep one model in memory on phones with 8 GB or less.
- **Why it works:** Both apps run inside one Meridian Family app; one shared model avoids two copies in RAM.
- **Verify:** NullCloud's model line names Chat's model; a short summary returns.
- **Sources:** Meridian Family README 2.0.1, NullCloud v17 notes.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
