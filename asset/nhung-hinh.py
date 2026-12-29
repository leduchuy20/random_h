#!/usr/bin/env python3
"""Nhúng các hình SVG trong thư mục asset/ vào index.html (khối ART:BEGIN … ART:END).
Sửa hình trong asset/ xong thì chạy lại:  python asset/nhung-hinh.py
Muốn dùng thêm hình mới trong game: thêm một dòng vào HINH bên dưới."""
import re, sys, pathlib
A = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).parent)
HTML = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else A.parent / 'index.html')
HINH = {f'{n}-0{i}/{p}': f'{n}-0{i}/{p}' for n in ('nam', 'nu') for i in range(1, 5)
        for p in ('idle', 'panic', 'happy', 'sad', 'blind', 'run', 'hide')}
TRO = {'ufo': 'ufo quet nen', 'fish': 'fish map noc hong thuyen moc nen', 'balloon': 'balloon bong-2 bong-3 bong-4 bong-5 bong-6 nen',
       'dino': 'dino no-ne banh nen', 'rocket': 'rocket xanh com tim nen', 'torch': 'torch nen', 'card': 'card nen', 'blind': 'nen',
       'light': 'light dung nen', 'cat': 'cat chuot pho-mai nen', 'bee': 'bee hoa-1 hoa-2 hoa-3 hoa-4 hoa-5 nen',
       # GĐ3: các trò chính
       'claw': 'bear bunny cat penguin dino pig chick octo frog cang may nen', 'duck': 'duck do ngoc tim mu-ech no-hong sao-tim thuy-thu cup nen',
       'marble': 'trong-1 chot-ngoc dem-sao dem-set dem-keo dem-meo quat-hai co-dich den-dua cong-dua cup-bi san-trong '
                 'banh-rang bap-benh bua lo-xo dam-boc nam-cham can-chan cong-xoay canh-cua bong-gai coc-tieu tang-toc va-cham vet-lua quat-ba quat-bon '
                 'ta-sao truc-cuon san-to-ong tuong-nho mam-tru bang-nguoc voi-gio phao-dua trong-bat ham-ca',
       'box': 'box qua-2 qua-3 qua-4 nen', 'group': 'bear bunny cat penguin nen', 'lotto': 'lotto nen', 'guess': 'guess nen',
       'bomb': 'bomb nen', 'dice': 'nen', 'scratch': 'scratch nen',
       'farm': 'farm ga-trong',
       'vend': 'banh-mi tra-sua kem-que bap dua-hau ca-vien keo-bong banh-trang'}
for g, fs in TRO.items():
    for f in fs.split(): HINH[f'{g}/{f}'] = f'tro-choi/{g}/{f}'
def nho(s):
    s = re.sub(r'<title>.*?</title>', '', s, flags=re.S)
    s = re.sub(r'<metadata>.*?</metadata>', '', s, flags=re.S)   # metadata nguồn gốc của file, không cần khi chơi
    s = re.sub(r'\d+\.\d{3,}', lambda m: f'{float(m[0]):.2f}'.rstrip('0').rstrip('.'), s)
    assert '`' not in s and '${' not in s and '</script' not in s.lower()
    return re.sub(r'>\s+<', '><', s).strip()
# GĐ4: mô hình 3D bản nhẹ cho Bắt gà 3D (tạo bởi tro-choi/farm/lam-nhe-3d.mjs)
nhe = A / 'tro-choi/farm/3d-nhe.json'
BA_D = f"const FARM3D={nhe.read_text(encoding='utf-8')};\n" if nhe.exists() else ''
js = '<!-- ART:BEGIN (sinh tự động bởi asset/nhung-hinh.py — đừng sửa tay) -->\n<script>\nconst ART_SVG={\n' + ',\n'.join(
    f"'{k}':`{nho((A / (v + '.svg')).read_text(encoding='utf-8'))}`" for k, v in HINH.items()) + '\n};\n' + BA_D + '</script>\n<!-- ART:END -->\n'
s = HTML.read_text(encoding='utf-8')
if 'ART:BEGIN' in s:
    i = s.index('<!-- ART:BEGIN'); j = s.index('<!-- ART:END -->\n') + len('<!-- ART:END -->\n'); s = s[:i] + js + s[j:]
else:
    k = '<script>\n"use strict";\n'; assert s.count(k) == 1; s = s.replace(k, js + k)
with open(HTML, 'w', encoding='utf-8', newline='') as f: f.write(s)
print(f'Đã nhúng {len(HINH)} hình ({len(js.encode()) // 1024} KB) vào {HTML.name}')
