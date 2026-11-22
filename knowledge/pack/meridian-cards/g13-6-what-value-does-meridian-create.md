# What value does Meridian create?
- **Question:** What does 'value creation and delivery' mean for a Meridian app?
- **Also asked as:** What is value creation and delivery?; What value does Meridian create?; What does value creation and delivery mean?
- **Answer:** Value creation and delivery is the end-to-end process of turning an input into something a user can actually use: preparing or selecting the input, running the app's core operation, and presenting the result. In Meridian terms it covers each app's core operation and its output — Chat's model run, Gaming's telemetry reading, Parallel's Termux command and NullCloud's page read — each delivering a concrete result the user can read or act on.
- **Problem:** Users want to know what 'value creation and delivery' means for a Meridian app, i.e. which steps produce usable value and where delivery happens.
- **Steps:**
  1. Identify the app's input (model, command, page, sensor).
  2. Run the app's core operation: Chat runs the local or online model, Gaming reads CPU/GPU/heat, Parallel runs a Termux command, NullCloud reads a web page.
  3. Deliver the output to the user: text reply, telemetry figure, command result, or extracted content.
  4. Verify the output is correct and usable.
- **Verify:** The app returns a concrete result the user can read or use, and the underlying operation (model run, command exit code, page fetch) succeeded.
- **Why it works:** Each Meridian app converts an input into an output through its own engine, so value is created by that engine and delivered by the app's interface.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** UNFILLED
- **Kind:** reference
- **Branch:** 13.6 Value creation and delivery
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
