import socket, subprocess, sys
# Simulates a stale process that still holds the port (e.g. an old server
# left running in another Termux session), then runs the real command.
s = socket.socket()
s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
s.bind(("127.0.0.1", int(sys.argv[1])))
s.listen(1)
sys.exit(subprocess.call(sys.argv[2:]))
