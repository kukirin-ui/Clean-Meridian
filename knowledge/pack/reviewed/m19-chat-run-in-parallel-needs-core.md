# M19. Chat's "Run in Parallel" says Meridian Core is needed or nothing happens
- **Question:** How do I fix Chat's "Run in Parallel" saying Meridian Core is needed or nothing happens?
- **Also asked as:** Meridian Core is needed to send the plan to Parallel; Run in Parallel does nothing; Parallel shows no waiting plan
- **Answer:** Install Meridian Core and open it once, connecting its helper (card M01), then tap "Run in Parallel" again in Chat. The plan goes through Core's shared data to Parallel's inbox; Parallel runs it step by step only after approval and sends the result back to the chat.
- **Problem:** A Chat answer with a plan has a "Run in Parallel" button, but the plan never reaches Parallel. Toast "Meridian Core is needed to send the plan to Parallel."; Parallel shows no waiting plan.
- **Symptoms:** Toast "Meridian Core is needed to send the plan to Parallel."; Parallel shows no waiting plan.
- **Steps:**
  1. Install Meridian Core and open it once; connect its helper (card M01).
  2. Tap "Run in Parallel" again in Chat.
  3. Open Parallel: the plan waits for your approval; read each step, then run it.
  4. Steps whose recipe ids are not in the library are left out (Chat lists them under the button).
- **Verify:** The button changes to "Sent to Parallel · run again" and the result appears in the chat after Parallel finishes.
- **Why it works:** The plan goes through Core's shared data to Parallel's inbox; Parallel runs it step by step only after approval and sends the result back to the chat.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (apps/chat/web/chat.js (Doctor, Run in Parallel)) on 2026-11-22. Not run on a phone for this check.
- **Open:** The card does not say what to do with steps whose recipe ids are not in the library beyond leaving them out; Chat lists them under the button. The card does not give a command or setting name for connecting the helper beyond "connect its helper (card M01)."
- **Sources:** Meridian Chat Doctor (www/chat.js doctorSend); card M01.
- **Fixed by:** Meridian Family build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
