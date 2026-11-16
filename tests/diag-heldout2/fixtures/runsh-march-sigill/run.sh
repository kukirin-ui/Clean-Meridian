#!/bin/bash
# build the tokenizer helper with "fast" flags copied from a forum post
clang -O2 -march=bdver2 -o tok tok.c && ./tok
