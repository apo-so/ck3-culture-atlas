import base64
import hashlib
import io
from random import Random
from functools import lru_cache

from ckparse import g, save, sources
from labels import images
from PIL import Image, ImageOps
from readgame import E, I, P, T

R = Random(27144411)
base = g / "gfx/interface/icons/culture_tradition"
layers = sorted(base.glob("[0-4]-*"))


def load(a):
    b = a.read_bytes()
    sources[a.relative_to(g).as_posix()] = hashlib.sha256(b).hexdigest()
    return Image.open(io.BytesIO(b)).convert("RGBA")


def encode(k, im, w, quality=85):
    im.thumbnail((w, w), Image.Resampling.LANCZOS)
    a = io.BytesIO()
    im.save(a, "WEBP", quality=quality, method=4)
    images[k] = "data:image/webp;base64," + base64.b64encode(a.getvalue()).decode()


def pick(p):
    if p.is_file():
        return p
    a = sorted(q for q in p.rglob("*.dds") if "todo" not in q.name)
    return R.choice(a)


@lru_cache(maxsize=48)
def layer_image(path, inset):
    # Only cache immutable resized layers. Other art passes through thumbnail() in place.
    return load(path).resize((491, 257) if inset else (545, 285), Image.Resampling.LANCZOS)


def tradart(k, v):
    layer = v.node("layers")
    canvas = Image.new("RGBA", (545, 285))
    for i, f in enumerate(layers):
        kind = layer.first(str(i))
        p = f / kind
        if not p.exists():
            print("missing", p, flush=True)
            p = f
        a = layer_image(pick(p), i == 3)
        canvas.alpha_composite(a, (27, 14) if i == 3 else (0, 0))
        if i == 1:
            canvas.alpha_composite(ImageOps.mirror(a))
    encode(k, canvas, 400, 82)


for k, v in T.items():
    tradart(k, v)
for k, v in I.items():
    encode(k, load(g / v.const[v.first("icon")]), 110)
for k in ["aesthetics", "heritage", "language"] + [
    k for k in P if P[k].first("type") in ["ethos", "martial_custom"]
]:
    encode(k, load(g / "gfx/interface/icons/culture_pillars" / (k + ".dds")), 128)
for k in E:
    encode(k, load(g / "gfx/interface/window_culture/culture_era_illustrations" / (k + ".dds")), 870)
for k in [
    "ep2_travel_hills",
    "ep2_travel_bridge",
    "ep2_travel_steppe",
    "ep2_travel_desert",
    "bp1_hills",
]:
    encode(k, load(g / "gfx/interface/illustrations/event_scenes" / (k + ".dds")), 1300, 79)
# Ethos banners keep the wide original aspect ratio.
for k, pillar in P.items():
    if pillar.first("type") == "ethos":
        img = load(g / "gfx/interface/icons/culture_pillars" / (k + ".dds"))
        buf = io.BytesIO()
        img.save(buf, "WEBP", quality=90)
        images[k] = "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()
save("art.json", images)
save("art-sources.json", {k: v for k, v in sources.items() if k.endswith(".dds")})
print("art", len(images), sum(len(v) for v in images.values()))
