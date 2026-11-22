# M10. NullCloud answers slowly or not at all with a local model
- **Question:** How do I fix NullCloud answering slowly or not at all with a local model?
- **Also asked as:** NullCloud slow or no response local model; NullCloud model not loading; NullCloud RAM out with Chat model
- **Answer:** NullCloud has no model loaded, or loads a second copy next to Chat's. Load one model in Chat (Local models); NullCloud then uses Chat's loaded model through the family link. Pick NullCloud's own model only if Chat is not used at the same time, and keep one model in memory on phones with 8 GB or less.
- **Problem:** NullCloud has no model loaded, or loads a second copy next to Chat's. Summary never arrives; RAM runs out when both apps use a model.
- **Symptoms:** Summary never arrives; RAM runs out when both apps use a model.
- **Steps:**
  1. Load one model in Chat (Local models). NullCloud uses Chat's loaded model through the family link.
  2. In NullCloud pick its own model only if Chat is not used at the same time.
  3. Keep one model in memory on phones with 8 GB or less.
- **Verify:** NullCloud's model line names Chat's model; a short summary returns.
- **Why it works:** Both apps run inside one Meridian Family app; one shared model avoids two copies in RAM.
- **How we know:** Fixed by: Meridian Family 2.4.3 build notes; Used: UNFILLED.
- **Open:** The card does not state which exact model name or version to load, only that NullCloud's model line should name Chat's model. The card does not say how to confirm a model is loaded in Chat beyond the Verify step.
- **Sources:** Meridian Family README 2.0.1, NullCloud v17 notes.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
