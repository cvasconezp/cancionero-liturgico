"""Integridad del cancionero y de app.js."""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_canciones_json_valido():
    d = json.loads((ROOT / 'data/canciones.json').read_text())
    songs = d['songs']
    assert len(songs) > 1200
    ids = [s['id'] for s in songs]
    assert len(ids) == len(set(ids)), 'ids repetidos'
    nos = sorted(s['no'] for s in songs)
    assert nos == list(range(1, len(songs) + 1)), 'la numeración alfabética tiene huecos'
    for k, v in d.get('alias', {}).items():
        assert v in set(ids), f'alias {k} apunta a un canto que no existe'


def test_app_js_coincide_con_src():
    """app.js se genera desde src/: si alguien lo editó a mano o no lo regeneró, falla."""
    before = (ROOT / 'app.js').read_text()
    subprocess.run(['python3', 'scripts/build_app.py'], cwd=ROOT, check=True, capture_output=True)
    assert (ROOT / 'app.js').read_text() == before, 'app.js no coincide con src/: ejecuta scripts/build_app.py'


def test_app_js_sintaxis():
    subprocess.run(['node', '--check', 'app.js'], cwd=ROOT, check=True)
    subprocess.run(['node', '--check', 'pub.js'], cwd=ROOT, check=True)


def test_estilos_publicos_copiados():
    assert (ROOT / 'pub.css').read_text() == (ROOT / 'public-src/pub.css').read_text()
    assert (ROOT / 'pub.js').read_text() == (ROOT / 'public-src/pub.js').read_text()
    assert (ROOT / 'cuenta.js').read_text() == (ROOT / 'public-src/cuenta.js').read_text()


def test_sw_tiene_version():
    import re
    assert re.search(r"cancionero-v\d+", (ROOT / 'sw.js').read_text())
