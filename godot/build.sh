#!/bin/bash
# Browser version into dist/, Windows version into dist/win/
cd "$(dirname "$0")"; GD=${GODOT:-/c/Users/user/godot48/Godot_v4.8-stable_win64_console.exe}; mkdir -p dist/win; touch dist/.gdignore
"$GD" --headless --path . --import 2>&1 | grep -E "ERROR"
"$GD" --headless --path . --export-release Web dist/index.html 2>&1 | grep -E "ERROR" -A2
[ "$1" = web ] || "$GD" --headless --path . --export-release Windows dist/win/1915-godot-trial.exe 2>&1 | grep -E "ERROR" -A2
ls -la dist dist/win | awk '{print $5,$9}'
