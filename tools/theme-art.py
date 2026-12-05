import math, pathlib, random, sys
root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "static/img/themes")

def svg(path, w, h, body, crisp=True):
    p = root / path
    p.parent.mkdir(parents=True, exist_ok=True)
    rendering = ' shape-rendering="crispEdges"' if crisp else ""
    p.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"{rendering}>{body}</svg>\n')

def rects(cells, fill, opacity=None):
    o = f' fill-opacity="{opacity}"' if opacity is not None else ""
    return f'<path fill="{fill}"{o} d="' + "".join(f"M{x} {y}h{w}v{h}h-{w}z" for x, y, w, h in cells) + '"/>'

def polar_grid():
    c, body = 1200, []
    rings = range(160, 1201, 160)
    for r in rings:
        body.append(f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#000" stroke-width="1.2"/>')
    for deg in range(0, 360, 15):
        a = math.radians(deg)
        body.append(f'<line x1="{c + 40 * math.cos(a):.1f}" y1="{c + 40 * math.sin(a):.1f}" x2="{c + 1200 * math.cos(a):.1f}" y2="{c + 1200 * math.sin(a):.1f}" stroke="#000" stroke-width="{1.2 if deg % 45 == 0 else 0.6}"/>')
    for r in rings[1::2]:
        for tick in range(0, 144):
            deg = tick * 2.5
            if deg % 15 == 0:
                continue
            a = math.radians(deg)
            inner = r - (20 if deg % 15 == 7.5 else 8)
            body.append(f'<line x1="{c + inner * math.cos(a):.1f}" y1="{c + inner * math.sin(a):.1f}" x2="{c + r * math.cos(a):.1f}" y2="{c + r * math.sin(a):.1f}" stroke="#000" stroke-width="1"/>')
    body.append(f'<path d="M{c - 10} {c}h20M{c} {c - 10}v20" stroke="#000" stroke-width="1.2"/>')
    return "".join(body)

def sky(rng):
    c, body = 1200, []
    def in_disk():
        while True:
            x, y = rng.randrange(0, 2400, 2), rng.randrange(0, 2400, 2)
            if math.hypot(x - c, y - c) < 1195:
                return x, y
    def tree_edges(group):
        linked, edges = [group[0]], []
        while len(linked) < len(group):
            a, b = min(((a, b) for a in linked for b in group if b not in linked), key=lambda e: math.dist(*e))
            linked.append(b)
            edges.append((a, b))
        return edges
    centres = []
    while len(centres) < 26:
        candidate = in_disk()
        if all(math.dist(candidate, other) > 300 for other in centres):
            centres.append(candidate)
    for cx, cy in centres:
        group = [(cx + rng.randrange(-120, 120, 2), cy + rng.randrange(-90, 90, 2)) for _ in range(rng.randint(4, 8))]
        path = "".join(f"M{a[0]} {a[1]}L{b[0]} {b[1]}" for a, b in tree_edges(group))
        body.append(f'<path fill="none" stroke="#000" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="3 4" d="{path}"/>')
        body.append(rects([(x - 2, y - 2, 4, 4) for x, y in group[:2]], "#000"))
        body.append(rects([(x - 1, y - 1, 3, 3) for x, y in group[2:]], "#000"))
    small = [in_disk() for _ in range(1150)]
    body.append(rects([(x, y, 2, 2) for x, y in small[:860]], "#000", 0.5))
    body.append(rects([(x, y, 2, 2) for x, y in small[860:1080]], "#000"))
    body.append(rects([(x, y, 3, 3) for x, y in small[1080:]], "#000"))
    return "".join(body)

svg("constellation/grid.svg", 2400, 2400, polar_grid(), crisp=False)
svg("constellation/sky.svg", 2400, 2400, sky(random.Random(23)))

def filigree(gold, dim, face=None):
    outer = [(2, 2, 9, 1), (2, 10, 9, 1), (2, 3, 1, 7), (10, 3, 1, 7)]
    inner = [(4, 4, 5, 1), (4, 8, 5, 1), (4, 5, 1, 3), (8, 5, 1, 3)]
    corners = [(0, 0, 2, 2), (11, 0, 2, 2), (0, 11, 2, 2), (11, 11, 2, 2)]
    band = rects([(3, 3, 7, 1), (3, 9, 7, 1), (3, 4, 1, 5), (9, 4, 1, 5)], face) if face else ""
    return band + rects(outer + corners, gold) + rects(inner, dim)
svg("grimoire/frame-dark.svg", 13, 13, filigree("#e0b050", "#6b3a2a"))
svg("grimoire/frame-light.svg", 13, 13, filigree("#8a6416", "#d9a99f", "#fbf5e6"))
svg("grimoire/frame-dim-dark.svg", 13, 13, filigree("#7a5a2a", "#3e2228"))
svg("grimoire/frame-dim-light.svg", 13, 13, filigree("#b8923e", "#ecd0c8"))
rng = random.Random(5)
svg("grimoire/embers.svg", 600, 600, "".join(rects([(rng.randrange(0, 600, 2), rng.randrange(0, 600, 2), s, s)], rng.choice(["#ff8a3d", "#ffb347", "#ff5a1f"]), round(rng.uniform(0.35, 0.8), 2)) for s in [rng.choice([2, 2, 3, 4]) for _ in range(28)]))
rng = random.Random(8)
svg("grimoire/gold-leaf.svg", 600, 600, "".join(rects([(rng.randrange(0, 600, 2), rng.randrange(0, 600, 2), w, h)], rng.choice(["#a87b23", "#c8962e", "#8a6416", "#d9b25a"]), round(rng.uniform(0.6, 1), 2)) for w, h in [rng.choice([(3, 3), (4, 3), (5, 3), (3, 5), (4, 4), (6, 2)]) for _ in range(56)]))
noise = '<filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.14 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/>'
(root / "grimoire/noise.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240">{noise}</svg>\n')
dither = '<filter id="n"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="1" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  1 0 0 0 -0.5"/></filter><rect width="100%" height="100%" filter="url(#n)"/>'
(root / "grimoire/dither.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160">{dither}</svg>\n')
