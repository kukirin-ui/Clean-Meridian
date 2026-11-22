# Read a robot sensor value
- **Question:** How do I read a sensor value (e.g. temperature or distance) from a robot controller on Android?
- **Also asked as:** read robot sensor value on Android; get sensor data from robot controller; Android robot sensor reading
- **Answer:** Use the Android Sensor API for built-in sensors: get the sensor with `SensorManager.getDefaultSensor(Sensor.TYPE_AMBIENT_TEMPERATURE)` and register a `SensorEventListener` that reads `SensorEvent.values[0]` in `onSensorChanged`. For a robot controller exposing custom values over TCP or serial, read the value in a background thread and parse it, e.g. `val v = socket.readDouble()`.
- **Problem:** The app needs the current value of a robot sensor (temperature, distance, etc.) but does not know how to obtain it from the controller or device sensor stack.
- **Steps:**
  1. Check which sensor the controller exposes: built-in via `SensorManager`, or custom over TCP/serial.
  2. For built-in sensors, get the sensor: `val sm = getSystemService(Context.SENSOR_SERVICE) as SensorManager; val s = sm.getDefaultSensor(Sensor.TYPE_AMBIENT_TEMPERATURE)`.
  3. Register a listener: `s?.let { sm.registerListener(object : SensorEventListener { override fun onSensorChanged(e: SensorEvent) { val v = e.values[0] } override fun onAccuracyChanged(s: Sensor, a: Int) {} }), it, SensorManager.SENSOR_DELAY_NORMAL)`.
  4. For a custom controller, open the connection once and read in a background thread, e.g. `val v = socket.readDouble()`.
  5. Update the UI on the main thread with `runOnUiThread { ... }`.
- **Verify:** Log the value or display it; confirm it changes with the real sensor/controller state. For built-in sensors, `SensorManager.getSensorList(type)` lists available ones of a given type.
- **Why it works:** The Sensor API delivers live samples to the listener, and a background thread avoids blocking the UI when reading a network/serial controller.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Android developer documentation, SensorEventListener
- **Kind:** fix
- **Branch:** 4.6 Robotics, control, and automation
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
