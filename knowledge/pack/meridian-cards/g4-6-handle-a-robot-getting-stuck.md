# Handle a robot getting stuck
- **Question:** How do I handle a robot getting stuck or hitting an obstacle?
- **Also asked as:** robot stuck; robot hitting obstacle; robot frozen
- **Answer:** Teach the robot a recovery behavior: stop motion, back up or rotate, then re-plan. Read the sensor or log to identify the obstacle or fault, back away, and re-plan the path or reset the controller.
- **Problem:** A robot stops responding, spins in place, or reports a blocked path. Symptoms: no motion, repeated error logs, or a frozen UI.
- **Symptoms:** no motion, repeated error logs, or a frozen UI
- **Steps:**
  1. Stop all motion immediately to avoid damage.
  2. Read the sensor or log to identify the obstacle or fault.
  3. Back up or rotate away from the obstacle.
  4. Re-plan the path or reset the controller.
  5. If it persists, check the system log for the fault and restart the controller.
- **Verify:** The robot moves away from the obstacle and completes the planned task without repeating the fault.
- **Why it works:** Stopping first prevents damage, then re-planning restores normal operation.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** UNFILLED
- **Kind:** fix
- **Branch:** 4.6 Robotics, control, and automation
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
