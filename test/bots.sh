#!/bin/bash
# bots.sh [plays]: the automatic player goes through the game many times, two at a time, and the deaths are counted.
# One play says little about difficulty: compare at least 14 plays before and after a change to the enemies.
# BUILD=<folder> tries another copy of the game.
here=$(cd "$(dirname "$0")" && pwd); n=${1:-14}; out=$(mktemp -d "${TMPDIR:-/tmp}/1915-bots.XXXXXX")
one(){ mkdir "$out/$1"; cd "$out/$1" && LIMIT=100 node "$here/bot.mjs" > out.txt 2>&1; grep -i 'FINI\|ERR\|limit\|TIMEOUT' out.txt; }
(for i in $(seq 1 2 "$n"); do one "$i"; done) & (for i in $(seq 2 2 "$n"); do one "$i"; done) & wait
echo "deaths over $n plays: $(cat "$out"/*/out.txt | grep -o 'deaths=[0-9]*' | cut -d= -f2 | paste -sd+ - | bc)"; echo "logs: $out"
