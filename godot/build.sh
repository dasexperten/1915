#!/bin/bash
# The Windows version into dist/win/1915.exe, the Mac version into dist/mac/1915-mac.zip
cd "$(dirname "$0")"; GD=${GODOT:-/c/Users/user/godot48/Godot_v4.8-stable_win64_console.exe}; mkdir -p dist/win dist/mac; touch dist/.gdignore
"$GD" --headless --path . --import 2>&1 | grep -E "ERROR"
"$GD" --headless --path . --export-release Windows dist/win/1915.exe 2>&1 | grep -E "ERROR" -A2
"$GD" --headless --path . --export-release Mac dist/mac/1915-mac.zip 2>&1 | grep -E "ERROR|WARN" -A2
ls -la dist/win dist/mac | awk '{print $5,$9}'
