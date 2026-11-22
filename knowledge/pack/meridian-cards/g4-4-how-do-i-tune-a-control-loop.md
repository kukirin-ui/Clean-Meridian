# How do I tune a control loop?
- **Question:** How do I control temperature, pressure, or level in a loop?
- **Also asked as:** How do I tune a PID controller on Android?; How do I stabilize temperature with a PID loop?; How do I tune PID gains?
- **Answer:** Implement a PID controller in a script (Termux/Python or a native app) or use an existing PID library: read the sensor, compute error e = setpoint - measured, and apply output = Kp*e + Ki*integral(e) + Kd*derivative(e). Tune Kp first for faster response, then Ki to remove steady-state error, then Kd to damp overshoot.
- **Problem:** A temperature, pressure, or level loop is sluggish, oscillates, or never settles. Symptoms: overshoot, slow settling, steady-state offset, or constant cycling.
- **Symptoms:** Overshoot, slow settling, steady-state offset, or constant cycling.
- **Steps:**
  1. Measure the process variable with a sensor (thermocouple, pressure transducer, level probe).
  2. Set the setpoint and compute error e = setpoint - measured.
  3. Apply PID: output = Kp*e + Ki*integral(e) + Kd*derivative(e).
  4. Tune: start Kp=0, increase until it just responds; add Ki to remove offset; add Kd to reduce overshoot.
  5. Clamp output to actuator limits (heater, valve, pump) and add anti-windup.
- **Verify:** Check the loop response: setpoint change should reach within tolerance without sustained oscillation. Use a scope/log of PV vs setpoint.
- **Why it works:** PID feedback corrects error proportionally, cumulatively, and by rate of change, giving stable control of slow processes like temperature, pressure, and level.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** PID controller tuning (standard control theory)
- **Kind:** fix
- **Branch:** 4.4 Chemical, process, industrial, and manufacturing
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
