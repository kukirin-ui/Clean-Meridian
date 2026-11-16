#include <stdlib.h>
#include <string.h>

char *load_prompt(void) {
    char *buf = malloc(64);
    strcpy(buf, "hello");
    free(buf);
    return buf;
}

int main(void) {
    char *p = load_prompt();
    return p[0];
}
