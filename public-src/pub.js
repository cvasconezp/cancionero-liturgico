/* Tiempo litúrgico de hoy y acceso desde enlaces compartidos (páginas públicas) */
(function(){'use strict';
/* Encabezado: «Cancionero» entra a la app sin iniciar sesión; el ícono inicia sesión con Google y, con sesión,
   es tu foto, que abre el mismo menú que en el cancionero. Mi cuenta (cuenta.js) usa window.clCabecera. */
var ROLN = { coro: 'Sin permiso para preparar misas', coordinador: 'Prepara misas', admin: 'Administración' };
var MI = {
  cuenta: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  misas: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  fav: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  canc: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M9 7h6"/>',
  adm: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  out: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5"/><path d="M5 12h11"/>'
};
function ico(d) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
function escH(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var cmCerrar = null;
function menuCuenta(a, u) {
  if (cmCerrar) { cmCerrar(); return; }
  var r = a.getBoundingClientRect(), m = document.createElement('div'), prep = u.rol === 'coordinador' || u.rol === 'admin';
  var foto = /^https:\/\/lh3\.googleusercontent\.com\//.test(u.foto || '') ? '<img class="cm-img" src="' + escH(u.foto) + '" alt="" referrerpolicy="no-referrer">' : '<span class="cm-ini">' + escH(((u.nombre || u.email || '?').trim()[0] || '?').toUpperCase()) + '</span>';
  m.className = 'cmenu'; m.setAttribute('role', 'menu'); m.setAttribute('aria-label', 'Tu cuenta');
  m.style.top = Math.round(r.bottom + 8) + 'px'; m.style.right = Math.max(8, Math.round(innerWidth - r.right)) + 'px';
  m.innerHTML = '<div class="cm-h">' + foto + '<div><b>' + escH(u.nombre || u.email) + '</b><span>' + escH(u.email) + '</span><small>' + escH(ROLN[u.rol] || '') + '</small></div></div>' +
    '<a role="menuitem" href="/cuenta">' + ico(MI.cuenta) + 'Mi cuenta</a>' +
    '<a role="menuitem" href="/#canciones" data-cm="canc">' + ico(MI.canc) + 'Abrir el cancionero</a>' +
    (prep ? '<a role="menuitem" href="/#misa">' + ico(MI.misas) + 'Mis celebraciones</a>' : '') +
    '<a role="menuitem" href="/#canciones" data-cm="fav">' + ico(MI.fav) + 'Mis favoritas</a>' +
    (u.rol === 'admin' ? '<a role="menuitem" href="/cuenta#admin" data-cm="adm">' + ico(MI.adm) + 'Administración</a>' : '') +
    '<button type="button" role="menuitem" data-cm="out">' + ico(MI.out) + 'Salir</button>';
  document.body.appendChild(m); a.setAttribute('aria-expanded', 'true');
  var its = [].slice.call(m.querySelectorAll('[role=menuitem]')); its[0].focus();
  var off = function (e) { if (!m.isConnected) { document.removeEventListener('pointerdown', off, true); return; } if (!m.contains(e.target) && !a.contains(e.target) && cmCerrar) cmCerrar(); };
  var key = function (e) { var i = its.indexOf(document.activeElement); if (e.key === 'Escape') { cmCerrar(); a.focus(); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); its[(i + (e.key === 'ArrowDown' ? 1 : -1) + its.length) % its.length].focus(); } else if (e.key === 'Tab') cmCerrar(); };
  cmCerrar = function () { m.remove(); a.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', off, true); document.removeEventListener('keydown', key, true); window.removeEventListener('resize', cmCerrar); cmCerrar = null; };
  setTimeout(function () { if (m.isConnected) document.addEventListener('pointerdown', off, true); }, 0);
  document.addEventListener('keydown', key, true); window.addEventListener('resize', cmCerrar);
  m.querySelector('[data-cm="fav"]').addEventListener('click', function () { try { var f = JSON.parse(localStorage.getItem('cl2-f') || '{}'); f.fav = true; localStorage.setItem('cl2-f', JSON.stringify(f)); } catch (e) {} });
  var adm = m.querySelector('[data-cm="adm"]'); if (adm && location.pathname === '/cuenta') adm.addEventListener('click', function (e) { e.preventDefault(); cmCerrar(); var x = document.querySelector('.cu-adm'); if (x) x.scrollIntoView({ behavior: 'smooth' }); });
  m.querySelector('[data-cm="out"]').addEventListener('click', function () {
    cmCerrar();
    fetch('/api/auth/salir', { method: 'POST', credentials: 'same-origin' }).catch(function () {}).then(function () { try { localStorage.removeItem('cl2-cuenta'); } catch (e) {} location.reload(); });
  });
}
function cabeceraCuenta(u) {
  var a = document.querySelector('.ph a.login'); if (!a) return;
  if (!a.dataset.ico) a.dataset.ico = a.innerHTML;
  if (!u) { a.classList.remove('av'); a.href = '/api/auth/google/inicio?next=/cuenta'; a.title = 'Iniciar sesión'; a.setAttribute('aria-label', 'Iniciar sesión con Google'); a.removeAttribute('aria-haspopup'); a.innerHTML = a.dataset.ico; a.onclick = null; return; }
  a.classList.add('av'); a.href = '/cuenta'; a.title = 'Tu cuenta'; a.setAttribute('aria-label', 'Menú de tu cuenta (' + (u.email || '') + ')'); a.setAttribute('aria-haspopup', 'menu'); a.setAttribute('aria-expanded', 'false');
  a.textContent = ((u.nombre || u.email || '?').trim()[0] || '?').toUpperCase();
  if (/^https:\/\/lh3\.googleusercontent\.com\//.test(u.foto || '')) { var im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.onload = function () { a.textContent = ''; a.appendChild(im); }; im.src = u.foto; }
  a.onclick = function (e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); menuCuenta(a, u); };
}
window.clCabecera = cabeceraCuenta;
function cuentaPublica() {
  var o = { credentials: 'same-origin', cache: 'no-store' };
  return fetch('/api/yo', o).then(function (r) {
    if (r.status !== 401) return r;
    return fetch('/api/auth/refrescar', { method: 'POST', credentials: 'same-origin' }).then(function (rr) { return rr.ok ? fetch('/api/yo', o) : rr; });
  }).then(function (r) { return r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : null; }).catch(function () { return null; });
}
try { if (localStorage.getItem('cl2-cuenta') && !document.getElementById('cu')) cuentaPublica().then(function (u) { if (u) cabeceraCuenta(u); else localStorage.removeItem('cl2-cuenta'); }); } catch (e) {}
// «Entrar» abre la hoja «¿Cómo entras?»: clave del coro o Google
var dlg=document.getElementById('dlg-entrar');
if(dlg&&dlg.showModal){
  var abrir=function(){var nx=document.getElementById('nx'),dn=document.getElementById('dnx');if(nx&&dn)dn.value=nx.value;dlg.showModal();var k=document.getElementById('dk');if(k&&!('ontouchstart' in window))k.focus()};
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href="/entrar"],a[href="#entrar"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey)return;
    e.preventDefault();
    if(a.getAttribute('href')==='#entrar'){abrir();return}
    // «Cancionero»: si este celular ya tiene acceso (clave, QR o cuenta), directo a la app
    fetch('/rol',{credentials:'same-origin',cache:'no-store'}).then(function(r){if(r.ok)location.href='/#canciones';else abrir()}).catch(abrir)});
  dlg.querySelector('[data-dlgx]').addEventListener('click',function(){dlg.close()});
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
}


