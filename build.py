#!/usr/bin/env python3
"""Collect 2026 commits from my repos into data.js (site) and commits.csv (Snowflake)."""
import csv, json, subprocess, tempfile
REPOS = """dotfiles atif-1402.github.io omarchy-omarchy95-theme anomshell devhow omarchy-golden-brown-theme
quickshell-m3 learning-stack ai-panel pocai parse keeper interactup-omega omarchy-rainynight-theme
minimal-waybar-themes OpenRootdev/hextrix""".split()
rows = []
with tempfile.TemporaryDirectory() as tmp:
    for r in REPOS:
        path = r if "/" in r else f"atif-1402/{r}"
        r = path.split("/")[1]
        d = f"{tmp}/{r}"
        subprocess.run(["git", "clone", "-q", "--bare", "--filter=tree:0", f"https://github.com/{path}", d], check=True)
        out = subprocess.check_output(["git", "-C", d, "log", "--no-merges", "--format=%aI%x09%an%x09%s"], text=True)
        for line in out.splitlines():
            when, who, msg = line.split("\t", 2)
            if when.startswith("2026") and "[bot]" not in who:
                rows.append([when, r, msg[:90]])
rows.sort()
with open("data.js", "w") as f:
    f.write("const COMMITS=" + json.dumps(rows, separators=(",", ":")) + ";")
with open("commits.csv", "w", newline="") as f:
    w = csv.writer(f); w.writerow(["committed_at", "repo", "message"]); w.writerows(rows)
print(len(rows), "commits")
