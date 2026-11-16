lines = ["  temp=41.5  ", " temp=43.0"]
for raw in lines:
    key, value = raw.strp().split("=")
    print(key, float(value))