const D=(y,m,d)=>new Date(y,m-1,d);
const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const dd=(a,b)=>Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/864e5);
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),x=h+l-7*m+114;return D(y,Math.floor(x/31),(x%31)+1)}
function advent(y){const x=D(y,12,25),w=x.getDay();return add(x,-(w===0?7:w)-21)}
function epiphany(y){const j=D(y,1,2);return add(j,(7-j.getDay())%7)}
function baptism(y){const e=epiphany(y);return e.getDate()>=7?add(e,1):add(e,7)}
function periods(L){const a0=advent(L-1),E=easter(L),a1=advent(L),b=baptism(L),ash=add(E,-46);return {a0,a1,E,ash,b,list:[
{k:'adv',from:a0,to:D(L-1,12,24)},{k:'nav',from:D(L-1,12,25),to:b},{k:'ord1',from:add(b,1),to:add(ash,-1)},{k:'cua',from:ash,to:add(E,-8)},{k:'ss',from:add(E,-7),to:add(E,-1)},{k:'pas',from:E,to:add(E,49)},{k:'ord2',from:add(E,50),to:add(a1,-1)}]}}
function lit(t){const y=t.getFullYear(),L=dd(advent(y),t)>=0?y+1:y,P=periods(L);const p=P.list.find(p=>dd(p.from,t)>=0&&dd(t,p.to)>=0);const k=p.k,key=k.slice(0,3)==='ord'?'ord':k,sun=t.getDay()===0;let w='',col='verde';
if(k==='adv'){const n=Math.floor(dd(P.a0,t)/7)+1;w=n+'.ª semana de Adviento';col=(sun&&n===3)?'rosa':'morado'}
else if(k==='nav'){w='Tiempo de Navidad';col='blanco'}
else if(k==='ord1'){const r=P.b.getDay()===1?add(P.b,-1):P.b;w=(Math.floor(dd(r,t)/7)+1)+'.ª semana del Tiempo Ordinario'}
else if(k==='cua'){const fs=add(P.ash,4);col='morado';if(dd(fs,t)<0){w=dd(P.ash,t)===0?'Miércoles de Ceniza':'Días después de Ceniza'}else{const n=Math.floor(dd(fs,t)/7)+1;w=n+'.ª semana de Cuaresma';if(sun&&n===4)col='rosa'}}
else if(k==='ss'){const x=dd(t,P.E);w=x===7?'Domingo de Ramos':x<=3?'Triduo Pascual':'Semana Santa';col=(x===7||x===2)?'rojo':(x===3||x===1)?'blanco':'morado'}
else if(k==='pas'){const x=dd(P.E,t),n=Math.floor(x/7)+1;w=x===0?'Domingo de Resurrección':x===49?'Pentecostés':n===1?'Octava de Pascua':n+'.ª semana de Pascua';col=x===49?'rojo':'blanco'}
else{const n=34-Math.floor(dd(t,add(P.a1,-1))/7);if(n===34&&sun){w='Jesucristo, Rey del Universo';col='blanco'}else w=n+'.ª semana del Tiempo Ordinario'}
return {k,key,w,col,L,cycle:'CAB'[L%3],par:L%2?'I':'II',P}}

