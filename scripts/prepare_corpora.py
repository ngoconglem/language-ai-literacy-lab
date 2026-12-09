"""Build web/public/data/corpora.json (conversation corpora) for the Sample analysis page.
The essay corpora are built by scripts/prepare_writing.py.

Inputs
  Switchboard sample from NLTK data (corpora/switchboard/transcript; Open Content License)
  data/src/llm_dialogues.txt (Claude Opus 5.5)

Run:  python -I scripts/prepare_corpora.py <switchboard transcript>
"""
import csv
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Topics of the 36 Switchboard calls, in file order, read from each call's opening turns.
SWB_TOPICS = [
    "pets", "Puerto Rico's status", "laws in Texas", "other topic", "recipes", "movies", "choosing a college",
    "home repairs", "jury trials", "the Soviet threat", "public service", "other topic", "the Gulf War on TV",
    "other topic", "the family budget", "children and family", "hobbies", "drug testing", "other topic",
    "fishing", "other topic", "taxes", "family", "eating out", "other topic", "work at TI",
    "the phone system itself", "other topic", "child care", "the Middle East crisis", "care of the elderly",
    "exercise", "family and region", "public schools", "community service", "other topic",
]



def clean_turn(t: str) -> str:
    t = re.sub(r"<<[^>]*>>|<[^>]*>|\[|\]|\{|\}", "", t)
    t = re.sub(r"\s+([,.?!])", r"\1", t)
    t = re.sub(r"\s{2,}", " ", t).strip(" -")
    return t.strip()


def switchboard(path):
    blocks = [b for b in Path(path).read_text(encoding="utf-8", errors="replace").split("\n\n") if b.strip()]
    out = []
    for i, b in enumerate(blocks):
        turns = []
        for line in b.splitlines():
            m = re.match(r"\s*([AB])\.\d+:\s*(.*)", line)
            if m:
                t = clean_turn(m[2])
                if t:
                    turns.append([m[1], t])
        out.append({"id": f"SWB-{i + 1:02d}", "group": "human", "topic": SWB_TOPICS[i] if i < len(SWB_TOPICS) else "other topic", "turns": turns})
    return out


def llm_dialogues(path):
    out, cur = [], None
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        if line.startswith("#") or not line.strip():
            continue
        m = re.match(r"=== (\S+) \| (.+)", line)
        if m:
            cur = {"id": m[1], "group": "ai", "topic": m[2].strip(), "turns": []}
            out.append(cur)
        elif cur is not None:
            s, t = line.split(":", 1)
            cur["turns"].append([s.strip(), t.strip()])
    return out


def main():
    swb = sys.argv[1]
    dialogues = switchboard(swb) + llm_dialogues(ROOT / "data/src/llm_dialogues.txt")
    out = {"dialogues": dialogues}
    dst = ROOT / "web/public/data/corpora.json"
    dst.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    nw = lambda s: len(re.findall(r"[A-Za-z']+", s))
    for g in ("human", "ai"):
        ds = [d for d in dialogues if d["group"] == g]
        print("dialogues", g, len(ds), sum(nw(t) for d in ds for _, t in d["turns"]), sum(len(d["turns"]) for d in ds))
    print(dst, dst.stat().st_size)


if __name__ == "__main__":
    main()
