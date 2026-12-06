import hashlib
import json
import random
import sys
import time
sys.stdin.reconfigure(encoding="utf-8")
sys.stdout.reconfigure(encoding="utf-8")
def handle(items):
    big = len(items) > 500 or any(item.get("slow") for item in items)
    if random.random() < 0.04:
        time.sleep(random.randint(35, 55))
    results = []
    for item in items:
        name = item.get("name", "Renée ☕️")
        digest = name.encode()
        for _ in range(25000):
            digest = hashlib.sha256(digest).digest()
        results.append({"name": name, "hash": digest.hex()})
    result = {"results": results}
    if big:
        result["details"] = "🚲" * 1050000
    return result
for line in sys.stdin:
    msg = json.loads(line)
    try:
        out = {"id": msg["id"], "ok": True, "result": handle(msg["items"])}
    except Exception as e:
        out = {"id": msg["id"], "ok": False, "error": str(e)}
    sys.stdout.write(json.dumps(out, ensure_ascii=False) + "\n")
    sys.stdout.flush()
