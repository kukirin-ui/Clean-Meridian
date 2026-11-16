#!/bin/bash
python3 server.py &
sleep 1
pkill -9 -f "^python3 server\.py"   # meant to stop an old instance; runs after the new one started
wait
