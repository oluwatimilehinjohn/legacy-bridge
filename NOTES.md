# Stuff I wrote down

I get requests that just sit there under load. I watched memory keep climbing in
docker stats for a bit. I saw a few odd leftover python processes after I stopped
the requests. Every so often I get mangled names back or see a JSON parse error
while I'm waiting for a response.

Example lines for my notes:

```text
POST /process timed out after 10000ms
docker stats  legacy-bridge  389.7MiB / 512MiB
response details excerpt: 🚲🚲��🚲
SyntaxError: Unexpected end of JSON input
```
