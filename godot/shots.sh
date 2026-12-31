#!/bin/bash
# Pictures of chosen moments:  SHOTS=folder ./shots.sh list.json    (what the list holds: see bot.gd)
cd "$(dirname "$0")"; GD=${GODOT:-/c/Users/user/godot48/Godot_v4.8-stable_win64_console.exe}
timeout ${LIMIT:-300} "$GD" --path . --position -4000,0 --windowed --resolution ${SIZE:-1280x720} -- quiet "shots=$1" 2>&1 | tail -n +4 | cut -c1-240 | sort | uniq -c | sort -rn | head -${N:-40}