const COL={morado:['#6a3d9a','Morado'],rosa:['#c8558c','Rosa (o morado)'],blanco:['#9a7412','Blanco o dorado'],verde:['#2f7d4a','Verde'],rojo:['#b3261e','Rojo']};
const PNAME={adv:'Adviento',nav:'Navidad',ord1:'Tiempo Ordinario (1.ª parte)',cua:'Cuaresma',ss:'Semana Santa',pas:'Pascua',ord2:'Tiempo Ordinario (2.ª parte)'};
const PCOL={adv:'morado',nav:'blanco',ord1:'verde',cua:'morado',ss:'rojo',pas:'blanco',ord2:'verde'};
const INFO={
adv:['Empieza cuatro domingos antes de Navidad (entre el 27 de noviembre y el 3 de diciembre) y termina el 24 de diciembre.','Tiempo de espera y preparación para la llegada de Jesús. Con él empieza el año litúrgico. El tercer domingo (Gaudete) se puede usar rosa.','Cantos de esperanza, de preparar el camino y a María. No se canta el Gloria.'],
nav:['Del 25 de diciembre hasta el Bautismo del Señor, a inicios de enero.','Celebra el nacimiento de Jesús y su manifestación a los pueblos (Epifanía). La Novena del Niño, del 16 al 24 de diciembre, se reza al final del Adviento.','Villancicos y cantos de alegría. Vuelve el Gloria.'],
ord1:['Desde el día después del Bautismo del Señor hasta el martes antes del Miércoles de Ceniza.','Se recorre domingo a domingo la vida y la enseñanza de Jesús.','El repertorio general: alabanza, Palabra, Eucaristía y misión.'],
cua:['Cuarenta días desde el Miércoles de Ceniza (en febrero o marzo) hasta antes del Domingo de Ramos.','Camino de conversión con oración, ayuno y caridad. El cuarto domingo (Laetare) se puede usar rosa.','Cantos sobrios, de perdón y conversión. No se cantan ni el Gloria ni el Aleluya; antes del Evangelio va otra aclamación.'],
ss:['Del Domingo de Ramos al Sábado Santo. El Triduo Pascual va del Jueves Santo por la tarde hasta la Vigilia Pascual.','Se celebran la entrada en Jerusalén, la Última Cena, la Pasión y la espera junto al sepulcro. El Viernes Santo no hay misa, sino la celebración de la Pasión.','Ramos: hosannas. Jueves: caridad y Eucaristía. Viernes: la cruz, con mucha sobriedad.'],
pas:['Cincuenta días desde el Domingo de Resurrección hasta Pentecostés (de fines de marzo o abril hasta mayo o junio).','La gran fiesta de la Resurrección. Incluye la Ascensión y termina con Pentecostés, la venida del Espíritu Santo (en rojo).','Aleluyas y cantos de resurrección. En Pentecostés, cantos al Espíritu Santo.'],
ord2:['Desde el lunes después de Pentecostés hasta el sábado antes del primer domingo de Adviento.','Continúa el camino con Jesús. Termina con la solemnidad de Cristo Rey.','El repertorio general. Hacia noviembre, cantos sobre el Reino y la esperanza.']};


