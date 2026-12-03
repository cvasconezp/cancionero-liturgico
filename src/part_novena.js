/* ---------- novenas: Niño Jesús, María Auxiliadora, Don Bosco o cualquier otra ---------- */
const NOVT={
 nino:{n:'Novena del Niño Jesús',corto:'Niño Jesús',fin:[12,24],ti:['nav'],mo:[
  ['ini','Villancico de inicio','Mientras se reúnen, antes de la oración para todos los días.'],
  ['goz','Gozos','Después de las oraciones a la Virgen y a San José: «Ven a nuestras almas».'],
  ['va','Villancico','Entre las oraciones o después de los gozos.'],
  ['vb','Otro villancico','Para seguir cantando antes de terminar.'],
  ['fin','Villancico final','Al terminar, con la oración al Niño Jesús y el compartir.']]},
 aux:{n:'Novena a María Auxiliadora',corto:'María Auxiliadora',fin:[5,23],ti:['aux','mar'],mo:[
  ['ini','Canto de inicio','Al comenzar, antes de la oración inicial.'],
  ['med','Canto de meditación','Después de la lectura o la reflexión del día.'],
  ['goz','Canto a María','Antes de la oración final.'],
  ['fin','Canto final','Al terminar, con la bendición de María Auxiliadora.']]},
 bos:{n:'Novena a Don Bosco',corto:'Don Bosco',fin:[1,30],ti:['bos','sav'],mo:[
  ['ini','Canto de inicio','Al comenzar, antes de la oración inicial.'],
  ['med','Canto de meditación','Después de la lectura o la reflexión del día.'],
  ['goz','Canto a Don Bosco','Antes de la oración final.'],
  ['fin','Canto final','Al terminar la novena.']]},
 otra:{n:'Novena',corto:'Otra',fin:null,ti:[],mo:[
  ['ini','Canto de inicio','Al comenzar, antes de la oración inicial.'],
  ['med','Canto de meditación','Después de la lectura o la reflexión del día.'],
  ['goz','Canto al santo o advocación','Antes de la oración final.'],
  ['fin','Canto final','Al terminar la novena.']]}};
let SHARED_NOV=null;
function novFin(tipo){const md=NOVT[tipo].fin,t=today();if(!md){const x=new Date(t);x.setDate(x.getDate()+8);return iso(x)}
 let f=new Date(t.getFullYear(),md[0]-1,md[1]);if(f<t)f=new Date(t.getFullYear()+1,md[0]-1,md[1]);return iso(f)}
function novDay(d,i){const f=piso(d.fin)||today(),x=new Date(f);x.setDate(x.getDate()-(9-i));return x}
function novDraft(){let d=OV.nov;if(!d||!NOVT[d.tipo]){d={tipo:'nino',nombre:'',fin:novFin('nino'),mismos:true,dia:0,items:{},dias:{}};OV.nov=d}
 if(!d.dias)d.dias={};if(!d.dia){const t=iso(today());d.dia=1;for(let i=1;i<=9;i++)if(iso(novDay(d,i))===t)d.dia=i}return d}
