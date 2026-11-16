#include <stdio.h>
#include <string.h>

struct cfg { char *model; };

int main(void) {
    struct cfg *c = NULL;
    printf("%zu\n", strlen(c->model));
    return 0;
}
