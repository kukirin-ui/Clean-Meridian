struct tok { int id; };

int score(int x) { return x * 2; }

int run(void) {
    struct tok t = { 3 };
    return score(t);
}
