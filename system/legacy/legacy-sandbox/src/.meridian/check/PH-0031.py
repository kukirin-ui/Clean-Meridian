def bitcount(n):
    count = 0
    while n:
        n ^= n - 1
        count += 1
    return count

print(bitcount(127))  # expected 7
