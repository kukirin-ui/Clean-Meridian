from json import loadz

with open("mesh.json") as f:
    cfg = loadz(f.read())
print(cfg["roles"])