var MESL=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],DIA=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
var n=new Date(),T=D(n.getFullYear(),n.getMonth()+1,n.getDate()),L=lit(T),c=COL[L.col];
var ht=document.getElementById('hoyt'),hs=document.getElementById('hoys'),hb=document.getElementById('hoy');
document.documentElement.style.setProperty('--season',c[0]);var tc=document.querySelector('meta[name=theme-color]');if(tc)tc.content=c[0];
if(ht)ht.textContent=L.w;if(hs)hs.textContent='Color '+c[1].toLowerCase()+'. Domingos: ciclo '+L.cycle+'.';if(hb)hb.style.borderLeftColor=c[0];
// rueda del año litúrgico de la portada, con la fecha de este celular
var rg=document.getElementById('ringg'),rm=document.getElementById('ringm');
if(rg&&rm){var P=L.P,RC={adv:'#6a3d9a',nav:'#c9971c',ord1:'#2f7d4a',cua:'#7e57a8',ss:'#b3261e',pas:'#d9a520',ord2:'#2f7d4a'},tot=dd(P.a0,P.a1),C=2*Math.PI*150,off=0,h='';
 P.list.forEach(function(p){var ln=(dd(p.from,p.to)+1)/tot*C;h+='<circle cx="180" cy="180" r="150" fill="none" stroke="'+RC[p.k]+'" stroke-width="34" stroke-dasharray="'+Math.max(1,ln-3).toFixed(1)+' '+C.toFixed(1)+'" stroke-dashoffset="'+(-off).toFixed(1)+'"/>';off+=ln});
 rg.innerHTML=h;var an=dd(P.a0,T)/tot*2*Math.PI;rm.setAttribute('cx',(180+150*Math.sin(an)).toFixed(1));rm.setAttribute('cy',(180-150*Math.cos(an)).toFixed(1));
 if(hs)hs.textContent='Ciclo '+L.cycle+' · color '+c[1].toLowerCase()}
var lc=document.getElementById('lc-ti');
if(lc){var CI=['adv','nav','ord1','cua','ss','pas','ord2'],ix=CI.indexOf(L.k),tr=[0,1,2].map(function(j){return CI[(ix+j)%7].replace(/[12]$/,'')});
 lc.querySelectorAll('li').forEach(function(li){var k=li.getAttribute('data-t');li.hidden=tr.indexOf(k)<0;li.querySelector('a').classList.toggle('now',k===tr[0])});
 tr.forEach(function(k){var li=lc.querySelector('[data-t="'+k+'"]');if(li)lc.appendChild(li)})}
if(document.querySelector('[data-n]'))fetch('/api/publico/resumen',{credentials:'same-origin'}).then(function(r){return r.ok&&/json/.test(r.headers.get('content-type')||'')?r.json():null}).then(function(j){if(!j)return;
 document.querySelectorAll('[data-n]').forEach(function(el){var p=el.getAttribute('data-n').split(':'),x=p[0]==='total'?j.total:((p[0]==='t'?j.ti:j.mo)||{})[p[1]];if(x>0)el.textContent=(+el.getAttribute('data-base')+x).toLocaleString('es-EC')})}).catch(function(){});
var shared=location.pathname==='/misa'||/^#[mn]=/.test(location.hash);
var next=shared?location.pathname+location.search+location.hash:'/#canciones';
document.querySelectorAll('input[name=next]').forEach(function(i){i.value=next});
if(shared){var b=document.getElementById('shared');var f=(new URLSearchParams(location.search).get('f'))||((/^#m=(\d{4}-\d\d-\d\d)/.exec(location.hash)||[])[1]);var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(f||'');
 if(b){b.hidden=false;if(m){var d=D(+m[1],+m[2],+m[3]);document.getElementById('sharedt').textContent=(/^#n=/.test(location.hash)?'Te compartieron los cantos de una novena, día del ':'Te compartieron los cantos de la misa del ')+DIA[d.getDay()]+' '+d.getDate()+' de '+MESL[d.getMonth()]}}
 var lt=document.getElementById('lt'),ld=document.getElementById('ld');if(lt)lt.textContent='Entra para ver los cantos';if(ld)ld.textContent='Escribe la clave del coro. Solo se pide una vez en este celular.';
 var en=document.getElementById('entrar');if(en){if(b&&en.classList.contains('lp-card')){var top=document.createElement('div');top.className='lw lp-top';top.appendChild(en);b.parentNode.insertBefore(top,b.nextSibling)}else en.parentNode.insertBefore(en,en.parentNode.firstChild);var inp=en.querySelector('input[name=clave]');setTimeout(function(){en.scrollIntoView({block:'center'});if(inp&&!('ontouchstart' in window))inp.focus()},50)}}
})();
