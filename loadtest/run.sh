#!/usr/bin/env bash
# Usage: bash loadtest/run.sh <label> <pattern>
#   baseline: bash loadtest/run.sh baseline process.py
#   fixed:    bash loadtest/run.sh fixed worker.py
LABEL="${1:-run}"
PATTERN="${2:-process.py}"
OUT="loadtest/results.csv"
mkdir -p loadtest
[ -f "$OUT" ] || echo "label,phase,python_processes,memory" > "$OUT"
sample() {
  PROCS=$(docker exec legacy-bridge ps aux | grep -c "[${PATTERN:0:1}]${PATTERN:1}")
  MEM=$(docker stats legacy-bridge --no-stream --format "{{.MemUsage}}" | cut -d/ -f1 | tr -d ' ')
  echo "$LABEL,$1,$PROCS,$MEM" >> "$OUT"
  echo "$LABEL $1: python=$PROCS mem=$MEM"
}
PAYLOAD=$(cat sample-payload.json)
npx --yes autocannon -c 50 -d 30 -m POST -H "content-type: application/json" -b "$PAYLOAD" http://localhost:3000/process > "loadtest/$LABEL-autocannon.txt" 2>&1 &
LT=$!
for t in 0 5 10 15 20 25; do
  sample "t+${t}s"
  sleep 5
done
wait $LT
sample "after+0s"
sleep 30
sample "after+30s"
sleep 30
sample "after+60s"
echo "Done. Results appended to $OUT, autocannon output in loadtest/$LABEL-autocannon.txt"
