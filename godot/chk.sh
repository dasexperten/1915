#!/bin/bash
# Every script on its own: prints the mistakes, or nothing
cd "$(dirname "$0")"; GD=${GODOT:-/c/Users/user/godot48/Godot_v4.8-stable_win64_console.exe}
for f in *.gd; do timeout 60 "$GD" --headless --path . --check-only --script $f 2>&1 | grep -A1 "SCRIPT ERROR" | grep -v "^--" | paste - - ; done | grep -v "depended\|Could not" | sort -u | cut -c1-260
