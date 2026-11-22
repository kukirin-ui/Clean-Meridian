# How to use Event Viewer to find errors
- **Question:** How do I use Event Viewer to find Windows crash errors?
- **Also asked as:** how to find Windows crash errors in Event Viewer; Event Viewer filter Critical Error; Windows froze check system logs
- **Answer:** Open Event Viewer with `Win + X` and select Event Viewer (or run `eventvwr.msc`), then expand Windows Logs and click System for driver, disk, and unexpected shutdown errors or Application for program crashes. In the Actions pane click Filter Current Log, check Critical and Error, and click OK; sort by Date and Time to match the crash minute and read the Source, Event ID, and General description.
- **Problem:** Windows crashed, froze, or an application closed unexpectedly and you want to inspect system logs in Event Viewer.
- **Steps:**
  1. Press `Win + X` and select Event Viewer (or run `eventvwr.msc`).
  2. In the left pane, expand Windows Logs and click System (for driver, disk, and unexpected shutdown errors) or Application (for program crashes).
  3. In the right Actions pane, click Filter Current Log, check Critical and Error, and click OK.
  4. Sort by Date and Time to match the exact minute of the crash, then click an event to read its Source, Event ID, and General description below.
- **Verify:** You locate the Critical or Error entry matching the crash timestamp and note its Source and Event ID.
- **Why it works:** Windows records kernel panics (`Event ID 41`), disk read failures, service timeouts, and application faults with timestamps and faulting module names.
- **How we know:** Not recorded in the card.
- **Open:** The card's source check notes the Microsoft Learn link opens but whether it explains Event Viewer was not checked. The card warns against panicking over routine informational or warning entries that occur harmlessly during every normal Windows boot.
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Stop when:** You locate the Critical or Error entry matching the crash timestamp and note its Source and Event ID.
- **Common mistakes:** Panicking over routine informational or warning entries in Event Viewer that occur harmlessly during every normal Windows boot.
- **Sources:** Microsoft Learn, "Event Viewer", https://learn.microsoft.com/en-us/shows/inside/event-viewer, 2026.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the link opens, but whether it explains Event Viewer was not checked
