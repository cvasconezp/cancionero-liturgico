# Genera las páginas públicas (sin letras) para buscadores y redes: portada, listas de cantos,
# calendario litúrgico, sitemap.xml, robots.txt y la imagen para compartir.
# Uso: python3 scripts/build_public.py
import json, pathlib, datetime, html, re, subprocess
ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://cancionero-liturgico.vercel.app'
WA = '593987489892'
TODAY = datetime.date.today()
e = lambda s: html.escape(str(s or ''), quote=True)
data = json.load(open(ROOT / 'data' / 'canciones.json'))
SONGS = [s for s in data['songs'] if s.get('b')]

TI = {'adv': 'Adviento', 'nav': 'Navidad', 'ord': 'Tiempo Ordinario', 'cua': 'Cuaresma', 'ss': 'Semana Santa', 'pas': 'Pascua', 'todo': 'Todo el año', 'mar': 'Mariano', 'bos': 'Don Bosco', 'aux': 'María Auxiliadora', 'sav': 'Domingo Savio'}
MO = [('ent', 'Entrada'), ('per', 'Perdón'), ('glo', 'Gloria'), ('sl', 'Salmo'), ('ale', 'Aleluya'), ('ofe', 'Ofertorio'), ('san', 'Santo'), ('pn', 'Padre nuestro'), ('paz', 'Paz'), ('cor', 'Cordero de Dios'), ('com', 'Comunión'), ('gra', 'Acción de gracias'), ('fin', 'Salida')]
MON = dict(MO)
def lib_short(l):
    l = l or ''
    if 'Misionero' in l: return 'Jesús Misionero'
    if 'Folleto' in l: return 'Folleto de cantos'
    if 'Cancionero salesiano' in l: return 'Salesiano 2018'
    if 'salesiano' in l.lower(): return 'Salesiano con acordes'
    if 'Ambato' in l: return 'Ambato'
    if 'Villancicos' in l: return 'Villancicos'
    return 'Catálogo'

PAGES = [
 ('ti', 'adv', 'adviento', 'Cantos para Adviento', 'Cantos de Adviento para la misa: espera, preparación y esperanza, con letra y acordes.', 'El Adviento son las cuatro semanas de preparación para la Navidad. Sus cantos hablan de espera y esperanza, de preparar el camino y de María. En este tiempo no se canta el Gloria.'),
 ('ti', 'nav', 'navidad', 'Villancicos y cantos de Navidad', 'Villancicos y cantos de Navidad para la misa y la Novena del Niño, con letra y acordes.', 'Desde el 25 de diciembre hasta el Bautismo del Señor se celebra el nacimiento de Jesús. Aquí están los villancicos y cantos de Navidad, también útiles para la Novena del Niño.'),
 ('ti', 'cua', 'cuaresma', 'Cantos para Cuaresma', 'Cantos de Cuaresma para la misa: perdón, conversión y esperanza, con letra y acordes.', 'La Cuaresma son cuarenta días de conversión desde el Miércoles de Ceniza. Los cantos son sobrios, de perdón y de camino. En este tiempo no se cantan el Gloria ni el Aleluya.'),
 ('ti', 'ss', 'semana-santa', 'Cantos para Semana Santa', 'Cantos para Domingo de Ramos, Jueves Santo, Viernes Santo y la Vigilia Pascual.', 'De Domingo de Ramos a la Vigilia Pascual: hosannas para Ramos, cantos de caridad y Eucaristía para el Jueves Santo y cantos a la cruz para el Viernes Santo.'),
 ('ti', 'pas', 'pascua', 'Cantos de Pascua y Pentecostés', 'Cantos de resurrección y al Espíritu Santo para el tiempo de Pascua, con letra y acordes.', 'Los cincuenta días de Pascua celebran la Resurrección y terminan con Pentecostés. Vuelven los aleluyas y los cantos al Espíritu Santo.'),
 ('ti', 'ord', 'tiempo-ordinario', 'Cantos para el tiempo ordinario', 'Cantos para los domingos del tiempo ordinario, con letra y acordes.', 'El tiempo ordinario recorre domingo a domingo la vida y la enseñanza de Jesús. Además de estos, sirve casi todo el repertorio general del cancionero.'),
 ('ti', 'mar', 'marianos', 'Cantos a la Virgen María', 'Cantos marianos para la misa, el mes de María y las fiestas de la Virgen, con letra y acordes.', 'Cantos a María para la salida de la misa, el rosario, mayo y las fiestas marianas, como la Inmaculada, Guadalupe o el Quinche.'),
 ('ti', 'bos', 'don-bosco', 'Cantos a Don Bosco', 'Cantos salesianos para la fiesta de San Juan Bosco (31 de enero) y la vida de la comunidad.', 'Cantos para la fiesta de Don Bosco, el 31 de enero, y para los encuentros de la familia salesiana.'),
 ('ti', 'aux', 'maria-auxiliadora', 'Cantos a María Auxiliadora', 'Cantos a María Auxiliadora para el 24 de mayo y la devoción salesiana.', 'Cantos a la Auxiliadora para su fiesta grande, el 24 de mayo, y para cada 24 del mes.'),
 ('mo', 'ent', 'entrada', 'Cantos de entrada para la misa', 'Cantos de entrada para empezar la misa, ordenados por tiempo litúrgico, con letra y acordes.', 'El canto de entrada abre la celebración y reúne a la comunidad. Conviene que sea conocido, alegre y acorde al tiempo litúrgico.'),
 ('mo', 'per', 'perdon', 'Cantos de perdón (acto penitencial)', 'Señor, ten piedad y cantos de perdón para el acto penitencial de la misa.', 'En el acto penitencial pedimos perdón a Dios. Aquí están los «Señor, ten piedad» y otros cantos de perdón.'),
 ('mo', 'glo', 'gloria', 'Gloria: cantos para la misa', 'Versiones cantadas del Gloria para la misa, con letra y acordes.', 'El Gloria es un himno de alabanza que se canta los domingos y fiestas, excepto en Adviento y Cuaresma.'),
 ('mo', 'sl', 'salmos', 'Salmos responsoriales cantados', 'Salmos cantados para la liturgia de la Palabra, con letra y acordes.', 'El salmo responsorial responde a la primera lectura y cambia cada domingo. Aquí hay salmos con melodías conocidas.'),
 ('mo', 'ale', 'aleluya', 'Aleluyas y aclamaciones del Evangelio', 'Aleluyas y aclamaciones para antes del Evangelio, con letra y acordes.', 'Antes del Evangelio se aclama a Cristo con el Aleluya. En Cuaresma se reemplaza por otra aclamación.'),
 ('mo', 'ofe', 'ofertorio', 'Cantos de ofertorio', 'Cantos para la presentación de las ofrendas en la misa, con letra y acordes.', 'Mientras se presentan el pan y el vino, el canto de ofertorio acompaña la procesión de las ofrendas.'),
 ('mo', 'san', 'santo', 'Santo: cantos para la misa', 'Versiones cantadas del Santo para la plegaria eucarística, con letra y acordes.', 'El Santo se canta al final del prefacio, unidos a los ángeles en la alabanza.'),
 ('mo', 'pn', 'padre-nuestro', 'Padre nuestro cantado', 'Versiones cantadas del Padre nuestro para la misa, con letra y acordes.', 'Melodías conocidas para cantar la oración que Jesús nos enseñó.'),
 ('mo', 'paz', 'paz', 'Cantos de paz', 'Cantos para el saludo de la paz en la misa, con letra y acordes.', 'Cantos breves para acompañar el saludo de la paz.'),
 ('mo', 'cor', 'cordero-de-dios', 'Cordero de Dios: cantos', 'Versiones cantadas del Cordero de Dios para la fracción del pan.', 'El Cordero de Dios acompaña la fracción del pan, antes de la comunión.'),
 ('mo', 'com', 'comunion', 'Cantos de comunión', 'Cantos de comunión para la misa, sobre la Eucaristía y el amor de Dios, con letra y acordes.', 'Durante la comunión se cantan cantos que ayudan a recibir a Jesús en la Eucaristía y a vivir la unidad.'),
 ('mo', 'gra', 'accion-de-gracias', 'Cantos de acción de gracias', 'Cantos de meditación y acción de gracias después de la comunión.', 'Después de comulgar, un canto tranquilo ayuda a dar gracias y meditar.'),
 ('mo', 'fin', 'salida', 'Cantos de salida y envío', 'Cantos para el final de la misa: envío, misión y cantos a María, con letra y acordes.', 'El canto final despide a la comunidad y la envía a la misión. Muchas comunidades cierran con un canto a María.'),
]

