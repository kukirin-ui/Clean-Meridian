# Stop or reset a robot safely
- **Question:** How do I safely stop or reset a robot?
- **Also asked as:** emergency stop robot; reset robot controller; how to stop a robot arm safely
- **Answer:** Use the robot's dedicated emergency stop (E-stop) button or, if it is software-controlled, the stop command for its controller; to reset, clear the fault or press reset on the teach pendant/controller after the stop condition is removed. Never just power-cycle a robot to clear a fault, because that can hide the real cause and leave the system in an unsafe state.
- **Problem:** A robot is stopped or faulted and the user wants to stop it safely or get it working again. Symptoms: robot refuses to move, shows a fault code, or the teach pendant is in safe/limited mode.
- **Steps:**
  1. Identify the stop type: E-stop (hardware), safety function stop (STO, SS1 or SS2 as defined in IEC 61800-5-2), or software stop from the controller.
  2. Press the E-stop in any emergency. Release it only after the cause is removed and the area is clear: twist or pull it back out, then acknowledge the reset on the controller.
  3. If the robot is stopped by software, issue the controller's stop command (for example, on a ROS-based system: the vendor's stop service (on ROS 2: `ros2 service call <stop service> <service type>`)), then verify it reports stopped.
  4. Clear the fault using the controller's fault reset or reset button, and confirm the fault code is cleared in the status display.
  5. If motion is still blocked, check the safe-torque-off (STO) / safe stop input and ensure the safety circuit is healthy before re-enabling motion.
- **Verify:** The controller reports a stopped/ready state with no active fault, and a test jog (if permitted) moves only at reduced speed in the allowed direction.
- **Why it works:** E-stops and safe stops are designed to remove power or torque instantly and require an explicit reset once the hazard is removed, which prevents accidental restart and hides faults.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Robot controller operator and safety manuals (e.g., teach pendant and E-stop procedures)
- **Kind:** fix
- **Branch:** 4.6 Robotics, control, and automation
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
