# M19. Chat's "Run in Parallel" says Meridian Core is needed or nothing happens
- **Problem:** A Chat answer with a plan has a "Run in Parallel" button, but the plan never reaches Parallel.
- **Symptoms:** Toast "Meridian Core is needed to send the plan to Parallel."; Parallel shows no waiting plan.
- **Steps:**
  1. Install Meridian Core and open it once; connect its helper (card M01).
  2. Tap "Run in Parallel" again in Chat.
  3. Open Parallel: the plan waits for your approval; read each step, then run it.
  4. Steps whose recipe ids are not in the library are left out (Chat lists them under the button).
- **Why it works:** The plan goes through Core's shared data to Parallel's inbox; Parallel runs it step by step only after approval and sends the result back to the chat.
- **Verify:** The button changes to "Sent to Parallel · run again" and the result appears in the chat after Parallel finishes.
- **Sources:** Meridian Chat Doctor (www/chat.js doctorSend); card M01.
- **Fixed by:** Meridian Family build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