def nav(path):
    # «Cancionero» entra a la app sin iniciar sesión (clave del coro o QR); el ícono inicia sesión con Google
    items = [('/', 'Inicio'), ('/calendario-liturgico', 'Calendario')]
    cur = lambda u: path == u or (u == '/' and path == '/inicio')
    bk = '<svg class="bk" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M9 7h6"/></svg>'
    li = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>'
    return (''.join(f'<a href="{u}"' + (' aria-current="page"' if cur(u) else '') + f'>{t}</a>' for u, t in items) + '<span class="sp"></span>'
            + f'<a class="enter" href="/entrar">{bk}Cancionero</a><a class="login" href="/api/auth/google/inicio?next=/cuenta" aria-label="Iniciar sesión con Google" title="Iniciar sesión">{li}</a>')
DEFAULT_TITLE = 'Cancionero litúrgico: cantos de misa con letra y acordes'
DEFAULT_DESC = 'Cantos de misa con letra y acordes, ordenados por tiempo litúrgico y momento de la misa. Arma la misa y compártela con tu coro.'
def head(title, desc, path, jsonld=None, robots='index,follow'):
    url = SITE + path
    j = f'<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>' if jsonld else ''
    return f'''<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}"><meta name="robots" content="{robots}"><link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Cancionero litúrgico"><meta property="og:locale" content="es_EC">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Cancionero litúrgico: cantos de misa con letra y acordes">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(title)}"><meta name="twitter:description" content="{e(desc)}"><meta name="twitter:image" content="{SITE}/og.png">
<meta name="theme-color" content="#6a3d9a"><link rel="icon" href="/icons/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/icons/icon-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alegreya:wght@500;700&family=Alegreya+Sans:wght@400;500;700&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<link rel="stylesheet" href="/pub.css">{j}<script>window.va=window.va||function(){{(window.vaq=window.vaq||[]).push(arguments)}};</script><script defer src="/_vercel/insights/script.js"></script></head><body>
<header class="ph"><div class="w"><div class="brand"><a class="bhome" href="/inicio" aria-label="Cancionero litúrgico, portada"><img src="/icons/icon.svg" alt="" width="32" height="32"></a><span><a class="bhome" href="/inicio">Cancionero litúrgico</a><a class="endo" href="https://www.yachaydeep.com/labs" target="_blank" rel="noopener">en Yachay Deep Labs</a></span></div><nav aria-label="Principal">{nav(path)}</nav></div></header>'''

# Endoso de incubación (Marca v1.2 §4.1): siempre «en Yachay Deep Labs», nunca «Hecho por»
ENDORSE = 'Cancionero litúrgico · en <a href="https://www.yachaydeep.com/labs">Yachay Deep Labs</a>'
FOOT = '''<footer class="pf"><div class="w"><p>'''+ENDORSE+'''. Cayambe, Ecuador.</p><p class="sm">Contacto: <a href="https://wa.me/'''+WA+'''" rel="noopener">WhatsApp</a></p><p class="sm"><a href="/privacidad">Privacidad</a> y <a href="/terminos">términos de uso</a></p><p class="sm">Las letras pertenecen a sus autores. El cancionero completo, con letras y acordes, es para uso de coros y comunidades con su clave de acceso.</p></div></footer>'''

