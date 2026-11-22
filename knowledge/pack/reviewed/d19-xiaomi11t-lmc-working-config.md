# D19. Xiaomi 11T LMC: switch away from a crashing XML config
- **Question:** How do I fix the crashing XML config for LMC/GCam on Xiaomi 11T?
- **Also asked as:** LMC crashes on Xiaomi 11T, Leica filter crash; GCam LMC XML config crash 11T; Xiaomi 11T LMC config not working
- **Answer:** Keep the XML that already works on your exact phone/ROM and do not mix 11T Pro files with the plain 11T. For LMC8.4, the cited config layout is `/LMC8.4` for XML and `/LMC8.4/libs` for its matching library; double-tap the dark area between shutter and gallery to load the XML. If retesting the bad XML, clear LMC app data first and load it again; this retry was suggested, not confirmed.
- **Problem:** A GCam/LMC port crashes with one device XML while another XML works. Leica filter or gallery handoff crashes with the troublesome 11T config; saved selfies remain normal.
- **Symptoms:** Leica filter or gallery handoff crashes with the troublesome 11T config; saved selfies remain normal.
- **Steps:**
  1. Keep the XML that already works on your exact phone/ROM. Do not mix 11T Pro files with the plain 11T.
  2. For LMC8.4, the cited config layout is `/LMC8.4` for XML and `/LMC8.4/libs` for its matching library. Double-tap the dark area between shutter and gallery to load the XML.
  3. If retesting the bad XML, clear LMC app data first and load it again; this retry was suggested, not confirmed.
  4. Compare saved photos with the live preview. A distorted preview alone does not prove the saved image is bad. Open saved files directly in the gallery to distinguish capture from handoff problems.
- **Verify:** The chosen XML captures and opens saved images without the reported crash. Do not claim the problematic XML or Leica feature has been repaired.
- **Why it works:** The asker isolated the failure to one config and confirmed another config worked; that narrows the workaround without blaming the entire ROM or camera hardware.
- **How we know:** The asker isolated the failure to one config and confirmed another config worked; that narrows the workaround without blaming the entire ROM or camera hardware. The asker reported the other XML worked and later confirmed saved selfie output was fine.
- **Open:** The retry of clearing LMC app data and reloading the bad XML was suggested, not confirmed. The card does not endorse any specific untested XML download.
- **Proof:** The asker reported the other XML worked and later confirmed saved selfie output was fine. Installation guidance is retained, but no specific untested XML download is endorsed.
- **Sources:**
  - https://xdaforums.com/posts/90779471/
  - https://xdaforums.com/posts/90777496/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90779471/
  - https://xdaforums.com/posts/90777496/
- **Branch:** 5.6 Termux and Android Linux
