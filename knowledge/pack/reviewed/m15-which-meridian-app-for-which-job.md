# M15. Which Meridian app does which job
- **Question:** Which Meridian app does which job?
- **Also asked as:** which Meridian app for which task; Meridian Core needed; Meridian app package names
- **Answer:** Open Meridian Core (`com.meridian.core`) first for system access through wireless debugging, shared data and long work; use Meridian Chat (`com.meridian.chat`) for chat with local and online models; use Meridian Gaming (`com.meridian.shell.gaming`) for CPU, GPU, heat, game profiles, Vulkan driver pick and model benchmark; use Parallel (`com.meridian.parallel`) for Console, plans, builds and tools in Termux, running card commands only after you tap Run; use NullCloud (`com.meridian.nullcloud`) to read, summarize and keep pages and files on the phone.
- **Problem:** You are not sure which of the five Meridian apps to open for a task, or an app says another one is needed.
- **Symptoms:** "needs Core", "Meridian Core is needed", or you look for model, game or Termux tools in the wrong app.
- **Steps:**
  1. Meridian Core (`com.meridian.core`): system access through wireless debugging, the shared data and long work. Install and connect it first (card M01).
  2. Meridian Chat (`com.meridian.chat`): chat with local and online models; picks the recipe card for your question.
  3. Meridian Gaming (`com.meridian.shell.gaming`): CPU, GPU, heat, game profiles, Vulkan driver pick and the model benchmark.
  4. Parallel (`com.meridian.parallel`): Console, plans, builds and tools in Termux; runs card commands only after you tap Run.
  5. NullCloud (`com.meridian.nullcloud`): reads, summarizes and keeps pages and files on the phone.
- **Verify:** The app you opened has the screen named in the step (for example Gaming > Advanced > GPU for Vulkan drivers).
- **Why it works:** Each app has one job; elevated actions of all of them go through Core's helper.
- **How we know:** Not recorded in the card.
- **Sources:** Meridian family app list (kit family UI: names, packages and purposes).
- **Fixed by:** Meridian Family build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
