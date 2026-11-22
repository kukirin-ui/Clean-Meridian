# G-code and printer setup
- **Question:** What does G-code do, and how do I get a 3D printer to print a model?
- **Also asked as:** What is G-code in 3D printing; How do I send G-code to a printer; How do I set up a 3D printer in Termux
- **Answer:** G-code is the instruction language a 3D printer's firmware reads to move axes, set extrusion, and control temperature. To print a model, slice an STL file into G-code with Cura or PrusaSlicer, then send that file to the printer over its connection (USB serial, network, or Wi-Fi). On Android you can run a Termux console to open the serial or network connection and stream G-code to the printer.
- **Problem:** The user wants to understand what G-code is and how to get a 3D printer to print a model, including sending commands from Android.
- **Symptoms:** Printer ignores commands, moves unexpectedly, or returns serial errors like `NO CARRIER` or `baud mismatch`.
- **Steps:**
  1. Identify the printer firmware and connection: serial USB, network, or Wi-Fi.
  2. Check the printer's port and baud rate, commonly 115200 for Marlin/Klipper.
  3. In Termux, install tools with `pkg install python` and connect with `screen /dev/ttyUSB0 115200` or `nc <ip> <port>`.
  4. Send a test G-code line such as `G28` to home all axes, then `G1 X10 Y10 F1500` to move a nozzle.
  5. Load the model: convert STL to G-code with Cura or PrusaSlicer, then send the file over the same connection.
  6. Monitor output with `cat /dev/ttyUSB0` in a second Termux session.
  7. Stop with `M84` to disable motors and `M118` for status messages.
- **Verify:** Send `G28` and watch the printer home; check `M119` for probe status and `M73 P0 T0` for print progress.
- **Why it works:** Firmware parses each G-code line and executes the corresponding motion or command, so correct port and baud rate are required before any model can print.
- **How we know:** Written by a model from its own knowledge. Not tested, and its sources were not opened.
- **Sources:** Marlin firmware documentation; Klipper firmware documentation
- **Kind:** fix
- **Branch:** 4.1 Mechanical, aerospace, and automotive
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
