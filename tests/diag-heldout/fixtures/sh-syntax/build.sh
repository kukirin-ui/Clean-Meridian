#!/usr/bin/env bash
if [ -d build ]; then
  cmake --build build
else
  cmake -B build
