# Send commands to a robot over the air
- **Question:** How do I send commands to a robot over Bluetooth or Wi-Fi from Android?
- **Also asked as:** how to control a robot from Android over Bluetooth; send commands to a robot over Wi-Fi from Android; Bluetooth/Wi-Fi robot control from Android app
- **Answer:** Use the Bluetooth or Wi-Fi socket APIs from your Android app: pair the robot's device, then open a `BluetoothSocket` (Bluetooth) or `Socket`/`DatagramSocket` (Wi-Fi) and write command bytes to the output stream. For Wi-Fi, the robot usually runs a server (TCP socket or UDP port) that your app connects to; for Bluetooth, use the RFCOMM channel from the paired device's UUID.
- **Problem:** The app cannot reach the robot: pairing fails, socket connect times out, or bytes are sent but the robot ignores them. Symptoms: `SecurityException`, `IOException: Connection refused`, `SocketTimeoutException`, or the robot stays idle.
- **Symptoms:** Pairing fails, `Connection refused`, `SocketTimeoutException`, bytes sent but no robot response, or app crashes with `SecurityException` on Bluetooth.
- **Steps:**
  1. Pair the robot's device from Settings or via `BluetoothDevice.createRfcommSocketToServiceRecord(uuid)`.
  2. Get the robot's IP and open a server socket on a known port (TCP) or UDP port.
  3. In your app, resolve the robot's address with `InetAddress.getByName(ip)` and connect: `new Socket(addr, port)`.
  4. Write commands as bytes: `outputStream.write(cmd.getBytes(StandardCharsets.UTF_8))` and flush.
  5. Read replies with `inputStream.read(buffer)` and parse the response.
  6. Handle disconnection by reconnecting on a timeout loop.
  7. Verify with a packet capture (tcpdump/Wireshark) or robot-side log.
  8. Common mistake: using the wrong service UUID or forgetting to close the socket, which breaks the next connection.
- **Verify:** Run `nc -vz <robot-ip> <port>` from a terminal to confirm the port is open, then send a test command and check the robot's response or log.
- **Why it works:** A paired Bluetooth device exposes an RFCOMM UUID, and a Wi-Fi robot exposes a listening socket; connecting to that endpoint and writing bytes is exactly how the two sides exchange commands.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Android Bluetooth and TCP Socket APIs (developer.android.com)
- **Kind:** fix
- **Branch:** 4.6 Robotics, control, and automation
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
