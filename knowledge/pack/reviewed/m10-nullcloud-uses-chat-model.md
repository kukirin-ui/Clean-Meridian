# M10. NullCloud answers slowly or not at all with a local model
- **Question:** How do I fix NullCloud answering slowly or not at all with a local model?
- **Also asked as:** NullCloud slow or no response local model; NullCloud model not loading; NullCloud RAM out with Chat model
- **Answer:** NullCloud has no model loaded, or loads a second copy next to Chat's. Load one model in Chat and keep NullCloud's Mode on Auto: it then reads with Chat's model through Meridian Core and starts its own model (port 8083) only when Chat has none. Use Always standalone only if Chat is not used at the same time, and keep one model in memory on phones with 8 GB or less.
- **Problem:** NullCloud has no model loaded, or loads a second copy next to Chat's. Summary never arrives; RAM runs out when both apps use a model.
- **Symptoms:** Summary never arrives; RAM runs out when both apps use a model.
- **Steps:**
  1. Load one model in Chat. In NullCloud keep Mode on Auto: it uses Chat's models through Meridian Core and starts its own model (port 8083) only when Chat has none.
  2. Use "Always standalone" only when Chat is not used at the same time.
  3. Keep one model in memory on phones with 8 GB or less.
- **Verify:** NullCloud shows "Uses Meridian Chat's model"; a short summary returns.
- **Why it works:** NullCloud reaches Chat's model servers through Core, so one model in RAM serves both apps.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (apps/nullcloud/web/index.html (Mode Auto, Chat's models through Core, port 8083)) on 2026-11-22. Not run on a phone for this check.
- **Open:** The card does not state which exact model name or version to load, only that NullCloud's model line should name Chat's model. The card does not say how to confirm a model is loaded in Chat beyond the Verify step.
- **Sources:** Meridian Family README 2.0.1, NullCloud v17 notes.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
