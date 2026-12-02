#!/bin/bash
set -e
cd /tmp/claude-0/ds; S=/home/user/isha-yatra-site; B=/tmp/claude-0/b52; mkdir -p $B
python3 journal.py $S/game-v37.html $B/a.html
python3 living.py $B/a.html $B/b.html
python3 sanctuary.py $B/b.html $B/c.html
python3 tree.py $B/c.html $B/d.html
python3 fb3.py $B/d.html $B/e.html
python3 kitchen.py $B/e.html $B/f.html
python3 bus2.py $B/f.html $B/game-v52.html
ls -la $B/game-v52.html