GLOGIN = '/api/auth/google/inicio?next=/cuenta'
DLG_ENTRAR = ('''<dialog class="dlg" id="dlg-entrar" aria-labelledby="dlgt"><div class="dlg-h"><h2 id="dlgt">¿Cómo entras?</h2><button type="button" class="dlg-x" data-dlgx aria-label="Cerrar"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
<section class="dlg-c"><h3>Canto en el coro</h3><p>Con la clave del coro o el QR de la misa.</p><form method="post" action="/entrar"><label class="sr" for="dk">Clave del coro</label><input id="dk" name="clave" type="password" placeholder="Clave del coro" autocomplete="current-password" autocapitalize="none" required><input type="hidden" name="next" id="dnx" value="/"><button class="btn pri">Entrar con la clave</button></form></section>
<section class="dlg-c"><h3>Preparo los cantos de la misa</h3><p>Con coro o solo con tu guitarra. También para proponer correcciones.</p><a class="gbtn" href="'''+GLOGIN+'''"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2.1 5-4.4 6.6v5.5h7.1c4.2-3.8 6.5-9.5 6.5-16.1z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.4l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7C8.1 41.1 15.5 46 24 46z"/><path fill="#FBBC05" d="M11.8 28.2c-.4-1.3-.7-2.7-.7-4.2s.3-2.9.7-4.2v-5.7H4.5C3 17.1 2 20.4 2 24s1 6.9 2.5 9.9l7.3-5.7z"/><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.5 2 8.1 6.9 4.5 14.1l7.3 5.7c1.7-5.2 6.5-9 12.2-9z"/></svg>Entrar con Google</a></section></dialog>''')
FOOT = FOOT + DLG_ENTRAR  # la hoja «¿Cómo entras?» va en todas las páginas públicas
REQ = f'''<section class="card" id="solicitar"><h2>¿Preparas los cantos de la misa?</h2><p>Entra con tu cuenta de Google y pide el permiso para armar y guardar las misas, tengas coro o cantes solo con tu guitarra. Lo revisamos y ves la respuesta en <a href="/cuenta">Mi cuenta</a>.</p><p class="cta"><a class="btn pri" href="{GLOGIN}">Entrar con Google</a></p><p class="sm">Si cantas en un coro, pide la clave a quien prepara la misa.</p></section>'''

LOGIN = '''<section class="card" id="entrar"><h2 id="lt">¿Eres del coro?</h2><p id="ld">Escribe la clave del coro para ver las letras y los acordes.</p>
<form method="post" action="/entrar" class="req"><label for="pc">Clave del coro</label><div class="pw"><input id="pc" name="clave" type="password" autocomplete="current-password" autocapitalize="none" required><button type="button" class="eye" data-eye="pc" aria-label="Mostrar la clave" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div><input type="hidden" name="next" id="nx" value="/"><button class="btn pri">Entrar</button></form><script>document.querySelectorAll('[data-eye]').forEach(function(b){b.addEventListener('click',function(){var i=document.getElementById(b.getAttribute('data-eye'));var s=i.type==='password';i.type=s?'text':'password';b.setAttribute('aria-pressed',s);b.setAttribute('aria-label',s?'Ocultar la clave':'Mostrar la clave');i.focus()})})</script></section>'''

def fmtn(n): return f'{n:,}'.replace(',', '.')
N_TXT = f'más de {fmtn(len(SONGS)//50*50)}'
NUMW={2:'dos',3:'tres',4:'cuatro',5:'cinco',6:'seis',7:'siete',8:'ocho'}
NLIB=NUMW.get(len({s['lib'] for s in SONGS if s.get('b') and s['lib']!='Catálogo inicial'}),'varios')
def promo(href='#solicitar'):
    return f'<aside class="promo"><p><b>Accede a {N_TXT} cantos</b> con letra, acordes y cambio de tono. Si preparas los cantos de la misa, entra con Google y pide el permiso para armarlas.</p><a class="btn pri" href="{href}">Pedir acceso</a></aside>'
def write(rel, txt):
    p = ROOT / rel; p.parent.mkdir(parents=True, exist_ok=True); p.write_text(txt)

# ---------- listas de cantos ----------
def cat_songs(kind, key):
    return sorted([s for s in SONGS if key in (s.get('ti') if kind == 'ti' else s.get('mo')) or []], key=lambda s: s['t'].lower())
def li(s):
    meta = ', '.join(x for x in [s.get('a', ''), lib_short(s.get('lib'))] if x)
    return f'<li><span class="t">{s["no"]}. {e(s["t"])}</span><span class="m">{e(meta)}</span></li>'
