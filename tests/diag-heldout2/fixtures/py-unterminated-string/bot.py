import sys

def greet(name):
    return f"hello {name}

print(greet(sys.argv[1] if len(sys.argv) > 1 else "termux"))
