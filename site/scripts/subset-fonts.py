"""Subset Inter Tight and Noto Sans TC (weights 400/900) to the characters the site uses.

Usage: python3 scripts/subset-fonts.py <dir with InterTight[wght].ttf and NotoSansTC[wght].ttf>
Source fonts (OFL): github.com/google/fonts ofl/intertight, ofl/notosanstc.
"""
import pathlib, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset

root = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1])
text = set()
for p in list((root / 'src').rglob('*')):
    if p.suffix in {'.md', '.astro', '.ts', '.css'}:
        text |= set(p.read_text(encoding='utf-8'))
text |= set(chr(c) for c in range(0x20, 0x7f))
text |= set('　，。、；：？！「」『』（）《》〈〉—…·・｜／→←↗✕©–')
cjk = ''.join(sorted(c for c in text if ord(c) > 0x2e7f))
latin = ''.join(sorted(c for c in text if ord(c) <= 0x2e7f))
out = root / 'public' / 'fonts'
out.mkdir(parents=True, exist_ok=True)
jobs = [
    ('InterTight.ttf', 'inter-tight', latin),
    ('NotoSansTC.ttf', 'noto-sans-tc', cjk + '　，。、；：？！「」『』（）《》〈〉｜／'),
]
for fname, name, chars in jobs:
    for w in (400, 900):
        f = TTFont(src / fname)
        f = instantiateVariableFont(f, {'wght': w})
        opts = subset.Options()
        opts.flavor = 'woff2'
        opts.layout_features = ['kern', 'liga', 'calt', 'palt', 'vert']
        opts.name_IDs = ['*']
        s = subset.Subsetter(opts)
        s.populate(text=chars)
        s.subset(f)
        dst = out / f'{name}-{w}.woff2'
        f.flavor = 'woff2'
        f.save(dst)
        print(dst.name, dst.stat().st_size)
