"""python snapshot/write.py <test-file>"""
import json, os, sys, tempfile, time
from pathlib import Path
from datetime import datetime, timezone

target = Path(sys.argv[1]).resolve()
snapshot = dict(dataVersion=1, activityId="task", seq=time.time_ns() // 1000000,
                observedAt=datetime.now(timezone.utc).isoformat(), leaseSeconds=300,
                summary="Task 74%", rightSplit=dict(text="74%", ringValue=0.74),
                card=dict(blocks=[dict(type="progress_bar", label="Task", value=0.74)]))
with tempfile.NamedTemporaryFile("w", dir=target.parent, delete=False, encoding="utf8") as tmp:
    json.dump(snapshot, tmp)
os.replace(tmp.name, target)
