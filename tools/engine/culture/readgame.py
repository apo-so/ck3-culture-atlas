import json
import os

from ckparse import N, g, parse, read, root
from labels import tr

build = os.environ["ATLAS_BUILD"]
traits = root.parent / "traits" / "data.json"
x = json.loads(traits.read_text("utf8"))
assert x["build"] == build


def gather(kind):
    d = {}
    for p in sorted((g / "common/culture" / kind).glob("*.txt")):
        a = parse(read(p), p)
        const = {k: v for k, v, *_ in a if k.startswith("@") and isinstance(v, str)}
        for k, v, line, op in a:
            if not isinstance(v, N) or k.startswith("@"):
                continue
            assert k not in d, k
            v.line = line
            v.path = p.relative_to(g).as_posix()
            v.const = const
            d[k] = v
    return d


C, P, T, I, E = [gather(k) for k in ("cultures", "pillars", "traditions", "innovations", "eras")]
hist = {p.stem: parse(read(p), p) for p in sorted((g / "history/cultures").glob("*.txt"))}


def vloc(k):
    return tr(k + "_name", k) if k in T or k in P else tr(k, k + "_name")
