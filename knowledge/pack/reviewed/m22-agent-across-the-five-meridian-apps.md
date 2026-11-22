# M22. One agent across the five Meridian apps (OPEN_APP and the Open button)
- **Question:** How do I get a model to hand off a job to the correct Meridian app (OPEN_APP and the Open button)?
- **Also asked as:** open Gaming; otvori Gaming; u kojoj aplikaciji to napravim
- **Answer:** A job that belongs in another Meridian app should be handed off: the model says which app and why and ends with OPEN_APP: core, chat, gaming, parallel or nullcloud. The app shows an Open button for that app under the answer (also for a plain 'open Gaming' / 'otvori Gaming' in the answer, not for 'don't open'); it opens only when you tap it. If the model does not name an app, there is no button.
- **Problem:** A job starts in one Meridian app but belongs in another, and the model should send you there instead of pretending. Symptoms: a model in NullCloud is asked to run a command, a model in Chat is asked to tune the GPU, or 'u kojoj aplikaciji to napravim'.
- **Symptoms:** A model in NullCloud is asked to run a command, a model in Chat is asked to tune the GPU, or "u kojoj aplikaciji to napravim".
- **Steps:**
  1. Every model in Chat, Parallel and NullCloud (the apps with a model; Core and Gaming have none) gets the same Meridian agent layer: the five apps and what each does, the library, memory and the save rule.
  2. Core: system access, shared data and memory, long work; no model. Chat: talk, models, web. Gaming: CPU, GPU, heat, game profiles, Isolate. Parallel: Termux, runs only after Run. NullCloud: reads pages and files.
  3. When a job belongs elsewhere, the model says which app and why and ends with `OPEN_APP: core`, `chat`, `gaming`, `parallel` or `nullcloud`.
  4. The app shows an Open button for that app under the answer (also for a plain "open Gaming" / "otvori Gaming" in the answer, not for "don't open"). It opens only when you tap it. If the model does not name an app, there is no button.
  5. Learned cards follow you: with Meridian Core installed, a card saved in Chat, Parallel or NullCloud is in the other two.
- **Verify:** Ask Chat "napravi mi profil za igru": a model that follows the layer names Meridian Gaming and the answer shows "Open Meridian Gaming"; tapping it opens Gaming; nothing opens without the tap. A small model may skip the handoff: then there is no button.
- **Why it works:** Each app has one job and every model gets the same short description of the five; the models stay separate, and only the learned cards and kept data are shared through Core. How well a model follows the layer depends on the model.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (shared/web/meridian-learn.js (OPEN_APP, Open button); FAMILY_PREFIX.txt) on 2026-11-22. Not run on a phone for this check.
- **Open:** A small model may skip the handoff, in which case there is no button. How well a model follows the layer depends on the model.
- **Sources:** knowledge/pack/FAMILY_PREFIX.txt; card M15
- **Fixed by:** Meridian Family build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