function novHas(d){return Object.keys(d.items||{}).length||Object.values(d.dias||{}).some(x=>Object.keys(x).length)}
function novSave(d,silent){if(!novHas(d))return false;if(!d.id)d.id=uid();d.guardada=iso(today());OV.novs=OV.novs||[];const rec=JSON.parse(JSON.stringify(d));const i=OV.novs.findIndex(x=>x.id===d.id);if(i>=0)OV.novs[i]=rec;else OV.novs.push(rec);OV.novs=OV.novs.slice(-40);saveOV();if(!silent)toast(sincroniza()?'Novena guardada en tu cuenta':'Novena guardada en este celular');novSube(rec);return true}
function novTitle(d){return d.tipo==='otra'?(d.nombre?`Novena a ${d.nombre}`:'Novena'):NOVT[d.tipo].n}
function novItems(d,day){return d.mismos?d.items:Object.assign({},d.items,d.dias[day]||{})}
function novChosen(d,day){const it=novItems(d,day);return NOVT[d.tipo].mo.filter(([k])=>it[k]&&byId(it[k])).map(([k,l])=>[k,l,byId(it[k])])}
function encodeNov(d,day){const nm=d.tipo==='otra'&&d.nombre?'~'+encodeURIComponent(d.nombre.slice(0,40)).replace(/[!'()*~]/g,''):'';
 return 'n='+[iso(novDay(d,day)),d.tipo+nm,day,novChosen(d,day).map(([k,,s])=>k+':'+s.id).join(',')].join(';')}
function decodeNov(h){const m=/^n=(\d{4}-\d\d-\d\d);(nino|aux|bos|otra)(?:~([^;]{1,240}))?;([1-9]);(.*)$/.exec(h);if(!m)return null;
 const keys=new Set(NOVT[m[2]].mo.map(x=>x[0])),items={};for(const p of m[5].split(',')){const [k,id]=p.split(':');if(keys.has(k)&&/^[\w-]{1,40}$/.test(id||''))items[k]=id}
 let nombre='';try{nombre=m[3]?decodeURIComponent(m[3]):''}catch(e){}
 const f=piso(m[1]),day=+m[4],fin=new Date(f);fin.setDate(fin.getDate()+(9-day));return {tipo:m[2],nombre,fin:iso(fin),mismos:true,dia:day,items,dias:{}}}
const novURL=(d,day)=>location.origin+'/misa?f='+iso(novDay(d,day))+'&t=n#'+encodeNov(d,day);
function kindNav(cur){return `<nav class="chips kind" aria-label="Qué preparar"><a class="chip" href="#misa" ${cur==='misa'?'aria-current="page"':''}>Misa</a><a class="chip" href="#novena" ${cur==='novena'?'aria-current="page"':''}>Novena</a></nav>`}
function viewNov(){const d=novDraft(),T=NOVT[d.tipo],day=d.dia,it=novItems(d,day),own=d.dias[day]||{};
 const dl=i=>{const x=novDay(d,i);return `${DIA[x.getDay()].slice(0,3)} ${x.getDate()}`};
 const row=([k,l,h])=>{const s=it[k]&&byId(it[k]);const mark=!d.mismos&&own[k]?'<span class="pill" style="margin-left:6px">Solo este día</span>':'';
  return `<div class="mrow"><span class="ml">${esc(l)}${mark}<small>${esc(h)}</small></span>${s?`<button class="pick on" data-npick="${k}"><b>${esc(s.t)}</b><small>${esc(libShort(s.lib)||'')}${s.b?'':', sin letra'}</small></button><button class="ib" data-nrm="${k}" aria-label="Quitar ${esc(l)}">${ICON.close}</button>`:`<button class="pick" data-npick="${k}">Elegir canto</button>`}</div>`};
 const n=novChosen(d,day).length;
 return topbar('Armar novena',{actions:modeSeg()})+`<main class="wrap">${kindNav('novena')}
 <div class="fldl" style="margin-top:6px">¿Qué novena?</div><div class="chips" role="group" aria-label="Tipo de novena">${Object.entries(NOVT).map(([k,v])=>`<button class="chip" data-nt="${k}" aria-pressed="${d.tipo===k}">${esc(v.corto)}</button>`).join('')}</div>
 <div class="mtop">${d.tipo==='otra'?`<label class="fld"><span>¿A quién?</span><input id="nnom" value="${esc(d.nombre)}" placeholder="Ej. Virgen del Quinche" maxlength="40"></label>`:''}<label class="fld"><span>Último día de la novena</span><input type="date" id="nfin" value="${esc(d.fin)}"></label></div>
 <div class="season-card" style="--sc:var(--acc)"><b>${esc(novTitle(d))}</b><span>Del ${esc(fdl(novDay(d,1)))} al ${esc(fdl(novDay(d,9)))}</span></div>
 <div class="fldl" style="margin-top:14px">Día</div><nav class="chips scroll ndays" aria-label="Días de la novena">${[1,2,3,4,5,6,7,8,9].map(i=>`<button class="chip${i===day?' cur':''}" data-nday="${i}" aria-pressed="${i===day}"><b>${i}</b> ${esc(dl(i))}</button>`).join('')}</nav>
 <label class="nsame"><input type="checkbox" id="nsame" ${d.mismos?'checked':''}> Los mismos cantos los nueve días</label>
 <div class="mlist">${T.mo.map(row).join('')}</div>
 <div class="mact"><button class="btn pri full" data-nshare ${n?'':'disabled'}>${ICON.share}Compartir el día ${day}</button><div style="display:flex;gap:8px;width:100%"><button class="btn" style="flex:1" data-nsing ${n?'':'disabled'}>Cantar en orden</button><button class="btn" style="flex:1" data-ncpl ${n?'':'disabled'}>Copiar letras</button></div><div style="display:flex;gap:8px;width:100%"><button class="btn quiet" style="flex:1" data-nsave ${novHas(d)?'':'disabled'}>Guardar</button><button class="btn quiet" style="flex:1" data-nnew>Empezar otra</button></div></div>
 ${(OV.novs||[]).length?`<h3 style="font-size:21px;margin:26px 0 4px">${sincroniza()?'Novenas guardadas en tu cuenta':'Novenas guardadas'}</h3>${[...OV.novs].sort((a,b)=>b.fin.localeCompare(a.fin)).map(x=>{const f=piso(x.fin),k=new Set([...Object.values(x.items||{}),...Object.values(x.dias||{}).flatMap(o=>Object.values(o))]).size;return `<div class="sv"><button class="opt" data-nopen="${esc(x.id)}"><span class="t"><b>${esc(novTitle(x))}${x.id===d.id?' (abierta)':''}</b><small>Termina el ${esc(f?fdl(f):x.fin)}, ${k} canto${k===1?'':'s'}</small></span></button><button class="ib" data-ndel="${esc(x.id)}" aria-label="Borrar novena">${ICON.close}</button></div>`}).join('')}`:''}
 ${CREDIT}</main>`+tabs('misa')}
function bindNov(){const r=$('#app');bindMode(r);const d=novDraft(),day=d.dia;
 r.querySelectorAll('[data-nt]').forEach(b=>b.onclick=()=>{if(d.tipo===b.dataset.nt)return;const t=b.dataset.nt;OV.nov={tipo:t,nombre:'',fin:novFin(t),mismos:true,dia:0,items:{},dias:{}};novDraft();saveOV();render(true)});
 const nm=$('#nnom');if(nm)nm.onchange=e=>{d.nombre=e.target.value.trim();saveOV();render(true)};
 $('#nfin').onchange=e=>{d.fin=e.target.value||novFin(d.tipo);saveOV();render(true)};
 r.querySelectorAll('[data-nday]').forEach(b=>b.onclick=()=>{d.dia=+b.dataset.nday;saveOV();render(true)});
 $('#nsame').onchange=e=>{d.mismos=e.target.checked;if(d.mismos)d.dias={};saveOV();render(true)};
 r.querySelectorAll('[data-npick]').forEach(b=>b.onclick=()=>{const k=b.dataset.npick,m=NOVT[d.tipo].mo.find(x=>x[0]===k);
  pickSong({title:`Elegir: ${m[1]}`,hint:m[2],ti:NOVT[d.tipo].ti,cur:novItems(d,day)[k],onPick:id=>{if(d.mismos)d.items[k]=id;else(d.dias[day]=d.dias[day]||{})[k]=id;saveOV();render(true)}})});
 r.querySelectorAll('[data-nrm]').forEach(b=>b.onclick=()=>{const k=b.dataset.nrm;if(d.mismos)delete d.items[k];else{if(d.dias[day]&&d.dias[day][k])delete d.dias[day][k];else delete d.items[k]}saveOV();render(true)});
 const lab=c=>c.map(x=>x[1]);
 r.querySelector('[data-nsing]').onclick=()=>{const c=novChosen(d,day);canto(c.map(x=>x[2].id),0,lab(c))};
 r.querySelector('[data-ncpl]').onclick=()=>copy(`*${novTitle(d)}, día ${day}*\n\n`+novChosen(d,day).map(([k,n,s])=>`*${n}: ${s.t}*\n${lyricsOnly(s.b)||'(sin letra)'}`).join('\n\n'),'Letras copiadas');
 r.querySelector('[data-nshare]').onclick=()=>{const t=novDay(d,day);track('Novena compartida',{novena:d.tipo,dia:day,cantos:novChosen(d,day).length});
  shareBox({title:'Compartir novena',label:'Código de la novena',text:`Cantos de la ${novTitle(d).replace(/^Novena/,'novena')}, día ${day} (${fdl(t)})`,url:novURL(d,day),payload:encodeNov(d,day)})};
 r.querySelector('[data-nsave]').onclick=()=>{novSave(d);render(true)};
 r.querySelector('[data-nnew]').onclick=()=>{const kept=novSave(d,true);OV.nov=null;novDraft();saveOV();render(true);if(kept)toast('La novena anterior quedó en «Novenas guardadas»')};
 r.querySelectorAll('[data-nopen]').forEach(b=>b.onclick=()=>{const x=(OV.novs||[]).find(x=>x.id===b.dataset.nopen);if(x){novSave(d,true);OV.nov=JSON.parse(JSON.stringify(x));saveOV();render();window.scrollTo(0,0)}});
 r.querySelectorAll('[data-ndel]').forEach(b=>{let armed=false;b.onclick=()=>{if(!armed){armed=true;b.setAttribute('aria-label','Toca otra vez para borrar');b.style.color='var(--danger)';toast('Toca otra vez para borrar');return}const gone=(OV.novs||[]).find(x=>x.id===b.dataset.ndel);OV.novs=(OV.novs||[]).filter(x=>x.id!==b.dataset.ndel);saveOV();misaBorra(gone);render(true)}})}
/* novena compartida: letra de cada canto del día, en orden */
function viewNovHoy(){const d=SHARED_NOV,day=d.dia,items=novChosen(d,day),t=novDay(d,day);
 return topbar('Novena',{back:canArmar()?'#novena':null,actions:modeSeg()})+`<main class="wrap">
 <div style="padding:20px 0 4px"><h2 style="font-size:clamp(26px,6.5vw,36px)">${esc(novTitle(d))}, día ${day}</h2><p class="note" style="margin:6px 0 0">${esc(fdl(t).replace(/^./,c=>c.toUpperCase()))}. Te compartieron los cantos de este día.</p></div>
 <nav class="idx chips scroll" aria-label="Cantos">${items.map(([k,l])=>`<button class="chip" data-go="${k}">${esc(l)}</button>`).join('')}</nav>
 <div class="hbar"><div class="tone" role="group" aria-label="Tamaño de la letra"><button data-hf="-1" aria-label="Letra más pequeña">A−</button><button data-hf="1" aria-label="Letra más grande">A+</button></div><button class="btn pri" data-nhsing ${items.length?'':'disabled'}>${ICON.expand}Pantalla completa</button>${canArmar()?'<button class="btn quiet" data-nhuse>Usar en mi novena</button>':''}</div>
 ${items.map(([k,l,s])=>{const r=renderBody(s.b,P.tr[s.id]||0,P.nt,!!P.ch);return `<section class="mom" id="nmom-${k}"><div class="ml">${esc(l)}</div><h3><a href="#c/${esc(s.id)}" style="text-decoration:none">${esc(s.t)}</a></h3>${s.b?`<div class="sbody" style="--fs:${P.fs+1}px">${r.h}</div>`:'<p class="note">La letra de este canto aún no está cargada.</p>'}</section>`}).join('')||'<div class="empty"><h3>Esta novena no trae cantos que estén en tu cancionero</h3></div>'}
 ${CREDIT}</main>`+tabs('misa')}
function bindNovHoy(){const r=$('#app');bindMode(r);const d=SHARED_NOV;
 r.querySelectorAll('[data-hf]').forEach(b=>b.onclick=()=>{P.fs=Math.max(14,Math.min(34,P.fs+2*b.dataset.hf));saveP();render(true)});
 r.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const el=document.getElementById('nmom-'+b.dataset.go);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})});
 const s=r.querySelector('[data-nhsing]');if(s)s.onclick=()=>{const c=novChosen(d,d.dia);canto(c.map(x=>x[2].id),0,c.map(x=>x[1]))};
 const nu=r.querySelector('[data-nhuse]');if(nu)nu.onclick=()=>{OV.nov=JSON.parse(JSON.stringify(d));saveOV();toast('Novena copiada. Ya puedes cambiar los cantos.');location.hash='novena'}}
