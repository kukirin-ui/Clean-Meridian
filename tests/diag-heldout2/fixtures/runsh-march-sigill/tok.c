#include <stdio.h>
int main(void) {
    float a[256], b[256], s = 0;
    for (int i = 0; i < 256; i++) { a[i] = i * 0.5f; b[i] = i; }
    for (int i = 0; i < 256; i++) s += a[i] * b[i] + a[i];
    printf("%f\n", s);
    return 0;
}
