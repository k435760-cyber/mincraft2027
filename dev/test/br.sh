#!/bin/bash
# br.sh BROWSER script... : runs checks in another browser, three at a time
cd "$(dirname "$0")" || exit 1; mkdir -p res shots; export BR=$1; shift
one(){ n=$(echo "$*" | tr ' /' '__'); timeout 170 node $* > res/$BR-$n.txt 2>&1; echo "exit $?" >> res/$BR-$n.txt; }
export -f one
printf '%s\n' "$@" | xargs -P ${PAR:-3} -I{} bash -c 'one {}'
for a in "$@"; do n=$(echo "$a" | tr ' /' '__'); f=res/$BR-$n.txt; echo "$BR $a: $(grep -E 'passed|FAILED' $f | tail -1 | cut -c1-600) $(tail -1 $f)"; grep -E '^FAIL|CRASH' $f | cut -c1-400; done
