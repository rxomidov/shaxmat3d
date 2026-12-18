"""Hamma fayllarni bitta HTML ga yig'adi: python3 build.py"""
import re, pathlib
root = pathlib.Path(__file__).parent
read = lambda p: (root / p).read_text(encoding='utf-8')
html = read('index.html')
head = html.split('<!--HEAD-->')[1].split('<!--/HEAD-->')[0].replace('<link rel="stylesheet" href="style.css">', '<style>\n' + read('style.css') + '</style>')
importmap = re.search(r'<script type="importmap">.*?</script>', html, re.S).group(0)
body = html.split('<!--BODY-->')[1].split('<!--/BODY-->')[0]
pieces = read('js/pieces.js').replace("import * as THREE from 'three';\n", '').replace('export ', '')
main = re.sub(r"import \{[^}]*\} from './pieces.js';\n", lambda m: pieces, read('js/main.js'))
net = read('js/net.js').replace('export ', '')
main = re.sub(r"import \{[^}]*\} from './net.js';\n", lambda m: net, main)
scripts = ('<script type="text/js-worker" id="engine-src">\n' + read('js/engine.js') + '</script>\n'
           + importmap + '\n<script type="module">\n' + main + '</script>\n')
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist/page.html').write_text(head.strip() + '\n' + body + scripts, encoding='utf-8')
(root / 'dist/shaxmat3d.html').write_text('<!doctype html>\n<html lang="uz">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
    + head.strip() + '\n</head>\n<body>\n' + body + scripts + '</body>\n</html>\n', encoding='utf-8')
print('OK')
