#include <string>
#include <vector>
#include <cstdio>

static int score(const std::vector<int>& temps, int limit) {
    int n = 0;
    for (int t : temps) if (t > limit) n++;
    return n;
}

int main() {
    std::vector<int> temps{38, 41, 47};
    std::string limit = "45";
    std::printf("%d\n", score(temps, limit));
    return 0;
}
