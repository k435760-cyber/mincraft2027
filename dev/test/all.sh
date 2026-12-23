#!/bin/bash
# Every check of the game: four at a time, those that depend on real time two at a time (about ten minutes).
# Needs Node.js, Python 3 and Playwright with Chromium.
cd "$(dirname "$0")" || exit 1; rm -rf res; mkdir -p res shots
python3 ../build.py "$PWD/test.html" 1 || exit 1
# the last page of the old engine, to check that its saved world still opens
git show bdaf9bf:index.html 2>/dev/null | python3 old.py > v9.html
# the four versions before this one, for the same reason and to compare the ground
for v in "v10 49baf59" "v11 70b75f4" "v12 f444d4b" "v13 6678afd"; do set -- $v; rm -rf res/$1; mkdir -p res/$1 && git -C ../.. archive $2 dev/build.py dev/src dev/page dev/font | tar -x -C res/$1 && python3 res/$1/dev/build.py "$PWD/$1.html" 1; done
one(){ n=$(echo "$*" | tr ' /' '__'); timeout 110 node $* > res/$n.txt 2>&1; echo "exit $?" >> res/$n.txt; }
export -f one
printf '%s\n' act2.js mobs.js world.js act1.js act3.js phys.js inv.js vals.js rail.js "beasts.js a" "beasts.js b" "beasts.js c" folk.js ench.js mach1.js mach2.js mach3.js "terrain.js v12.html" "village.js 11" "village.js 22" "village.js 33" "life.js 11 0" "life.js 33 1" "trade.js desk" "trade.js port" "trade.js land" "ruins.js 22" "ruins.js 33" "play.js 4242" "play.js 77" "save.js idb" "save.js ls" "save.js mem" migrate.js mig10.js mig11.js mig12.js "things.js a" "things.js b" "things.js c" "fuzz.js 31 0 - 28" "fuzz.js 32 1 - 28" "fuzz.js 33 0 phone 28" perf.js bugs14.js pickall.js recipes.js works.js "menufit.js touch" "menufit.js mouse" "savefuzz.js 1" "savefuzz.js 2" "mig13.js 1" "mig13.js 2" "matrix.js 0 4" "matrix.js 1 4" "matrix.js 2 4" "matrix.js 3 4" "matrix.js 0 4 creative" "blocks.js 0 4" "blocks.js 1 4" "blocks.js 2 4" "blocks.js 3 4" "blocks.js 1 4 creative" "machfuzz.js 1 28" "machfuzz.js 2 28" "mobfuzz.js 1 28" "mobfuzz.js 2 28" "winfuzz.js 1 touch 28" "winfuzz.js 2 touch 28" "winfuzz.js 3 mouse 28" "monkey2.js 2 port 28" "monkey2.js 5 land 28" "fit.js touch 1" "fit.js touch 2.625" "fit.js touch 3" "fit.js mouse 1" "fit.js mouse 1.25" | xargs -P 4 -I{} bash -c 'one {}'
printf '%s\n' "hands.js port" "hands.js land" handsm.js multi.js chat.js keys.js bind.js hard.js gl.js lay.js "touch.js port" "touch.js land" ptr.js "ctrl.js a land" "ctrl.js b land" "ctrl.js a port" "ctrl.js b port" "opts.js a" "opts.js b" snd.js "frame.js ../.. a" "frame.js ../.. b" "frame.js ../.. c" "frame.js ../.. d" | xargs -P 2 -I{} bash -c 'one {}'
for f in res/*.txt; do echo "$(basename "$f" .txt): $(grep -E 'passed|FAILED' "$f" | tail -1) $(tail -1 "$f")"; grep -E '^FAIL|CRASH' "$f" | cut -c1-300; done
! grep -qE '^FAIL|CRASH|ERRORS|^exit [1-9]' res/*.txt
