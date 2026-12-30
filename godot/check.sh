#!/bin/bash
# Pictures and a game played by itself:  SHOTS=folder bash godot/check.sh
cd "$(dirname "$0")"; GD=${GODOT:-/c/Users/user/godot48/Godot_v4.8-stable_win64_console.exe}
timeout 400 "$GD" --headless --path . --import 2>&1 | grep -E "ERROR"
timeout 90 "$GD" --path . --resolution 1280x720 -- shots 2>&1 | tail -n +3 | cut -c1-200 | head -${N:-25}
timeout 150 "$GD" --path . --resolution 1280x720 -- bot 2>&1 | tail -n +3 | cut -c1-200 | head -${N:-25}
