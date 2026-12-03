# Arma app.js a partir de las piezas de src/. Uso: python3 scripts/build_app.py
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'src'
parts = {k: (src / f'part_{k}.js').read_text() for k in ['datos', 'lit', 'litinfo', 'acordes', 'cal', 'md']}
parts['datos'] = re.sub(r'const SEED=\[.*?\]\];\n?', '', parts['datos'], flags=re.S)
md = parts['md']
md = md[:md.index('const findEx')] if 'const findEx' in md else md
md = md.replace("'paz':'cor'", "'paz':'paz'")
main = (src / 'main.js').read_text().rstrip()
assert main.endswith('boot();')
main = main[:-len('boot();')]
app = "'use strict';\n/* Cancionero litúrgico */\n" + '\n'.join([parts['datos'], parts['lit'], parts['litinfo'], parts['acordes'], parts['cal'], main, (src / 'part_novena.js').read_text(), md]) + '\nboot();\n'
(root / 'app.js').write_text(app)
print('app.js', len(app))
