# G-code and printer setup
- **Question:** What does G-code do, and how do I get a 3D printer to print a model?
- **Also asked as:** What is G-code in 3D printing; How do I send G-code to a printer; How do I control a 3D printer from Android
- **Answer:** G-code is the line-by-line instruction language a 3D printer's firmware (Marlin, Klipper, RepRapFirmware) runs to move axes, heat and extrude. Slice the STL into G-code with PrusaSlicer or Cura, then give the file to the printer on its SD card or USB stick, or through a network host (OctoPrint, or Moonraker for Klipper). From Android, Termux cannot open the printer's USB serial port without root, so use the network host's API.
- **Problem:** The user wants to understand what G-code is and how to get a 3D printer to print a model, including sending commands from Android.
- **Symptoms:** The printer ignores commands, moves unexpectedly, or the phone cannot reach the printer's USB port.
- **Steps:**
  1. Slice the model: open the STL in PrusaSlicer or Cura, pick your printer profile, and export the .gcode file.
  2. Simplest path: copy the .gcode to the printer's SD card or USB stick and print it from the printer's screen.
  3. Networked Klipper printer: send one line from Termux with `curl -X POST "http://<printer-ip>:7125/printer/gcode/script?script=G28"` (Moonraker); OctoPrint takes `curl -H "X-Api-Key: $K" -H "Content-Type: application/json" -d '{"command":"G28"}' http://<printer-ip>/api/printer/command` (K holds your OctoPrint API key).
  4. Useful lines: `G28` homes all axes, `G1 X10 Y10 F1500` moves the head, `M105` reports temperatures, `M119` reports endstop states, `M84` turns the motors off, `M112` is the emergency stop.
  5. Upload and start whole files through the host's web page or its API, not line by line.
- **Verify:** After `G28` the printer homes; `M105` returns the hotend and bed temperatures.
- **Why it works:** The firmware runs each G-code line as a motion, heater or status command; the network host passes your lines and files to the firmware over its own serial link.
- **How we know:** Written by a model from its own knowledge, then corrected by Claude (2026-11-22) against the Marlin G-code reference and the Moonraker and OctoPrint API documentation. Not tested on a printer.
- **Sources:** Marlin G-code reference (marlinfw.org); Moonraker API documentation (POST /printer/gcode/script); OctoPrint REST API (POST /api/printer/command)
- **Kind:** fix
- **Branch:** 4.1 Mechanical, aerospace, and automotive
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
