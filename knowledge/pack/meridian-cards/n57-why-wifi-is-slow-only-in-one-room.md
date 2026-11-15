# Why Wi-Fi is slow only in one room
- **Kind:** method
- **Branch:** 5.7 Computer networking
- **Problem:** Wi-Fi works fast near the router but becomes slow or disconnects in one specific room.
- **Steps:**
  1. Stand in the slow room and check signal strength in dBm using a Wi-Fi analyzer app (values around `-50 dBm` are strong; `-75 dBm` or lower indicate weak signal).
  2. Check for physical obstructions between the router and that room, such as concrete walls, brick, mirrors, metal appliances, or water pipes.
  3. Switch the device in that room to the 2.4 GHz band if it is clinging to a weak 5 GHz signal.
  4. Move the router to a central, elevated shelf away from cabinets and cordless phone bases.
  5. If signal stays below `-70 dBm`, add a wired access point or mesh Wi-Fi node halfway between the router and the weak room.
- **Why it works:** High-frequency radio waves attenuate sharply through dense building materials, forcing devices to drop to slow modulation rates.
- **Stop when:** Signal strength in the room improves above `-65 dBm` and speed tests stabilize.
- **Common mistakes:** Placing a mesh repeater inside the dead zone itself instead of halfway where it still receives a strong signal from the main router.
- **Sources:** Wi-Fi Alliance, "Wi-Fi CERTIFIED EasyMesh", https://www.wi-fi.org/discover-wi-fi/wi-fi-certified-easymesh, 2026.
- **As of:** 2026-11
- **Source check:** written from the named sources; the links have not been opened and confirmed yet
- **Area:** reference