made = []
for kind, key, slug, title, desc, intro in PAGES:
    ss = cat_songs(kind, key)
    if len(ss) < 3: continue
    made.append((slug, title, len(ss), kind))
    if kind == 'ti':
        groups = [(MON[m], [s for s in ss if m in s.get('mo', [])]) for m, _ in MO]
        rest = [s for s in ss if not s.get('mo')]
        groups = [g for g in groups if g[1]] + ([('Para cualquier momento', rest)] if rest else [])
    else:
        groups = [('', ss)]
    body = ''.join((f'<h2>{e(g)} <small>{len(l)}</small></h2>' if g else '') + '<ul class="songs">' + ''.join(li(s) for s in l) + '</ul>' for g, l in groups)
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'CollectionPage', 'name': title, 'description': desc, 'url': f'{SITE}/cantos/{slug}', 'inLanguage': 'es', 'isPartOf': {'@type': 'WebSite', 'name': 'Cancionero litúrgico', 'url': SITE + '/'}},
        {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Inicio', 'item': SITE + '/'}, {'@type': 'ListItem', 'position': 2, 'name': 'Cantos', 'item': SITE + '/cantos'}, {'@type': 'ListItem', 'position': 3, 'name': title}]},
        {'@type': 'ItemList', 'name': title, 'numberOfItems': len(ss), 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': s['t']} for i, s in enumerate(ss[:100])]}]}
    write(f'cantos/{slug}.html', head(f'{title} | Letra y acordes', desc, f'/cantos/{slug}', ld) + f'''<main class="w"><nav class="crumbs" aria-label="Ruta"><a href="/">Inicio</a> / <a href="/cantos">Cantos</a></nav>
<h1>{e(title)}</h1><p class="lead">{e(intro)}</p><p class="cta"><a class="btn pri" href="/entrar">Ver letras y acordes</a><span class="sm">{len(ss)} cantos. Las letras y acordes se abren con la clave del coro.</span></p>
{promo()}{body}{LOGIN}{REQ}</main>{FOOT}<script src="/pub.js"></script></body></html>''')

idx = '<h2 id="tiempos">Por tiempo litúrgico y fiestas</h2><ul class="tiles">' + ''.join(f'<li><a href="/cantos/{s}">{e(t)}<small>{n} cantos</small></a></li>' for s, t, n, k in made if k == 'ti') + '</ul>'
idx += '<h2 id="momentos">Por momento de la misa</h2><ul class="tiles">' + ''.join(f'<li><a href="/cantos/{s}">{e(t)}<small>{n} cantos</small></a></li>' for s, t, n, k in made if k == 'mo') + '</ul>'
write('cantos/index.html', head('Cantos para la misa por tiempo litúrgico y momento', f'Más de {len(SONGS)//100*100} cantos de misa ordenados por tiempo litúrgico (Adviento, Navidad, Cuaresma, Pascua) y por momento de la misa.', '/cantos') +
      f'<main class="w"><h1>Cantos para la misa</h1><p class="lead">{fmtn(len(SONGS))} cantos de {NLIB} cancioneros, ordenados para encontrar rápido el canto que va en cada momento y en cada tiempo del año litúrgico.</p>{promo()}{idx}{LOGIN}{REQ}</main>{FOOT}<script src="/pub.js"></script></body></html>')

# ---------- calendario litúrgico ----------
D = datetime.date; add = lambda d, n: d + datetime.timedelta(days=n)
def easter(y):
    a=y%19;b=y//100;c=y%100;d=b//4;ee=b%4;f=(b+8)//25;g=(b-f+1)//3;h=(19*a+b-d-g+15)%30;i=c//4;k=c%4;l=(32+2*ee+2*i-h-k)%7;m=(a+11*h+22*l)//451;x=h+l-7*m+114
    return D(y, x//31, x%31+1)
def advent(y):
    x=D(y,12,25);w=(x.weekday()+1)%7;return add(x,-(7 if w==0 else w)-21)
def epiphany(y):
    j=D(y,1,2);w=(j.weekday()+1)%7;return add(j,(7-w)%7)
def baptism(y):
    ep=epiphany(y);return add(ep,1) if ep.day>=7 else add(ep,7)
INFO = {
 'adv':('Adviento','morado','Empieza cuatro domingos antes de Navidad y termina el 24 de diciembre. Es tiempo de espera y preparación; el tercer domingo (Gaudete) se puede usar rosa. No se canta el Gloria.'),
 'nav':('Navidad','blanco','Del 25 de diciembre al Bautismo del Señor. Celebra el nacimiento de Jesús y su manifestación a los pueblos (Epifanía).'),
 'ord1':('Tiempo Ordinario (primera parte)','verde','Desde el día después del Bautismo del Señor hasta el martes antes del Miércoles de Ceniza. Se recorre la vida y enseñanza de Jesús.'),
 'cua':('Cuaresma','morado','Cuarenta días desde el Miércoles de Ceniza. Camino de conversión con oración, ayuno y caridad; el cuarto domingo (Laetare) se puede usar rosa. No se cantan el Gloria ni el Aleluya.'),
 'ss':('Semana Santa','rojo','Del Domingo de Ramos al Sábado Santo. El Triduo Pascual va del Jueves Santo por la tarde a la Vigilia Pascual.'),
 'pas':('Pascua','blanco','Cincuenta días desde el Domingo de Resurrección hasta Pentecostés, que se celebra en rojo.'),
 'ord2':('Tiempo Ordinario (segunda parte)','verde','Desde el lunes después de Pentecostés hasta el sábado antes del Adviento. Termina con la solemnidad de Cristo Rey.')}
COLHEX = {'morado':'#6a3d9a','blanco':'#9a7412','verde':'#2f7d4a','rojo':'#b3261e'}
MES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
fd = lambda d: f'{d.day} de {MES[d.month-1]} de {d.year}'
def year_rows(L):
    a0=advent(L-1);E=easter(L);a1=advent(L);b=baptism(L);ash=add(E,-46)
    P=[('adv',a0,D(L-1,12,24)),('nav',D(L-1,12,25),b),('ord1',add(b,1),add(ash,-1)),('cua',ash,add(E,-8)),('ss',add(E,-7),add(E,-1)),('pas',E,add(E,49)),('ord2',add(E,50),add(a1,-1))]
    rows=''.join(f'<li><b><span class="sw" style="background:{COLHEX[INFO[k][1]]}"></span>{e(INFO[k][0])}</b><span>Del {fd(f)} al {fd(t)}</span></li>' for k,f,t in P)
    keys=[('Miércoles de Ceniza',ash),('Domingo de Ramos',add(E,-7)),('Domingo de Resurrección',E),('Ascensión (en domingo)',add(E,42)),('Pentecostés',add(E,49)),('Cristo Rey',add(a1,-7))]
    cyc='CAB'[L%3]
    return f'''<h2>Año litúrgico {L-1}–{L} <small>domingos, ciclo {cyc}</small></h2><ul class="periods">{rows}</ul>
<p class="sm">Fechas clave: {"; ".join(f"{n}, {fd(d)}" for n,d in keys)}.</p>'''
Lnow = TODAY.year+1 if TODAY>=advent(TODAY.year) else TODAY.year
expl = ''.join(f'<h3><span class="sw" style="background:{COLHEX[c]}"></span>{e(n)}</h3><p>{e(t)} Color: {c}.</p>' for k,(n,c,t) in INFO.items())
cal_title = f'Calendario litúrgico {Lnow-1}–{Lnow}: tiempos, colores y fechas'
cal_desc = f'¿Qué tiempo litúrgico es hoy? Fechas de Adviento, Navidad, Cuaresma, Semana Santa y Pascua {Lnow-1}–{Lnow}, colores litúrgicos y ciclo de lecturas.'
ldc = {'@context':'https://schema.org','@type':'WebPage','name':cal_title,'description':cal_desc,'url':SITE+'/calendario-liturgico','inLanguage':'es','dateModified':TODAY.isoformat(),'publisher':{'@type':'Organization','name':'Yachay Deep','url':'https://www.yachaydeep.com/'}}
write('calendario-liturgico.html', head(cal_title, cal_desc, '/calendario-liturgico', ldc) + f'''<main class="w">
<h1>{e(cal_title)}</h1><div class="today" id="hoy"><span>Hoy</span><b id="hoyt">Calculando el tiempo litúrgico…</b><small id="hoys"></small></div>
<p class="lead">El año de la Iglesia no empieza el 1 de enero, sino con el primer domingo de Adviento. Cada tiempo tiene su color y su manera de cantar.</p>
{year_rows(Lnow)}{year_rows(Lnow+1)}
<h2>Los tiempos del año litúrgico</h2>{expl}
<h2>¿Por qué cambian las fechas cada año?</h2><p>La Pascua cae el domingo siguiente a la primera luna llena después del 21 de marzo, entre el 22 de marzo y el 25 de abril. De ella dependen la Ceniza, la Semana Santa y Pentecostés. Estas fechas toman la Epifanía y la Ascensión en domingo, como en gran parte de América Latina; manda el calendario de tu diócesis.</p>
<h2>¿Qué ciclo de lecturas toca?</h2><p>Los domingos siguen un ciclo de tres años: en el A se lee sobre todo el Evangelio de Mateo, en el B el de Marcos y en el C el de Lucas. Entre semana se alternan los años I (impares) y II (pares).</p>
{promo('/#solicitar')}<p class="cta"><a class="btn" href="/cantos">Ver cantos por tiempo litúrgico</a></p></main>{FOOT}<script src="/pub.js"></script></body></html>''')

# ---------- portada ----------
ldh = {'@context':'https://schema.org','@graph':[
  {'@type':'WebSite','name':'Cancionero litúrgico','url':SITE+'/','inLanguage':'es'},
  {'@type':'WebApplication','name':'Cancionero litúrgico','url':SITE+'/','applicationCategory':'MusicApplication','operatingSystem':'Web, Android, iOS','inLanguage':'es','description':'Cantos de misa con letra y acordes, ordenados por tiempo litúrgico y momento de la misa, para coros y músicos.','creator':{'@type':'Organization','name':'Yachay Deep','url':'https://www.yachaydeep.com/'},'offers':{'@type':'Offer','price':'0','priceCurrency':'USD'}}]}
# rueda del año litúrgico (pub.js la vuelve a calcular con la fecha del visitante)
RINGC = {'adv':'#6a3d9a','nav':'#c9971c','ord1':'#2f7d4a','cua':'#7e57a8','ss':'#b3261e','pas':'#d9a520','ord2':'#2f7d4a'}
def ring_svg(t):
    import math
    L = t.year + 1 if (t - advent(t.year)).days >= 0 else t.year
    a0, a1, E = advent(L-1), advent(L), easter(L); bp = baptism(L); ash = add(E, -46)
    segs = [('adv', a0, D(L-1,12,24)), ('nav', D(L-1,12,25), bp), ('ord1', add(bp,1), add(ash,-1)), ('cua', ash, add(E,-8)), ('ss', add(E,-7), add(E,-1)), ('pas', E, add(E,49)), ('ord2', add(E,50), add(a1,-1))]
    tot = (a1 - a0).days; C = 2*math.pi*150; off = 0; out = ''
    for k, f, to in segs:
        Ln = ((to - f).days + 1) / tot * C
        out += f'<circle cx="180" cy="180" r="150" fill="none" stroke="{RINGC[k]}" stroke-width="34" stroke-dasharray="{max(1,Ln-3):.1f} {C:.1f}" stroke-dashoffset="{-off:.1f}"/>'
        off += Ln
    ang = (t - a0).days / tot * 2 * math.pi
    return out, 180 + 150*math.sin(ang), 180 - 150*math.cos(ang)
RING, RX, RY = ring_svg(TODAY)
CICLO = ['adv', 'nav', 'ord1', 'cua', 'ss', 'pas', 'ord2']
def tiempo_de(t):
    L = t.year + 1 if (t - advent(t.year)).days >= 0 else t.year
    a0, a1, E = advent(L-1), advent(L), easter(L); bp = baptism(L); ash = add(E, -46)
    for k, f, to in [('adv', a0, D(L-1,12,24)), ('nav', D(L-1,12,25), bp), ('ord1', add(bp,1), add(ash,-1)), ('cua', ash, add(E,-8)), ('ss', add(E,-7), add(E,-1)), ('pas', E, add(E,49)), ('ord2', add(E,50), add(a1,-1))]:
        if f <= t <= to:
            return k
    return 'ord2'
_i = CICLO.index(tiempo_de(TODAY))
TRIO = [CICLO[(_i + j) % 7].rstrip('12') for j in range(3)]  # el de hoy y los dos siguientes (pub.js lo recalcula con la fecha del celular)
_KEY = {slug: key for _k, key, slug, *_ in PAGES}
CNT = {_KEY[sl]: n for sl, t, n, k in made}
LC_T = {'adv': ('Adviento', 'adviento', '#6a3d9a', '<path d="M12 2v3"/><path d="M9 9h6v12H9z"/><path d="M12 5c1.2 1 1.2 2.6 0 4-1.2-1.4-1.2-3 0-4z"/>'),
        'nav': ('Navidad', 'navidad', '#9a7412', '<path d="m12 3 2.5 5.2 5.5.8-4 3.9.9 5.6L12 15.9 7.1 18.5 8 12.9 4 9l5.5-.8z"/>'),
        'ord': ('Tiempo ordinario', 'tiempo-ordinario', '#2f7d4a', '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 1 8-1.3 5-5 8-9 10z"/><path d="M2 21c0-3 1.9-5.4 5.1-6"/>'),
        'cua': ('Cuaresma', 'cuaresma', '#7a4aa8', '<path d="M12 3v18"/><path d="M7 8h10"/>'),
        'ss': ('Semana Santa', 'semana-santa', '#b3261e', '<path d="M12 3v18"/><path d="M7 8h10"/><path d="M5 21h14"/>'),
        'pas': ('Pascua', 'pascua', '#9a7412', '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>')}
LC_M = [('ent', 'Entrada', 'entrada', '<path d="M3 12h12"/><path d="m11 8 4 4-4 4"/><path d="M15 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/>'),
        ('com', 'Comunión', 'comunion', '<path d="M7 3h10l-1 7a4 4 0 0 1-8 0z"/><path d="M12 14v5M8 21h8"/>'),
        ('fin', 'Salida', 'salida', '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>')]
SVGI = lambda d: f'<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
def lc_card(k, nombre, slug, col, ico, n, tipo, oculto=False, ahora=False):
    return (f'<li data-{tipo}="{k}"' + (' hidden' if oculto else '') + f'><a href="/cantos/{slug}" style="--c:{col}"' + (' class="now"' if ahora else '') + f'><span class="ico">{SVGI(ico)}</span>'
            + '<span class="now-b">Ahora</span>' + f'<b>{nombre}</b><small><span data-n="{tipo}:{k}" data-base="{n}">{fmtn(n)}</span> cantos</small></a></li>')
LC_TI = ''.join(lc_card(k, *LC_T[k], CNT.get(k, 0), 't', oculto=k not in TRIO, ahora=k == TRIO[0]) for k in ['adv', 'nav', 'ord', 'cua', 'ss', 'pas'])
LC_MO = ''.join(lc_card(k, nombre, slug, '#6a3d9a', ico, CNT.get(k, 0), 'm') for k, nombre, slug, ico in LC_M)
NLIB = len({x.get('lib') for x in SONGS})
TINFO = {'adviento':('Adviento','#6a3d9a'),'navidad':('Navidad y villancicos','#c9971c'),'cuaresma':('Cuaresma','#7e57a8'),'semana-santa':('Semana Santa','#b3261e'),'pascua':('Pascua y Pentecostés','#d9a520'),'marianos':('Virgen María','#2b66b0'),'don-bosco':('Don Bosco','#12807a'),'maria-auxiliadora':('María Auxiliadora','#3b4fb8')}
BM = lambda c: f'<svg class="bm" width="22" height="34" viewBox="0 0 22 34" aria-hidden="true"><path d="M0 0h22v34l-11-8-11 8z" fill="{c}"/></svg>'
tiles = ''.join(f'<li><a href="/cantos/{sl}" style="--c:{TINFO[sl][1]}">{BM(TINFO[sl][1])}<b>{e(TINFO[sl][0])}</b><small>{n} cantos</small></a></li>' for sl, t, n, k in made if k == 'ti' and sl in TINFO)
LEG = ''.join(f'<li><span style="background:{c}"></span>{n}</li>' for n, c in [('Adviento','#6a3d9a'),('Navidad','#c9971c'),('Tiempo ordinario','#2f7d4a'),('Cuaresma','#7e57a8'),('Semana Santa','#b3261e'),('Pascua','#d9a520')])
ICO = lambda d: f'<span class="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg></span>'
FEATS = ''.join(f'<li>{ICO(d)}<div><h3>{h}</h3><p>{t}</p></div></li>' for h, t, d in [
 ('Encuentra el canto en segundos', 'Por título, número del cancionero, una frase de la letra, el tiempo o la fiesta.', '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
 ('Funciona sin señal', 'Una vez abierto, sigue funcionando en la iglesia aunque no haya internet.', '<path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>'),
 ('Pantalla completa', 'Letra grande, pantalla encendida y paso al siguiente canto con un toque.', '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
 ('Novenas de Navidad', 'Los cantos de cada día de la novena, listos para compartir con el grupo.', '<path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z"/>')])
CHK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#e3c46c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
BEN = ''.join(f'<li>{CHK}<span><b>{h}</b>{t}</span></li>' for h, t in [
 ('Sugerencias del tiempo', 'En Adviento, la entrada te muestra primero los cantos de Adviento.'),
 ('Título y misas guardadas', 'Ponle nombre a cada misa y vuelve a usarla otro año.'),
 ('QR o código de cuatro letras', 'El coro entra directo, sin clave, y ve solo la letra.'),
 ('Novenas día por día', 'Del Niño, de María Auxiliadora y de Don Bosco.'),
 ('Videos para ensayar', 'Deja guardado el video de YouTube de cada canto.'),
 ('Letras para imprimir', 'Copia todas las letras de la misa de una vez.')])
MROW = lambda m, t: f'<li><span>{m}</span>' + (f'<b>{t}</b>' if t else '<i>Elegir canto</i>') + '</li>'
MOCK = ('<div class="phone" aria-hidden="true"><div class="ph-h"><b>Armar misa</b><small>Ejemplo</small></div><div class="ph-b"><small>Título de la misa</small><div class="ph-t">Misa de Navidad del oratorio</div><ul>'
  + MROW("Entrada","Ven, Señor, no tardes") + MROW("Perdón","Señor, ten piedad") + MROW("Ofertorio","") + MROW("Comunión","Noche de paz") + MROW("Salida","Ya viene el niñito")
  + '</ul><div class="ph-s">Compartir misa</div></div></div>')
STEP_MISA = ''.join(f'<li><span>{m}</span>{t}</li>' for m, t in [('Entrada','Preparad el camino al Señor'),('Perdón','Señor, ten piedad'),('Comunión','Pescador de hombres')])
LOGIN_LP = LOGIN.replace('<section class="card" id="entrar"><h2 id="lt">¿Eres del coro?</h2><p id="ld">Escribe la clave del coro para ver las letras y los acordes.</p>','<section class="lp-card" id="entrar"><h2 id="lt">¿Cantas o tocas en el coro?</h2><p id="ld">Escribe la clave del coro para ver las letras y los acordes.</p>')
REQ_LP = (f'''<section class="lp-card dark" id="solicitar"><h2>¿Preparas los cantos de la misa?</h2><p>Con coro o solo con tu guitarra: entra con tu cuenta de Google y pide el permiso. Lo revisamos y ves la respuesta en Mi cuenta; después podrás armar, guardar y compartir las misas.</p>'''
          f'''<p class="cta"><a class="btn gold big" href="{GLOGIN}">Entrar con Google</a></p><p class="sm">Si cantas en un coro, pide la clave a quien prepara la misa.</p></section>''')
assert 'lp-card dark' in REQ_LP and 'lp-card" id="entrar"' in LOGIN_LP
QRSVG = '<svg class="qrs" viewBox="0 0 110 110" width="120" height="120" aria-hidden="true"><rect width="110" height="110" fill="#fff"/><g fill="#1e1b24">' + ''.join(f'<rect x="{x*10}" y="{y*10}" width="10" height="10"/>' for y in range(11) for x in range(11) if ((x*7+y*13+x*y)%5<2) or (x<3 and y<3) or (x>7 and y<3) or (x<3 and y>7)) + '</g></svg>'
HOME = (head(DEFAULT_TITLE, DEFAULT_DESC, '/', ldh).replace('<body>', '<body class="lp">', 1) + f'''<main>
<div class="banner" id="shared" hidden><div class="w"><b id="sharedt">Te compartieron los cantos de una misa</b><span>Escribe la clave del coro para verlos.</span></div></div>
<section class="lp-hero"><div class="lw">
<div class="lp-copy"><p class="eyebrow">Para coros de parroquias, colegios y comunidades salesianas</p>
<h1>Los cantos de la misa, en el tono de tu coro.</h1>
<p class="lead">{N_TXT.capitalize()} cantos con letra y acordes, ordenados por tiempo litúrgico y por momento de la misa. Arma la misa, compártela con un QR y que todos canten la misma letra.</p>
<p class="cta"><a class="btn pri big" href="#entrar">Entrar con la clave</a><a class="btn big" href="/cantos">Ver los cantos</a></p>
<p class="lp-coord">¿Preparas los cantos de la misa? <a href="#coordinar">Mira cómo dejarla lista en minutos</a></p>
<form class="codef" action="/m" method="get" id="codigo"><label for="cm">¿Te pasaron un código de misa?</label><div><input id="cm" name="c" maxlength="7" placeholder="Ej. K7M2" autocapitalize="characters" autocomplete="off" spellcheck="false" required><button class="btn">Abrir</button></div></form></div>
<figure class="lp-ring" id="hoy"><div class="ring"><svg viewBox="0 0 360 360" role="img" aria-label="Año litúrgico y el día de hoy"><g id="ringg" transform="rotate(-90 180 180)">{RING}</g><circle id="ringm" cx="{RX:.1f}" cy="{RY:.1f}" r="13" fill="#fff" stroke="#1e1b24" stroke-width="3"/></svg>
<div class="ring-c"><span>Hoy</span><b id="hoyt">Calculando el tiempo litúrgico…</b><small id="hoys"></small></div></div>
<figcaption><ul class="leg">{LEG}</ul><a href="/calendario-liturgico">Ver el calendario litúrgico</a></figcaption></figure>
</div></section>
<section class="lp-coordinar" id="coordinar"><div class="lw">
<div class="lp-mock">{MOCK}</div>
<div class="lp-ctext"><p class="eyebrow">Para quien prepara los cantos, con coro o con su guitarra</p><h2>La misa del domingo, lista en minutos.</h2>
<p class="lead">Tú eliges los cantos; el coro los recibe en su celular, en orden y con la letra grande. Sin fotocopias ni capturas de pantalla.</p>
<ul class="ben">{BEN}</ul>
<p class="cta"><a class="btn gold big" href="{GLOGIN}">Pedir acceso para preparar misas</a><a class="btn ghost big" href="#entrar">Ya tengo la clave</a></p></div>
</div></section>
<section class="lp-steps"><div class="lw"><h2>Así se usa el domingo</h2><p class="lead">Quien prepara los cantos arma la misa; los demás la abren en su celular y cantan.</p>
<ol>
<li><div class="vis"><small>Domingo de ejemplo</small><b class="vt">Misa del oratorio</b><ul class="vm">{STEP_MISA}</ul></div><div class="st"><span>1</span><div><h3>Arma la misa</h3><p>Elige un canto para cada momento. El cancionero sugiere los del tiempo litúrgico.</p></div></div></li>
<li><div class="vis vqr">{QRSVG}<div><small>Código de la misa</small><b class="code">K7M2</b><p>Se escanea con la cámara o se escribe en el cancionero.</p></div></div><div class="st"><span>2</span><div><h3>Compártela</h3><p>Un QR o un código de cuatro letras. El coro entra directo, sin escribir la clave.</p></div></div></li>
<li><div class="vis"><div class="seg" aria-hidden="true"><i class="on">Letra</i><i>Acordes</i></div><div class="cl">G          C        D7     G</div><div class="bar"></div><div class="cl">Em         Am       D      G</div><div class="bar s"></div><div class="tono" aria-hidden="true"><i>− Tono</i><i>Original</i><i>+ Tono</i></div></div><div class="st"><span>3</span><div><h3>Canta o toca</h3><p>Solo la letra para quien canta; acordes y cambio de tono para quien toca.</p></div></div></li>
</ol></div></section>
<section class="lp-cantos" id="cantos" aria-labelledby="cantt"><div class="lw">
<div class="lc-head"><div><h2 id="cantt">Cantos</h2><p class="lc-tot"><b data-n="total" data-base="{len(SONGS)}">{fmtn(len(SONGS))}</b><span><strong>cantos para la misa</strong><small>de {NLIB} cancioneros, con letra y acordes</small></span></p></div><a class="lc-all" href="/cantos">Ver todos los títulos</a></div>
<div class="lc-grid"><div class="lc-col"><h3>Por tiempo y fiesta</h3><ul class="lc-cards" id="lc-ti">{LC_TI}</ul><a class="lc-more" href="/cantos#tiempos">Todos los tiempos y fiestas</a></div>
<div class="lc-col"><h3>Por momento de la misa</h3><ul class="lc-cards m">{LC_MO}</ul><a class="lc-more" href="/cantos#momentos">Todos los momentos</a></div></div>
<ul class="lp-feats">{FEATS}</ul></div></section>
<section class="lp-access"><div class="lw">{LOGIN_LP}{REQ_LP}</div></section>
</main>{FOOT}<script src="/pub.js"></script></body></html>''')
write('inicio.html', HOME)

# ---------- privacidad y términos (Estándar 02 §12, LOPDP) ----------
LEGAL_P = '''<main class="w legal"><h1>Privacidad</h1><p class="lead">Qué datos usa el Cancionero litúrgico, para qué y cómo pedir que se borren. Última actualización: 3 de diciembre de 2026.</p>
<h2>Quién es responsable</h2><p>El Cancionero litúrgico es un proyecto en Yachay Deep Labs, de Yachay Deep (Cayambe, Ecuador). Para cualquier consulta sobre tus datos escribe a <a href="mailto:cvasconezp@yachaydeep.com">cvasconezp@yachaydeep.com</a>.</p>
<h2>Qué guardamos y para qué</h2>
<ul>
<li><b>Una cookie de acceso</b> (<code>cl_acceso</code>). Recuerda que ya escribiste la clave del coro, para no pedírtela cada vez. No contiene tu nombre ni te identifica. Dura un año o hasta que tocas «Salir».</li>
<li><b>Datos en tu propio celular o computador</b>: favoritos, misas que armas, tono y tamaño de letra, cantos marcados como cantados. Se quedan en tu dispositivo y no los recibimos.</li>
<li><b>Misas compartidas</b>: cuando compartes una misa con código o QR guardamos la fecha y la lista de cantos, sin datos personales, durante un año, para que el código funcione.</li>
<li><b>Cuenta para preparar misas</b> (solo si entras con Google): tu correo, tu nombre, el enlace a tu foto de perfil de Google, la comunidad y la forma de participar que indicas al pedir el permiso, y las misas que guardas. Sirve para darte el permiso de preparar misas y mostrarte tus misas en cualquier dispositivo. Puedes borrar tu cuenta y todo lo asociado desde <a href="/cuenta">Mi cuenta</a> o escribiéndonos.</li>
<li><b>Propuestas</b> (solo si entras con Google y envías alguna): la corrección, el video o el canto que propones, la nota que agregas y si se aprobó o no. Sirven para que la administración revise el cambio; lo aprobado pasa al cancionero de todos sin tu nombre.</li><li><b>Videos elegidos por quien prepara las misas</b>: guardamos qué video de YouTube corresponde a cada canto.</li>
<li><b>Estadísticas de uso</b>: usamos Vercel Web Analytics, que no usa cookies ni te identifica. Vemos datos agregados como páginas visitadas, país, tipo de dispositivo y acciones como abrir un canto o compartir una misa, para saber qué mejorar.</li>
</ul>
<h2>Lo que no hacemos</h2><p>Fuera de la cuenta para preparar misas, no pedimos ni guardamos nombres, correos, teléfonos ni cédulas. No vendemos ni cedemos datos. No usamos publicidad.</p>
<h2>Servicios de terceros</h2>
<ul>
<li><b>Vercel</b> (Estados Unidos) aloja la app y guarda las misas compartidas y los videos elegidos.</li>
<li><b>Railway</b> (Estados Unidos) aloja el servicio de cuentas y su base de datos.</li>
<li><b>Google</b>: si eliges «Entrar con Google», Google nos confirma tu correo y tu nombre; no recibimos tu contraseña.</li>
<li><b>Google Fonts</b> entrega los tipos de letra; Google recibe la dirección IP de tu conexión al descargarlos.</li>
<li><b>YouTube</b>: solo si tocas «Escuchar aquí». Usamos su modo de privacidad mejorada; desde ese momento rige la política de Google.</li>
<li><b>WhatsApp</b>: solo si nos escribes al contacto del pie de página; lo usamos para responderte, y rige la política de WhatsApp.</li>
</ul>
<h2>Tus derechos</h2><p>Según la Ley Orgánica de Protección de Datos Personales del Ecuador puedes pedir acceso, rectificación, eliminación, oposición o portabilidad de tus datos escribiendo al correo de arriba. Para borrar lo que está en tu dispositivo, toca «Salir» en los ajustes de la app o borra los datos del sitio en tu navegador.</p>
<h2>Cambios</h2><p>Si cambia lo que hacemos con los datos, actualizaremos esta página y su fecha.</p></main>'''
LEGAL_T = '''<main class="w legal"><h1>Términos de uso</h1><p class="lead">Las reglas para usar el Cancionero litúrgico. Última actualización: 3 de diciembre de 2026.</p>
<h2>Qué es</h2><p>Un cancionero digital de cantos de misa con letra y acordes, ordenado por tiempo litúrgico y momento de la misa, para coros, músicos y comunidades. Es un proyecto en Yachay Deep Labs: puede cambiar, mejorar o tener errores mientras se desarrolla.</p>
<h2>Acceso con clave</h2><p>Las letras y los acordes se ven con una clave que entrega quien prepara la misa o Yachay Deep. La clave es para tu comunidad: no la publiques en redes ni en sitios abiertos. Podemos cambiarla si se difunde.</p>
<h2>Letras, música y autores</h2><p>Los cantos pertenecen a sus autores y editoriales. Aquí se reúnen, a partir de cancioneros parroquiales y salesianos, para el uso litúrgico y comunitario sin fines de lucro. Si eres autor o representas a un autor y quieres corregir o retirar un canto, escríbenos a <a href="mailto:cvasconezp@yachaydeep.com">cvasconezp@yachaydeep.com</a> y lo atenderemos.</p>
<h2>Uso aceptable</h2><ul><li>Usa el cancionero para preparar y animar celebraciones, ensayos y encuentros.</li><li>No copies el contenido para venderlo ni para publicarlo como si fuera tuyo.</li><li>No intentes acceder a partes de la app que requieren otra clave.</li></ul>
<h2>Acordes y contenido</h2><p>Algunos acordes se completaron con los de la estrofa de igual melodía; esos cantos lo indican. Revísalos al tocar. Los videos enlazados son de YouTube y de sus autores.</p>
<h2>Responsabilidad</h2><p>La app se ofrece tal como está, sin garantía de disponibilidad continua. Hacemos lo posible por mantenerla funcionando y corregir errores pronto.</p>
<h2>Ley aplicable</h2><p>Estos términos se rigen por las leyes del Ecuador.</p><p>Consulta también la <a href="/privacidad">política de privacidad</a>.</p></main>'''
CUENTA = (head('Mi cuenta | Cancionero litúrgico', 'Entra con Google para pedir el permiso de preparar misas en el Cancionero litúrgico.', '/cuenta', robots='noindex,nofollow')
          + '<main class="w cu"><h1>Mi cuenta</h1><div id="cu" aria-live="polite"><p class="sm">Abriendo tu cuenta…</p></div></main>' + FOOT + '<script src="/pub.js"></script><script src="/cuenta.js"></script></body></html>')
write('cuenta.html', CUENTA)
write('privacidad.html', head('Privacidad | Cancionero litúrgico', 'Qué datos usa el Cancionero litúrgico, para qué y cómo pedir que se borren.', '/privacidad') + LEGAL_P + FOOT + '</body></html>')
write('terminos.html', head('Términos de uso | Cancionero litúrgico', 'Reglas para usar el Cancionero litúrgico: acceso con clave, derechos de autor y uso aceptable.', '/terminos') + LEGAL_T + FOOT + '</body></html>')

# ---------- sitemap y robots ----------
urls = ['/', '/cantos', '/calendario-liturgico', '/privacidad', '/terminos'] + [f'/cantos/{s}' for s, *_ in made]
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{SITE}{u}</loc><lastmod>{TODAY.isoformat()}</lastmod></url>\n' for u in urls) + '</urlset>\n')
write('robots.txt', f'User-agent: *\nAllow: /\nDisallow: /data/\nDisallow: /entrar\nDisallow: /misa\nDisallow: /cuenta\n\nSitemap: {SITE}/sitemap.xml\n')
print('páginas de cantos:', len(made), '| urls en sitemap:', len(urls))
