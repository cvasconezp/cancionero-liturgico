/* Mi cuenta: entrar con Google, pedir el permiso para preparar misas y, para la administración,
   aprobar solicitudes, dar o quitar permisos y ver la bitácora. Habla con el servicio /api (Railway). */
(function () {
  'use strict';
  var root = document.getElementById('cu');
  if (!root) return;
  var LOGIN = '/api/auth/google/inicio?next=/cuenta';
  var ROL = { coro: 'Sin permiso para preparar misas', coordinador: 'Prepara misas', admin: 'Administración' };
  var FORMA = { 'coordino un coro': 'Coordina un coro', 'toco y canto solo': 'Toca y canta solo', 'otro': 'Participa de otra forma' };
  var G = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2.1 5-4.4 6.6v5.5h7.1c4.2-3.8 6.5-9.5 6.5-16.1z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.4l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7C8.1 41.1 15.5 46 24 46z"/><path fill="#FBBC05" d="M11.8 28.2c-.4-1.3-.7-2.7-.7-4.2s.3-2.9.7-4.2v-5.7H4.5C3 17.1 2 20.4 2 24s1 6.9 2.5 9.9l7.3-5.7z"/><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.5 2 8.1 6.9 4.5 14.1l7.3 5.7c1.7-5.2 6.5-9 12.2-9z"/></svg>';
  var RELOJ = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var CHECK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var FECHA = new Intl.DateTimeFormat('es-EC', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fecha(iso) { try { return FECHA.format(new Date(iso)); } catch (e) { return ''; } }
  function inicial(u) { return esc(((u.nombre || u.email || '?').trim()[0] || '?').toUpperCase()); }
  function api(p, o) {
    o = o || {}; o.credentials = 'same-origin'; o.cache = 'no-store';
    o.headers = Object.assign({ 'content-type': 'application/json' }, o.headers || {});
    return fetch('/api' + p, o);
  }
  async function detalle_(r) { try { var j = await r.json(); return j.detail || 'Algo salió mal. Inténtalo de nuevo.'; } catch (e) { return 'El servicio de cuentas no respondió. Inténtalo en unos minutos.'; } }
  async function cargarYo() {
    var r = await api('/yo');
    if (r.status === 401) {
      var rr = await api('/auth/refrescar', { method: 'POST' });
      if (!rr.ok) return null;
      r = await api('/yo');
    }
    if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) throw new Error('servicio');
    return r.json();
  }
  function marca(on) { try { if (on) localStorage.setItem('cl2-cuenta', '1'); else localStorage.removeItem('cl2-cuenta'); } catch (e) {} }

  
  /* Encabezado: lo maneja pub.js (foto y menú de la cuenta) */
  function cabeceraCuenta(u) { if (window.clCabecera) window.clCabecera(u); }

  function sinCuenta(aviso) {
    cabeceraCuenta(null);
    root.innerHTML = (aviso ? '<p class="cu-st ok" role="status">' + CHECK + '<span>' + esc(aviso) + '</span></p>' : '') +
      '<section class="card cu-in"><h2>¿Preparas los cantos de la misa?</h2>' +
      '<p>Entra con tu cuenta de Google para pedir el permiso. Con él podrás armar, guardar y compartir las misas desde cualquier celular o computador, tengas coro o cantes solo con tu guitarra.</p>' +
      '<a class="gbtn" href="' + LOGIN + '">' + G + 'Entrar con Google</a>' +
      '<p class="cu-tip"><b>¿Cantas en un coro?</b> No necesitas cuenta: entra con el QR de la misa o con la <a href="/entrar">clave del coro</a>.</p>' +
      '<p class="sm">Solo guardamos tu correo, tu nombre y tu foto de Google. <a href="/privacidad">Privacidad</a></p></section>';
  }

  function error() {
    root.innerHTML = '<section class="card"><h2>No pudimos abrir tu cuenta</h2><p>El servicio de cuentas no respondió. Revisa tu conexión y vuelve a intentarlo.</p><p><button class="btn pri" type="button" data-re>Volver a intentar</button></p></section>';
    root.querySelector('[data-re]').onclick = iniciar;
  }

  function formulario(u) {
    var s = u.solicitud;
    if (s && s.estado === 'pendiente') {
      return '<p class="cu-st wait" role="status">' + RELOJ + '<span>Tu solicitud para <b>' + esc(s.comunidad) + '</b> está pendiente de revisión. Vuelve a esta página para ver la respuesta.</span></p>';
    }
    return (s && s.estado === 'rechazada' ? '<p class="cu-st wait">' + RELOJ + '<span>Tu solicitud anterior no fue aprobada. Si crees que fue un error, envía una nueva con más detalles o escríbenos.</span></p>' : '') +
      '<section class="card cu-req"><h2>Pedir permiso para preparar misas</h2><p>Cuando lo aprobemos podrás armar, guardar y compartir las misas de tu comunidad.</p>' +
      '<form class="req" id="rq" novalidate><fieldset><legend>¿Cómo participas?</legend>' +
      '<label class="cu-op"><input type="radio" name="forma" value="coordino un coro" checked> Coordino un coro</label>' +
      '<label class="cu-op"><input type="radio" name="forma" value="toco y canto solo"> Toco y canto solo</label>' +
      '<label class="cu-op"><input type="radio" name="forma" value="otro"> De otra forma</label></fieldset>' +
      '<label for="rqc">Parroquia, colegio o comunidad</label><input id="rqc" name="comunidad" required minlength="3" maxlength="120" autocomplete="organization">' +
      '<label for="rqm">Mensaje (opcional)</label><textarea id="rqm" name="mensaje" rows="3" maxlength="500" placeholder="Ej. Toco la guitarra en la misa de 7:00 de la capilla."></textarea>' +
      '<p class="err" role="alert" hidden></p><button class="btn pri">Enviar solicitud</button></form></section>';
  }

  function conCuenta(u) {
    var prepara = u.rol === 'coordinador' || u.rol === 'admin';
    cabeceraCuenta(u);
    root.innerHTML = '<div class="cu-me">' + (/^https:\/\/lh3\.googleusercontent\.com\//.test(u.foto || '') ? '<img class="cu-av" src="' + esc(u.foto) + '" alt="" referrerpolicy="no-referrer">' : '<span class="cu-av" aria-hidden="true">' + inicial(u) + '</span>') + '<div><b>' + esc(u.nombre || u.email) + '</b><span>' + esc(u.email) + ' · ' + esc(ROL[u.rol] || u.rol) + '</span></div></div>' +
      (prepara
        ? '<p class="cu-st ok">' + CHECK + '<span>Ya puedes preparar misas. Las que guardes quedan en tu cuenta y las ves en cualquier celular o computador.</span></p><p class="cta"><a class="btn pri" href="/#misa">Armar una misa</a></p><section class="cu-mis" aria-labelledby="mist"><h2 id="mist">Tus celebraciones</h2><div id="mis"><p class="sm">Cargando…</p></div></section>'
        : formulario(u)) +
      (u.rol === 'admin' ? '<section class="cu-adm" aria-labelledby="admt"><h2 id="admt">Administración</h2><div class="cu-tabs" role="tablist" aria-label="Secciones del panel">' +
        '<button role="tab" type="button" id="tb-sol" aria-controls="admp" aria-selected="true" data-t="sol">Solicitudes</button>' +
        '<button role="tab" type="button" id="tb-pro" aria-controls="admp" aria-selected="false" tabindex="-1" data-t="pro">Propuestas</button>' +
        '<button role="tab" type="button" id="tb-per" aria-controls="admp" aria-selected="false" tabindex="-1" data-t="per">Personas</button>' +
        '<button role="tab" type="button" id="tb-bit" aria-controls="admp" aria-selected="false" tabindex="-1" data-t="bit">Bitácora</button></div>' +
        '<div id="admp" role="tabpanel" aria-labelledby="tb-sol" tabindex="0"></div></section>' : '') +
      '<section class="cu-pro" aria-labelledby="prot"><h2 id="prot">Tus propuestas</h2><div id="pro"><p class="sm">Cargando…</p></div></section>' +
      '<div class="cu-out"><button type="button" class="lnk" data-salir>Salir</button>' + (u.rol === 'admin' ? '' : '<button type="button" class="lnk danger" data-borrar>Borrar mi cuenta</button>') + '</div>';

    var f = root.querySelector('#rq');
    if (f) f.onsubmit = async function (ev) {
      ev.preventDefault();
      var e = f.querySelector('.err'), b = f.querySelector('button'), c = f.comunidad.value.trim();
      if (c.length < 3) { e.textContent = 'Escribe el nombre de tu parroquia, colegio o comunidad.'; e.hidden = false; f.comunidad.focus(); return; }
      b.disabled = true; e.hidden = true;
      var r = await api('/solicitudes', { method: 'POST', body: JSON.stringify({ comunidad: c, mensaje: f.mensaje.value.trim(), forma: f.forma.value }) });
      if (r.ok) { conCuenta(await r.json()); return; }
      e.textContent = await detalle_(r); e.hidden = false; b.disabled = false;
    };
    root.querySelector('[data-salir]').onclick = async function () {
      await api('/auth/salir', { method: 'POST' }).catch(function () {});
      marca(false); sinCuenta('Saliste de tu cuenta.');
    };
    var del = root.querySelector('[data-borrar]');
    if (del) {
      var armado = false;
      del.onclick = async function () {
        if (!armado) { armado = true; del.textContent = 'Toca otra vez para borrar tu cuenta y tus misas guardadas'; return; }
        var r = await api('/yo', { method: 'DELETE' });
        if (r.ok) { marca(false); sinCuenta('Tu cuenta y tus misas guardadas se borraron.'); } else { del.textContent = await detalle_(r); }
      };
    }
    if (prepara) misas();
    mias();
    if (u.rol === 'admin') { panel(); if (location.hash === '#admin') root.querySelector('.cu-adm').scrollIntoView(); }
  }

  var DIA = new Intl.DateTimeFormat('es-EC', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  async function misas() {
    var box = root.querySelector('#mis'); if (!box) return;
    var r = await api('/misas').catch(function () { return null; });
    if (!r || !r.ok) { box.innerHTML = '<p class="err">No pudimos cargar tus misas. Vuelve a intentarlo en unos minutos.</p>'; return; }
    var L = await r.json();
    if (!L.length) { box.innerHTML = '<p class="cu-empty">Todavía no guardas celebraciones. Arma una misa o una novena en el cancionero y toca «Guardar»: aparecerá aquí y en cualquier celular donde entres con tu cuenta.</p>'; return; }
    box.innerHTML = '<ul class="cu-ml">' + L.map(function (m) {
      var f = DIA.format(new Date(m.fecha + 'T00:00:00Z')), k, href, t, sub;
      if (m.tipo === 'novena' && m.datos) {
        var ids = {}; [m.datos.items || {}].concat(Object.values(m.datos.dias || {})).forEach(function (o) { Object.values(o).forEach(function (id) { ids[id] = 1; }); });
        k = Object.keys(ids).length; href = m.enlace ? '/#' + m.enlace : '/#novena'; t = m.titulo || 'Novena'; sub = 'Novena, termina el ' + f + ', ';
      } else {
        k = (m.enlace.split(';').pop() || '').split(',').filter(Boolean).length; href = '/#' + m.enlace; t = m.titulo || ('Misa del ' + f); sub = m.titulo ? f + ', ' : '';
      }
      return '<li><a href="' + esc(href) + '"><b>' + esc(t) + '</b><span>' + esc(sub) + k + ' canto' + (k === 1 ? '' : 's') + '</span></a></li>';
    }).join('') + '</ul>';
  }

  /* ---------- panel de administración ---------- */
  function panel() {
    var tabs = [].slice.call(root.querySelectorAll('[role=tab]')), box = root.querySelector('#admp');
    function abrir(t, foco) {
      tabs.forEach(function (b) { var on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      box.setAttribute('aria-labelledby', t.id);
      if (foco) t.focus();
      ({ sol: solicitudes, pro: propuestas, per: personas, bit: bitacora })[t.dataset.t](box);
    }
    tabs.forEach(function (b, i) {
      b.onclick = function () { abrir(b); };
      b.onkeydown = function (ev) {
        var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (d) { ev.preventDefault(); abrir(tabs[(i + d + tabs.length) % tabs.length], true); }
      };
    });
    abrir(tabs[0]);
  }
  async function lista(box, p) {
    box.innerHTML = '<p class="sm">Cargando…</p>';
    var r = await api(p);
    if (!r.ok) { box.innerHTML = '<p class="err">' + esc(await detalle_(r)) + '</p>'; return null; }
    return r.json();
  }
  var TIPO = { letra: 'Letra', acordes: 'Acordes', titulo: 'Título', video: 'Video', canto: 'Canto nuevo', edicion: 'Edición en pantalla' };
  var ESTADO = { pendiente: ['Pendiente', 'wait'], aprobada: ['Aprobada', 'ok'], rechazada: ['No aprobada', 'no'], revertida: ['Deshecha', 'no'] };
  function antes(t, vacio) { return '<div class="cu-antes"><span>Actualmente es</span><b' + (vacio ? ' class="vacio"' : '') + '>' + esc(t) + '</b></div>'; }
  function despues(t, href) { return '<div class="cu-desp"><span>Corrección</span><b>' + (href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(t) + '</a>' : esc(t)) + '</b></div>'; }
  function detalle(p) {
    var c = p.cambios;
    if (p.tipo === 'letra' || p.tipo === 'acordes') return (c || []).map(function (x) { return antes(x.actual) + despues(x.nuevo); }).join('');
    if (p.tipo === 'titulo') return antes(c.actual) + despues(c.nuevo);
    if (p.tipo === 'video') return antes(c.actual ? 'youtu.be/' + c.actual : 'Sin video', !c.actual) + despues('youtu.be/' + c.nuevo, 'https://youtu.be/' + c.nuevo);
    if (p.tipo === 'edicion') return (c.titulo ? despues(c.titulo) : '') + (c.cuerpo != null ? '<details class="cu-letra"><summary>Ver la letra guardada</summary><pre>' + esc(c.cuerpo) + '</pre></details>' : '');
    if (p.tipo === 'canto') return '<p class="cu-msg">' + esc([c.a, (c.mo || []).join(', '), (c.ti || []).join(', ')].filter(Boolean).join(' · ')) + '</p><details class="cu-letra"><summary>Ver letra y acordes</summary><pre>' + esc(c.b) + '</pre></details>';
    return '';
  }
  async function mias() {
    var box = root.querySelector('#pro'); if (!box) return;
    var r = await api('/propuestas/mias').catch(function () { return null; });
    if (!r || !r.ok) { box.innerHTML = '<p class="err">No pudimos cargar tus propuestas.</p>'; return; }
    var L = await r.json();
    if (!L.length) { box.innerHTML = '<p class="cu-empty">Aún no envías propuestas. En cada canto, «Más opciones» › Proponer una corrección; en «Escuchar», Sugerir video.</p>'; return; }
    box.innerHTML = '<ul class="cu-ml">' + L.map(function (p) {
      var e = ESTADO[p.estado] || [p.estado, 'wait'];
      return '<li><div class="cu-prow"><div><b>' + esc(p.canto_titulo || 'Canto') + '</b><span>' + esc(TIPO[p.tipo] || p.tipo) + ' · ' + esc(fecha(p.creada)) + '</span>' +
        (p.estado === 'rechazada' && p.motivo ? '<span class="cu-mot">Motivo: ' + esc(p.motivo) + '</span>' : '') + '</div><span class="cu-est ' + e[1] + '">' + e[0] + '</span></div></li>';
    }).join('') + '</ul>';
  }
  async function propuestas(box) {
    var L = await lista(box, '/admin/propuestas'); if (!L) return;
    root.querySelector('#tb-pro').textContent = 'Propuestas' + (L.length ? ' · ' + L.length : '');
    if (!L.length) { box.innerHTML = '<p class="cu-empty">No hay propuestas pendientes. Cuando alguien proponga una corrección, un video o un canto nuevo, aparecerá aquí.</p>'; aplicados(box); return; }
    box.innerHTML = L.map(function (p) {
      return '<article class="cu-sol"><div class="cu-row"><span class="cu-tipo t-' + esc(p.tipo) + '">' + esc(TIPO[p.tipo] || p.tipo) + '</span><time>' + esc(fecha(p.creada)) + '</time></div>' +
        '<b class="cu-ct">' + esc(p.canto_titulo || 'Canto') + '</b>' + detalle(p) + (p.nota ? '<p class="cu-msg">«' + esc(p.nota) + '»</p>' : '') +
        '<span class="sm">Propuesta de ' + esc(p.usuario ? (p.usuario.nombre || p.usuario.email) : 'una cuenta borrada') + '</span>' +
        '<div class="cu-act"><button type="button" class="btn pri" data-pok="' + p.id + '">Aprobar</button><button type="button" class="btn" data-pno="' + p.id + '">Rechazar</button></div></article>';
    }).join('');
    var porId = {}; L.forEach(function (p) { porId[p.id] = p; });
    box.querySelectorAll('[data-pok]').forEach(function (b) {
      b.onclick = async function () {
        var p = porId[b.dataset.pok], card = b.closest('article');
        card.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
        var r = await api('/admin/propuestas/' + p.id + '/aprobar', { method: 'POST' });
        if (!r.ok) { card.querySelectorAll('button').forEach(function (x) { x.disabled = false; }); alertar(card, await detalle_(r)); return; }
        if (p.tipo === 'video') await fetch('/videos', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: p.canto_id, v: p.cambios.nuevo }) }).catch(function () {});
        card.innerHTML = '<p class="cu-st ok" role="status">' + CHECK + '<span>Aprobada. Todos verán el cambio la próxima vez que abran el cancionero.</span></p>';
      };
    });
    box.querySelectorAll('[data-pno]').forEach(function (b) {
      b.onclick = function () {
        var card = b.closest('article'), act = card.querySelector('.cu-act');
        act.outerHTML = '<label class="cu-motivo">Motivo (opcional, lo verá quien la envió)<textarea rows="2" maxlength="300"></textarea></label><div class="cu-act"><button type="button" class="btn" data-pcancel>Cancelar</button><button type="button" class="btn danger" data-pconf>Rechazar</button></div>';
        card.querySelector('textarea').focus();
        card.querySelector('[data-pcancel]').onclick = function () { propuestas(box); };
        card.querySelector('[data-pconf]').onclick = async function () {
          var r = await api('/admin/propuestas/' + b.dataset.pno + '/rechazar', { method: 'POST', body: JSON.stringify({ motivo: card.querySelector('textarea').value.trim() }) });
          if (r.ok) card.innerHTML = '<p class="cu-st wait" role="status">' + RELOJ + '<span>Rechazada.</span></p>'; else alertar(card, await detalle_(r));
        };
      };
    });
    aplicados(box);
  }
  // Cambios ya aplicados (aprobados o editados en pantalla): se pueden deshacer, salvo los videos
  async function aplicados(box) {
    var r = await api('/admin/propuestas?estado=aprobada').catch(function () { return null; });
    if (!r || !r.ok) return;
    var L = (await r.json()).slice(0, 40), sec = document.createElement('section');
    sec.className = 'cu-apl'; sec.setAttribute('aria-labelledby', 'aplt');
    sec.innerHTML = '<h3 id="aplt">Cambios aplicados</h3>' + (!L.length ? '<p class="cu-empty">Aún no hay cambios aplicados.</p>' : L.map(function (p) {
      return '<article class="cu-sol"><div class="cu-row"><span class="cu-tipo t-' + esc(p.tipo) + '">' + esc(TIPO[p.tipo] || p.tipo) + '</span><time>' + esc(fecha(p.decidida || p.creada)) + '</time></div>' +
        '<b class="cu-ct">' + esc(p.canto_titulo || 'Canto') + '</b>' + detalle(p) +
        '<span class="sm">' + (p.tipo === 'edicion' ? 'Editado' : 'Propuesto') + ' por ' + esc(p.usuario ? (p.usuario.nombre || p.usuario.email) : 'una cuenta borrada') + '</span>' +
        (p.tipo === 'video' ? '' : '<div class="cu-act"><button type="button" class="btn" data-pdes="' + p.id + '">Deshacer</button></div>') + '</article>';
    }).join(''));
    box.appendChild(sec);
    sec.querySelectorAll('[data-pdes]').forEach(function (b) {
      b.onclick = function () {
        var card = b.closest('article'), act = card.querySelector('.cu-act');
        act.innerHTML = '<span class="sm">El canto vuelve a como estaba antes de este cambio.</span><button type="button" class="btn" data-dno>Cancelar</button><button type="button" class="btn danger" data-dsi>Deshacer</button>';
        act.querySelector('[data-dno]').onclick = function () { propuestas(box); };
        act.querySelector('[data-dsi]').onclick = async function () {
          var r = await api('/admin/propuestas/' + b.dataset.pdes + '/deshacer', { method: 'POST' });
          if (r.ok) card.innerHTML = '<p class="cu-st wait" role="status">' + RELOJ + '<span>Deshecho. Todos verán el canto como antes la próxima vez que abran el cancionero.</span></p>'; else alertar(card, await detalle_(r));
        };
      };
    });
  }
  async function solicitudes(box) {
    var L = await lista(box, '/admin/solicitudes'); if (!L) return;
    var t = root.querySelector('#tb-sol'); t.textContent = 'Solicitudes' + (L.length ? ' · ' + L.length : '');
    if (!L.length) { box.innerHTML = '<p class="cu-empty">No hay solicitudes pendientes. Cuando alguien pida el permiso para preparar misas, aparecerá aquí.</p>'; return; }
    box.innerHTML = L.map(function (s) {
      return '<article class="cu-sol"><div class="cu-row"><div><b>' + esc(s.usuario.nombre || s.usuario.email) + '</b><span>' + esc(s.usuario.email) + '</span></div><time>' + esc(fecha(s.creada)) + '</time></div>' +
        '<p class="cu-com"><b>' + esc(s.comunidad) + '</b> · ' + esc(FORMA[s.forma] || s.forma) + '</p>' + (s.mensaje ? '<p class="cu-msg">' + esc(s.mensaje) + '</p>' : '') +
        '<div class="cu-act"><button type="button" class="btn pri" data-ok="' + s.id + '">Aprobar</button><button type="button" class="btn" data-no="' + s.id + '">Rechazar</button></div></article>';
    }).join('');
    box.querySelectorAll('[data-ok],[data-no]').forEach(function (b) {
      b.onclick = async function () {
        var ok = b.hasAttribute('data-ok'), id = b.dataset.ok || b.dataset.no, card = b.closest('article');
        card.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
        var r = await api('/admin/solicitudes/' + id + (ok ? '/aprobar' : '/rechazar'), { method: 'POST' });
        if (r.ok) { card.innerHTML = '<p class="cu-st ' + (ok ? 'ok' : 'wait') + '" role="status">' + (ok ? CHECK + '<span>Aprobada. Ya puede preparar misas.' : RELOJ + '<span>Rechazada.') + '</span></p>'; }
        else { card.querySelectorAll('button').forEach(function (x) { x.disabled = false; }); alertar(card, await detalle_(r)); }
      };
    });
  }
  async function personas(box) {
    var L = await lista(box, '/admin/usuarios'); if (!L) return;
    box.innerHTML = '<p class="sm">Quien tiene el permiso puede armar, guardar y compartir misas. Quitarlo no borra sus misas.</p>' + L.map(function (u) {
      var btn = u.rol === 'admin' ? '<span class="sm">Administración</span>'
        : '<button type="button" class="btn" data-rol="' + (u.rol === 'coordinador' ? 'coro' : 'coordinador') + '" data-u="' + u.id + '">' + (u.rol === 'coordinador' ? 'Quitar permiso' : 'Dar permiso') + '</button>';
      return '<div class="cu-per"><div><b>' + esc(u.nombre || u.email) + '</b><span>' + esc(u.email) + ' · ' + esc(ROL[u.rol] || u.rol) + (u.ultimo_ingreso ? ', último ingreso ' + esc(fecha(u.ultimo_ingreso)) : '') + '</span></div>' + btn + '</div>';
    }).join('');
    box.querySelectorAll('[data-rol]').forEach(function (b) {
      b.onclick = async function () {
        b.disabled = true;
        var r = await api('/admin/usuarios/' + b.dataset.u, { method: 'PATCH', body: JSON.stringify({ rol: b.dataset.rol }) });
        if (r.ok) personas(box); else { b.disabled = false; alertar(b.parentNode, await detalle_(r)); }
      };
    });
  }
  async function bitacora(box) {
    var L = await lista(box, '/admin/bitacora'); if (!L) return;
    box.innerHTML = L.length ? '<ul class="cu-bit">' + L.map(function (b) {
      return '<li><time>' + esc(fecha(b.creada)) + '</time><span><b>' + esc(b.accion) + '</b> ' + esc(b.objetivo) + (b.actor ? ' <small>por ' + esc(b.actor) + '</small>' : '') + '</span></li>';
    }).join('') + '</ul>' : '<p class="cu-empty">Todavía no hay movimientos.</p>';
  }
  function alertar(el, txt) { var p = document.createElement('p'); p.className = 'err'; p.setAttribute('role', 'alert'); p.textContent = txt; el.appendChild(p); }

  async function iniciar() {
    root.innerHTML = '<p class="sm" role="status">Abriendo tu cuenta…</p>';
    try {
      var u = await cargarYo();
      if (!u) { marca(false); sinCuenta(); return; }
      marca(true); conCuenta(u);
    } catch (e) { error(); }
  }
  iniciar();
})();
