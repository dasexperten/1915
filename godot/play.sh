#!/bin/bash
# Runs the game off-screen:  ./play.sh hands watch   presses every key a player uses     ./play.sh bot        plays to the end, fast
#                            ./play.sh bot watch     plays at normal speed and looks in every frame for people or things going through each other
cd "$(dirname "$0")"; GD=${GODOT:-/c/Users/user/godot48/Godot_v4.8-stable_win64_console.exe}
timeout 300 "$GD" --headless --path . --import 2>&1 | grep -E "ERROR" | head -5
O=$(mktemp); timeout ${LIMIT:-500} "$GD" --path . --position -4000,0 --windowed --resolution ${SIZE:-640x360} -- quiet "$@" > $O 2>&1
grep -vE "^\s*$|Unreferenced static|at: unref|^Vulkan|^Godot Engine|^OpenGL|^D3D" $O | cut -c1-230 | uniq -c | head -${N:-90}; rm -f $O
