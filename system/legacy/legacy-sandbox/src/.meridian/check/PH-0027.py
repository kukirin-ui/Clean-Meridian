def gcd(a, b):
    if b == 0:
        return a
    else:
        return gcd(a % b, b)

print(gcd(35, 21))  # expected 7
