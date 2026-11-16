#include <stdio.h>

struct reading { const char *name; int value; };

int main(void) {
    struct reading r = { "cpu0", 1804 };
    int mhz = r.name;
    printf("%s %d\n", r.name, mhz;
    return 0;
}
