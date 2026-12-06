# Postmortem: Node-to-Python bridge hangs and leaks under load

## Summary
## How I reproduced it (load test, 50 connections, 30 s, 512 MB limit)
## Root causes and evidence
1. Unbounded process per request
2. No timeout or cancellation
3. Chunked text decoding (garbled emoji)
4. Unhandled JSON.parse error (hung requests)
5. Node as PID 1 (slow shutdown)
## Fixes and trade-offs
## Before / after results (table from loadtest/results.csv)
## Judgment calls and what each depended on
## Follow-ups