# Move a robot arm to a target position
- **Question:** How do I make a robot arm move to a specific position on Android?
- **Also asked as:** move robot arm to target position; control robot arm on Android; set robot arm joint angles
- **Answer:** Use your robot SDK's Cartesian move (often named like `move_to(x, y, z, ...)`) or its joint-space command through your robot's SDK, then confirm with a read-back of the actual joint angles. The arm moves in the frame your controller defines, so check whether the target is Cartesian or joint space first.
- **Problem:** The arm does not reach the intended position, or moves to the wrong place. Symptoms: joints move but end pose differs from target, or no motion at all after issuing the command.
- **Steps:**
  1. Identify the robot SDK and its coordinate convention (Cartesian xyz or joint angles).
  2. Call the move command with the target in that convention, e.g. `move_to(x, y, z, ...)` or `set_joints(q1, q2, q3, ...)`.
  3. Wait for the motion to finish, then read back the actual pose with `get_pose()` or `read_joints()`.
  4. Compare the read-back to the target and correct if the error exceeds tolerance.
- **Verify:** Read back the joint angles or end-effector pose and confirm it matches the target within your tolerance.
- **Why it works:** The controller executes the command in its own frame, so issuing the target in the correct convention and verifying with a read-back catches frame and scaling errors.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** UNFILLED
- **Kind:** fix
- **Branch:** 4.6 Robotics, control, and automation
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
