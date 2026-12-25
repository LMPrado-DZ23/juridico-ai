"""Gera os ativos azuis a partir do PNG original da marca (Pillow)."""
from pathlib import Path
from PIL import Image

PUBLIC = Path(__file__).resolve().parents[1] / 'apps/web/public'
original = Image.open(PUBLIC / 'dz23-juridico-logo.png').convert('RGBA')
NAVY, BLUE, LIGHT, LIGHT_BLUE = '#10263a', '#245cdb', '#e5edf7', '#79a5ff'


def outline(box):
    # Contorno da máscara original, amostrado a cada dois pixels.
    x0, y0, x1, y1 = box
    alpha = original.getchannel('A')
    cells = {(x, y) for y in range(y0, y1, 2) for x in range(x0, x1, 2)
             if alpha.getpixel((x, y)) >= 128}
    edges = {}
    for x, y in cells:
        for neighbor, a, b in [((x,y-2),(x,y),(x+2,y)), ((x+2,y),(x+2,y),(x+2,y+2)),
                               ((x,y+2),(x+2,y+2),(x,y+2)), ((x-2,y),(x,y+2),(x,y))]:
            if neighbor not in cells:
                edges.setdefault(a, []).append(b)
    paths = []
    while edges:
        start = next(iter(edges))
        points = [start]
        p = start
        while p in edges:
            q = edges[p].pop()
            if not edges[p]:
                del edges[p]
            points.append(q)
            p = q
            if p == start:
                break
        # Retira vértices colineares sem alterar a silhueta.
        simple = [points[0]]
        for i in range(1, len(points)-1):
            a, b, c = points[i-1:i+2]
            if (b[0]-a[0])*(c[1]-b[1]) != (b[1]-a[1])*(c[0]-b[0]):
                simple.append(b)
        paths.append('M' + ' L'.join(f'{x},{y}' for x,y in simple) + ' Z')
    return ' '.join(paths)


shield = outline((100, 110, 465, 560))
name = outline((520, 240, 1780, 440))
suffix = outline((1780, 240, 2050, 440))
for filename, ink, accent in [('dz23-brand.svg', NAVY, BLUE), ('dz23-brand-dark.svg', LIGHT, LIGHT_BLUE)]:
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2086 660" role="img" aria-label="DZ23 Jurídico.IA">'
           f'<path fill="{ink}" fill-rule="evenodd" d="{shield} {name}"/>'
           f'<path fill="{accent}" fill-rule="evenodd" d="{suffix}"/></svg>\n')
    (PUBLIC / filename).write_text(svg, encoding='utf-8')
(PUBLIC / 'dz23-brand-mark.svg').write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="90 100 385 470"><path fill="{NAVY}" fill-rule="evenodd" d="{shield}"/></svg>\n', encoding='utf-8')

def colored(color, box):
    im = original.crop(box)
    return Image.new('RGBA', im.size, color), im.getchannel('A')

def recolor(color, box):
    im, alpha = colored(color, box)
    im.putalpha(alpha)
    return im

mark = recolor(NAVY, (100, 110, 465, 560))
mark.save(PUBLIC / 'dz23-juridico-mark.png', optimize=True)
for size in (180, 192, 512):
    canvas = Image.new('RGBA', (size, size), 'white')
    scaled = mark.copy()
    scaled.thumbnail((int(size*.70), int(size*.80)), Image.Resampling.LANCZOS)
    canvas.alpha_composite(scaled, ((size-scaled.width)//2, (size-scaled.height)//2))
    canvas.convert('RGB').save(PUBLIC / f'dz23-pwa-{size}.png', optimize=True)
logo = recolor(NAVY, (0, 0, 2086, 660))
logo.paste(recolor(BLUE, (1780, 0, 2086, 660)), (1780, 0))
logo.save(PUBLIC / 'dz23-juridico-logo.webp', quality=90, method=6)
