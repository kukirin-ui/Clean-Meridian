import socket, sys
s = socket.socket(); s.bind(("127.0.0.1", 0)); s.listen(2); print(s.getsockname()[1], flush=True)
tok = sys.argv[1]; data = open(sys.argv[2], "rb").read()
for _ in range(3):
    c, _a = s.accept(); line = c.makefile("rb").readline().decode().strip()
    if line == tok: c.sendall(data); c.close(); break
    c.close()
