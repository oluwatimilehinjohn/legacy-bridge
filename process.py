import hashlib
import json
import random
import sys
import time

data = json.loads(sys.stdin.read())
items = data["items"]
big = len(items) > 500 or any(item.get("slow") for item in items)

if random.random() < 0.04:
    time.sleep(random.randint(35, 55))

results = []
for item in items:
    name = item.get("name", "Renée ☕")
    digest = name.encode()
    for _ in range(25000):
        digest = hashlib.sha256(digest).digest()
    results.append({"name": name, "hash": digest.hex()})

result = {"results": results}
if big:
    result["details"] = "🚲" * 1050000

print(json.dumps(result, ensure_ascii=False))
