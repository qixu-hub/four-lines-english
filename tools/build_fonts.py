"""裁剪字体：只保留网站用得到的字，减小下载量。
用法：python -I build_fonts.py <原始字体文件夹> <网站根目录>   需要 fonttools 和 brotli
改了页面标题或课文标题以后要重新运行，否则新字会显示成系统字体。"""
import sys, re, pathlib
from fontTools import subset
from fontTools.ttLib import TTFont
src, root = map(pathlib.Path, sys.argv[1:3])
out = root / 'assets/fonts'; out.mkdir(parents=True, exist_ok=True)

def cut(font, chars, name, features):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = features; o.notdef_outline = True; o.name_IDs = ['*']
    f = subset.load_font(str(font), o); s = subset.Subsetter(o); s.populate(unicodes=chars); s.subset(f)
    subset.save_font(f, str(out / name), o); print(name, len(chars), '字', (out / name).stat().st_size // 1024, 'KB')

latin = set(range(0x20, 0x7f)) | set(range(0xa0, 0x180)) | set(range(0x250, 0x300)) | {0x300, 0x301, 0x303, 0x304, 0x306, 0x30c, 0x318, 0x319, 0x31a, 0x329, 0x32f, 0x361, 0x3b8, 0x2016, 0x2c8, 0x2cc, 0x2d0} | set(range(0x2010, 0x2028)) | {0x2030, 0x2032, 0x2033, 0x20ac, 0x2192, 0x2190, 0x2197, 0x2198, 0x2212, 0xd7}
text = ''.join(p.read_text('utf8') for d in ('js', 'content') for p in (root / d).rglob('*.js') if 'vendor' not in p.parts) + (root / 'index.html').read_text('utf8')
han = {ord(c) for c in text if ord(c) > 0x2e7f} | set(range(0x20, 0x7f)) | {0x2014, 0x2026, 0x201c, 0x201d, 0xb7}
cut(src / 'Andika-Regular.ttf', latin, 'andika-400.woff2', ['kern', 'mark', 'mkmk', 'ccmp', 'locl'])
cut(src / 'Andika-Bold.ttf', latin, 'andika-700.woff2', ['kern', 'mark', 'mkmk', 'ccmp', 'locl'])
have = set(TTFont(src / 'LXGWWenKai-Medium.ttf').getBestCmap())
print('文楷缺字', ''.join(chr(c) for c in sorted(han - have)))
cut(src / 'LXGWWenKai-Medium.ttf', han & have, 'wenkai-title.woff2', ['kern'])
