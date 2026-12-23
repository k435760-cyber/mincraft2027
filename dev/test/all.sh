#!/bin/bash
# Every check of the game: four at a time, those that depend on real time two at a time (about five minutes).
# Needs Node.js, Python 3 and Playwright with Chromium.
cd "$(dirname "$0")" || exit 1; rm -rf res; mkdir -p res shots
python3 ../build.py "$PWD/test.html" 1 || exit 1
# the last page of the old engine, to check that its saved world still opens
git show bdaf9bf:index.html 2>/dev/null | python3 old.py > v9.html
# the version before this one, for the same reason and to compare the ground
rm -rf res/v10; mkdir -p res/v10 && git -C ../.. archive 49baf59 dev/build.py dev/src dev/page dev/font | tar -x -C res/v10 && python3 res/v10/dev/build.py "$PWD/v10.html" 1
one(){ n=$(echo "$*" | tr ' /' '__'); timeout 110 node $* > res/$n.txt 2>&1; echo "exit $?" >> res/$n.txt; }
export -f one
printf '%s\n' act2.js mobs.js world.js act1.js act3.js phys.js inv.js vals.js rail.js "beasts.js a" "beasts.js b" "beasts.js c" folk.js ench.js mach1.js mach2.js mach3.js "terrain.js v10.html" "play.js 4242" "play.js 77" "save.js idb" "save.js ls" "save.js mem" migrate.js mig10.js "fuzz.js 31 0 - 28" "fuzz.js 32 1 - 28" "fuzz.js 33 0 phone 28" perf.js | xargs -P 4 -I{} bash -c 'one {}'
printf '%s\n' keys.js bind.js hard.js gl.js lay.js "touch.js port" "touch.js land" "opts.js a" "opts.js b" snd.js "frame.js ../.. a" "frame.js ../.. b" "frame.js ../.. c" "frame.js ../.. d" | xargs -P 2 -I{} bash -c 'one {}'
for f in res/*.txt; do echo "$(basename "$f" .txt): $(grep -E 'passed|FAILED' "$f" | tail -1) $(tail -1 "$f")"; grep -E '^FAIL|CRASH' "$f" | cut -c1-300; done
! grep -qE '^FAIL|CRASH|^exit [1-9]' res/*.txt
