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
    items = [('/', 'Inicio'), ('/cantos', 'Cantos'), ('/calendario-liturgico', 'Calendario')]
    cur = lambda u: (path == u) or (u == '/cantos' and path.startswith('/cantos'))
    return ''.join(f'<a href="{u}"' + (' aria-current="page"' if cur(u) else '') + f'>{t}</a>' for u, t in items) + '<a class="enter" href="/entrar">Entrar</a>'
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
<header class="ph"><div class="w"><a class="brand" href="/"><img src="/icons/icon.svg" alt="" width="32" height="32"><span>Cancionero litúrgico<small class="endo">en Yachay Deep Labs</small></span></a><nav aria-label="Principal">{nav(path)}</nav></div></header>'''

# Endoso de incubación (Marca v1.2 §4.1): siempre «en Yachay Deep Labs», nunca «Hecho por»
ENDORSE = 'Cancionero litúrgico · en <a href="https://www.yachaydeep.com/">Yachay Deep Labs</a>'
FOOT = '''<footer class="pf"><div class="w"><p>'''+ENDORSE+'''. Cayambe, Ecuador.</p><p class="sm"><a href="/privacidad">Privacidad</a> y <a href="/terminos">términos de uso</a></p><p class="sm">Las letras pertenecen a sus autores. El cancionero completo, con letras y acordes, es para uso de coros y comunidades con su clave de acceso.</p></div></footer>'''

REQ = f'''<section class="card" id="solicitar"><h2>¿No tienes la clave?</h2><p>Pídela a quien coordina tu coro, o escríbenos por WhatsApp contándonos de qué comunidad eres.</p>
<form id="reqf" class="req"><label>Tu nombre<input name="n" required autocomplete="name"></label><label>Parroquia, colegio o comunidad<input name="c" required></label>
<fieldset><legend>En el coro</legend><label class="r"><input type="radio" name="r" value="canto" checked> Canto</label><label class="r"><input type="radio" name="r" value="toco un instrumento"> Toco un instrumento</label><label class="r"><input type="radio" name="r" value="coordino el coro"> Coordino</label></fieldset>
<button class="btn">Pedir la clave por WhatsApp</button><p class="sm">Se abrirá WhatsApp con tu mensaje listo para enviar.</p></form>
<script>document.getElementById('reqf').addEventListener('submit',function(ev){{ev.preventDefault();var f=ev.target;var t='Hola, quisiera la clave del Cancionero litúrgico. Soy '+f.n.value.trim()+', de '+f.c.value.trim()+'. En el coro '+f.r.value+'.';try{{window.va('event',{{name:'Clave solicitada',data:{{rol:f.r.value}}}})}}catch(e){{}}window.open('https://wa.me/{WA}?text='+encodeURIComponent(t),'_blank','noopener')}});</script></section>'''

LOGIN = '''<section class="card" id="entrar"><h2 id="lt">¿Eres del coro?</h2><p id="ld">Escribe la clave para ver las letras, los acordes y armar la misa.</p>
<form method="post" action="/entrar" class="req"><label for="pc">Clave del coro</label><div class="pw"><input id="pc" name="clave" type="password" autocomplete="current-password" autocapitalize="none" required><button type="button" class="eye" data-eye="pc" aria-label="Mostrar la clave" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div><input type="hidden" name="next" id="nx" value="/"><button class="btn pri">Entrar</button></form><script>document.querySelectorAll('[data-eye]').forEach(function(b){b.addEventListener('click',function(){var i=document.getElementById(b.getAttribute('data-eye'));var s=i.type==='password';i.type=s?'text':'password';b.setAttribute('aria-pressed',s);b.setAttribute('aria-label',s?'Ocultar la clave':'Mostrar la clave');i.focus()})})</script></section>'''

def fmtn(n): return f'{n:,}'.replace(',', '.')
N_TXT = f'más de {fmtn(len(SONGS)//50*50)}'
NUMW={2:'dos',3:'tres',4:'cuatro',5:'cinco',6:'seis',7:'siete',8:'ocho'}
NLIB=NUMW.get(len({s['lib'] for s in SONGS if s.get('b') and s['lib']!='Catálogo inicial'}),'varios')
def promo(href='#solicitar'):
    return f'<aside class="promo"><p><b>Solicita la clave y accede a {N_TXT} cantos</b> con letra, acordes y cambio de tono, listos para armar la misa con tu coro.</p><a class="btn pri" href="{href}">Solicitar la clave</a></aside>'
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

idx = '<h2>Por tiempo litúrgico y fiestas</h2><ul class="tiles">' + ''.join(f'<li><a href="/cantos/{s}">{e(t)}<small>{n} cantos</small></a></li>' for s, t, n, k in made if k == 'ti') + '</ul>'
idx += '<h2>Por momento de la misa</h2><ul class="tiles">' + ''.join(f'<li><a href="/cantos/{s}">{e(t)}<small>{n} cantos</small></a></li>' for s, t, n, k in made if k == 'mo') + '</ul>'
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
tiles = ''.join(f'<li><a href="/cantos/{s}">{e(t)}<small>{n} cantos</small></a></li>' for s, t, n, k in made if k == 'ti')
ldh = {'@context':'https://schema.org','@graph':[
  {'@type':'WebSite','name':'Cancionero litúrgico','url':SITE+'/','inLanguage':'es'},
  {'@type':'WebApplication','name':'Cancionero litúrgico','url':SITE+'/','applicationCategory':'MusicApplication','operatingSystem':'Web, Android, iOS','inLanguage':'es','description':'Cantos de misa con letra y acordes, ordenados por tiempo litúrgico y momento de la misa, para coros y músicos.','creator':{'@type':'Organization','name':'Yachay Deep','url':'https://www.yachaydeep.com/'},'offers':{'@type':'Offer','price':'0','priceCurrency':'USD'}}]}
write('inicio.html', head(DEFAULT_TITLE, DEFAULT_DESC, '/', ldh) + f'''<main>
<div class="banner" id="shared" hidden><div class="w"><b id="sharedt">Te compartieron los cantos de una misa</b><span>Escribe la clave del coro para verlos.</span></div></div>
<section class="hero"><div class="w"><h1>Cancionero litúrgico</h1><p class="lead">Cantos de misa con letra y acordes, ordenados por tiempo litúrgico y momento de la misa. Para coros y músicos de parroquias, colegios y comunidades salesianas.</p>
<p class="cta"><a class="btn pri" href="#entrar">Entrar con la clave</a><a class="btn" href="/cantos">Ver los cantos</a></p>
<form class="codef" action="/m" method="get" id="codigo"><label for="cm">¿Te pasaron un código de misa?</label><div><input id="cm" name="c" maxlength="7" placeholder="Ej. K7M2" autocapitalize="characters" autocomplete="off" spellcheck="false" required><button class="btn">Abrir</button></div></form>{promo()}
<div class="today" id="hoy"><span>Hoy</span><b id="hoyt">Calculando el tiempo litúrgico…</b><small id="hoys"></small><a href="/calendario-liturgico">Ver el calendario litúrgico</a></div></div></section>
<div class="w">
<section><h2>Lo que puedes hacer</h2><ul class="feats">
<li><b>Encontrar el canto en segundos</b>Busca por título, número del cancionero o una frase de la letra.</li>
<li><b>Armar la misa y compartirla</b>Elige un canto para cada momento y envía el enlace por WhatsApp: todos ven la letra en orden.</li>
<li><b>Tocar en tu tono</b>Sube o baja el tono y los acordes cambian solos. Muestra solo la letra para quien canta.</li>
<li><b>Usarlo sin señal</b>Una vez abierto, funciona aunque no haya internet en la iglesia. Se instala en la pantalla de inicio.</li></ul></section>
<section><h2>Cantos por tiempo litúrgico</h2><ul class="tiles">{tiles}</ul><p><a href="/cantos">Ver también por momento de la misa</a></p></section>
{LOGIN}{REQ}</div></main>{FOOT}<script src="/pub.js"></script></body></html>''')

# ---------- privacidad y términos (Estándar 02 §12, LOPDP) ----------
LEGAL_P = '''<main class="w legal"><h1>Privacidad</h1><p class="lead">Qué datos usa el Cancionero litúrgico, para qué y cómo pedir que se borren. Última actualización: 3 de diciembre de 2026.</p>
<h2>Quién es responsable</h2><p>El Cancionero litúrgico es un proyecto en Yachay Deep Labs, de Yachay Deep (Cayambe, Ecuador). Para cualquier consulta sobre tus datos escribe a <a href="mailto:cvasconezp@yachaydeep.com">cvasconezp@yachaydeep.com</a>.</p>
<h2>Qué guardamos y para qué</h2>
<ul>
<li><b>Una cookie de acceso</b> (<code>cl_acceso</code>). Recuerda que ya escribiste la clave del coro, para no pedírtela cada vez. No contiene tu nombre ni te identifica. Dura un año o hasta que tocas «Salir».</li>
<li><b>Datos en tu propio celular o computador</b>: favoritos, misas que armas, tono y tamaño de letra, cantos marcados como cantados. Se quedan en tu dispositivo y no los recibimos.</li>
<li><b>Misas compartidas</b>: cuando compartes una misa con código o QR guardamos la fecha y la lista de cantos, sin datos personales, durante un año, para que el código funcione.</li>
<li><b>Videos elegidos por la coordinación</b>: guardamos qué video de YouTube corresponde a cada canto.</li>
<li><b>Estadísticas de uso</b>: usamos Vercel Web Analytics, que no usa cookies ni te identifica. Vemos datos agregados como páginas visitadas, país, tipo de dispositivo y acciones como abrir un canto o compartir una misa, para saber qué mejorar.</li>
</ul>
<h2>Lo que no hacemos</h2><p>No pedimos ni guardamos nombres, correos, teléfonos ni cédulas. No vendemos ni cedemos datos. No usamos publicidad.</p>
<h2>Servicios de terceros</h2>
<ul>
<li><b>Vercel</b> (Estados Unidos) aloja la app y guarda las misas compartidas y los videos elegidos.</li>
<li><b>Google Fonts</b> entrega los tipos de letra; Google recibe la dirección IP de tu conexión al descargarlos.</li>
<li><b>YouTube</b>: solo si tocas «Escuchar aquí». Usamos su modo de privacidad mejorada; desde ese momento rige la política de Google.</li>
<li><b>WhatsApp</b>: el formulario «Pedir la clave» no envía nada a nuestros servidores. Abre WhatsApp con tu mensaje listo; lo que envíes por ahí lo recibimos solo para responderte, y rige la política de WhatsApp.</li>
</ul>
<h2>Tus derechos</h2><p>Según la Ley Orgánica de Protección de Datos Personales del Ecuador puedes pedir acceso, rectificación, eliminación, oposición o portabilidad de tus datos escribiendo al correo de arriba. Para borrar lo que está en tu dispositivo, toca «Salir» en los ajustes de la app o borra los datos del sitio en tu navegador.</p>
<h2>Cambios</h2><p>Si cambia lo que hacemos con los datos, actualizaremos esta página y su fecha.</p></main>'''
LEGAL_T = '''<main class="w legal"><h1>Términos de uso</h1><p class="lead">Las reglas para usar el Cancionero litúrgico. Última actualización: 3 de diciembre de 2026.</p>
<h2>Qué es</h2><p>Un cancionero digital de cantos de misa con letra y acordes, ordenado por tiempo litúrgico y momento de la misa, para coros, músicos y comunidades. Es un proyecto en Yachay Deep Labs: puede cambiar, mejorar o tener errores mientras se desarrolla.</p>
<h2>Acceso con clave</h2><p>Las letras y los acordes se ven con una clave que entrega quien coordina el coro o Yachay Deep. La clave es para tu comunidad: no la publiques en redes ni en sitios abiertos. Podemos cambiarla si se difunde.</p>
<h2>Letras, música y autores</h2><p>Los cantos pertenecen a sus autores y editoriales. Aquí se reúnen, a partir de cancioneros parroquiales y salesianos, para el uso litúrgico y comunitario sin fines de lucro. Si eres autor o representas a un autor y quieres corregir o retirar un canto, escríbenos a <a href="mailto:cvasconezp@yachaydeep.com">cvasconezp@yachaydeep.com</a> y lo atenderemos.</p>
<h2>Uso aceptable</h2><ul><li>Usa el cancionero para preparar y animar celebraciones, ensayos y encuentros.</li><li>No copies el contenido para venderlo ni para publicarlo como si fuera tuyo.</li><li>No intentes acceder a partes de la app que requieren otra clave.</li></ul>
<h2>Acordes y contenido</h2><p>Algunos acordes se completaron con los de la estrofa de igual melodía; esos cantos lo indican. Revísalos al tocar. Los videos enlazados son de YouTube y de sus autores.</p>
<h2>Responsabilidad</h2><p>La app se ofrece tal como está, sin garantía de disponibilidad continua. Hacemos lo posible por mantenerla funcionando y corregir errores pronto.</p>
<h2>Ley aplicable</h2><p>Estos términos se rigen por las leyes del Ecuador.</p><p>Consulta también la <a href="/privacidad">política de privacidad</a>.</p></main>'''
write('privacidad.html', head('Privacidad | Cancionero litúrgico', 'Qué datos usa el Cancionero litúrgico, para qué y cómo pedir que se borren.', '/privacidad') + LEGAL_P + FOOT + '</body></html>')
write('terminos.html', head('Términos de uso | Cancionero litúrgico', 'Reglas para usar el Cancionero litúrgico: acceso con clave, derechos de autor y uso aceptable.', '/terminos') + LEGAL_T + FOOT + '</body></html>')

# ---------- sitemap y robots ----------
urls = ['/', '/cantos', '/calendario-liturgico', '/privacidad', '/terminos'] + [f'/cantos/{s}' for s, *_ in made]
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{SITE}{u}</loc><lastmod>{TODAY.isoformat()}</lastmod></url>\n' for u in urls) + '</urlset>\n')
write('robots.txt', f'User-agent: *\nAllow: /\nDisallow: /data/\nDisallow: /entrar\nDisallow: /misa\n\nSitemap: {SITE}/sitemap.xml\n')
print('páginas de cantos:', len(made), '| urls en sitemap:', len(urls))
