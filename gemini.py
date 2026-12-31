#!/usr/bin/env python3
"""Ask Gemini for a short post-mortem per project. Writes ai.js. Key stays on your machine."""
import collections, csv, json, os, urllib.request
MODEL = os.environ.get("GEMINI_MODEL", "gemini-3.8-flash")
logs = collections.defaultdict(list)
for row in csv.DictReader(open("commits.csv")):
    logs[row["repo"]].append(row["committed_at"][:10] + " " + row["message"])
prompt = ("For each project, write a blunt two-sentence post-mortem based only on these commit messages. "
          "Do not invent facts or feelings. Return a JSON object mapping project name to text.\n" + json.dumps(logs))
req = urllib.request.Request(
    f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
    data=json.dumps({"contents": [{"parts": [{"text": prompt}]}],
                     "generationConfig": {"responseMimeType": "application/json"}}).encode(),
    headers={"Content-Type": "application/json", "x-goog-api-key": os.environ["GEMINI_API_KEY"]})
with urllib.request.urlopen(req, timeout=180) as res:
    parts = json.load(res)["candidates"][0]["content"]["parts"]
notes = json.loads("".join(p.get("text", "") for p in parts if not p.get("thought")))
open("ai.js", "w").write("const AI=" + json.dumps(notes) + ";")
print("wrote post-mortems for", len(notes), "projects")
