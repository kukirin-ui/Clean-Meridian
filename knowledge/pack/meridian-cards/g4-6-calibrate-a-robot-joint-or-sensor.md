# Calibrate a robot joint or sensor
- **Question:** How do I calibrate a robot joint or sensor before use?
- **Also asked as:** calibrate robot joint; calibrate sensor on robot; robot calibration before use
- **Answer:** Use the robot's built-in calibration or homing routine, or a known reference: move the joint to its mechanical limit or reference position the manual specifies and let the controller record the home offset, then verify with a known measurement. For sensors such as an IMU, encoder, or range finder, run the vendor or app calibration routine (for example the app's Sensor Calibration screen) and confirm the reading is stable at a known value.
- **Problem:** The joint or sensor reports an offset, drifts, or fails homing, so the robot moves to the wrong position or the reading is unreliable. Symptoms: repeated overshoot, zero drift, error codes, or a calibration that resets after power loss.
- **Symptoms:** Repeated overshoot, zero drift, error codes, or a calibration that resets after power loss.
- **Steps:**
  1. Identify the joint or sensor and its calibration method (app menu, vendor tool, or controller homing routine).
  2. Power the robot in a safe, unlocked state and move the joint to the mechanical limit or reference position the manual specifies.
  3. Run the calibration command or screen, for example the app's Sensor Calibration dialog or the controller's homing routine.
  4. Power-cycle or re-home the controller so the new offset is stored in non-volatile memory.
  5. Measure a known reference (a ruler, weight, or standard sensor value) and compare it to the reported value.
  6. If the offset returns after power loss, check the calibration storage setting or re-run calibration after confirming the mechanical limits are correct.
- **Verify:** The reported position or sensor value matches the known reference within the tolerance in the manual, and the value stays correct after power cycling.
- **Why it works:** Calibration stores the mechanical or electrical zero point so the controller maps raw readings to real units; verifying against a known reference confirms the offset was applied correctly.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** UNFILLED
- **Kind:** fix
- **Branch:** 4.6 Robotics, control, and automation
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
