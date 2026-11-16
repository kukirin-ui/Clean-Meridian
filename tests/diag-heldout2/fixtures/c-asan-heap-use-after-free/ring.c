#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct msg { char text[32]; };

static struct msg *make(const char *s) {
    struct msg *m = malloc(sizeof *m);
    strncpy(m->text, s, sizeof m->text - 1);
    m->text[sizeof m->text - 1] = 0;
    return m;
}

int main(void) {
    struct msg *m = make("battery 81%");
    free(m);
    printf("%s\n", m->text);
    return 0;
}