/* selector de cantos genérico (novenas) */
function pickSong({title,hint,ti,cur,onPick}){let q='',lim=60;
 const groups=()=>{const qn=norm(q).trim(),qs=qn?qn.split(/\s+/):[];
  if(qs.length){const ok=s=>/^\d{1,4}$/.test(qn)?String(s.no)===qn:qs.every(w=>(hayOf(s)).includes(w));
   const res=SONGS.filter(ok);res.forEach(s=>s._sc=score(s,qn,qs));res.sort((a,b)=>b._sc-a._sc||a.t.localeCompare(b.t,'es'));const gs=[];for(const s of res){const k=scoreLabel(s._sc);if(!gs.length||gs[gs.length-1][0]!==k)gs.push([k,[]]);gs[gs.length-1][1].push(s)}return gs}
  const so=a=>a.sort((x,y)=>(y.b?1:0)-(x.b?1:0)||x.t.localeCompare(y.t,'es'));const g1=[],g2=[];for(const s of SONGS)(ti.some(t=>s.ti.includes(t))?g1:g2).push(s);
  return [['Para esta novena',so(g1)],['Otros cantos',so(g2)]].filter(x=>x[1].length)};
 const body=()=>{let left=lim,html='';const gs=groups();for(const [gl,a] of gs){if(left<=0)break;const part=a.slice(0,left);left-=part.length;html+=`<div class="grp">${esc(gl)}</div>`+part.map(s=>`<button class="opt" data-s="${esc(s.id)}"><span class="t"><b>${s.no?`<span class="note">${esc(s.no)}</span> `:''}${esc(s.t)}</b><small>${esc(libShort(s.lib)||'Propia')}${s.b?'':', sin letra'}</small></span>${cur===s.id?'<span class="pill">Elegido</span>':''}</button>`).join('')}
  const total=gs.reduce((a,g)=>a+g[1].length,0);if(!total)html='<div class="empty"><h3>Sin resultados</h3><p>Prueba con otra palabra del título o de la letra.</p></div>';else if(total>lim)html+='<button class="btn more" data-pmore>Mostrar más</button>';return html};
 const w=sheet({title,tall:true,body:`<div data-ptop style="position:sticky;top:0;background:var(--paper);padding:10px 0;z-index:2">${hint?`<p class="note" style="margin:0 0 8px">${esc(hint)}</p>`:''}<label class="search"><span class="sr">Buscar canto</span>${ICON.search}<input type="search" id="pq2" placeholder="Buscar por título, número o frase" autocomplete="off"><button type="button" class="qx" data-pqx2 aria-label="Borrar la búsqueda" hidden>${ICON.close}</button></label></div><div id="pl2" data-plist>${body()}</div>`});
 const bindL=()=>{w.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>pickPreview(w,byId(b.dataset.s),()=>{closeSheet();onPick(b.dataset.s)}));const m=w.querySelector('[data-pmore]');if(m)m.onclick=()=>{lim+=80;w.querySelector('#pl2').innerHTML=body();bindL()}};bindL();
 const inp=w.querySelector('#pq2'),x=w.querySelector('[data-pqx2]');let qt;
 x.onclick=()=>{inp.value='';x.hidden=true;q='';lim=60;w.querySelector('#pl2').innerHTML=body();bindL();inp.focus()};
 inp.addEventListener('input',e=>{x.hidden=!e.target.value;clearTimeout(qt);qt=setTimeout(()=>{q=e.target.value;lim=60;w.querySelector('#pl2').innerHTML=body();bindL()},150)})}
