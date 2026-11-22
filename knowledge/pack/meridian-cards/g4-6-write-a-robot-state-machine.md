# Write a robot state machine
- **Question:** How do I write a simple state machine for a robot's behavior on Android?
- **Also asked as:** How do I make a robot switch between behaviors cleanly?; What is a state machine for a robot?; How do I structure robot control logic in Android?
- **Answer:** Model the robot as a finite state machine: a small set of states (IDLE, RUNNING, STOPPED, ERROR) plus transitions triggered by events or sensor readings. In Kotlin, use an enum for states, a sealed interface or interface for transitions, and a single update() function that reads sensors and advances the state. This keeps behavior explicit and easy to test on Android without a heavy framework.
- **Problem:** Robot control code grows into tangled if/else chains, makes it hard to add modes (e.g. stop on obstacle), and causes unexpected behavior when sensors or commands arrive out of order. The user wants a clear structure for switching between behaviors.
- **Steps:**
  1. Define the states as an enum: IDLE, RUNNING, STOPPED, ERROR.
  2. Define transitions as a sealed interface with data classes, e.g. data class Start(), data class ObstacleDetected().
  3. Write a RobotStateMachine class holding currentState and a fun transition(event): State that switches state based on event and current state.
  4. Call transition(event) from the main loop or lifecycle callback (e.g. onCommandReceived) and act on the returned state.
  5. Log each transition to verify behavior.
- **Verify:** Add a println or log in transition() and run through IDLE->RUNNING->STOPPED; confirm only one state is active at a time and invalid events stay in the current state.
- **Why it works:** A finite state machine has a fixed, enumerable set of states and explicit transitions, so behavior is predictable and each mode can be tested in isolation.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Kotlin state pattern (enum + sealed interface) as described in Kotlin documentation
- **Kind:** fix
- **Branch:** 4.6 Robotics, control, and automation
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
