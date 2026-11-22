# R3. Open WebUI connected to Ollama on another PC
- **Question:** How do I let Open WebUI (or a phone browser/app) reach Ollama running on another PC?
- **Also asked as:** Ollama connection refused from another PC; Open WebUI can't reach Ollama on LAN; Ollama only accessible on host PC
- **Answer:** Ollama binds to localhost by default, so other machines can't reach it. On the Ollama PC set `OLLAMA_HOST=0.0.0.0:11434` and restart Ollama, allow TCP port 11434 through the firewall, and set the Open WebUI Ollama URL to `http://<LAN-IP>:11434`. Over the internet or flaky Wi-Fi, put both devices on Tailscale and use the MagicDNS name `http://ollama-pc:11434` from Open WebUI or Chatbox.
- **Problem:** Open WebUI (or a phone browser/app) can't reach Ollama running on a different machine; connection refused / "Ollama version" errors; works on the host PC but not from laptop or Android.
- **Symptoms:** Connection refused / "Ollama version" errors; works on the host PC but not from laptop or Android.
- **Steps:**
  1. On the Ollama PC, set `OLLAMA_HOST=0.0.0.0:11434` and restart Ollama.
  2. In Open WebUI, set the Ollama URL to `http://<LAN-IP>:11434`.
  3. Allow TCP port 11434 through the firewall.
  4. Over the internet or flaky Wi-Fi: put both devices on Tailscale and use the MagicDNS name (`http://ollama-pc:11434`) from Open WebUI in the Android browser, or point Chatbox at that custom base URL.
- **Verify:** `curl http://<LAN-IP-or-MagicDNS>:11434/api/tags` lists models from the client.
- **Why it works:** Ollama binds localhost by default; opening `0.0.0.0` and a firewall hole (or Tailscale overlay) lets other clients hit the same OpenAI-compatible API.
- **How we know:** Fixed by: termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2110508570886234128
- **Sources:** https://docs.ollama.com/faq ; Tailscale MagicDNS docs
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2110508570886234128
- **Branch:** 5.6 Termux and Android Linux
