'use strict';
/* Cancionero litúrgico */
const TI={adv:['Adviento','#6a3d9a'],nav:['Navidad','#9a7412'],ord:['Ordinario','#2f7d4a'],cua:['Cuaresma','#6a3d9a'],ss:['Semana Santa','#b3261e'],pas:['Pascua','#9a7412'],todo:['Todo el año','#6b7280'],mar:['Mariano','#2b66b0'],bos:['Don Bosco','#12807a'],aux:['María Auxiliadora','#3b4fb8'],sav:['Domingo Savio','#b0602a']};
const TIO=['adv','nav','ord','cua','ss','pas','todo','mar','bos','aux','sav'];
const MO=[['ent','Entrada'],['per','Perdón'],['glo','Gloria'],['sl','Salmo'],['ale','Aleluya'],['ofe','Ofertorio'],['san','Santo'],['pn','Padre nuestro'],['paz','Paz'],['cor','Cordero de Dios'],['com','Comunión'],['gra','Acción de gracias'],['fin','Salida']];
const MOH={ent:'Al comenzar, mientras el sacerdote entra hacia el altar.',per:'Después del «Yo confieso»: es el «Señor, ten piedad».',glo:'Después del «Señor, ten piedad», antes de la oración colecta.',sl:'Después de la primera lectura; todos repiten la respuesta.',ale:'Antes del Evangelio, con todos de pie.',ofe:'Mientras se llevan el pan y el vino al altar.',san:'Al terminar el prefacio, cuando el sacerdote invita a unirse a los ángeles.',pn:'Después del «Amén» de la plegaria eucarística.',paz:'Al darse la paz. Breve y opcional.',cor:'Mientras el sacerdote parte el pan, después de la paz.',com:'Mientras el sacerdote y la asamblea comulgan.',gra:'Después de la comunión, antes de la oración final.',fin:'Después de la bendición y el «Pueden ir en paz».'};
const MON=Object.fromEntries(MO),MOI=Object.fromEntries(MO.map((m,i)=>[m[0],i]));
const FIESTA=[['','Ninguna'],['bos','San Juan Bosco (31 ene)'],['aux','María Auxiliadora (24 may)'],['sav','Domingo Savio (6 may)'],['mar','Fiesta mariana']];
/* Sacramentos y celebraciones: los cantos no traen esta etiqueta, así que se sugieren por los temas del título (peso 3)
   y de la letra (peso 1). n: nombre; p: «para la…»; t/l: raíces del título y de la letra; x: tiempos que no encajan; v: temas que se muestran. */
const CELEB={
 bod:{n:'Boda',p:'la boda',v:'amor, alianza, familia y hogar',x:['nav','adv','cua','ss','pas','mar','aux','sav','bos'],
  t:'boda|matrimonio|espos|novi[oa]s|cana|alianza|hogar|familia|amor',
  l:'boda|matrimonio|espos[oa]s?|novi[oa]s|cana de galilea|alianza|hogar|familia|una sola carne|amaos|amor es paciente|el amor nunca|fiel|para siempre'},
 bau:{n:'Bautizo',p:'el bautizo',v:'agua, luz y vida nueva',x:['nav','adv','cua','ss','pas','mar','aux','sav','bos'],
  t:'bautismo|bautiz|agua|fuente|luz|hijo de dios|hijos de dios|nueva vida|vente a la vida',
  l:'bautismo|bautiz|agua viva|aguas|fuente|renac|nacer de nuevo|hijos? de dios|nueva vida|jordan|luz de cristo|revestid'},
 pco:{n:'Primera comunión',p:'la primera comunión',v:'el pan de vida, la mesa y Jesús amigo',x:['nav','adv','cua','ss','pas','mar','aux','sav','bos'],
  t:'comunion|pan|eucarist|mesa|cena|banquete|amigo',
  l:'primera comunion|pan de vida|pan del cielo|pan vivo|eucarist|comulg|cuerpo de cristo|tu mesa|banquete|ultima cena|jesus amigo|mi amigo|amigo jesus'},
 con:{n:'Confirmación',p:'la confirmación',v:'el Espíritu Santo, el fuego y ser testigos',x:['nav','adv','cua','ss'],
  t:'espiritu|fuego|pentecost|envia|testigo|paloma',
  l:'espiritu santo|ven espiritu|espiritu de dios|fuego|pentecost|dones|testigos|uncion|paloma|sopla'},
 exe:{n:'Exequias (difuntos)',p:'las exequias',v:'resurrección, esperanza y el buen pastor',x:['nav','adv','cua','ss','mar','aux','sav','bos'],
  t:'resurrecc|resucit|esperanza|buen pastor|mi pastor|vida eterna|consuelo|descans|moradas',
  l:'resurrecc|resucit|vida eterna|descans|casa del padre|moradas|buen pastor|mi pastor|consuelo|esperanza|en tus manos|no temas|vivire|vida nueva|cielo nuevo'},
 agr:{n:'Acción de gracias (aniversario, quince años, graduación)',p:'la acción de gracias',v:'gratitud, alabanza y bendición',x:['nav','adv','cua','ss','mar','aux','sav','bos'],
  t:'gracias|alabanza|alabad|bendic|bendito|gloria a dios|celebr|fiesta|alegr',
  l:'gracias|te damos gracias|alabanza|alabad|bendic|bendito|celebr|cantad al senor|alegr|por tantas'}};
const FIX=[[12,8,'Inmaculada Concepción','Solemnidad mariana. Para los salesianos, aniversario del inicio del Oratorio (1841).','mar'],[12,12,'Virgen de Guadalupe','Patrona de América.','mar'],[12,25,'Navidad','Nacimiento del Señor.','nav'],[1,1,'Santa María, Madre de Dios','Solemnidad mariana.','mar'],[1,31,'San Juan Bosco','Fiesta grande de la familia salesiana.','bos'],[5,6,'Santo Domingo Savio','Patrono de los jóvenes salesianos.','sav'],[5,24,'María Auxiliadora','Gran fiesta mariana salesiana.','aux'],[11,21,'Virgen del Quinche','Fiesta mariana muy querida en Pichincha.','mar']];
const FAUTO={'1-31':'bos','5-24':'aux','5-6':'sav','12-8':'mar','12-12':'mar','1-1':'mar','11-21':'mar'};


/*LIT*/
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


/* ---------- acordes ---------- */
const RT='(?:[Dd][Oo]|[Rr][Ee]|[Mm][Ii]|[Ff][Aa]|[Ss][Oo][Ll]|[Ll][Aa]|[Ss][Ii]|[A-G])',SUF='(?:maj|min|dim|aug|sus|add|m|M|º|°|\\+|\\d)*';
const CHS=RT+'[#b]?'+SUF+'(?:/'+RT+'[#b]?)?';
const RX1=new RegExp('^('+RT+')([#b]?)('+SUF+')(?:/('+RT+')([#b]?))?$');
const TOKRX=new RegExp('^[-–]?\\(?'+CHS+'(?:[-–]'+CHS+'|[-–]\\d+)*[-–]?\\)?$');
const EXRX=/^(?:[|\-\/%:.–—…]+|[-+]\d+|\d+|cte|bis|x\d+|\d+x|n\.?c\.?|\*+|\([^)]*\)|\/\/:?|:?\/\/|intro:?|introducci[oó]n:?|m|M|min|inv|arpegiado)$/i;
const NBI={c:0,d:2,e:4,f:5,g:7,a:9,b:11,do:0,re:2,mi:4,fa:5,sol:7,la:9,si:11};
const AM=[['C',''],['C','#'],['D',''],['E','b'],['E',''],['F',''],['F','#'],['G',''],['G','#'],['A',''],['B','b'],['B','']];
const LA=[['Do',''],['Do','#'],['Re',''],['Mi','b'],['Mi',''],['Fa',''],['Fa','#'],['Sol',''],['Sol','#'],['La',''],['Si','b'],['Si','']];
function nm(root,acc,n,nt,minor){const lat=root.length>1,i=((NBI[root.toLowerCase()]+(acc==='#'?1:acc==='b'?-1:0)+n)%12+12)%12;
if(nt==='la'||(nt==='auto'&&lat)){let [b,a]=LA[i];if(lat&&root===root.toLowerCase())b=b.toLowerCase();else if(lat&&root===root.toUpperCase())b=b.toUpperCase();return [b+a,false]}
const [b,a]=AM[i];return [b+a,lat&&minor&&root===root.toLowerCase()]}
function trOne(p,n,nt){const m=RX1.exec(p);if(!m)return p;let [r,addm]=nm(m[1],m[2],n,nt,true),suf=m[3];
if(r.length<=2&&/^[A-G]/.test(r)&&m[1].length>1){if(/^M(?!aj)/.test(suf))suf=suf.slice(1);if(addm&&!/^m(?!aj)/.test(suf))suf='m'+suf}
return r+suf+(m[4]?'/'+nm(m[4],m[5],n,nt,false)[0]:'')}
function trTok(t,n,nt){if(!TOKRX.test(t))return t;const m=/^([-–]?\(?)(.*?)([-–]?\)?)$/.exec(t);return m[1].replace(/[()]/g,'')+m[2].split(/([-–])/).map(x=>/^(\d*|[-–])$/.test(x)?x:trOne(x,n,nt)).join('')+m[3].replace(/[()]/g,'')}
function isChordLine(l){const tk=l.trim().split(/\s+/).filter(Boolean);let real=0;for(const t of tk){if(TOKRX.test(t))real++;else if(!EXRX.test(t))return false}return real>0}
const seg=(c,t)=>`<span class="sg"><b class="ch">${c?esc(c):'&nbsp;'}</b><span class="tx">${t?esc(t):'&nbsp;'}</span></span>`;
function words(arr){const ps=[];for(const {c,t} of arr){const parts=String(t).match(/[^ ]+ *| +/g)||[''];parts.forEach((x,k)=>ps.push({c:k?'':c,t:x}))}
let out='',w='';for(let k=0;k<ps.length;k++){w+=seg(ps[k].c,ps[k].t);if(/ $/.test(ps[k].t)||k===ps.length-1){out+=`<span class="w">${w}</span>`;w=''}}return out}
function pairSegs(cl,ly,n,nt){const pos=[];cl.replace(/\S+/g,(t,i)=>{pos.push([i,t]);return t});if(!pos.length)return esc(ly);const a=[];
if(pos[0][0]>0)a.push({c:'',t:ly.slice(0,pos[0][0])});
for(let k=0;k<pos.length;k++){const [i,t]=pos[k],j=k+1<pos.length?pos[k+1][0]:Math.max(ly.length,i+1);let tx=ly.slice(i,j);if(!tx)tx=' ';if(!tx.trim()&&k+1<pos.length)tx=' ';a.push({c:trTok(t,n,nt),t:tx})}return words(a)}
const linkify=t=>esc(t).replace(/https:\/\/[^\s<"']+/g,u=>`<a href="${u}" target="_blank" rel="noopener">${/youtu/.test(u)?'▶ Escuchar':'Abrir enlace'}</a>`);
const packed=(cl,ly)=>/^\s*\S+( \S+){2,}\s*$/.test(cl)&&cl.trim().length<ly.trim().length*0.55;
const sq=t=>t.replace(/\s{2,}/g,' ').trim();
function renderBody(body,n,nt,showCh){const lines=String(body||'').replace(/\r/g,'').split('\n');let h='',hide=false;
for(let i=0;i<lines.length;i++){const ln=lines[i];
if(/^\s*##!/.test(ln)){hide=!showCh;if(showCh)h+=`<div class="sec">${esc(ln.replace(/^\s*##!\s*/,''))}</div>`;continue}
if(/^\s*##/.test(ln)){hide=false;h+=`<div class="sec">${esc(ln.replace(/^\s*##\s*/,''))}</div>`;continue}
if(hide)continue;
if(/^\s*!/.test(ln)){const t=ln.replace(/^\s*!\s*/,'');if(/https:\/\//.test(t))h+=`<div class="mn lk">${linkify(t)}</div>`;else if(showCh)h+=`<div class="mn">${esc(t)}</div>`;continue}
if(!ln.trim()){h+='<div class="gap"></div>';continue}
if(isChordLine(ln)){const nx=lines[i+1];if(nx!=null&&nx.trim()&&!isChordLine(nx)&&!/^\s*(##|!)/.test(nx)&&!/\[[^\]]+\]/.test(nx)){if(!showCh)h+=`<div class="ly">${esc(sq(nx))}</div>`;else if(packed(ln,nx))h+=`<div class="cl">${esc(ln.trim().replace(/\S+/g,t=>trTok(t,n,nt)))}</div><div class="ly">${esc(sq(nx))}</div>`;else h+=`<div class="ln">${pairSegs(ln,nx,n,nt)}</div>`;i++;continue}
if(showCh)h+=`<div class="cl">${ln.replace(/\S+/g,t=>{const x=trTok(t,n,nt);return TOKRX.test(t)?`<b class="cc">${esc(x)}</b>`:esc(x)})}</div>`;continue}
if(/\[[^\]]+\]/.test(ln)){if(!showCh){h+=`<div class="ly">${esc(ln.replace(/\[[^\]]*\]/g,''))}</div>`;continue}
const a=[];let ch='';for(const p of ln.split(/(\[[^\]]*\])/)){if(/^\[.*\]$/.test(p)){if(ch)a.push({c:ch,t:' '});ch=trTok(p.slice(1,-1),n,nt)}else if(ch||p){a.push({c:ch,t:p});ch=''}}if(ch)a.push({c:ch,t:' '});h+=`<div class="ln">${words(a)}</div>`;continue}
h+=`<div class="ly">${esc(sq(ln))}</div>`}
return {h,mono:false}}
function lyricsOnly(body){let hd=false;return String(body||'').replace(/\r/g,'').split('\n').filter(l=>{if(/^\s*##!/.test(l)){hd=true;return false}if(/^\s*##/.test(l))hd=false;return !hd&&!isChordLine(l)&&!/^\s*!/.test(l)}).map(l=>/^\s*##/.test(l)?l.replace(/^\s*##\s*/,'').toUpperCase():sq(l.replace(/\[[^\]]*\]/g,''))).join('\n').replace(/\n{3,}/g,'\n\n').trim()}


function arc(r,a0,a1){const p=a=>[(150+r*Math.sin(a)).toFixed(1),(150-r*Math.cos(a)).toFixed(1)];const s=p(a0),e=p(a1);return `M${s[0]} ${s[1]}A${r} ${r} 0 ${a1-a0>Math.PI?1:0} 1 ${e[0]} ${e[1]}`}
function ring(t,L){const P=L.P,tot=dd(P.a0,P.a1),T=2*Math.PI;let g='';for(const p of P.list){const a0=dd(P.a0,p.from)/tot*T+.012,a1=(dd(P.a0,p.to)+1)/tot*T-.012;g+=`<path d="${arc(118,a0,a1)}" fill="none" stroke="${COL[PCOL[p.k]][0]}" stroke-width="${p.k===L.k?34:24}" opacity="${p.k===L.k?1:.55}"/>`}
const a=(dd(P.a0,t)+.5)/tot*T,x=(150+118*Math.sin(a)).toFixed(1),y=(150-118*Math.cos(a)).toFixed(1);
return `<svg class="ring" viewBox="0 0 300 300" role="img" aria-label="Rueda del año litúrgico; hoy en ${esc(PNAME[L.k])}">${g}<circle cx="${x}" cy="${y}" r="11" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/><text x="150" y="138" text-anchor="middle" font-size="22" font-weight="700">${esc(PNAME[L.k].replace(/ \(.*\)/,''))}</text><text x="150" y="162" text-anchor="middle" class="s">Hoy · ${esc(fd(t))}</text><text x="150" y="182" text-anchor="middle" class="s">Año litúrgico ${L.L-1}–${String(L.L).slice(2)}</text></svg>`}
function fiestas(t){const out=[];for(const y of [t.getFullYear(),t.getFullYear()+1]){for(const f of FIX)out.push({d:D(y,f[0],f[1]),n:f[2],x:f[3],k:f[4]});const E=easter(y);
out.push({d:add(E,-46),n:'Miércoles de Ceniza',x:'Comienza la Cuaresma.',k:'cua'},{d:add(E,-7),n:'Domingo de Ramos',x:'Comienza la Semana Santa.',k:'ss'},{d:E,n:'Domingo de Resurrección',x:'Comienza la Pascua.',k:'pas'},{d:add(E,49),n:'Pentecostés',x:'Cierra el tiempo de Pascua.',k:'ss'},{d:add(advent(y),-7),n:'Jesucristo, Rey del Universo',x:'Último domingo del año litúrgico.',k:'ord'},{d:advent(y),n:'Primer domingo de Adviento',x:'Empieza el nuevo año litúrgico.',k:'adv'})}
return out.filter(f=>dd(t,f.d)>=0).sort((a,b)=>a.d-b.d).slice(0,9)}

/* ---------- utilidades ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],MESL=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],DIA=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const fd=d=>d.getDate()+' '+MES[d.getMonth()];
const fdl=d=>DIA[d.getDay()]+' '+d.getDate()+' de '+MESL[d.getMonth()];
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const piso=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?D(+m[1],+m[2],+m[3]):null};
const today=()=>{const n=new Date();return D(n.getFullYear(),n.getMonth()+1,n.getDate())};
const nextSunday=()=>{const t=today();return add(t,(7-t.getDay())%7)};
const uid=()=>'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const ICON={edit:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/></svg>',
 unfs:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5"/></svg>',
 user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
 sliders:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
 gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
 down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 4v14M6 12l6 6 6-6"/></svg>',
pause:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
minimize:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 19h14"/></svg>',
back10:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><text x="12" y="15.5" text-anchor="middle" font-size="7.5" font-family="system-ui" font-weight="700" fill="currentColor" stroke="none">10</text></svg>',
fwd10:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/><text x="12" y="15.5" text-anchor="middle" font-size="7.5" font-family="system-ui" font-weight="700" fill="currentColor" stroke="none">10</text></svg>',
close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
 starf:'<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
 dots:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
 expand:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
 tabHoy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v18M6 8h12"/></svg>',
 tabSongs:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
 tabMisa:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>',
 tabCal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
};
const track=(name,data)=>{try{if(window.va)window.va('event',{name,data})}catch(e){}};
// cifras en formato es-EC: punto de miles (Marca §10.4)
const fmtN=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
// Endoso de incubación (Marca v1.2 §4.1). Se escribe solo aquí.
const ENDORSE='en Yachay Deep Labs';
const CREDIT=`<footer class="credit">Cancionero litúrgico · en <a href="https://www.yachaydeep.com/labs" target="_blank" rel="noopener">Yachay Deep Labs</a><br><a href="/privacidad">Privacidad</a> y <a href="/terminos">términos de uso</a></footer>`;
const libShort=l=>!l?'':/Catálogo/.test(l)?'Catálogo':/Misionero/.test(l)?'Jesús Misionero':/Folleto/.test(l)?'Folleto de cantos':/Cancionero salesiano/.test(l)?'Salesiano 2018':/salesiano/i.test(l)?'Salesiano con acordes':/Ambato/.test(l)?'Ambato':/Villancicos/.test(l)?'Villancicos':l.split(/[(·,]/)[0].trim();
const hasAudio=s=>/https:\/\/(www\.)?youtu/.test(s.b||'');

/* ---------- estado ---------- */
let BASE=[];            // canciones del cancionero compartido
let OV=Object.assign({ed:{},del:[],fav:[],misas:[],draft:null,last:null},store.get('cl2-ov',{}));
const P=Object.assign({ch:null,nt:'am',fs:19,theme:'auto',tr:{}},store.get('cl2-prefs',{}));
// notación homogénea: «Como vienen» pasa a C D E (quien prefiera Do Re Mi lo elige en ajustes)
if(P.nt!=='la')P.nt='am';
let F=Object.assign({q:'',ti:'',mo:'',lib:'',sec:'',lyr:false,fav:false,aud:false,sort:'mo'},store.get('cl2-f',{}));
let SONGS=[],BYID=new Map();
let ROLE=store.get('cl2-rol','coro');
// editor: clave de edición o cuenta de administración (edita cantos y guarda videos para todos).
// prepara: cuenta aprobada para preparar misas (arma, guarda y comparte; los cambios a cantos y videos irán por aprobación).
const canEdit=()=>ROLE==='editor';const canArmar=()=>ROLE==='editor'||ROLE==='prepara';
// Cuenta de Google (servicio /api en Railway). PREPARA: puede armar misas y guardarlas en la cuenta.
let CUENTA=null;const PREPARA=r=>r==='coordinador'||r==='admin';const sincroniza=()=>!!(CUENTA&&PREPARA(CUENTA.rol));
const saveOV=()=>{if(!store.set('cl2-ov',OV))toast('No se pudo guardar en este celular: el almacenamiento está lleno')};
const saveP=()=>store.set('cl2-prefs',P);
const saveF=()=>store.set('cl2-f',F);
// Cambios aprobados de la comunidad (propuestas): líneas corregidas, títulos, videos y cantos nuevos. Llegan de /cambios.
let CAMBIOS=store.get('cl2-cambios',null);
const SIN_CACHE=o=>{for(const k of ['_h','_bn','_sc','_tg','_ts','_tn','_ce'])delete o[k];return o};
function conCambios(s){const C=CAMBIOS;if(!C)return s;const L=C.lineas&&C.lineas[s.id],T=C.titulos&&C.titulos[s.id],B=C.cuerpos&&C.cuerpos[s.id];if(!L&&!T&&B==null)return s;
 const o=SIN_CACHE(Object.assign({},s));if(T)o.t=T;if(typeof B==='string')o.b=B;if(L&&o.b){const ls=o.b.split('\n');for(const x of L){const k=ls[x.i]===x.actual?x.i:ls.indexOf(x.actual);if(k>=0)ls[k]=x.nuevo}o.b=ls.join('\n')}return o}
const nuevosDe=C=>((C&&C.nuevos)||[]).filter(c=>c&&/^x\d+$/.test(c.id)&&c.t&&c.b).map(c=>({id:c.id,no:'',t:String(c.t),a:String(c.a||''),mo:c.mo||[],ti:c.ti||[],sec:'Comunidad',lib:'Propuestas de la comunidad',b:String(c.b)}));
function rebuild(){const del=new Set(OV.del);SONGS=[];BYID=new Map();
 for(const s0 of [...BASE,...nuevosDe(CAMBIOS)]){if(del.has(s0.id))continue;const s=conCambios(s0);const e=OV.ed[s.id];const o=e?Object.assign({},s,e,{mine:true}):s;SONGS.push(o)}
 for(const id in OV.ed){if(!BYID.has(id)&&id.startsWith('u')&&!del.has(id))SONGS.push(Object.assign({mine:true,added:true},OV.ed[id]))}
 for(const s of SONGS)BYID.set(s.id,s);
 // Versiones: cantos con el mismo título (de distintos libros o arreglos) se agrupan; cada uno conserva su id
 VERS=new Map();for(const s of SONGS){const k=verKey(s);s._vk=k;if(!k)continue;const g=VERS.get(k);if(g)g.push(s);else VERS.set(k,[s])}
 for(const g of VERS.values())if(g.length>1)g.sort((a,b)=>(a.no||99999)-(b.no||99999)||a.id.localeCompare(b.id))}
let VERS=new Map();
const verKey=s=>norm(s.t||'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const versOf=s=>{const g=VERS.get(s._vk);return g&&g.length>1?g:null};
function verLabels(g){const c={},n={};g.forEach(x=>{const l=libShort(x.lib)||'Propia';c[l]=(c[l]||0)+1});return g.map(x=>{const l=libShort(x.lib)||'Propia';n[l]=(n[l]||0)+1;return c[l]>1?l+' '+n[l]:l})}
let ALIAS={};
const byId=id=>BYID.get(id)||BYID.get(ALIAS[id]);
// cantos fusionados: llevar favoritos, misas y tonos al id que quedó
function migrateAlias(){if(!Object.keys(ALIAS).length)return;const m=id=>ALIAS[id]||id;let ch=false;
 if(Array.isArray(OV.fav)){const f=[...new Set(OV.fav.map(m))];if(f.join()!==OV.fav.join()){OV.fav=f;ch=true}}
 for(const d of [OV.draft,OV.last,...(OV.misas||[])])if(d&&d.items)for(const k in d.items){const n=m(d.items[k]);if(n!==d.items[k]){d.items[k]=n;ch=true}}
 for(const k in P.tr)if(ALIAS[k]&&P.tr[ALIAS[k]]===undefined){P.tr[ALIAS[k]]=P.tr[k];delete P.tr[k];saveP()}
 if(ch)saveOV()}
const isFav=id=>OV.fav.includes(id);

/* ---------- interfaz base ---------- */
let tT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),2600)}
function applyTheme(){const r=document.documentElement;if(P.theme==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',P.theme);
 const L=lit(today());const c=COL[L.col][0];r.style.setProperty('--acc',c);const m=document.querySelector('meta[name=theme-color]');if(m)m.content=c}
function seasonLine(){const L=lit(today());return `${L.w}, ciclo ${L.cycle}`}
function modeSeg(cls){return `<div class="seg ${cls||''}" role="group" aria-label="Qué mostrar"><button data-mode="0" aria-pressed="${!P.ch}">Letra</button><button data-mode="1" aria-pressed="${!!P.ch}">Acordes</button></div>`}
function topbar(title,{back,actions}={}){return `<div class="appbar"><div class="brandbar"><div class="wrap bb"><div class="brand"><a class="bhome" href="/inicio" aria-label="Cancionero litúrgico, portada"><img src="/icons/icon.svg" alt="" width="32" height="32"></a><span><a class="bhome" href="/inicio">Cancionero litúrgico</a><a class="blabs" href="https://www.yachaydeep.com/labs" target="_blank" rel="noopener">${ENDORSE}</a></span></div><button type="button" class="ib bsearch" data-gsopen aria-label="Buscar una canción" aria-expanded="false">${ICON.search}</button>${cuentaBtn()}<div class="bsrch" hidden>${gsMarkup('Busca una canción')}<button type="button" class="btn quiet sm" data-gsclose>Cerrar</button></div></div></div><header class="top"><div class="wrap bar">${back?`<a class="ib" href="${back}" aria-label="Volver">${ICON.back}</a>`:''}<h1>${esc(title)}</h1>${actions||''}</div><div class="wrap season">${esc(seasonLine())}</div></header></div>`}
/* el coro (clave del coro o QR) solo canta: Misa o Novena según lo último que le compartieron, Canciones y Calendario */
const lastShare=()=>store.get('cl2-share',null);
function tabs(cur){let T;
 if(canArmar())T=[['hoy','Misa de hoy',ICON.tabHoy],['canciones','Canciones',ICON.tabSongs],['misa','Armar misa',ICON.tabMisa],['cal','Calendario',ICON.tabCal]];
 else{const sh=lastShare(),nov=sh&&sh.k==='novena';T=[[nov?sh.h:(sh?sh.h:'hoy'),nov?'Novena':'Misa',ICON.tabHoy,'first'],['canciones','Canciones',ICON.tabSongs],['cal','Calendario',ICON.tabCal]];if(cur==='hoy'||cur==='misa')cur='first'}
 return `<nav class="tabs${T.length===3?' t3':''}" aria-label="Secciones"><div class="wrap">${T.map(([k,n,i,id])=>`<a href="#${esc(k)}" ${cur===(id||k)?'aria-current="page"':''}>${i}${n}</a>`).join('')}</div></nav>`}
function bindMode(root){root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{P.ch=b.dataset.mode==='1';saveP();render()})}

/* hoja inferior */
let sheetClose=null;
function sheet({title,body,foot,tall,onOpen}){closeSheet();const w=document.createElement('div');w.className='sheet-wrap';
 w.innerHTML=`<div class="scrim" data-x></div><div class="sheet ${tall?'tall':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="sheet-h"><h2>${esc(title)}</h2><button class="ib" data-x aria-label="Cerrar">${ICON.close}</button></div><div class="sheet-b" tabindex="0">${body}</div>${foot?`<div class="sheet-f">${foot}</div>`:''}</div>`;
 document.body.appendChild(w);const prev=document.activeElement;document.body.style.overflow='hidden';
 w.querySelectorAll('[data-x]').forEach(x=>x.onclick=()=>closeSheet());
 sheetClose=()=>{w.remove();document.body.style.overflow='';sheetClose=null;if(prev&&prev.focus)try{prev.focus()}catch(e){}};
 const f=w.querySelector('input,button:not([data-x]),select');if(f&&!('ontouchstart' in window))f.focus();
 if(onOpen)onOpen(w);return w}
function closeSheet(){if(sheetClose)sheetClose()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(sheetClose)closeSheet();else if(!$('#canto')?.hidden)closeCanto()}});

/* ---------- lista de canciones ---------- */
const SEASONS=['adv','nav','ord','cua','ss','pas'];
let SCOPE=null;
function filtered(){const q=norm(F.q).trim(),qs=q?q.split(/\s+/):[],num=/^\d{1,4}$/.test(q);
 return SONGS.filter(s=>{if(SCOPE){if(SCOPE.k==='mo'){if(SCOPE.v==='otros'?s.mo.length:!s.mo.includes(SCOPE.v))return false}else if(!s.ti.includes(SCOPE.v))return false}if(F.ti&&!s.ti.includes(F.ti))return false;if(F.mo&&!s.mo.includes(F.mo))return false;if(F.lib&&(s.lib||'')!==F.lib)return false;if(F.sec&&s.sec!==F.sec)return false;
  if(F.lyr&&!s.b)return false;if(F.fav&&!isFav(s.id))return false;if(F.aud&&!hasAudio(s))return false;
  if(num)return String(s.no||'')===q;if(qs.length){const hay=hayOf(s);if(!qs.every(w=>hay.includes(w)))return false}return true})}
/* índice de búsqueda único (lista, selector de misa y de novena): también encuentra por tiempo, fiesta o momento */
const TIX={mar:'maria virgen',bos:'salesiano salesianos',aux:'maria virgen don bosco',sav:'salesiano',nav:'villancico villancicos navideño',pas:'pascual resurreccion',cua:'cuaresmal',ss:'pasion'};
function tagsOf(s){return s._tg||(s._tg=norm([...(s.ti||[]).map(k=>(TI[k]?TI[k][0]:'')+' '+(TIX[k]||'')),...(s.mo||[]).map(m=>MON[m]||'')].join(' ')))}
function hayOf(s){return s._h||(s._h=norm(s.t+' '+(s.alt||[]).join(' ')+' '+(s.a||'')+' '+(s.sec||'')+' '+tagsOf(s)+' '+(s.b||'').replace(/\[[^\]]*\]/g,'')))}
/* relevancia de búsqueda: primero el título, luego la frase en la letra */
function score(s,q,qs){const ts=s._ts||(s._ts=[s.t,...(s.alt||[])].map(norm));let best=0;for(const t of ts)best=Math.max(best,score1(s,t,q,qs));return best}
function score1(s,t,q,qs){const tw=t.split(/[^a-z0-9ñ]+/).filter(Boolean);
 if(t===q)return 100;if(t.startsWith(q))return 92;
 if(qs.every((w,i)=>tw.some(x=>x.startsWith(w))))return t.includes(q)?85:80;
 if(qs.every(w=>t.includes(w)))return 70;
 const a=norm(s.a||'');if(qs.every(w=>(t+' '+a).includes(w)))return 60;
 if(qs.every(w=>tagsOf(s).includes(w)))return 50;
 const b=s._bn||(s._bn=norm((s.b||'').replace(/^\s*[!#].*$/gm,'')).replace(/\s+/g,' '));
 if(b.includes(q))return 40;return 10}
function scoreLabel(v){return v>=60?'Coinciden en el título':v>=50?'Por tiempo, fiesta o momento':v>=40?'La frase aparece en la letra':'Las palabras aparecen en la letra'}
const firstMo=s=>s.mo.length?s.mo.reduce((a,b)=>MOI[a]<=MOI[b]?a:b):'';
function rowHTML(s){const sub=s.mo.length?s.mo.map(m=>MON[m]).join(', '):(s.sec||'');
 return `<a class="row" href="#c/${esc(s.id)}"><span class="no">${s.no?esc(s.no):''}</span><span><b>${esc(s.t)}</b><small>${esc(sub)}${s.a?', '+esc(s.a):''}</small></span><span class="meta">${hasAudio(s)?`<span class="ico" title="Tiene audio">${ICON.play}</span>`:''}${isFav(s.id)?`<span class="fav" aria-label="Favorita"><span class="ico" style="color:var(--gold)">${ICON.starf}</span></span>`:''}${versOf(s)?`<span class="pill vers">${versOf(s).length} versiones</span>`:s.b?`<span class="pill">${esc(libShort(s.lib)||'Propia')}</span>`:'<span class="pill">sin letra</span>'}</span></a>`}
let LIMIT=120;
function activeChips(){const c=[];if(F.ti)c.push(['ti',TI[F.ti][0]]);if(F.mo)c.push(['mo',MON[F.mo]]);if(F.lib)c.push(['lib',libShort(F.lib)]);if(F.sec)c.push(['sec',F.sec]);if(F.lyr)c.push(['lyr','Solo con letra']);return c}
const noFilters=()=>!F.ti&&!F.mo&&!F.lib&&!F.sec&&!F.lyr&&!F.fav&&!F.aud;
/* tarjetas de Canciones (boceto C con momentos del boceto B, aprobado por Carlos el 3-dic-2026) */
const MOICON={ent:['M5 21V4h10v17M15 12h6M18 9l3 3-3 3M10 12h.01','#fde8e8','#a33a3a'],per:['M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4','#fdeedd','#9a5212'],glo:['M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z','#fdf6d8','#7d5f00'],
 sl:['M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5','#eaf6dc','#3f6b1c'],ale:['M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z','#ddf3ee','#1d6b5a'],
 ofe:['M12 21V8M12 8c-3 0-4-3-4-5 3 0 4 2 4 5zM12 8c3 0 4-3 4-5-3 0-4 2-4 5zM12 14c-3 0-4-3-4-5 3 0 4 2 4 5zM12 14c3 0 4-3 4-5-3 0-4 2-4 5z','#fdf3dc','#855700'],
 san:['M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3','#fff4cc','#735a00'],pn:['M12 3v18M7 8h10','#e6e6ff','#3b3fa3'],
 paz:['M3 13c4 0 6-2 7-5l4 3 7-6-3 9c-2 5-7 7-12 5','#e7f5f9','#1f6680'],cor:['M4 12a8 6 0 0 1 16 0v5H4zM9 9l-1 3M13 8l-1 3M17 9l-1 3','#f6ece2','#7a4a22'],
 com:['M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v5M8 21h8','#f1e4fb','#6a3d9a'],gra:['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z','#fbe4f1','#9a2e6a'],
 fin:['M14 4H5v16h9M10 12h11M18 9l3 3-3 3','#dcefff','#1f5aa0'],otros:['M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z','#eceff3','#4a5563']};
function seasonArt(key,L){const wk=+((/^(\d)/.exec(L.w||'')||[])[1]||1);
 if(key==='adv'){const c=[['16','36','34','#6a3d9a',1],['36','30','40','#6a3d9a',2],['56','30','40','#e58fb6',3],['76','36','34','#6a3d9a',4]];
  return `<svg width="104" height="88" viewBox="0 0 104 88" role="img" aria-label="Corona de Adviento con ${wk} vela${wk>1?'s':''} encendida${wk>1?'s':''}"><ellipse cx="52" cy="72" rx="46" ry="12" fill="#3f7a4a"/><ellipse cx="52" cy="70" rx="38" ry="8" fill="#5a9a5e"/>${c.map(([x,y,h,f,n])=>`<rect x="${x}" y="${y}" width="12" height="${h}" rx="2" fill="${f}"/>${n<=wk?`<path d="M${+x+6} ${+y-18}c5 6 5 11 0 14-5-3-5-8 0-14z" fill="#f2b233"/><path d="M${+x+6} ${+y-12}c2 3 2 6 0 7-2-1-2-4 0-7z" fill="#fff3c4"/>`:''}`).join('')}<circle cx="18" cy="68" r="3" fill="#b3261e"/><circle cx="86" cy="70" r="3" fill="#b3261e"/><circle cx="52" cy="78" r="3" fill="#b3261e"/></svg>`}
 if(key==='nav')return `<svg width="84" height="96" viewBox="0 0 84 96" role="img" aria-label="Árbol de Navidad"><path d="M42 6l4 8h9l-7 5 3 9-9-6-9 6 3-9-7-5h9z" fill="#e8a838"/><path d="M42 26 18 54h12L12 76h60L54 54h12z" fill="#2f7d4a"/><rect x="36" y="76" width="12" height="14" fill="#7a4a22"/><circle cx="34" cy="50" r="3.5" fill="#b3261e"/><circle cx="52" cy="60" r="3.5" fill="#e8a838"/><circle cx="30" cy="68" r="3.5" fill="#2b66b0"/><circle cx="56" cy="72" r="3.5" fill="#b3261e"/></svg>`;
 if(key==='cua')return `<svg width="84" height="96" viewBox="0 0 84 96" role="img" aria-label="Cruz con paño morado"><rect x="37" y="8" width="10" height="80" rx="2" fill="#7a4a22"/><rect x="14" y="26" width="56" height="10" rx="2" fill="#7a4a22"/><path d="M22 36c8 10 32 10 40 0l-4 30c-8 6-24 6-32 0z" fill="#6a3d9a"/><path d="M14 90h56" stroke="#8a7a6a" stroke-width="4" stroke-linecap="round"/></svg>`;
 if(key==='ss')return `<svg width="84" height="96" viewBox="0 0 84 96" role="img" aria-label="Cruz con palmas"><rect x="37" y="8" width="10" height="80" rx="2" fill="#7a4a22"/><rect x="16" y="26" width="52" height="10" rx="2" fill="#7a4a22"/><path d="M14 88c10-20 16-36 18-52M14 88c-2-10 2-20 10-28M20 76c8-2 12-6 14-12" stroke="#2f7d4a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M70 88c-10-20-16-36-18-52M70 88c2-10-2-20-10-28M64 76c-8-2-12-6-14-12" stroke="#2f7d4a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M30 36h24" stroke="#b3261e" stroke-width="4"/></svg>`;
 if(key==='pas')return `<svg width="84" height="96" viewBox="0 0 84 96" role="img" aria-label="Cirio pascual encendido"><circle cx="42" cy="22" r="18" fill="#fdf0c2"/><path d="M42 6c7 8 7 14 0 18-7-4-7-10 0-18z" fill="#f2b233"/><rect x="30" y="28" width="24" height="60" rx="3" fill="#fffaf0" stroke="#d8c9a3" stroke-width="2"/><path d="M42 40v22M34 48h16" stroke="#b3261e" stroke-width="3"/><text x="42" y="80" text-anchor="middle" font-size="9" font-family="system-ui" font-weight="700" fill="#9a7412">A Ω</text></svg>`;
 return `<svg width="84" height="96" viewBox="0 0 84 96" role="img" aria-label="Espigas de trigo"><path d="M42 90V20M30 90V36M54 90V36" stroke="#5a7a2a" stroke-width="3" stroke-linecap="round"/>${[[42,20],[30,36],[54,36]].map(([x,y])=>[0,10,20].map(d=>`<ellipse cx="${x-5}" cy="${y+d}" rx="4" ry="7" transform="rotate(-25 ${x-5} ${y+d})" fill="#c9a53a"/><ellipse cx="${x+5}" cy="${y+d}" rx="4" ry="7" transform="rotate(25 ${x+5} ${y+d})" fill="#c9a53a"/>`).join('')).join('')}</svg>`}
const SDESC={adv:'para preparar la llegada del Señor',nav:'y villancicos',cua:'para el camino de conversión',ss:'para la Semana Santa',pas:'de resurrección y del Espíritu',ord:'para el tiempo ordinario'};
const SBG={adv:'#efe7f7',nav:'#fbf3dc',cua:'#efe7f7',ss:'#fbe6e4',pas:'#fbf3dc',ord:'#e8f4e8'};
function cardsHTML(){const cnt=f=>SONGS.reduce((a,s)=>a+(f(s)?1:0),0),L=lit(today()),k=L.key,n=cnt(s=>s.ti.includes(k));
 const mc=MO.map(([m,nm])=>[m,nm,cnt(s=>s.mo.includes(m))]).filter(x=>x[2]);const ot=cnt(s=>!s.mo.length);if(ot)mc.push(['otros','Otros cantos',ot]);
 const tc=TIO.filter(t=>t!=='todo'&&t!=='ord'&&t!==k).map(t=>[t,TI[t][0],cnt(s=>s.ti.includes(t)),TI[t][1]]).filter(x=>x[2]);
 const icon=m=>{const [d,bg,fg]=MOICON[m]||MOICON.otros;return `<span class="mi" style="background:${bg};color:${fg}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg></span>`};
 return `<a class="sbanner" href="#ti/${k}" style="--sb:${SBG[k]||'#f1eef5'};--sc:${TI[k][1]}">${seasonArt(k,L)}<span class="sb-t"><small>Tiempo actual</small><b>${esc(TI[k][0])}</b><span>${n?`${fmtN(n)} cantos ${SDESC[k]||''}`:'Cantos para este tiempo'}</span><span class="sb-l">Ver cantos de ${esc(TI[k][0])}</span></span></a>
 <h2 class="cards-h">Momentos de la misa</h2><div class="mcards">${mc.map(([m,nm,c])=>`<a class="mcard" href="#mo/${m}">${icon(m)}<span class="mt"><b>${esc(nm)}</b><small>${fmtN(c)} canto${c===1?'':'s'}</small></span></a>`).join('')}</div>
 <h2 class="cards-h">Otros tiempos y fiestas</h2><div class="tcards">${tc.map(([t,nm,c,col])=>`<a class="tcard" href="#ti/${t}"><span class="dot" style="background:${col}"></span><b>${esc(nm)}</b><small>${fmtN(c)}</small></a>`).join('')}</div>`}
function viewSongs(){const L=lit(today()),arr=filtered();
 const qn0=norm(F.q).trim(),cards=!SCOPE&&!qn0&&noFilters();
 const qn=norm(F.q).trim(),qq=qn?qn.split(/\s+/):[],byRel=qq.length&&!/^\d{1,4}$/.test(qn);
 if(byRel){arr.forEach(s=>s._sc=score(s,qn,qq));arr.sort((a,b)=>b._sc-a._sc||a.t.localeCompare(b.t,'es'))}
 else if(F.sort==='az'||(SCOPE&&SCOPE.k==='mo'&&F.sort==='mo'))arr.sort((a,b)=>a.t.localeCompare(b.t,'es'));
 else if(F.sort==='no')arr.sort((a,b)=>(a.no||99999)-(b.no||99999)||a.t.localeCompare(b.t,'es'));
 else arr.sort((a,b)=>(MOI[firstMo(a)]??99)-(MOI[firstMo(b)]??99)||a.t.localeCompare(b.t,'es'));
 if(!/^\d{1,4}$/.test(qn)){const vis=new Set(),out=[];for(const s of arr){const k=versOf(s)?s._vk:null;if(k){if(vis.has(k))continue;vis.add(k)}out.push(s)}arr.length=0;arr.push(...out)}
 let list='';
 if(cards)list=cardsHTML();
 else if(!arr.length)list=`<div class="empty"><h3>No hay canciones con esa búsqueda</h3><p>Prueba con otra palabra o quita algún filtro.</p>${activeChips().length||F.fav||F.aud?'<button class="btn" data-clear>Quitar filtros</button>':''}</div>`;
 else{const shown=arr.slice(0,LIMIT);
  if(F.sort==='mo'&&!F.q&&!(SCOPE&&SCOPE.k==='mo')){let g=null;for(const s of shown){const k=firstMo(s);if(k!==g){g=k;const n=arr.filter(x=>firstMo(x)===k).length;list+=`<div class="gh">${esc(k?MON[k]:'Otros cantos')}<small>${n}</small></div>`}list+=rowHTML(s)}}
  else if(byRel){let g=null;for(const s of shown){const k=scoreLabel(s._sc);if(k!==g){g=k;list+=`<div class="gh">${esc(k)}<small>${arr.filter(x=>scoreLabel(x._sc)===k).length}</small></div>`}list+=rowHTML(s)}}
  else list=shown.map(rowHTML).join('');
  if(arr.length>LIMIT)list+=`<button class="btn more" data-more>Mostrar ${Math.min(200,arr.length-LIMIT)} más</button>`}
 list+=`${CREDIT}`;
 const nAct=activeChips().length;
 const quick=`<button class="chip" data-q="hoy" aria-pressed="${F.ti===L.key&&!F.mo}"><span class="dot" style="background:${TI[L.key][1]}"></span>Para hoy: ${esc(TI[L.key][0])}</button><button class="chip" data-q="fav" aria-pressed="${F.fav}">Favoritas</button><button class="chip" data-q="aud" aria-pressed="${F.aud}">Con audio</button>${activeChips().filter(c=>!(c[0]==='ti'&&F.ti===L.key)).map(([k,n])=>`<button class="chip" aria-pressed="true" data-rm="${k}">${esc(n)}<span class="x" aria-hidden="true">×</span><span class="sr">Quitar filtro</span></button>`).join('')}`;
 return topbar('Canciones',{actions:modeSeg()+`<button class="ib" data-settings aria-label="Ajustes">${ICON.gear}</button>`})+`<main class="wrap">
 <div class="searchbar" id="sb"><div class="searchrow"><label class="search"><span class="sr">Buscar canción</span>${ICON.search}<input type="search" id="q" placeholder="Título, número o una frase" value="${esc(F.q)}" autocomplete="off" enterkeyhint="search"><button type="button" class="qx" data-qx aria-label="Borrar la búsqueda" ${F.q?'':'hidden'}>${ICON.close}</button></label><button class="btn quiet" data-filters aria-label="Filtros">${ICON.sliders}${nAct?`<span>${nAct}</span>`:''}</button></div>
 <div class="chips scroll" style="margin-top:10px">${quick}</div></div>
 <div id="slist">${SCOPE?`<div class="scope-h"><a class="btn quiet" href="#canciones" data-scback>‹ Volver</a><h2>${esc(SCOPE.k==='mo'?(SCOPE.v==='otros'?'Otros cantos':MON[SCOPE.v]):TI[SCOPE.v][0])}</h2><span class="note">${fmtN(arr.length)} canto${arr.length===1?'':'s'}</span></div>`:(cards?'':`<p class="count">${arr.length===SONGS.length?`${fmtN(SONGS.length)} canciones`:`${fmtN(arr.length)} de ${fmtN(SONGS.length)} canciones`}</p>`)}${list}</div><p class="cnew">¿Falta un canto en el cancionero? <button type="button" class="lnk" data-cnew>Propónlo</button></p></main>`+tabs('canciones')}
function bindSongList(r){r=r||$('#app');
 r.querySelectorAll('.mcard,.tcard,.sbanner').forEach(a=>a.addEventListener('click',()=>{try{sessionStorage.setItem('cl-cards-y',String(scrollY))}catch(e){}}));
 const cl=r.querySelector('[data-clear]');if(cl)cl.onclick=()=>{Object.assign(F,{q:'',ti:'',mo:'',lib:'',sec:'',lyr:false,fav:false,aud:false});saveF();render()};
 const mo=r.querySelector('[data-more]');if(mo)mo.onclick=()=>{LIMIT+=200;refreshSongList()}}
function refreshSongList(){const ol=$('#slist');if(!ol){render(true);return}const t=document.createElement('div');t.innerHTML=viewSongs();const nl=t.querySelector('#slist');if(!nl){render(true);return}ol.replaceWith(nl);bindSongList(nl)}
function bindSongs(){const r=$('#app');bindMode(r);
 bindSongList(r);
 if(!SCOPE&&r.querySelector('.mcards')){let y=0;try{y=+sessionStorage.getItem('cl-cards-y')||0;sessionStorage.removeItem('cl-cards-y')}catch(e){}if(y)requestAnimationFrame(()=>scrollTo(0,y))}
 const q=$('#q');let qt;const qx=r.querySelector('[data-qx]');if(qx)qx.onclick=()=>{F.q='';LIMIT=120;saveF();render();const n=$('#q');if(n)n.focus()};q.addEventListener('input',()=>{if(qx)qx.hidden=!q.value;clearTimeout(qt);qt=setTimeout(()=>{F.q=q.value;LIMIT=120;saveF();refreshSongList()},180)});
 r.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const k=b.dataset.q,L=lit(today());if(k==='hoy'){F.ti=F.ti===L.key?'':L.key}else if(k==='fav')F.fav=!F.fav;else F.aud=!F.aud;LIMIT=120;saveF();render()});
 r.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const k=b.dataset.rm;F[k]=k==='lyr'?false:'';if(k==='lib')F.sec='';saveF();render()});
  r.querySelector('[data-filters]').onclick=filtersSheet;r.querySelector('[data-settings]').onclick=settingsSheet;
 const sb=$('#sb');if(sb)document.documentElement.style.setProperty('--sbh',sb.offsetHeight+'px')}
const libs=()=>{const o=[];for(const s of SONGS)if(s.lib&&!o.includes(s.lib))o.push(s.lib);return o};
const secsOf=lib=>{const o=[];for(const s of SONGS)if(s.sec&&(!lib||s.lib===lib)&&!o.includes(s.sec))o.push(s.sec);return o};
function filtersSheet(){const T={...F};const draw=()=>{const n=(()=>{const keep=F;F=T;const c=filtered().length;F=keep;return c})();
  return {body:`<div class="fldl" style="margin-top:14px">Tiempo litúrgico o fiesta</div><div class="chips">${['',...TIO].map(k=>`<button class="chip" data-f-ti="${k}" aria-pressed="${T.ti===k}">${k?`<span class="dot" style="background:${TI[k][1]}"></span>${esc(TI[k][0])}`:'Todos'}</button>`).join('')}</div>
  <div class="fldl" style="margin-top:18px">Momento de la misa</div><div class="chips">${[['','Todos'],...MO].map(([k,n])=>`<button class="chip" data-f-mo="${k}" aria-pressed="${T.mo===k}">${esc(n)}</button>`).join('')}</div>
  <label class="fld" style="margin-top:18px"><span>Cancionero</span><select data-f-lib><option value="">Todos los cancioneros</option>${libs().map(l=>`<option value="${esc(l)}" ${T.lib===l?'selected':''}>${esc(l)}</option>`).join('')}</select></label>
  ${T.lib?`<label class="fld"><span>Sección del cancionero</span><select data-f-sec><option value="">Todas</option>${secsOf(T.lib).map(x=>`<option ${T.sec===x?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`:''}
  <label class="fld"><span>Orden</span><select data-f-sort><option value="mo" ${T.sort==='mo'?'selected':''}>Por momento de la misa</option><option value="az" ${T.sort==='az'?'selected':''}>Por título (A–Z)</option><option value="no" ${T.sort==='no'?'selected':''}>Por número</option></select></label>
  <label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" data-f-lyr ${T.lyr?'checked':''} style="width:22px;height:22px;accent-color:var(--acc)"> Ocultar las que no tienen letra</label>`,foot:`<button class="btn" data-f-clear>Quitar filtros</button><button class="btn pri" data-f-ok>Ver ${n} canciones</button>`}};
 const open=()=>{const d=draw();const w=sheet({title:'Filtros',body:d.body,foot:d.foot,tall:true});
  w.querySelectorAll('[data-f-ti]').forEach(b=>b.onclick=()=>{T.ti=b.dataset.fTi;re()});w.querySelectorAll('[data-f-mo]').forEach(b=>b.onclick=()=>{T.mo=b.dataset.fMo;re()});
  w.querySelector('[data-f-lib]').onchange=e=>{T.lib=e.target.value;T.sec='';re()};const se=w.querySelector('[data-f-sec]');if(se)se.onchange=e=>{T.sec=e.target.value;re()};
  w.querySelector('[data-f-sort]').onchange=e=>{T.sort=e.target.value;re()};w.querySelector('[data-f-lyr]').onchange=e=>{T.lyr=e.target.checked;re()};
  w.querySelector('[data-f-clear]').onclick=()=>{Object.assign(T,{ti:'',mo:'',lib:'',sec:'',lyr:false});re()};
  w.querySelector('[data-f-ok]').onclick=()=>{Object.assign(F,T);LIMIT=120;saveF();closeSheet();render()}};
 const re=()=>{const y=document.querySelector('.sheet-b')?.scrollTop||0;open();const b=document.querySelector('.sheet-b');if(b)b.scrollTop=y};open()}

/* ---------- canción ---------- */
function toneLabel(s){const n=P.tr[s.id]||0,k=s.k?trTok(s.k.trim(),n,P.nt):'';return k?`Tono ${k}`:n?(n>0?'+':'')+n:'Original'}
function viewSong(s){if(EDITA&&EDITA.id===s.id)return viewEdit(s);const n=P.tr[s.id]||0,r=renderBody(s.b,n,P.nt,!!P.ch);
 const vg=versOf(s),vl=vg?verLabels(vg):[],vi=vg?vg.indexOf(s):-1;
 const tags=[...s.ti.filter(k=>TI[k]).map(k=>`<span class="pill"><span class="dot" style="background:${TI[k][1]};width:8px;height:8px;margin-right:4px"></span>${esc(TI[k][0])}</span>`),...s.mo.map(m=>`<span class="pill">${esc(MON[m])}</span>`)].join('');
 return topbar('Canción',{back:'#canciones',actions:`<button class="ib" data-more aria-label="Más opciones">${ICON.dots}</button>`})+`<main class="wrap">
 <div style="padding:20px 0 6px">${s.lib?`<div class="note">Del ${esc(s.lib)}${s.nl?`, n.º ${esc(s.nl)} en el libro`:''}${s.sec?`, sección ${esc(s.sec)}`:''}</div>`:''}<h2 class="stitle" style="font-size:clamp(28px,7vw,38px);margin-top:4px">${s.no?`<span class="sno" aria-label="Canto número ${esc(s.no)}">${esc(s.no)}</span>`:''}<span>${esc(s.t)}</span></h2>${s.alt&&s.alt.length?`<div class="note" style="margin-top:2px">También se conoce como ${s.alt.map(x=>'«'+esc(x)+'»').join(', ')}</div>`:''}${s.a?`<div style="color:var(--mut);margin-top:4px">${esc(s.a)}</div>`:''}<div class="chips" style="margin-top:10px;gap:6px">${tags}</div>${s.mine?'<p class="note" style="margin:8px 0 0">Tiene cambios guardados en este celular.</p>':''}${vg?`<div class="versbar"><span class="note">Versión ${vi+1} de ${vg.length}</span><div class="chips" role="group" aria-label="Versiones de este canto">${vg.map((x,k)=>`<button class="chip" data-ver="${esc(x.id)}" aria-pressed="${x===s}" title="${esc(primeraLinea(x))}">${esc(vl[k])}</button>`).join('')}</div></div>`:''}</div>
 <div class="songbar" id="sbar">${modeSeg('on-paper')}${P.ch?`<div class="tone" role="group" aria-label="Tono"><button data-tr="-1" aria-label="Bajar medio tono">−</button><span aria-live="polite">${esc(toneLabel(s))}</span><button data-tr="1" aria-label="Subir medio tono">+</button></div>`:''}<div class="tone" role="group" aria-label="Tamaño de letra"><button data-fs="-1" aria-label="Letra más pequeña">A−</button><button data-fs="1" aria-label="Letra más grande">A+</button></div>${P.ch&&s.b&&songChords(s).length?'<button class="btn quiet" data-gtr>Acordes de guitarra</button>':''}${s.b?`<button class="btn quiet" data-auto>${ICON.down}Desplazar</button>`:''}</div>
 <div class="acts">${canArmar()?`<button class="btn pri" data-addm>${ICON.plus}Agregar a la misa</button>`:''}<button class="btn${canArmar()?'':' pri'}" data-canto>${ICON.expand}Pantalla completa</button>${canEdit()?`<button class="btn" data-editar aria-label="Editar para todos" title="Editar para todos">${ICON.edit}</button>`:''}<button class="btn" data-fav aria-pressed="${isFav(s.id)}" aria-label="${isFav(s.id)?'Quitar de favoritas':'Marcar como favorita'}"><span class="${isFav(s.id)?'fav':''}">${isFav(s.id)?ICON.starf:ICON.star}</span></button></div>
 ${listenRow(s)}
 ${s.b?`<div class="sbody" style="--fs:${P.fs}px">${r.h}</div>`:(canEdit()?`<div class="empty"><h3>Aún no tiene letra</h3><p>Puedes agregarla desde tu cancionero de papel.</p><button class="btn pri" data-editar>Agregar letra y acordes</button></div>`:`<div class="empty"><h3>Aún no tiene letra</h3><p>Quien prepara las misas puede agregarla.</p></div>`)}
 </main>`+tabs('canciones')}
function bindSong(s){if(EDITA&&EDITA.id===s.id)return bindEdit(s);const r=$('#app');bindMode(r);
 r.querySelectorAll('[data-ver]').forEach(b=>b.onclick=()=>{if(b.dataset.ver!==s.id)location.replace('#c/'+b.dataset.ver)});
 r.querySelectorAll('[data-editar]').forEach(b=>b.onclick=()=>editarEnPantalla(s));
 r.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{P.tr[s.id]=((P.tr[s.id]||0)+(+b.dataset.tr)+18)%12-6;if(!P.tr[s.id])delete P.tr[s.id];saveP();render(true)});
 r.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{P.fs=Math.max(14,Math.min(34,P.fs+2*b.dataset.fs));saveP();render(true)});
 {const am=r.querySelector('[data-addm]');if(am)am.onclick=()=>addToMisaSheet(s)}r.querySelector('[data-canto]').onclick=()=>canto([s.id],0,[]);
 r.querySelector('[data-fav]').onclick=()=>{const i=OV.fav.indexOf(s.id);if(i>=0)OV.fav.splice(i,1);else OV.fav.push(s.id);saveOV();toast(i>=0?'Quitada de favoritas':'Agregada a favoritas');render(true)};
const gt=r.querySelector('[data-gtr]');if(gt)gt.onclick=()=>chordSheet(songChords(s),s);r.querySelector('[data-more]').onclick=()=>songMenu(s)}
/* Modo edición de la administración: corrige en pantalla y guarda para todos (POST /api/admin/ediciones) */
let EDITA=null;
const primeraLinea=x=>(lyricsOnly(x.b||'').split('\n').find(l=>l.trim())||'').trim().slice(0,80);
function editarEnPantalla(s){if(!canEdit())return;EDITA={id:s.id,t0:s.t,b0:s.b||'',t:s.t,b:s.b||''};render(true);setTimeout(()=>{const t=$('#edb');if(t)t.focus({preventScroll:true})},50)}
window.addEventListener('hashchange',()=>{if(EDITA&&location.hash!=='#c/'+EDITA.id)EDITA=null});
function viewEdit(s){const E=EDITA;return topbar('Editar canción',{back:'#canciones'})+`<main class="wrap edw">
 <div class="edhead"><span class="edtag">${ICON.edit}Editando para todos</span>${s.lib?`<span class="note">${esc(libShort(s.lib))}${s.no?', n.º '+esc(s.no):''}</span>`:''}</div>
 <label class="fld"><span>Título</span><input id="edt" value="${esc(E.t)}" maxlength="120" autocomplete="off"></label>
 <label class="fld"><span>Letra y acordes</span><textarea id="edb" class="edb" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(E.b)}</textarea></label>
 <p class="note">Cada línea de acordes va encima de su línea de letra. Secciones con <code>## Coro</code>, solo para músicos con <code>##! Intro</code> y notas con <code>! Nota</code>.</p>
 <div class="edbar"><button class="btn" data-edx>Cancelar</button><button class="btn pri" data-edok>Revisar cambios</button></div>
 </main>`+tabs('canciones')}
function bindEdit(s){const r=$('#app'),t=r.querySelector('#edt'),b=r.querySelector('#edb');
 const alto=()=>{b.style.height='auto';b.style.height=Math.max(260,b.scrollHeight+4)+'px'};alto();
 t.oninput=()=>{EDITA.t=t.value};b.oninput=()=>{EDITA.b=b.value;alto()};
 r.querySelector('[data-edx]').onclick=()=>{const cam=EDITA.t!==EDITA.t0||EDITA.b!==EDITA.b0;EDITA=null;render(true);if(cam)toast('Se descartaron los cambios')};
 r.querySelector('[data-edok]').onclick=()=>revisarEdicion(s)}
// Diferencias por línea (LCS): grupos de «Actualmente es» → «Corrección»
function difLineas(a,b){const A=a.split('\n'),B=b.split('\n'),n=A.length,m=B.length;if(n*m>250000)return [{del:A,add:B}];
 const T=Array.from({length:n+1},()=>new Uint16Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i][j]=A[i]===B[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
 const out=[];let i=0,j=0,cur=null;const push=()=>{if(cur&&(cur.del.length||cur.add.length))out.push(cur);cur=null};
 while(i<n||j<m){if(i<n&&j<m&&A[i]===B[j]){push();i++;j++}else{cur=cur||{del:[],add:[]};if(j<m&&(i>=n||T[i][j+1]>=T[i+1][j]))cur.add.push(B[j++]);else cur.del.push(A[i++])}}push();return out}
function revisarEdicion(s){const E=EDITA,t=E.t.trim(),b=E.b.replace(/\s+$/,''),tc=t&&t!==E.t0,bc=b!==E.b0.replace(/\s+$/,'');
 if(!t){toast('El título no puede quedar vacío');return}if(!tc&&!bc){toast('No hay cambios que guardar');return}
 const H=bc?difLineas(E.b0.replace(/\s+$/,''),b):[],nl=H.reduce((a,h)=>a+Math.max(h.del.length,h.add.length),0);
 const bloque=(l,arr,tach)=>`<div class="note" style="margin-top:8px">${l}</div><pre class="eddif${tach?' del':''}">${arr.length?esc(arr.join('\n')):'<i>(nada)</i>'}</pre>`;
 const w=sheet({title:[tc?'Título':'',nl?`${nl} línea${nl===1?'':'s'} cambiada${nl===1?'':'s'}`:''].filter(Boolean).join(' y '),body:`
  ${tc?bloque('Título actual',[E.t0],true)+bloque('Corrección',[t]):''}
  ${H.slice(0,10).map(h=>!h.del.length?bloque('Se agrega',h.add):!h.add.length?bloque('Se quita',h.del,true):bloque('Actualmente es',h.del,true)+bloque('Corrección',h.add)).join('<hr class="edhr">')}
  ${H.length>10?`<p class="note">Y ${H.length-10} cambio${H.length-10===1?'':'s'} más.</p>`:''}
  <p class="note" style="margin-top:14px">Se guarda para todos al instante y queda en la bitácora. Puedes deshacerlo en Mi cuenta › Propuestas.</p><p class="perr" role="alert"></p>
  <button class="btn pri" data-edsave style="width:100%;margin-top:8px">Guardar para todos</button>`});
 w.querySelector('[data-edsave]').onclick=()=>guardarEdicion(s,{titulo:tc?t:'',cuerpo:bc?b:null},w)}
async function guardarEdicion(s,c,w){const btn=w.querySelector('[data-edsave]'),err=w.querySelector('.perr');btn.disabled=true;err.textContent='';
 const body=JSON.stringify({canto_id:s.id,canto_titulo:EDITA.t0.slice(0,120),titulo:c.titulo,...(c.cuerpo!=null?{cuerpo:c.cuerpo}:{})});
 const env=()=>fetch('/api/admin/ediciones',apiO({method:'POST',body}));
 try{let r=await env();if(r.status===401&&(await fetch('/api/auth/refrescar',apiO({method:'POST'}))).ok)r=await env();
  if(r.ok){const C=CAMBIOS||(CAMBIOS={});for(const k of ['lineas','titulos','videos','cuerpos'])C[k]=C[k]||{};
   if(c.cuerpo!=null){C.cuerpos[s.id]=c.cuerpo;delete C.lineas[s.id]}if(c.titulo)C.titulos[s.id]=c.titulo;store.set('cl2-cambios',C);
   if(OV.ed[s.id]){delete OV.ed[s.id];saveOV()}EDITA=null;closeSheet();rebuild();render(true);toast('Guardado para todos');track('Edición en pantalla',{});return}
  let d=r.status===401||r.status===403?'Tu sesión de administración venció. Entra de nuevo en Mi cuenta.':'No se pudo guardar. Inténtalo de nuevo.';
  try{const j=await r.json();if(r.status===422)d='Revisa el texto: la letra no puede quedar vacía.';else if(j.detail&&typeof j.detail==='string'&&r.status!==401)d=j.detail}catch(e){}
  err.textContent=d}catch(e){err.textContent='Sin conexión. Tus cambios siguen aquí; inténtalo cuando vuelva la señal.'}btn.disabled=false}
function songMenu(s){const n=P.tr[s.id]||0;const w=sheet({title:s.t,body:`
 <button class="opt" data-a="copy"><span class="t"><b>Copiar la letra</b><small>Sin acordes, lista para pegar en WhatsApp</small></span></button>
 ${navigator.share?'<button class="opt" data-a="share"><span class="t"><b>Compartir la letra</b></span></button>':''}
 ${canEdit()?'<button class="opt" data-a="edit"><span class="t"><b>Editar para todos</b><small>Corrige la letra, los acordes o el título en pantalla</small></span></button>':'<button class="opt" data-a="prop"><span class="t"><b>Proponer una corrección</b><small>Letra, acordes o título. Lo aprueba la administración</small></span></button>'}
 ${n?'<button class="opt" data-a="orig"><span class="t"><b>Volver al tono original</b></span></button>':''}
 <div class="fldl" style="margin-top:16px">Cómo escribir los acordes</div><div class="chips">${[['am','C D E F G A B'],['la','Do Re Mi Fa Sol']].map(([k,l])=>`<button class="chip" data-nt="${k}" aria-pressed="${P.nt===k}">${l}</button>`).join('')}</div>
 ${canEdit()&&s.mine&&!s.added?'<button class="opt" data-a="reset" style="margin-top:12px"><span class="t"><b>Descartar mis cambios</b><small>Vuelve a la versión del cancionero</small></span></button>':''}`});
 const txt=()=>s.t+'\n\n'+(lyricsOnly(s.b)||'(sin letra todavía)');
 w.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;closeSheet();
  if(a==='copy')copy(txt(),'Letra copiada');else if(a==='share')navigator.share({title:s.t,text:txt()}).catch(()=>{});else if(a==='edit')editarEnPantalla(s);else if(a==='prop')conCuenta(()=>propSheet(s));else if(a==='orig'){delete P.tr[s.id];saveP();render(true)}
  else if(a==='reset'){delete OV.ed[s.id];saveOV();rebuild();toast('Se descartaron tus cambios');render(true)}});
 w.querySelectorAll('[data-nt]').forEach(b=>b.onclick=()=>{P.nt=b.dataset.nt;saveP();closeSheet();render(true)})}
function copy(text,ok){const done=()=>toast(ok||'Copiado');try{navigator.clipboard.writeText(text).then(done,()=>showText(text))}catch(e){showText(text)}}
function showText(text){const w=sheet({title:'Copia este texto',body:`<p class="note">Mantén presionado el texto, elige «Seleccionar todo» y luego «Copiar».</p><textarea readonly style="min-height:240px">${esc(text)}</textarea>`});const t=w.querySelector('textarea');t.focus();t.select()}


/* ---------- escuchar: video guardado por la coordinación, o búsqueda en YouTube y Spotify ---------- */
let VID=store.get('cl2-vid',{});
function loadCambios(){return fetch('/cambios',{credentials:'same-origin'}).then(r=>r.ok&&/json/.test(r.headers.get('content-type')||'')?r.json():null).then(j=>{if(!j||typeof j!=='object'||!j.lineas)return false;const a=JSON.stringify(j);if(a===JSON.stringify(CAMBIOS))return false;CAMBIOS=j;store.set('cl2-cambios',j);rebuild();return true}).catch(()=>false)}
function loadVideos(){return fetch('/videos',{cache:'no-store',credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&typeof j==='object'){VID=j;store.set('cl2-vid',VID)}}).catch(()=>{})}
function ytId(u){const m=String(u||'').trim().match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/|v\/))([\w-]{11})/);return m?m[1]:null}
function videoOf(s){return VID[s.id]||(CAMBIOS&&CAMBIOS.videos&&CAMBIOS.videos[s.id])||ytId(((s.b||'').match(/https:\/\/(?:www\.|m\.)?(?:youtu\.be|youtube\.com)\/[^\s<"']+/)||[])[0])}
function firstLine(s){for(const l of String(s.b||'').split('\n')){const t=l.replace(/\[[^\]]*\]/g,'').trim();if(!t||/^(!|#)/.test(t)||isChordLine(t))continue;return t.replace(/[^\p{L}\p{N}\s']/gu,' ').split(/\s+/).filter(Boolean).slice(0,7).join(' ')}return ''}
function ytQuery(s){const t=s.t.replace(/\([^)]*\)/g,'').replace(/\s+/g,' ').trim(),f=firstLine(s);if(!f)return t+' canto católico';const nt=norm(t),nf=norm(f);return(nf.includes(nt)?f:t+' '+f)+(/salesian/i.test((s.sec||'')+' '+(s.lib||''))&&!s.mo.length?' salesiano':'')}
function listenRow(s){const v=videoOf(s),q=[s.t.replace(/\([^)]*\)/g,''),s.a||''].join(' ').trim();
 const yt='https://www.youtube.com/results?search_query='+encodeURIComponent(ytQuery(s)),sp='https://open.spotify.com/search/'+encodeURIComponent(q);
 return `<div class="listen"><span class="note">Escuchar:</span>${v?`<button class="btn pri sm" data-play>${ICON.play}Escuchar aquí</button>`:''}<a class="btn quiet sm" href="${esc(yt)}" target="_blank" rel="noopener" data-lis="youtube" title="Buscar este canto en YouTube">YouTube</a><a class="btn quiet sm" href="${esc(sp)}" target="_blank" rel="noopener" data-lis="spotify" title="Buscar este canto en Spotify">Spotify</a>${!canEdit()?`<button class="btn quiet sm" data-vprop>${v?'Sugerir otro video':'Sugerir video'}</button>`:''}${canEdit()?`<button class="btn quiet sm" data-vset>${v?'Cambiar video':'Guardar video'}</button>`:''}</div>`}
/* reproductor: se puede mover, minimizar (el audio sigue) y controlar con la API de mensajes de YouTube */
const VP={pos:store.get('cl2-vp',null),min:false,t:0,d:0,st:-1};
const fmtT=x=>{x=Math.max(0,Math.floor(x||0));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')};
function vpSend(func,args){const f=$('#vplayer iframe');if(f&&f.contentWindow)f.contentWindow.postMessage(JSON.stringify({event:'command',func,args:args||[]}),'*')}
function vpUI(){const o=$('#vplayer');if(!o)return;const pl=o.querySelector('[data-vpp]');if(pl){const on=VP.st===1;pl.innerHTML=on?ICON.pause:ICON.play;pl.setAttribute('aria-label',on?'Pausar':'Reproducir')}
 const tm=o.querySelector('.vp-t');if(tm)tm.textContent=VP.d?`${fmtT(VP.t)} / ${fmtT(VP.d)}`:'';const bar=o.querySelector('.vp-bar i');if(bar)bar.style.width=VP.d?Math.min(100,VP.t/VP.d*100)+'%':'0'}
window.addEventListener('message',e=>{if(!/youtube(-nocookie)?\.com$/.test(new URL(e.origin).hostname))return;let d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data}catch(x){return}
 const inf=d&&d.info;if(!inf)return;if(typeof inf.currentTime==='number')VP.t=inf.currentTime;if(typeof inf.duration==='number'&&inf.duration)VP.d=inf.duration;if(typeof inf.playerState==='number')VP.st=inf.playerState;vpUI()});
function vpPlace(o){const p=VP.pos;if(!p){o.style.left='';o.style.top='';o.classList.remove('free');return}
 const w=o.offsetWidth,h=o.offsetHeight,x=Math.min(Math.max(4,p.x),innerWidth-w-4),y=Math.min(Math.max(4,p.y),innerHeight-h-4);o.classList.add('free');o.style.left=x+'px';o.style.top=y+'px'}
function vpMarquee(){const b=$('#vplayer .mq');if(!b)return;const t=b.firstElementChild;b.classList.remove('run');b.style.removeProperty('--mq');const over=t.scrollWidth-b.clientWidth;if(over>4){b.style.setProperty('--mq',-(over+16)+'px');b.style.setProperty('--mqd',Math.max(6,(over+16)/18)+'s');b.classList.add('run')}}
function vpMin(on){VP.min=on;const o=$('#vplayer');if(!o)return;o.classList.toggle('min',on);document.body.classList.toggle('has-vp-min',on);const b=o.querySelector('[data-vpmin]');if(b){b.innerHTML=on?ICON.expand:ICON.minimize;b.setAttribute('aria-label',on?'Ver el video':'Minimizar el reproductor')}requestAnimationFrame(()=>{vpPlace(o);vpMarquee()})}
function playVideo(s){const v=videoOf(s);if(!v)return;let o=$('#vplayer');if(!o){o=document.createElement('div');o.id='vplayer';o.setAttribute('role','region');o.setAttribute('aria-label','Reproductor');document.body.appendChild(o);window.addEventListener('resize',()=>{const p=$('#vplayer');if(p&&!p.hidden)vpPlace(p)})}
 VP.t=0;VP.d=0;VP.st=-1;
 o.innerHTML=`<div class="vp-h" data-vpdrag title="Arrastra para mover"><span class="vp-grip" aria-hidden="true">⠿</span><span class="vp-n"><small>Escuchando</small><b class="mq"><span>${esc(s.t)}</span></b></span><button class="ib" data-vpmin aria-label="Minimizar el reproductor">${ICON.minimize}</button><button class="ib" data-vclose aria-label="Cerrar el reproductor">${ICON.close}</button></div>
 <div class="vp-f"><iframe src="https://www.youtube-nocookie.com/embed/${v}?enablejsapi=1&autoplay=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}" title="Video de ${esc(s.t)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>
 <div class="vp-c"><button class="ib" data-vpb aria-label="Retroceder 10 segundos">${ICON.back10}</button><button class="ib vp-play" data-vpp aria-label="Pausar">${ICON.pause}</button><button class="ib" data-vpf aria-label="Adelantar 10 segundos">${ICON.fwd10}</button><span class="vp-t" aria-hidden="true"></span><span class="vp-bar" aria-hidden="true"><i></i></span></div>`;
 o.hidden=false;document.body.classList.add('has-vp');
 const fr=o.querySelector('iframe');fr.addEventListener('load',()=>{const ping=()=>{try{fr.contentWindow.postMessage(JSON.stringify({event:'listening',id:'vp',channel:'widget'}),'*')}catch(e){}};ping();setTimeout(ping,800);setTimeout(ping,2000)});
 o.querySelector('[data-vclose]').onclick=closeVideo;o.querySelector('[data-vpmin]').onclick=()=>vpMin(!VP.min);
 o.querySelector('[data-vpp]').onclick=()=>{if(VP.st===1){vpSend('pauseVideo');VP.st=2}else{vpSend('playVideo');VP.st=1}vpUI()};
 o.querySelector('[data-vpb]').onclick=()=>{VP.t=Math.max(0,VP.t-10);vpSend('seekTo',[VP.t,true]);vpUI()};
 o.querySelector('[data-vpf]').onclick=()=>{VP.t=VP.d?Math.min(VP.d-1,VP.t+10):VP.t+10;vpSend('seekTo',[VP.t,true]);vpUI()};
 // arrastrar desde la barra superior
 const hd=o.querySelector('[data-vpdrag]');hd.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=o.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;hd.setPointerCapture(e.pointerId);o.classList.add('drag');
  const mv=ev=>{VP.pos={x:ev.clientX-dx,y:ev.clientY-dy};vpPlace(o)},up=()=>{o.classList.remove('drag');hd.removeEventListener('pointermove',mv);hd.removeEventListener('pointerup',up);hd.removeEventListener('pointercancel',up);if(VP.pos)store.set('cl2-vp',VP.pos)};
  hd.addEventListener('pointermove',mv);hd.addEventListener('pointerup',up);hd.addEventListener('pointercancel',up)});
 hd.addEventListener('dblclick',()=>{VP.pos=null;store.set('cl2-vp',null);vpPlace(o)});
 vpMin(false);vpUI();track('Video reproducido',{canto:s.t})}
function closeVideo(){const o=$('#vplayer');if(o){o.innerHTML='';o.hidden=true;o.classList.remove('min','free','drag');o.style.left='';o.style.top=''}document.body.classList.remove('has-vp','has-vp-min');VP.min=false}
function videoSheet(s){const cur=VID[s.id]||null,q=[s.t.replace(/\([^)]*\)/g,''),s.a||''].join(' ').trim();
 const w=sheet({title:cur?'Cambiar el video':'Guardar un video',body:`<p>Elige la versión que canta el coro. Todos podrán escucharla dentro de la app.</p>
 <ol class="steps"><li><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(ytQuery(s))}" target="_blank" rel="noopener">Busca el canto en YouTube</a> y abre el video correcto.</li><li>Toca <b>Compartir</b> y luego <b>Copiar enlace</b>.</li><li>Pega el enlace aquí.</li></ol>
 <label class="fld"><span>Enlace del video</span><input id="vurl" inputmode="url" autocomplete="off" placeholder="https://youtu.be/…" value="${cur?'https://youtu.be/'+cur:''}"></label><p class="note" id="verr" role="alert"></p>
 <button class="btn pri full" data-vsave>Guardar video</button>${cur?'<button class="btn full" data-vdel>Quitar el video</button>':''}`});
 const send=v=>fetch('/videos',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({id:s.id,v})}).then(r=>r.json().then(j=>({ok:r.ok,j}))).catch(()=>({ok:false,j:{error:'Sin conexión'}}));
 w.querySelector('[data-vsave]').onclick=async e=>{const v=ytId(w.querySelector('#vurl').value),er=w.querySelector('#verr');
  if(!v){er.textContent='Ese enlace no es de un video de YouTube. Cópialo desde el botón Compartir del video.';return}
  e.target.disabled=true;e.target.textContent='Guardando…';const {ok,j}=await send(v);
  if(!ok){e.target.disabled=false;e.target.textContent='Guardar video';er.textContent=j.error==='Sin conexión'?'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.':(j.error||'No se pudo guardar.');return}
  VID=j.videos||Object.assign(VID,{[s.id]:v});store.set('cl2-vid',VID);closeSheet();track('Video guardado',{canto:s.t});toast('Video guardado. Todo el coro lo verá en este canto.');render(true)};
 const d=w.querySelector('[data-vdel]');if(d)d.onclick=async()=>{const {ok,j}=await send('');if(!ok){w.querySelector('#verr').textContent='No se pudo quitar. Inténtalo de nuevo.';return}VID=j.videos||{};store.set('cl2-vid',VID);closeSheet();toast('Video quitado');render(true)}}
document.addEventListener('click',e=>{const a=e.target.closest('[data-lis]');if(a){const s=byId((location.hash.match(/^#c\/(.+)$/)||[])[1]);track('Escuchar',{donde:a.dataset.lis,canto:s?s.t:''});return}
 const cur=()=>byId((location.hash.match(/^#c\/(.+)$/)||[])[1]);
 if(e.target.closest('[data-play]')){const s=cur();if(s)playVideo(s)}else if(e.target.closest('[data-vset]')){const s=cur();if(s)videoSheet(s)}else if(e.target.closest('[data-vprop]')){const s=cur();if(s)conCuenta(()=>videoProp(s))}});
/* ---------- desplazamiento automático ---------- */
const AS={on:false,raf:0,last:0,acc:0};if(!P.as)P.as=3;
function asTarget(){const c=$('#canto');return c&&!c.hidden?c:null}
function asStep(ts){if(!AS.on)return;const dt=AS.last?Math.min(.1,(ts-AS.last)/1000):0;AS.last=ts;AS.acc+=(4+P.as*7)*dt;const px=Math.floor(AS.acc);
 if(px>=1){AS.acc-=px;const t=asTarget();if(t){t.scrollTop+=px;if(t.scrollTop+t.clientHeight>=t.scrollHeight-2)return asStop(true)}else{window.scrollBy(0,px);if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)return asStop(true)}}
 AS.raf=requestAnimationFrame(asStep)}
function asUI(){let o=$('#autosc');if(!o){o=document.createElement('div');o.id='autosc';o.setAttribute('role','group');o.setAttribute('aria-label','Desplazamiento automático');document.body.appendChild(o)}
 o.innerHTML=`<button class="ib" data-asm aria-label="Más lento">−</button><span class="as-v" aria-live="polite">Velocidad ${P.as}</span><button class="ib" data-asp aria-label="Más rápido">+</button><button class="ib as-go" data-ast aria-label="${AS.on?'Pausar el desplazamiento':'Seguir desplazando'}">${AS.on?ICON.pause:ICON.play}</button><button class="ib" data-asx aria-label="Cerrar el desplazamiento">${ICON.close}</button>`;
 o.querySelector('[data-asm]').onclick=()=>{P.as=Math.max(1,P.as-1);saveP();asUI()};o.querySelector('[data-asp]').onclick=()=>{P.as=Math.min(10,P.as+1);saveP();asUI()};
 o.querySelector('[data-ast]').onclick=()=>AS.on?asStop():asStart();o.querySelector('[data-asx]').onclick=asClose}
function asStart(){AS.on=true;AS.last=0;AS.acc=0;asUI();cancelAnimationFrame(AS.raf);AS.raf=requestAnimationFrame(asStep)}
function asStop(end){AS.on=false;cancelAnimationFrame(AS.raf);if($('#autosc'))asUI();if(end)toast('Llegaste al final')}
function asClose(){AS.on=false;cancelAnimationFrame(AS.raf);const o=$('#autosc');if(o)o.remove()}
document.addEventListener('click',e=>{if(e.target.closest('[data-auto]')){if(AS.on)asStop();else{asStart();track('Desplazamiento automático',{velocidad:P.as})}}});
window.addEventListener('hashchange',asClose);
/* ---------- diagramas de guitarra ---------- */
(()=>{if(document.getElementById('css-acordes'))return;const st=document.createElement('style');st.id='css-acordes';st.textContent='.sbody .ch,.sbody .cc{cursor:pointer;border-radius:4px}.sbody .ch:active,.sbody .cc:active{background:var(--soft)}.sbody .cc{font-weight:600}.cgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px 6px;margin:12px 0 4px;justify-items:center}.cd{margin:0;text-align:center;color:var(--ink)}.cd-n{font-weight:700;font-size:19px;color:var(--acc)}.cd figcaption{font-size:13px;color:var(--mut);line-height:1.3}';document.head.appendChild(st)})();
// Cuerdas de grave a aguda: Mi La Re Sol Si Mi. -1 = no se toca, 0 = al aire.
const OPEN={'0:':[-1,3,2,0,1,0],'0:7':[-1,3,2,3,1,0],'0:maj7':[-1,3,2,0,0,0],'2:':[-1,-1,0,2,3,2],'2:m':[-1,-1,0,2,3,1],'2:7':[-1,-1,0,2,1,2],'2:m7':[-1,-1,0,2,1,1],'2:maj7':[-1,-1,0,2,2,2],'2:sus4':[-1,-1,0,2,3,3],'2:sus2':[-1,-1,0,2,3,0],
 '4:':[0,2,2,1,0,0],'4:m':[0,2,2,0,0,0],'4:7':[0,2,0,1,0,0],'4:m7':[0,2,0,0,0,0],'4:sus4':[0,2,2,2,0,0],'4:maj7':[0,2,1,1,0,0],'7:':[3,2,0,0,0,3],'7:7':[3,2,0,0,0,1],'7:maj7':[3,2,0,0,0,2],
 '9:':[-1,0,2,2,2,0],'9:m':[-1,0,2,2,1,0],'9:7':[-1,0,2,0,2,0],'9:m7':[-1,0,2,0,1,0],'9:maj7':[-1,0,2,1,2,0],'9:sus4':[-1,0,2,2,3,0],'9:sus2':[-1,0,2,2,0,0],'11:7':[-1,2,1,2,0,2]};
const ESH={'':[0,2,2,1,0,0],m:[0,2,2,0,0,0],'7':[0,2,0,1,0,0],m7:[0,2,0,0,0,0],maj7:[0,2,1,1,0,0],sus4:[0,2,2,2,0,0],'6':[0,2,2,1,2,0],m6:[0,2,2,0,2,0],aug:[0,3,2,1,1,0]};
const ASH={'':[-1,0,2,2,2,0],m:[-1,0,2,2,1,0],'7':[-1,0,2,0,2,0],m7:[-1,0,2,0,1,0],maj7:[-1,0,2,1,2,0],sus4:[-1,0,2,2,3,0],sus2:[-1,0,2,2,0,0],'6':[-1,0,2,2,2,2],m6:[-1,0,2,2,1,2],dim:[-1,0,1,2,1,-1],aug:[-1,0,3,2,2,1]};
const QNAME={'':'mayor',m:'menor','7':'séptima',m7:'menor séptima',maj7:'séptima mayor',sus4:'suspendido 4',sus2:'suspendido 2','6':'sexta',m6:'menor sexta',dim:'disminuido',aug:'aumentado'};
function chordInfo(name){const m=RX1.exec(String(name).replace(/[()]/g,''));if(!m)return null;const root=m[1],lat=root.length>1;const r=((NBI[root.toLowerCase()]+(m[2]==='#'?1:m[2]==='b'?-1:0))%12+12)%12;
 let suf=m[3]||'',minor=lat&&root===root.toLowerCase(),q,approx=false;
 if(/^(maj7|7M|M7|maj)$/.test(suf))q='maj7';
 else{if(/^M/.test(suf))suf=suf.slice(1);if(/^min/.test(suf)){minor=true;suf=suf.slice(3)}else if(/^m(?!aj)/.test(suf)){minor=true;suf=suf.slice(1)}
  if(suf==='')q=minor?'m':'';else if(suf==='7')q=minor?'m7':'7';else if(/^(maj7|7M|M7)$/.test(suf))q=minor?'m7':'maj7';else if(suf==='6')q=minor?'m6':'6';
  else if(/^sus4?$/.test(suf)||suf==='4')q='sus4';else if(suf==='sus2'||suf==='2')q='sus2';else if(/^(dim|º|°)/.test(suf))q='dim';else if(/^(aug|\+)/.test(suf))q='aug';
  else{q=minor?(/7/.test(suf)?'m7':'m'):(/7|9/.test(suf)?'7':'');approx=true}}
 let frets=null;const key=r+':'+q;if(OPEN[key])frets=OPEN[key].slice();
 else{const c=[];const oe=((r-4)%12+12)%12,oa=((r-9)%12+12)%12;if(ESH[q])c.push([oe,ESH[q]]);if(ASH[q])c.push([oa,ASH[q]]);c.sort((a,b)=>(a[0]||12)-(b[0]||12));if(c.length){const [o,sh]=c[0];frets=sh.map(f=>f<0?-1:f+o)}}
 const bass=m[4]?((NBI[m[4].toLowerCase()]+(m[5]==='#'?1:m[5]==='b'?-1:0))%12+12)%12:null;
 return frets?{name,frets,q,approx,bass,r}:null}
function chordSVG(ci){const f=ci.frets,played=f.filter(x=>x>0),mx=Math.max(0,...played),mn=played.length?Math.min(...played):1,base=mx<=4?1:mn;
 const X=i=>18+i*17,Y=j=>34+j*22;let g='';
 for(let j=0;j<=5;j++)g+=`<line x1="${X(0)}" y1="${Y(j)}" x2="${X(5)}" y2="${Y(j)}" stroke="currentColor" stroke-width="${j===0&&base===1?4:1.2}" opacity="${j===0&&base===1?1:.55}"/>`;
 for(let i=0;i<6;i++)g+=`<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(5)}" stroke="currentColor" stroke-width="1.2" opacity=".75"/>`;
 if(base>1)g+=`<text x="${X(0)-9}" y="${Y(0)+15}" text-anchor="end" font-size="12" fill="currentColor">${base}</text>`;
 const bf=played.length?mn:0,bs=f.map((x,i)=>x===bf?i:-1).filter(i=>i>=0);
 if(bf>0&&bs.length>=2&&bs[bs.length-1]===5&&!f.includes(0)&&f.slice(bs[0]).every(x=>x===-1||x>=bf)){const y=Y(bf-base)+11;g+=`<rect x="${X(bs[0])-6}" y="${y-6}" width="${X(5)-X(bs[0])+12}" height="12" rx="6" fill="var(--acc)"/>`}
 f.forEach((x,i)=>{if(x<0)g+=`<text x="${X(i)}" y="${Y(0)-9}" text-anchor="middle" font-size="13" fill="currentColor" opacity=".8">×</text>`;else if(x===0)g+=`<circle cx="${X(i)}" cy="${Y(0)-13}" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5"/>`;else g+=`<circle cx="${X(i)}" cy="${Y(x-base)+11}" r="7" fill="var(--acc)"/>`});
 return `<svg viewBox="0 0 120 150" width="120" height="150" role="img" aria-label="Diagrama de ${esc(ci.name)}">${g}</svg>`}
function chordCard(name){const ci=chordInfo(name);if(!ci)return `<figure class="cd"><div class="cd-n">${esc(name)}</div><p class="note">No tengo el diagrama de este acorde.</p></figure>`;
 const bassTxt=ci.bass!=null&&ci.bass!==ci.r?`Bajo en ${(P.nt==='am'?AM:LA)[ci.bass].join('')}`:'';
 return `<figure class="cd"><div class="cd-n">${esc(name)}</div>${chordSVG(ci)}<figcaption>${esc(QNAME[ci.q]||'')}${ci.approx?', aproximado':''}${bassTxt?`<br>${esc(bassTxt)}`:''}</figcaption></figure>`}
function songChords(s){const n=P.tr[s.id]||0,out=[];const addT=t=>{for(const p of String(trTok(t,n,P.nt)).replace(/[()]/g,'').split(/[-–]/)){if(p&&RX1.test(p)&&!out.includes(p))out.push(p)}};
 for(const l of String(s.b||'').split('\n')){if(/^\s*(!|##)/.test(l))continue;if(isChordLine(l))l.trim().split(/\s+/).forEach(t=>{if(TOKRX.test(t))addT(t)});else(l.match(/\[([^\]]+)\]/g)||[]).forEach(b=>addT(b.slice(1,-1)))}return out}
function chordSheet(names,s){const all=s?songChords(s):[];const w=sheet({title:names.length===1?`Acorde ${names[0]}`:'Acordes de guitarra',tall:names.length>3,body:`<div class="cgrid">${names.map(chordCard).join('')}</div>
 <p class="note" style="margin-top:6px">Cuerdas de izquierda a derecha: de la más grave (Mi) a la más aguda. × no se toca, ○ al aire; la barra indica cejilla.</p>
 ${s&&names.length<all.length?`<button class="btn" data-allc style="margin-top:6px">Ver los ${all.length} acordes de la canción</button>`:''}`});
 const b=w.querySelector('[data-allc]');if(b)b.onclick=()=>chordSheet(all,s)}
document.addEventListener('click',e=>{const el=e.target.closest('.sbody .ch, .sbody .cc');if(!el||el.closest('.pv'))return;const t=el.textContent.trim();if(!t||t===' ')return;
 const parts=t.replace(/[()]/g,'').split(/[-–]/).filter(p=>p&&RX1.test(p));if(!parts.length)return;
 const v=location.hash.slice(1);const s=v.startsWith('c/')?byId(v.slice(2)):($('#canto')&&!$('#canto').hidden?byId(PL[PI]):null);chordSheet(parts,s)});

/* ---------- pantalla completa ---------- */
let PL=[],PI=0,PLL=[];
/* cantos ya cantados: por misa (lista de cantos) y por posición; se borran solos a las 12 horas */
const SKEY=ids=>ids.join(',');
function sungGet(ids){const x=(OV.sung||{})[SKEY(ids)];return x&&Date.now()-x.t<12*3600e3?x.i.slice():[]}
function sungSet(ids,a){const m=OV.sung||(OV.sung={}),k=SKEY(ids);if(a.length)m[k]={t:Date.now(),i:a};else delete m[k];const ks=Object.keys(m);if(ks.length>10)delete m[ks[0]];saveOV()}
function sungToggle(ids,i){const a=sungGet(ids),j=a.indexOf(i);if(j>=0)a.splice(j,1);else a.push(i);sungSet(ids,a);return j<0}
(()=>{if(document.getElementById('css-edicion'))return;const st=document.createElement('style');st.id='css-edicion';st.textContent=`
.versbar{margin-top:12px}.versbar .chips{margin-top:6px;gap:6px;flex-wrap:wrap}.pill.vers{background:#eeeafa;color:#4a2d7a}
.edhead{padding:18px 0 8px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.edtag{display:inline-flex;align-items:center;gap:6px;background:#fbf0d9;color:#6b4a0c;border-radius:8px;padding:5px 10px;font-weight:600;font-size:14px}
.edw .fld{display:block;margin-bottom:14px}.edw .fld>span{display:block;margin-bottom:6px}.edw input#edt{width:100%}
.edb{width:100%;min-height:260px;font:15px/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre;overflow-x:auto;tab-size:4;border:1.5px dashed #b8892a;border-radius:12px;padding:12px;background:var(--card,#fff);color:inherit;resize:vertical}
.edb:focus{outline:3px solid #e9c46a;outline-offset:1px;border-style:solid}
.edbar{position:sticky;bottom:calc(70px + env(safe-area-inset-bottom));display:flex;gap:10px;justify-content:flex-end;padding:12px 0;margin-top:8px;background:var(--bg,#fff);border-top:1px solid #ece8f2;z-index:3}
.edbar .btn{min-height:46px}.eddif{white-space:pre-wrap;font:14px/1.5 ui-monospace,Menlo,Consolas,monospace;background:#f3f0f8;border-radius:8px;padding:8px 10px;margin:4px 0 0}
.eddif.del{background:#fbecea;text-decoration:line-through;color:#7a2e26}.edhr{border:0;border-top:1px solid #e6e1ee;margin:12px 0}
`;document.head.appendChild(st)})();
(()=>{if(document.getElementById('css-misa'))return;const st=document.createElement('style');st.id='css-misa';st.textContent=`
.cn-strip{padding:2px 0 10px}.cn-strip .chip{min-height:34px;font-size:14px;padding:0 12px}
.chip.cur{background:var(--acc);color:#fff;border-color:var(--acc)}.chip.sung:not(.cur){color:var(--mut)}
.cn-bar{position:fixed;left:0;right:0;bottom:0;z-index:3;background:var(--paper);border-top:1px solid var(--line);padding:8px 10px calc(8px + env(safe-area-inset-bottom))}
.cn-bar .wrap{display:flex;gap:8px;align-items:stretch;padding:0}
.cn-bar button{flex:1;min-height:52px;border-radius:14px;border:1px solid var(--line);background:var(--paper);color:var(--ink);font:inherit;font-size:15px;font-weight:600;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;padding:4px 6px;touch-action:manipulation}
.cn-bar button small{font-weight:400;font-size:12px;color:var(--mut);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cn-bar button:disabled{opacity:.35}.cn-bar button:active:not(:disabled){background:var(--soft)}
.cn-bar .cn-done{flex:1.2;background:var(--acc);border-color:var(--acc);color:#fff}.cn-bar .cn-done small{color:#fff;opacity:.85}
.cn-bar .cn-done.on{background:var(--paper);color:var(--acc)}.cn-bar .cn-done.on small{color:var(--mut)}
.mom .mk{float:right;margin-top:-2px;border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:999px;font:inherit;font-size:13px;font-weight:600;padding:5px 12px;min-height:34px}
.mom.sung .mk{background:var(--acc);border-color:var(--acc);color:#fff}.mom.sung h3,.mom.sung .ml{opacity:.6}
.stitle{display:flex;gap:.4em;align-items:baseline}


.mom{scroll-margin-top:12px}
.cards-h{font-size:21px;margin:18px 0 8px}
.sbanner{display:flex;align-items:center;gap:14px;padding:16px;border-radius:18px;background:var(--sb);color:#2a1d3a;text-decoration:none;margin-top:4px}.sbanner svg{flex:none}.sbanner:focus-visible{outline:2px solid var(--sc);outline-offset:2px}
.sb-t{display:flex;flex-direction:column;gap:3px;min-width:0}.sb-t small{font-size:13px;font-weight:700;color:var(--sc)}.sb-t b{font-family:Alegreya,serif;font-size:24px;line-height:1.1}.sb-t span{font-size:14px}.sb-t .sb-l{font-weight:700;text-decoration:underline}
.mcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
.mcard{display:flex;align-items:center;gap:10px;min-height:72px;padding:10px 12px;border-radius:14px;background:var(--paper);border:1px solid var(--line);color:var(--ink);text-decoration:none}
.mcard .mi{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center}.mcard .mt{display:flex;flex-direction:column;gap:1px;min-width:0}.mcard b{font-size:16px;line-height:1.15}.mcard small{color:var(--mut);font-size:13px}
.mcard:active,.tcard:active{background:var(--soft)}.mcard:focus-visible,.tcard:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.tcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}.tcard{display:flex;align-items:center;gap:8px;min-height:50px;padding:8px 12px;border-radius:12px;border:1px solid var(--line);color:var(--ink);text-decoration:none}.tcard .dot{width:12px;height:12px;border-radius:50%;flex:none}.tcard b{font-size:15px;flex:1}.tcard small{color:var(--mut);font-size:13px}
.scope-h{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:10px 0 6px}.scope-h h2{font-size:24px;margin:0}.scope-h .btn{min-height:40px;padding:0 10px;margin-left:-10px}
#autosc{position:fixed;right:10px;bottom:calc(78px + env(safe-area-inset-bottom));z-index:82;display:flex;align-items:center;gap:2px;background:var(--paper);border:1px solid var(--line);border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.18);padding:3px 4px}
#autosc .ib{width:40px;height:40px;font-size:22px;font-weight:600}#autosc .as-go{background:var(--acc);color:#fff;border-radius:50%}.as-v{font-size:14px;font-variant-numeric:tabular-nums;padding:0 4px;white-space:nowrap}
body.has-vp #autosc{bottom:auto;top:calc(76px + env(safe-area-inset-top))}body:has(#canto:not([hidden])) #autosc{bottom:calc(92px + env(safe-area-inset-bottom))}
[data-auto] svg{width:18px;height:18px;margin-right:6px}
.pv[hidden]{display:none}.pv{padding-top:8px}.pv-back{min-height:40px;padding:0 10px;margin-left:-10px}.pv-f{position:sticky;bottom:0;background:var(--paper);padding:12px 0 calc(8px + env(safe-area-inset-bottom));display:grid;gap:8px;border-top:1px solid var(--line);margin-top:14px}
.sbody .gap{height:1.9em}
.chips.kind{margin:14px 0 4px}.chips.kind .chip{min-height:40px;padding:0 18px;text-decoration:none;color:inherit}.chips.kind .chip[aria-current=page]{background:var(--acc);border-color:var(--acc);color:#fff}
.ndays .chip{min-height:40px;gap:4px}.ndays .chip.cur{background:var(--acc);border-color:var(--acc);color:#fff}.nsame{display:flex;align-items:center;gap:10px;min-height:44px;margin:8px 0 2px;font-size:15px}.nsame input{width:22px;height:22px;accent-color:var(--acc)}
.search .qx{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:44px;height:44px;border:0;background:transparent;color:var(--mut);border-radius:50%;display:grid;place-items:center;cursor:pointer}.search .qx[hidden]{display:none}.search .qx svg{position:static;transform:none;width:20px;height:20px}.search .qx:focus-visible{outline:2px solid var(--acc)}.search input{padding-right:46px}input[type=search]::-webkit-search-cancel-button{display:none}
.listen{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 14px}.listen .btn{min-height:44px;font-size:14px;padding:6px 14px}.listen .btn svg{width:16px;height:16px;margin-right:6px}
nav.tabs.t3 .wrap{grid-template-columns:repeat(3,minmax(0,1fr))}
.mtit{display:block;margin:14px 0 4px}.mtit input{width:100%;padding-left:14px}
.appbar{position:sticky;top:0;z-index:28}.brandbar{background:var(--paper);border-bottom:1px solid var(--line);padding-top:env(safe-area-inset-top)}
.appbar.compact .season{display:none}.appbar.compact .top .bar{min-height:46px}.appbar.compact .top h1{font-size:20px}
.btn{max-width:100%}[data-moremo]{white-space:normal;text-align:left;height:auto;min-height:44px;line-height:1.3}
.bb{display:flex;align-items:center;gap:8px;min-height:56px}
.brand{display:flex;align-items:center;gap:10px;flex:1;min-width:0;text-decoration:none;color:var(--ink);font-family:var(--serif);font-weight:700;font-size:19px;line-height:1.1}
.brand img{width:32px;height:32px;border-radius:8px;flex:none}.brand span{display:grid;min-width:0;white-space:nowrap}.brand small{font-family:var(--sans);font-weight:500;font-size:13px;color:var(--mut)}
.brand a{color:inherit;text-decoration:none}.brand>span{min-width:0;overflow:hidden}.brand>span>.bhome{display:block;overflow:hidden;text-overflow:ellipsis;font-size:clamp(15px,4.6vw,19px)}.brand .bhome:hover{text-decoration:underline}.brand>a.bhome{display:flex;flex:none}.brand .blabs{font-family:var(--sans);font-weight:500;font-size:13px;color:var(--mut);width:max-content}.brand .blabs:hover{text-decoration:underline}
.bsearch{background:var(--soft);border-radius:50%;width:44px;height:44px}.bsearch svg{width:22px;height:22px}
.bsrch{flex:1;display:flex;align-items:center;gap:6px;min-width:0}.bsrch[hidden]{display:none}.bsrch .gs{flex:1;min-width:0}
.cn-now{display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:700;color:var(--ink);text-align:center;min-height:56px}.cn-now small{font-weight:500;color:var(--mut)}
.pr-list{display:grid;gap:6px}.pr-li{text-align:left;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--paper);color:var(--ink);font:inherit;font-size:16px;cursor:pointer;min-height:44px;white-space:pre-wrap}.pr-li.ch{border-color:#1e7a3a;background:color-mix(in srgb,#1e7a3a 8%,var(--paper))}
.pr-par{display:grid;gap:6px;padding:12px;border:2px solid var(--acc,#6a3d9a);border-radius:14px;background:color-mix(in srgb,var(--acc,#6a3d9a) 5%,var(--paper))}.pr-par label{display:grid;gap:4px}.pr-l{font-size:13px;font-weight:700;color:var(--mut)}.pr-l.acc{color:var(--acc,#6a3d9a)}.pr-a{font-size:16px;white-space:pre-wrap}.pr-par input{font:inherit;font-size:17px;min-height:44px;padding:0 12px;border:1.5px solid var(--acc,#6a3d9a);border-radius:10px;background:var(--paper);color:var(--ink)}
.perr{color:var(--danger,#b3261e);font-size:14px;margin:0 0 6px}.perr:empty{display:none}.cnew{margin:22px 0 8px;text-align:center;color:var(--mut)}.cnew .lnk,.lnk{font:inherit;background:none;border:0;padding:8px 4px;min-height:44px;color:var(--acc,#6a3d9a);text-decoration:underline;cursor:pointer}textarea.mono{font-family:ui-monospace,Menlo,monospace;font-size:14px;line-height:1.45}
/* mismo ancho que la portada (1120 px); la barra inferior sigue compacta */
.wrap{max-width:1120px}@media (min-width:700px){.wrap{padding:0 22px}}nav.tabs .wrap{max-width:720px}
.bacc{background:var(--soft);border-radius:50%;width:44px;height:44px}.bacc svg{width:22px;height:22px}.bacc.on{background:#6a3d9a;color:#fff;font-weight:700;font-size:18px;overflow:hidden;padding:0}.bacc .bimg{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}
.cmenu{position:fixed;z-index:60;width:min(300px,calc(100vw - 16px));background:var(--paper);color:var(--ink);border:1px solid var(--line);border-radius:16px;box-shadow:0 10px 30px rgba(20,10,40,.18);padding:6px;display:grid}
.cm-h{display:flex;gap:12px;align-items:center;padding:10px 10px 12px;border-bottom:1px solid var(--line);margin-bottom:4px}.cm-h div{display:grid;min-width:0;line-height:1.3}.cm-h b{font-size:17px}.cm-h div span{font-size:14px;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cm-h small{font-size:13px;color:var(--acc,#6a3d9a);font-weight:600}
.cm-img,.cm-ini{flex:none;width:44px;height:44px;border-radius:50%;object-fit:cover}.cm-ini{display:grid;place-items:center;background:#6a3d9a;color:#fff;font-weight:700;font-size:19px}
.cmenu [role=menuitem]{display:flex;align-items:center;gap:12px;min-height:46px;padding:0 12px;border:0;border-radius:10px;background:none;color:inherit;font:inherit;font-size:16px;text-decoration:none;text-align:left;cursor:pointer}.cmenu [role=menuitem]:hover,.cmenu [role=menuitem]:focus-visible{background:var(--soft)}.cmenu [role=menuitem] svg{width:20px;height:20px;flex:none;color:var(--mut)}.cmenu [data-cm=out]{border-top:1px solid var(--line);border-radius:0 0 10px 10px;margin-top:4px}
.brandbar.on .brand,.brandbar.on .bsearch,.brandbar.on .bacc{display:none}
.gbtn{display:flex;align-items:center;justify-content:center;gap:12px;min-height:52px;border:1.5px solid #dadce0;border-radius:14px;background:#fff;color:#1f1f1f;font-weight:500;font-size:18px;text-decoration:none;margin:4px 0 14px}
.cu-tip{padding:12px 14px;border-radius:12px;background:var(--soft);font-size:15px;line-height:1.45;margin:0 0 10px}
.cu-ok{display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:12px;background:#e3f3f1;color:#0d5c57;font-size:15px;line-height:1.4;margin:14px 0 4px}.cu-ok svg{flex:none;width:20px;height:20px}
@media (prefers-color-scheme:dark){.cu-ok{background:#12332f;color:#9fe0d6}}
.brandbar+.top{padding-top:0}.top .bar{min-height:50px}.top h1{font-size:23px}
.searchbar{top:var(--hh,0px)}
.gs{position:relative}.gs .search{display:block;position:relative}.gs .gsq{width:100%;padding-right:46px}
.gsk{display:none}@media (hover:hover) and (min-width:720px){.gsk{display:block;position:absolute;right:12px;top:50%;transform:translateY(-50%);font:inherit;font-size:13px;color:var(--mut);border:1px solid var(--line);border-bottom-width:2px;border-radius:6px;padding:1px 7px;background:var(--paper);pointer-events:none}.gsq:not(:placeholder-shown)~.gsk{display:none}}
.gsr{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:40;background:var(--paper);border:1px solid var(--line);border-radius:14px;box-shadow:0 14px 36px rgba(20,18,23,.2);max-height:min(68vh,560px);overflow:auto;padding:4px 6px 8px;overscroll-behavior:contain}
.gsr[hidden]{display:none}.gsc{margin:8px 10px 2px;font-size:14px;color:var(--mut)}.gsh{font-size:13px;font-weight:700;color:var(--mut);padding:10px 10px 2px}
.gsi{display:flex;align-items:center;gap:6px;border-radius:10px}.gsi.on{background:var(--soft)}
.gsi a{flex:1;display:flex;align-items:baseline;gap:12px;padding:9px 8px;min-height:44px;box-sizing:border-box;text-decoration:none;color:inherit;min-width:0}
.gsi .n{width:40px;flex:none;text-align:right;color:var(--acc);font-family:var(--serif);font-weight:700}.gsi .t{min-width:0;font-size:18px}.gsi small{display:block;font-size:14px;color:var(--mut)}
.gsi button{width:44px;height:44px;flex:none;display:grid;place-items:center;border:1px solid var(--line);border-radius:12px;background:var(--paper);color:var(--acc)}.gsi button svg{width:20px;height:20px}
.gsov{position:fixed;inset:0;z-index:130;background:rgba(20,18,23,.45);display:flex;justify-content:center;align-items:flex-start;padding:10vh 12px 0}
.gsov .box{width:min(640px,100%);background:var(--paper);border-radius:16px;box-shadow:0 24px 60px rgba(20,18,23,.35);padding:12px}
.gsov .gsr{position:static;box-shadow:none;border:0;max-height:58vh;margin-top:4px}
.gskeys{display:flex;flex-wrap:wrap;gap:6px 18px;margin:10px 4px 2px;font-size:13px;color:var(--mut)}.gskeys kbd{font:inherit;border:1px solid var(--line);border-bottom-width:2px;border-radius:6px;padding:0 6px}
@media (hover:none){.gskeys{display:none}}
#vplayer{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(66px + env(safe-area-inset-bottom));width:min(420px,calc(100vw - 16px));z-index:80;background:var(--paper);border:1px solid var(--line);border-radius:16px;box-shadow:0 8px 28px rgba(0,0,0,.22);overflow:hidden}
#vplayer.free{transform:none;bottom:auto}#vplayer.drag{opacity:.92;box-shadow:0 12px 36px rgba(0,0,0,.3)}
#vplayer[hidden]{display:none!important}.vp-h{display:flex;align-items:center;gap:4px;padding:4px 4px 4px 8px;cursor:grab;touch-action:none;user-select:none}#vplayer.drag .vp-h{cursor:grabbing}
.vp-grip{color:var(--mut);font-size:18px;line-height:1;padding:0 4px}.vp-n{display:grid;min-width:0;flex:1}.vp-n small{font-size:12px;color:var(--mut)}.vp-n b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:15px}
.vp-f{aspect-ratio:16/9;background:#000}.vp-f iframe{width:100%;height:100%;border:0;display:block}
#vplayer.min .vp-f{position:absolute;left:-10000px;top:0;width:320px;height:180px;aspect-ratio:auto}
#vplayer.min{display:flex;align-items:center;gap:2px;padding:4px 4px 7px 6px;border-radius:999px}
#vplayer.min .vp-h,#vplayer.min .vp-c{display:contents}#vplayer.min .vp-n small,#vplayer.min .vp-t{display:none}
#vplayer.min .vp-grip{order:1;cursor:grab;touch-action:none;align-self:stretch;display:flex;align-items:center}#vplayer.min .vp-n{order:2;cursor:grab;touch-action:none;padding:0 4px}
#vplayer.min [data-vpb]{order:3}#vplayer.min .vp-play{order:4;width:40px;height:40px}#vplayer.min [data-vpf]{order:5}#vplayer.min [data-vpmin]{order:6}#vplayer.min [data-vclose]{order:7}
#vplayer.min .ib{width:40px;height:40px;flex:none}#vplayer.min .vp-bar{left:22px;right:22px;bottom:2px}
.mq{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.mq>span{display:inline-block}
@media (prefers-reduced-motion:no-preference){.mq.run{text-overflow:clip}.mq.run>span{animation:mq var(--mqd,8s) ease-in-out 1s infinite alternate}}
@keyframes mq{0%,15%{transform:translateX(0)}85%,100%{transform:translateX(var(--mq,0))}}
.vp-c{display:flex;align-items:center;gap:4px;padding:4px 10px 8px;position:relative}.vp-c .ib{width:44px;height:44px}.vp-c .vp-play{background:var(--acc);color:#fff;border-radius:50%}
.vp-t{font-variant-numeric:tabular-nums;font-size:13px;color:var(--mut);margin-left:6px;flex:1;text-align:right}.vp-bar{position:absolute;left:10px;right:10px;bottom:3px;height:3px;background:var(--line);border-radius:2px;overflow:hidden}.vp-bar i{display:block;height:100%;background:var(--acc);width:0}
@media (prefers-reduced-motion:no-preference){#vplayer{transition:box-shadow .15s}}
body.has-vp main{padding-bottom:calc(min(420px,100vw)*9/16 + 170px)}body.has-vp-min main{padding-bottom:170px}body:has(#canto:not([hidden])) #vplayer{bottom:calc(84px + env(safe-area-inset-bottom))}
.steps{padding-left:1.3em;margin:8px 0 12px;line-height:1.5}.steps li{margin:4px 0}
#vurl{width:100%;font:inherit;font-size:16px;padding:12px 14px;min-height:48px;border:1px solid var(--line);border-radius:12px;background:var(--paper);color:var(--ink)}#vurl:focus-visible{outline:2px solid var(--acc);outline-offset:1px}#verr{color:#b3261e;min-height:1.2em}.stitle .sno{color:var(--acc);font-variant-numeric:tabular-nums;flex:none}
body:has(#canto:not([hidden])) #toast{bottom:calc(100px + env(safe-area-inset-bottom))}
.shq{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:14px 0 6px}.shq .btn{width:100%}
.qrb{width:min(260px,70vw);aspect-ratio:1;display:grid;place-items:center;background:#fff;border-radius:14px;border:1px solid var(--line);padding:6px}
.codeb{display:grid;gap:2px;margin-top:4px}.codeb span{font-size:14px;color:var(--mut)}
.codeb b{font-family:var(--mono);font-size:40px;letter-spacing:.18em;color:var(--acc);padding-left:.18em}
.codef{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.codef label{flex-basis:100%;font-weight:600;font-size:15px}.codef input{flex:1;min-width:0;font:inherit;font-family:var(--mono);font-size:20px;letter-spacing:.12em;text-transform:uppercase;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:var(--paper);color:var(--ink)}
.codef input::placeholder{letter-spacing:normal;text-transform:none;font-family:inherit;font-size:16px}`;document.head.appendChild(st)})();
/* pantalla completa del sistema: oculta las barras del navegador donde se puede (Android, computador, iPad) */
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
const fsOK=()=>{const d=document.documentElement;return !!(d.requestFullscreen||d.webkitRequestFullscreen)};
const standalone=()=>matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches||navigator.standalone===true;
function fsEnter(){const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(!f||fsEl()||standalone())return;try{const r=f.call(d,{navigationUI:'hide'});if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function fsExit(){if(!fsEl())return;try{const r=(document.exitFullscreen||document.webkitExitFullscreen).call(document);if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function fsBtn(){const b=$('#canto [data-fsx]');if(!b)return;const on=!!fsEl();b.innerHTML=on?ICON.unfs:ICON.expand;b.setAttribute('aria-label',on?'Mostrar las barras del navegador':'Ocultar las barras del navegador');b.title=on?'Salir de pantalla completa':'Pantalla completa'}
['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,fsBtn));
function fsTip(){if(fsOK()||standalone()||store.get('cl2-fstip',0))return;store.set('cl2-fstip',1);setTimeout(()=>toast('En iPhone, para verlo sin barras: Compartir y luego «Agregar a inicio»'),900)}
// ASAMBLEA: vista para quien llega por QR: solo tamaño de letra y anterior / actual / siguiente; al cerrar, todo lo demás
let ASAMBLEA=false,ASAMBLEA_NEXT=false;
function canto(ids,i,labels){ASAMBLEA=ASAMBLEA_NEXT;ASAMBLEA_NEXT=false;PL=ids.filter(byId);PLL=labels||[];if(!PL.length){toast('No hay cantos para mostrar');return}
 const done=sungGet(PL);PI=i!=null?i:Math.max(0,PL.findIndex((_,j)=>!done.includes(j)));
 let o=$('#canto');if(!o){o=document.createElement('div');o.id='canto';o.className='canto';document.body.appendChild(o);
  let x0=null,y0=0;o.addEventListener('touchstart',e=>{if(PL.length<2||e.target.closest('.chips,.sheet-wrap')){x0=null;return}x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  o.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy))goCanto(dx<0?1:-1)},{passive:true})}
 o.hidden=false;document.body.style.overflow='hidden';o.classList.toggle('asamblea',ASAMBLEA);fsEnter();if(ASAMBLEA)o.addEventListener('pointerdown',()=>fsEnter(),{once:true});drawCanto();if(!ASAMBLEA)fsTip();try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{o._wl=l}).catch(()=>{})}catch(e){}}
function goCanto(d){const j=PI+d;if(j<0||j>=PL.length)return;PI=j;drawCanto()}
function cLabel(j){return PLL[j]||byId(PL[j]).t}
function drawCanto(){const o=$('#canto'),s=byId(PL[PI]),r=renderBody(s.b,P.tr[s.id]||0,P.nt,!!P.ch),multi=PL.length>1,done=multi?sungGet(PL):[],isDone=done.includes(PI),last=PI===PL.length-1;
 o.innerHTML=`<div class="canto-h"><div class="wrap"><div style="flex:1"><small>${multi?`${PI+1} de ${PL.length}${PLL[PI]?`, ${esc(PLL[PI])}`:''}`:esc(s.mo.map(m=>MON[m]).join(', '))}</small><h2>${s.no?`<span style="color:var(--acc)">${esc(s.no)}</span> `:''}${esc(s.t)}</h2></div>${fsOK()&&!standalone()&&!ASAMBLEA?`<button class="ib" data-fsx>${ICON.expand}</button>`:''}<button class="ib" data-cx aria-label="${ASAMBLEA?'Salir de la pantalla completa':'Cerrar'}">${ICON.close}</button></div>
 ${multi&&!ASAMBLEA?`<nav class="wrap chips scroll cn-strip" aria-label="Cantos de la misa">${PL.map((_,j)=>`<button class="chip${j===PI?' cur':''}${done.includes(j)?' sung':''}" data-j="${j}" ${j===PI?'aria-current="true"':''}>${done.includes(j)?'✓ ':''}${esc(cLabel(j))}</button>`).join('')}</nav>`:''}
 <div class="wrap canto-c">${ASAMBLEA?'':modeSeg('on-paper')}<div class="tone"><button data-cf="-1" aria-label="Letra más pequeña">A−</button><button data-cf="1" aria-label="Letra más grande">A+</button></div>${s.b&&!ASAMBLEA?`<button class="btn quiet sm" data-auto>${ICON.down}Desplazar</button>`:''}</div></div>
 <div class="wrap">${s.b?`<div class="sbody" style="--fs:${P.fs+4}px;padding:18px 0 ${multi?130:60}px">${r.h}</div>`:'<div class="empty">Este canto aún no tiene letra.</div>'}</div>
 ${multi?`<div class="cn-bar"><div class="wrap"><button data-p="-1" ${PI===0?'disabled':''}>‹ Anterior${PI>0?`<small>${esc(cLabel(PI-1))}</small>`:''}</button>${ASAMBLEA?`<div class="cn-now" aria-live="polite">Ahora<small>${PI+1} de ${PL.length}</small></div>`:`<button class="cn-done${isDone?' on':''}" data-done aria-pressed="${isDone}">${isDone?'✓ Cantado':'Ya se cantó'}<small>${isDone?'Toca para desmarcar':last?'Último canto':'y pasar al siguiente'}</small></button>`}<button data-p="1" ${last?'disabled':''}>Siguiente ›${last?'':`<small>${esc(cLabel(PI+1))}</small>`}</button></div></div>`:''}`;
 o.scrollTop=0;o.querySelector('[data-cx]').onclick=closeCanto;const fx=o.querySelector('[data-fsx]');if(fx){fx.onclick=()=>fsEl()?fsExit():fsEnter();fsBtn()}o.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{P.ch=b.dataset.mode==='1';saveP();drawCanto()});
 o.querySelectorAll('[data-cf]').forEach(b=>b.onclick=()=>{P.fs=Math.max(14,Math.min(34,P.fs+2*b.dataset.cf));saveP();drawCanto()});
 o.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>goCanto(+b.dataset.p));
 o.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{PI=+b.dataset.j;drawCanto()});
 const dn=o.querySelector('[data-done]');if(dn)dn.onclick=()=>{const on=sungToggle(PL,PI);if(on&&!last){toast(`«${s.t}» marcado como cantado`);goCanto(1)}else{if(on)toast('Misa completa. ¡Buen trabajo!');drawCanto()}};
 const cur=o.querySelector('.cn-strip .cur');if(cur)cur.scrollIntoView({inline:'center',block:'nearest'})}
function closeCanto(){ASAMBLEA=false;asClose();fsExit();const o=$('#canto');if(!o)return;o.hidden=true;document.body.style.overflow='';try{o._wl&&o._wl.release()}catch(e){}render(true)}
document.addEventListener('keydown',e=>{const o=$('#canto');if(o&&!o.hidden&&PL.length>1&&(e.key==='ArrowRight'||e.key==='ArrowLeft'))goCanto(e.key==='ArrowRight'?1:-1)});

/* ---------- misa ---------- */
const MAIN_MO=['ent','per','glo','ale','ofe','san','pn','cor','com','fin'],EXTRA_MO=['sl','paz','gra'];
function draft(){let d=OV.draft;if(!d||!d.fecha){d={fecha:iso(nextSunday()),fiesta:'',items:{}};OV.draft=d}return d}
function autoFiesta(f){const t=piso(f);return t?(FAUTO[(t.getMonth()+1)+'-'+t.getDate()]||''):''}
// Partes con texto fijo: solo cantos hechos para ese momento, aunque haya fiesta o tiempo especial
const FIXED_MO=['per','glo','sl','ale','san','pn','cor'];
// Puntaje de un canto para una celebración (boda, bautizo…): 0 si no encaja
const CELEB_RX={};function celebScore(s,k){const c=CELEB[k];if(!c)return 0;if(!s._ce)s._ce={};if(s._ce[k]!=null)return s._ce[k];
 let v=0;if(!(s.ti.length&&s.ti.every(t=>c.x.includes(t)))&&!(s.mo.length&&s.mo.every(m=>FIXED_MO.includes(m)))){const R=CELEB_RX[k]||(CELEB_RX[k]=[new RegExp('\\b(?:'+c.t+')','g'),new RegExp('\\b(?:'+c.l+')','g')]);
  const th=new Set(norm(s.t+' '+(s.alt||[]).join(' ')).match(R[0])||[]).size,lh=new Set(norm(s.b||'').match(R[1])||[]).size;if(th||lh>=3)v=th*3+lh}
 return s._ce[k]=v}
function songsFor(mo,key,fiesta,q){const fixed=FIXED_MO.includes(mo),qn=norm(q||'').trim(),qs=qn?qn.split(/\s+/):[];const ok=s=>!qs.length||qs.every(w=>(hayOf(s)).includes(w))||String(s.no)===qn;
 if(qs.length&&!/^\d{1,4}$/.test(qn)){const res=SONGS.filter(ok);res.forEach(s=>s._sc=score(s,qn,qs));res.sort((a,b)=>b._sc-a._sc||(b.mo.includes(mo)?1:0)-(a.mo.includes(mo)?1:0)||a.t.localeCompare(b.t,'es'));const gs=[];for(const s of res){const k=scoreLabel(s._sc);if(!gs.length||gs[gs.length-1][0]!==k)gs.push([k,[]]);gs[gs.length-1][1].push(s)}return gs}
 const g0=[],g1=[],gx=[],g2=[],g3=[];for(const s of SONGS){if(!ok(s))continue;const inMo=s.mo.includes(mo);
  if(fiesta&&(CELEB[fiesta]?celebScore(s,fiesta)>0:s.ti.includes(fiesta))&&(inMo||(!fixed&&!s.mo.length)))g0.push(s);else if(inMo&&s.ti.includes(key))g1.push(s);else if(!fixed&&!s.mo.length&&s.ti.includes(key))gx.push(s);else if(inMo&&s.ti.includes('todo'))g2.push(s);else if(inMo||qs.length)g3.push(s)}
 const so=a=>a.sort((x,y)=>(y.b?1:0)-(x.b?1:0)||x.t.localeCompare(y.t,'es'));
 if(CELEB[fiesta])g0.sort((x,y)=>celebScore(y,fiesta)-celebScore(x,fiesta)||(y.b?1:0)-(x.b?1:0)||x.t.localeCompare(y.t,'es'));else so(g0);
 return [[CELEB[fiesta]?'Sugeridos para '+CELEB[fiesta].p:'Para la fiesta',g0],[`Para ${TI[key][0]}`,so(g1)],[`De ${TI[key][0]}, para cualquier momento`,so(gx)],['Para todo el año',so(g2)],[qs.length?'Otros resultados':'Otros cantos de este momento',so(g3)]].filter(x=>x[1].length)}
function misaInfo(d){const t=piso(d.fecha)||nextSunday(),L=lit(t);const noG=['adv','cua','ss'].includes(L.key),noA=['cua','ss'].includes(L.key);return {t,L,noG,noA}}
function moLabel(k,noA){return k==='ale'&&noA?'Aclamación antes del Evangelio':MON[k]}
function viewMisa(){const d=draft(),{t,L,noG,noA}=misaInfo(d),c=COL[L.col];const showExtra=d.more||EXTRA_MO.some(k=>d.items[k]);
 const row=k=>{if(k==='glo'&&noG)return `<div class="mrow skip"><span class="ml">Gloria<small>${esc(MOH.glo)}</small></span><span class="note">En ${esc(TI[L.key][0])} no se canta</span></div>`;const s=d.items[k]&&byId(d.items[k]);
  return `<div class="mrow"><span class="ml">${esc(moLabel(k,noA))}<small>${esc(MOH[k]||'')}</small></span>${s?`<button class="pick on" data-pick="${k}"><b>${esc(s.t)}</b><small>${esc(libShort(s.lib)||'')}${s.b?'':', sin letra'}</small></button><button class="ib" data-rmi="${k}" aria-label="Quitar ${esc(MON[k])}">${ICON.close}</button>`:`<button class="pick" data-pick="${k}">Elegir canto</button>`}</div>`};
 const n=Object.values(d.items).filter(id=>byId(id)).length;
 const saved=[...OV.misas].sort((a,b)=>b.fecha.localeCompare(a.fecha)),enc=sincroniza();
 return topbar('Armar misa',{actions:modeSeg()})+`<main class="wrap">${kindNav('misa')}${enc?`<p class="cu-ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Tus misas se guardan en tu cuenta y las ves en cualquier celular o computador.</p>`:''}
 <label class="fld mtit"><span>Título de la misa (opcional)</span><input id="mt" maxlength="60" value="${esc(d.titulo||'')}" placeholder="Ej. Misa de Navidad del oratorio" autocomplete="off"></label>
 <div class="mtop"><label class="fld"><span>Fecha</span><input type="date" id="mf" value="${esc(d.fecha)}"></label><label class="fld"><span>Celebración especial</span><select id="mfi"><option value="" ${!d.fiesta?'selected':''}>Ninguna</option><optgroup label="Fiestas">${FIESTA.slice(1).map(f=>`<option value="${f[0]}" ${d.fiesta===f[0]?'selected':''}>${f[1]}</option>`).join('')}</optgroup><optgroup label="Sacramentos y celebraciones">${Object.entries(CELEB).map(([k,c])=>`<option value="${k}" ${d.fiesta===k?'selected':''}>${esc(c.n)}</option>`).join('')}</optgroup></select></label></div>
 ${CELEB[d.fiesta]?`<p class="note" data-celeb style="margin:-4px 0 12px">Al elegir cada canto verás primero los <b>sugeridos para ${esc(CELEB[d.fiesta].p)}</b>: hablan de ${esc(CELEB[d.fiesta].v)}. Revisa la letra antes de decidir.</p>`:''}
 <div class="season-card" style="--sc:${c[0]}"><b>${esc(L.w)}</b><span>${esc(fdl(t))}, color ${esc(c[1].toLowerCase())}</span>${noG||noA?`<span>${noA?'Sin Gloria ni Aleluya.':'Sin Gloria.'}</span>`:''}</div>
 <div class="mlist">${[...MAIN_MO,...(showExtra?EXTRA_MO:[])].sort((a,b)=>MOI[a]-MOI[b]).map(row).join('')}</div>
 ${showExtra?'':'<button class="btn quiet" data-moremo style="margin-top:10px">Agregar salmo, Padre nuestro, paz o acción de gracias</button>'}
 <div class="mact"><button class="btn pri full" data-share ${n?'':'disabled'}>${ICON.share}Compartir misa</button><div style="display:flex;gap:8px;width:100%"><button class="btn" style="flex:1" data-sing ${n?'':'disabled'}>Cantar en orden</button><button class="btn" style="flex:1" data-cpl ${n?'':'disabled'}>Copiar letras</button></div><div style="display:flex;gap:8px;width:100%"><button class="btn quiet" style="flex:1" data-save ${n?'':'disabled'}>Guardar</button><button class="btn quiet" style="flex:1" data-new>Empezar otra</button></div></div>
 ${saved.length?`<h3 style="font-size:21px;margin:26px 0 4px">${enc?'Guardadas en tu cuenta':'Misas guardadas'}</h3>${saved.map(x=>{const xt=piso(x.fecha),k=Object.values(x.items).filter(Boolean).length;return `<div class="sv"><button class="opt" data-open="${esc(x.id)}"><span class="t"><b>${esc(x.titulo||(xt?fdl(xt):x.fecha))}</b><small>${x.titulo&&xt?esc(fdl(xt))+', ':''}${esc(xt?lit(xt).w:'')}, ${k} canto${k===1?'':'s'}</small></span></button><button class="ib" data-del="${esc(x.id)}" aria-label="Borrar misa">${ICON.close}</button></div>`}).join('')}`:''}
 ${CREDIT}</main>`+tabs('misa')}
function chosen(d){const {noG}=misaInfo(d);return [...MAIN_MO,...EXTRA_MO].sort((a,b)=>MOI[a]-MOI[b]).filter(k=>d.items[k]&&byId(d.items[k])&&!(k==='glo'&&noG)).map(k=>[k,MON[k],byId(d.items[k])])}
const encT=t=>encodeURIComponent(String(t).trim().slice(0,60)).replace(/[!'()*~]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
const decT=t=>{try{return decodeURIComponent(t)}catch(e){return t}};
function encodeMisa(d){return 'm='+[d.fecha,(d.fiesta||'')+(d.titulo&&d.titulo.trim()?'~'+encT(d.titulo):''),chosen(d).map(([k,,s])=>k+':'+s.id).join(',')].join(';')}
function decodeMisa(h){const m=/^m=(\d{4}-\d\d-\d\d);([a-z]*)(?:~([^;]{1,400}))?;(.*)$/.exec(h);if(!m)return null;const titulo=m[3]?decT(m[3]).replace(/[<>]/g,'').slice(0,60):'';m.splice(3,1);const items={};for(const p of m[3].split(',')){const [k,id]=p.split(':');if(MON[k]&&/^[\w-]{1,40}$/.test(id||''))items[k]=id}return {fecha:m[1],fiesta:(FIESTA.some(f=>f[0]===m[2])||CELEB[m[2]])?m[2]:'',items,titulo}}
const shareURL=d=>location.origin+'/misa?f='+d.fecha+'#'+encodeMisa(d);
let QRP=null;
function loadQR(){if(window.qrcode)return Promise.resolve(true);if(QRP)return QRP;QRP=new Promise(res=>{const sc=document.createElement('script');sc.src='/qr.js';sc.onload=()=>res(!!window.qrcode);sc.onerror=()=>{QRP=null;res(false)};document.head.appendChild(sc)});return QRP}
function qrSVG(text){const q=window.qrcode(0,'M');q.addData(text);q.make();const n=q.getModuleCount(),m=2;let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+m} ${r+m}h1v1h-1z`;
 return `<svg viewBox="0 0 ${n+2*m} ${n+2*m}" width="100%" height="100%" role="img" aria-label="Código QR de la misa" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
function shareMisa(d){const t=piso(d.fecha),url=shareURL(d),mine=chosen(d).filter(([,,s])=>s.added).length;track('Misa compartida',{tiempo:TI[misaInfo(d).L.key][0],cantos:chosen(d).length,fiesta:d.fiesta||'ninguna'});
 const tt=(d.titulo||'').trim(),text=tt?`${tt}: cantos de la misa del ${t?fdl(t):''}`:`Cantos de la misa del ${t?fdl(t):''}`;OV.last=JSON.parse(JSON.stringify(d));saveOV();
 if(mine)toast(`${mine} canto${mine>1?'s':''} que agregaste tú no se verán para los demás`);
 shareBox({title:'Compartir misa',label:'Código de la misa',text,url,payload:encodeMisa(d)})}
function shareBox({title,label,text,url,payload}){
 const w=sheet({title,tall:true,body:`<div class="shq">
  <div class="qrb" id="qrbox"><span class="note">Preparando el código QR…</span></div>
  <p class="note">Que lo escaneen con la cámara del celular: entran directo a los cantos.</p>
  <div class="codeb"><span>${esc(label)}</span><b id="codebox">····</b></div>
  <p class="note" id="codehint">También pueden entrar a <b>${esc(location.host)}</b> y escribir el código.</p>
  <button class="btn pri full" data-sl>${ICON.share}Enviar enlace</button><button class="btn full" data-cc disabled>Copiar código</button></div>`});
 let short=null,inv='';const $w=q=>w.querySelector(q);const shortURL=()=>location.origin+'/m/'+short+(inv?'?k='+inv:'');
 $w('[data-sl]').onclick=()=>{const u=short?shortURL():url,msg=short?`${text} (código ${short})`:text;if(navigator.share)navigator.share({title:text,text:msg+':',url:u}).catch(()=>{});else copy(msg+': '+u,'Enlace copiado. Pégalo en el grupo del coro')};
 $w('[data-cc]').onclick=()=>short&&copy(short,'Código copiado');
 const codeP=fetch('/codigo',{method:'POST',body:payload,credentials:'same-origin'}).then(r=>r.ok?r.json():null).catch(()=>null);
 Promise.all([loadQR(),codeP]).then(([hasQR,res])=>{if(!w.isConnected)return;short=res&&res.codigo||null;inv=res&&res.k||'';
  $w('#codebox').textContent=short||'—';$w('[data-cc]').disabled=!short;
  if(!short)$w('#codehint').textContent='No se pudo crear el código (¿sin conexión?). El QR y el enlace funcionan igual.';
  $w('#qrbox').innerHTML=hasQR?qrSVG(short?shortURL():url):'<span class="note">No se pudo crear el QR sin conexión. Usa «Enviar enlace».</span>'})}
function bindMisa(){const r=$('#app');bindMode(r);const d=draft();
 $('#mf').onchange=e=>{d.fecha=e.target.value||iso(nextSunday());if(!d.fiesta)d.fiesta=autoFiesta(d.fecha);saveOV();render(true)};
 $('#mfi').onchange=e=>{d.fiesta=e.target.value;saveOV();render(true)};
 {let tt;$('#mt').addEventListener('input',e=>{d.titulo=e.target.value.replace(/\s+/g,' ').slice(0,60);clearTimeout(tt);tt=setTimeout(saveOV,300)})}
 r.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>pickerSheet(b.dataset.pick));
 r.querySelectorAll('[data-rmi]').forEach(b=>b.onclick=()=>{delete d.items[b.dataset.rmi];saveOV();render(true)});
 const mm=r.querySelector('[data-moremo]');if(mm)mm.onclick=()=>{d.more=true;saveOV();render(true)};
 r.querySelector('[data-share]').onclick=()=>shareMisa(d);
 r.querySelector('[data-sing]').onclick=()=>{const c=chosen(d);canto(c.map(x=>x[2].id),0,c.map(x=>x[1]))};
 r.querySelector('[data-cpl]').onclick=()=>{const t=piso(d.fecha);copy(`*Cantos de la misa del ${t?fdl(t):''}*\n\n`+chosen(d).map(([k,n,s])=>`*${n}: ${s.t}*\n${lyricsOnly(s.b)||'(sin letra)'}`).join('\n\n'),'Letras copiadas')};
 r.querySelector('[data-save]').onclick=()=>{if(!d.id)d.id=uid();const rec=JSON.parse(JSON.stringify(d));const i=OV.misas.findIndex(x=>x.id===d.id);if(i>=0)OV.misas[i]=rec;else OV.misas.push(rec);OV.misas=OV.misas.slice(-40);saveOV();toast(sincroniza()?'Misa guardada en tu cuenta':'Misa guardada en este celular');misaSube(rec);render(true)};
 r.querySelector('[data-new]').onclick=()=>{let kept=false;if(Object.keys(d.items).length){if(!d.id)d.id=uid();const rec=JSON.parse(JSON.stringify(d));const i=OV.misas.findIndex(x=>x.id===d.id);if(i>=0)OV.misas[i]=rec;else OV.misas.push(rec);OV.misas=OV.misas.slice(-40);kept=true;misaSube(rec)}setTimeout(()=>{if(kept)toast('La misa anterior quedó en «Misas guardadas»')},50);OV.draft={fecha:iso(nextSunday()),fiesta:'',items:{}};OV.draft.fiesta=autoFiesta(OV.draft.fecha);saveOV();render(true)};
 r.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{const x=OV.misas.find(x=>x.id===b.dataset.open);if(x){OV.draft=JSON.parse(JSON.stringify(x));saveOV();render();window.scrollTo(0,0)}});
 r.querySelectorAll('[data-del]').forEach(b=>{let armed=false;b.onclick=()=>{if(!armed){armed=true;b.setAttribute('aria-label','Toca otra vez para borrar');b.style.color='var(--danger)';toast('Toca otra vez para borrar');return}const gone=OV.misas.find(x=>x.id===b.dataset.del);OV.misas=OV.misas.filter(x=>x.id!==b.dataset.del);saveOV();misaBorra(gone);render(true)}})}
function pickerSheet(mo){const d=draft(),{L,noA}=misaInfo(d);let q='',lim=60;
 const body=()=>{const gs=songsFor(mo,L.key,d.fiesta,q);let left=lim,html='';for(const [gl,a] of gs){if(left<=0)break;const part=a.slice(0,left);left-=part.length;html+=`<div class="grp">${esc(gl)}</div>`+part.map(s=>`<button class="opt" data-s="${esc(s.id)}"><span class="t"><b>${s.no?`<span class="note">${esc(s.no)}</span> `:''}${esc(s.t)}</b><small>${esc(libShort(s.lib)||'Propia')}${s.b?'':', sin letra'}${hasAudio(s)?', con audio':''}</small></span>${d.items[mo]===s.id?'<span class="pill">Elegido</span>':''}</button>`).join('')}
  const total=gs.reduce((a,g)=>a+g[1].length,0);if(!total)html=`<div class="empty"><h3>Sin resultados</h3><p>Prueba con otra palabra.</p></div>`;else if(total>lim)html+=`<button class="btn more" data-lm>Mostrar más</button>`;return html};
 const w=sheet({title:`Elegir: ${moLabel(mo,noA)}`,tall:true,body:`<div data-ptop style="position:sticky;top:0;background:var(--paper);padding:10px 0;z-index:2">${MOH[mo]?`<p class="note" style="margin:0 0 8px">${esc(MOH[mo])}</p>`:''}<label class="search"><span class="sr">Buscar canto</span>${ICON.search}<input type="search" id="pq" placeholder="Buscar por título, número o frase" autocomplete="off"><button type="button" class="qx" data-pqx aria-label="Borrar la búsqueda" hidden>${ICON.close}</button></label></div><div id="pl" data-plist>${body()}</div>`});
 const bindL=()=>{w.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>pickPreview(w,byId(b.dataset.s),()=>{d.items[mo]=b.dataset.s;saveOV();closeSheet();render(true)}));const m=w.querySelector('[data-lm]');if(m)m.onclick=()=>{lim+=100;$('#pl').innerHTML=body();bindL()}};bindL();
 let qt;const pqx=w.querySelector('[data-pqx]'),pqi=w.querySelector('#pq');pqx.onclick=()=>{pqi.value='';pqx.hidden=true;q='';lim=60;$('#pl').innerHTML=body();bindL();pqi.focus()};
 pqi.addEventListener('input',e=>{pqx.hidden=!e.target.value;clearTimeout(qt);qt=setTimeout(()=>{q=e.target.value;lim=60;$('#pl').innerHTML=body();bindL()},150)})}
/* vista previa dentro del selector: ver la letra antes de elegir */
function pickPreview(w,s,onChoose){if(!s)return;const b=w.querySelector('.sheet-b'),pl=w.querySelector('[data-plist]'),top=w.querySelector('[data-ptop]'),y=b.scrollTop;
 let pv=w.querySelector('.pv');if(!pv){pv=document.createElement('div');pv.className='pv';b.appendChild(pv)}
 const r=renderBody(s.b,P.tr[s.id]||0,P.nt,!!P.ch);
 pv.innerHTML=`<button class="btn quiet pv-back" data-pvback>‹ Volver a la lista</button>
 <div class="note" style="margin-top:8px">${esc(libShort(s.lib)||'Propia')}${s.mo.length?', '+esc(s.mo.map(m=>MON[m]).join(', ')):''}</div>
 <h3 class="stitle" style="font-size:26px;margin:2px 0 4px">${s.no?`<span class="sno">${esc(s.no)}</span>`:''}<span>${esc(s.t)}</span></h3>${s.a?`<div class="note">${esc(s.a)}</div>`:''}
 ${s.b?`<div class="sbody" style="--fs:${P.fs}px">${r.h}</div>`:'<p class="note">Este canto aún no tiene letra.</p>'}
 <div class="pv-f"><button class="btn pri full" data-pvok>Elegir este canto</button><button class="btn full" data-pvback>Volver a la lista</button></div>`;
 pl.hidden=true;if(top)top.hidden=true;pv.hidden=false;b.scrollTop=0;
 const back=()=>{pv.hidden=true;pl.hidden=false;if(top)top.hidden=false;b.scrollTop=y};
 pv.querySelectorAll('[data-pvback]').forEach(x=>x.onclick=back);pv.querySelector('[data-pvok]').onclick=onChoose;pv.querySelector('[data-pvok]').focus({preventScroll:true})}
function addToMisaSheet(s){const d=draft(),{t,noA}=misaInfo(d);const order=[...s.mo,...[...MAIN_MO,...EXTRA_MO].filter(k=>!s.mo.includes(k))];
 const w=sheet({title:'Agregar a la misa',body:`<p class="note" style="margin-top:12px">Misa del ${esc(fdl(t))}. ¿En qué momento va «${esc(s.t)}»?</p>${order.map(k=>{const cur=d.items[k]&&byId(d.items[k]);return `<button class="opt" data-k="${k}"><span class="t"><b>${esc(moLabel(k,noA))}</b><small>${cur?`Ahora: ${esc(cur.t)}`:'Libre'}</small></span>${s.mo.includes(k)?'<span class="pill">Sugerido</span>':''}</button>`}).join('')}`});
 w.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;d.items[k]=s.id;if(EXTRA_MO.includes(k))d.more=true;saveOV();closeSheet();toast(`Agregada a ${moLabel(k,noA).toLowerCase()}`)})}

/* ---------- misa de hoy ---------- */
let SHARED=null;
function viewHoy(){const d=SHARED||OV.last||(OV.draft&&Object.keys(OV.draft.items||{}).length?OV.draft:null);
 if(!d)return topbar('Misa de hoy',{actions:modeSeg()})+`<main class="wrap"><div class="empty"><h3>Todavía no hay una misa</h3>${canArmar()?'<p>Arma la misa con los cantos de cada momento y compártela con el coro. Aquí verán todos la letra en orden.</p><a class="btn pri" href="#misa">Armar misa</a>':'<p>Cuando te compartan una misa o una novena con un QR o un enlace, aparecerá aquí con la letra en orden.</p>'}</div><form class="codef" data-codef><label for="hcod">¿Te pasaron un código de misa?</label><input id="hcod" maxlength="7" placeholder="Ej. K7M2" autocapitalize="characters" autocomplete="off" spellcheck="false"><button class="btn">Abrir</button></form></main>`+tabs('hoy');
 const {t,L,noA}=misaInfo(d),items=chosen(d),missing=Object.keys(d.items).length-items.length,sg=sungGet(items.map(x=>x[2].id));
 return topbar('Misa de hoy',{actions:modeSeg()})+`<main class="wrap">
 <div style="padding:20px 0 4px">${d.titulo?`<h2 style="font-size:clamp(28px,7vw,38px)">${esc(d.titulo)}</h2><p style="margin:4px 0 0;font-size:19px;font-weight:600">${esc(fdl(t).replace(/^./,c=>c.toUpperCase()))}</p>`:`<h2 style="font-size:clamp(28px,7vw,38px)">${esc(fdl(t).replace(/^./,c=>c.toUpperCase()))}</h2>`}<p class="note" style="margin:6px 0 0">${esc(L.w)}${d.fiesta?`, ${esc(CELEB[d.fiesta]?CELEB[d.fiesta].n:(FIESTA.find(f=>f[0]===d.fiesta)||['',''])[1])}`:''}</p>${SHARED?'<p class="note" style="margin:4px 0 0">Te compartieron esta misa.</p>':''}</div>
 <nav class="idx chips scroll" aria-label="Momentos">${items.map(([k],j)=>`<button class="chip${sg.includes(j)?' sung':''}" data-go="${k}">${sg.includes(j)?'✓ ':''}${esc(moLabel(k,noA))}</button>`).join('')}</nav>
 <div class="hbar"><div class="tone"><button data-hf="-1" aria-label="Letra más pequeña">A−</button><button data-hf="1" aria-label="Letra más grande">A+</button></div><button class="btn ${SHARED?'pri':'quiet'}" data-hsing>${ICON.expand}Pantalla completa</button>${!canArmar()?'':SHARED?'<button class="btn quiet" data-hcopy>Usar como borrador</button>':`<button class="btn quiet" data-hshare>${ICON.share}Compartir</button>`}</div>
 ${missing>0?`<p class="note">${missing} canto${missing>1?'s':''} de esta misa no está${missing>1?'n':''} en tu cancionero.</p>`:''}
 ${items.map(([k,n,s],j)=>{const r=renderBody(s.b,P.tr[s.id]||0,P.nt,!!P.ch),on=sg.includes(j);return `<section class="mom${on?' sung':''}" id="mom-${k}"><button class="mk" data-mk="${j}" aria-pressed="${on}">${on?'✓ Cantado':'Ya se cantó'}</button><div class="ml">${esc(moLabel(k,noA))}</div><h3><a href="#c/${esc(s.id)}" style="text-decoration:none">${esc(s.t)}</a></h3>${s.b?`<div class="sbody" style="--fs:${P.fs+1}px">${r.h}</div>`:'<p class="note">La letra de este canto aún no está cargada.</p>'}</section>`}).join('')}
 <div style="margin-top:22px"><form class="codef" data-codef><label for="hcod">¿Te pasaron un código de misa?</label><input id="hcod" maxlength="7" placeholder="Ej. K7M2" autocapitalize="characters" autocomplete="off" spellcheck="false"><button class="btn">Abrir</button></form></div>
 ${CREDIT}</main>`+tabs('hoy')}
function bindHoy(){const r=$('#app');bindMode(r);const d=SHARED||OV.last||OV.draft;
 const cf=r.querySelector('[data-codef]');if(cf)cf.onsubmit=e=>{e.preventDefault();const c=cf.querySelector('input').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<4){toast('El código tiene 4 letras o números');return}location.href='/m/'+c};
 if(!d)return;
 r.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const el=document.getElementById('mom-'+b.dataset.go);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})});
 r.querySelectorAll('[data-hf]').forEach(b=>b.onclick=()=>{P.fs=Math.max(14,Math.min(34,P.fs+2*b.dataset.hf));saveP();render(true)});
 const hs=r.querySelector('[data-hsing]');if(hs)hs.onclick=()=>{const c=chosen(d);canto(c.map(x=>x[2].id),0,c.map(x=>x[1]))};
 const sh=r.querySelector('[data-hshare]');if(sh)sh.onclick=()=>shareMisa(d);
 const hc=r.querySelector('[data-hcopy]');if(hc)hc.onclick=()=>{OV.draft=JSON.parse(JSON.stringify(SHARED));saveOV();location.hash='misa'};
 const ids=chosen(d).map(x=>x[2].id),chips=r.querySelectorAll('[data-go]');
 r.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{const j=+b.dataset.mk,on=sungToggle(ids,j);b.closest('.mom').classList.toggle('sung',on);b.textContent=on?'✓ Cantado':'Ya se cantó';b.setAttribute('aria-pressed',on);
  const c=chips[j];if(c){c.classList.toggle('sung',on);c.textContent=(on?'✓ ':'')+c.textContent.replace(/^✓ /,'')}})}

/* ---------- calendario ---------- */
function viewCal(){const t=today(),L=lit(t),c=COL[L.col],Pp=L.P;
 return topbar('Calendario')+`<main class="wrap">
 <div class="hoy">${ring(t,L)}<div class="facts"><div class="fact"><span>Estamos en</span><b>${esc(L.w)}</b></div><div class="fact"><span>Color litúrgico</span><b style="color:${c[0]}">${esc(c[1])}</b></div><div class="fact"><span>Lecturas</span><b>Domingos: ciclo ${L.cycle}. Entre semana: año ${L.par}.</b><span>En el ciclo A se lee sobre todo a Mateo; en el B, a Marcos; en el C, a Lucas.</span></div></div></div>
 <p>El año de la Iglesia empieza con el Adviento, no el 1 de enero. Estos son sus tiempos en ${L.L-1}–${L.L}:</p>
 ${Pp.list.map(p=>{const i=INFO[p.k],col=COL[PCOL[p.k]],now=p.k===L.k;return `<details class="per ${now?'now':''}" style="--sc:${col[0]}" ${now?'open':''}><summary><span class="pn">${esc(PNAME[p.k])}</span><span class="pd">${esc(fd(p.from))} al ${esc(fd(p.to))}</span>${now?'<span class="pill now">Ahora</span>':''}</summary><p><b>Cuándo.</b> ${esc(i[0])}</p><p><b>Qué celebra.</b> ${esc(i[1])}</p><p><b>Qué cantar.</b> ${esc(i[2])}</p><p class="note">Color: ${esc(p.k==='ss'?'rojo el Domingo de Ramos y el Viernes Santo; blanco el Jueves Santo y la Vigilia':col[1].toLowerCase())}.</p></details>`}).join('')}
 <div class="why"><b>¿Por qué cambian las fechas cada año?</b> La Pascua cae el domingo después de la primera luna llena que sigue al 21 de marzo, entre el 22 de marzo y el 25 de abril. De ella dependen la Ceniza, la Semana Santa y Pentecostés. Aquí la Epifanía se toma en domingo, como en gran parte de América Latina; ante cualquier duda, manda el calendario de tu parroquia.</div>
 <h3 style="font-size:23px;margin:26px 0 4px">Próximas fiestas</h3>${fiestas(t).map(f=>{const sc=TI[f.k]?TI[f.k][1]:'#6b7280',n=dd(t,f.d);return `<div class="fi" style="--sc:${sc}"><div class="d">${f.d.getDate()}<small>${MES[f.d.getMonth()]}</small></div><div><b>${esc(f.n)}</b><span>${esc(f.x)} ${n===0?'Es hoy.':n===1?'Es mañana.':`Faltan ${n} días.`}</span></div></div>`}).join('')}
 <h3 style="font-size:23px;margin:28px 0 4px">¿Qué tiempo será…?</h3><label class="fld"><span>Elige una fecha</span><input type="date" id="cq" value="${iso(t)}"></label><div id="cqr" class="season-card"></div>${canArmar()?'<button class="btn" id="cqm" style="margin:10px 0 24px">Armar la misa de esa fecha</button>':'<div style="height:24px"></div>'}${CREDIT}</main>`+tabs('cal')}
function bindCal(){const q=$('#cq'),out=$('#cqr');const up=()=>{const t=piso(q.value);if(!t){out.textContent='';return}const L=lit(t),c=COL[L.col];out.style.setProperty('--sc',c[0]);out.innerHTML=`<b>${esc(L.w)}</b><span>${esc(fdl(t))} de ${t.getFullYear()}, color ${esc(c[1].toLowerCase())}, ciclo ${L.cycle}</span>`};q.oninput=up;up();
 const cm=$('#cqm');if(cm)cm.onclick=()=>{OV.draft={fecha:q.value||iso(nextSunday()),fiesta:autoFiesta(q.value),items:{}};saveOV();location.hash='misa'}}

/* ---------- editor ---------- */
function editor(s){const nw=!s;const base=s||{id:uid(),t:'',a:'',k:'',ti:['todo'],mo:[],sec:'',lib:'',b:''};
 const cb=(name,opts,sel)=>opts.map(([k,l])=>`<label class="chip" style="cursor:pointer"><input type="checkbox" name="${name}" value="${k}" ${sel.includes(k)?'checked':''} style="width:18px;height:18px;accent-color:var(--acc)">${esc(l)}</label>`).join('');
 const w=sheet({title:nw?'Nueva canción':'Editar canción',tall:true,body:`<p class="note" style="margin-top:12px">Los cambios se guardan en este celular. Para que lleguen a todo el coro, envía tu copia desde Ajustes.</p>
 <label class="fld"><span>Título</span><input type="text" id="eT" value="${esc(base.t)}"></label>
 <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,8em);gap:10px"><label class="fld"><span>Autor</span><input type="text" id="eA" value="${esc(base.a||'')}"></label><label class="fld"><span>Tono</span><input type="text" id="eK" value="${esc(base.k||'')}" placeholder="Sol o G"></label></div>
 <div class="fldl">Tiempos y fiestas</div><div class="chips">${cb('ti',TIO.map(k=>[k,TI[k][0]]),base.ti)}</div>
 <div class="fldl" style="margin-top:14px">Momentos de la misa</div><div class="chips">${cb('mo',MO,base.mo)}</div>
 <label class="fld"><span>Letra con acordes</span><textarea id="eB" spellcheck="false" placeholder="Pega aquí la letra con sus acordes">${esc(base.b||'')}</textarea></label>
 <p class="note">Escribe los acordes en una línea encima de la letra, como en el cancionero de papel, o entre corchetes: [G]Vamos a can[C]tar. Usa «## Coro» para marcar secciones.</p>
 ${!nw&&base.id.startsWith('u')?'<button class="btn" id="eDel" style="color:var(--danger)">Borrar esta canción</button>':''}`,foot:`<button class="btn" data-x>Cancelar</button><button class="btn pri" id="eSave">Guardar cambios</button>`});
 w.querySelector('.sheet-f [data-x]').onclick=()=>closeSheet();
 w.querySelector('#eSave').onclick=()=>{const t=w.querySelector('#eT').value.trim();if(!t){toast('Escribe el título de la canción');w.querySelector('#eT').focus();return}
  const o={t,a:w.querySelector('#eA').value.trim(),k:w.querySelector('#eK').value.trim(),ti:[...w.querySelectorAll('[name=ti]:checked')].map(i=>i.value),mo:[...w.querySelectorAll('[name=mo]:checked')].map(i=>i.value),b:w.querySelector('#eB').value.replace(/\s+$/,'')};
  if(nw||base.id.startsWith('u'))Object.assign(o,{id:base.id,sec:base.sec||'',lib:base.lib||''});OV.ed[base.id]=o;saveOV();rebuild();closeSheet();toast(nw?'Canción agregada':'Cambios guardados');location.hash='c/'+base.id;render(true)};
 const del=w.querySelector('#eDel');if(del){let armed=false;del.onclick=()=>{if(!armed){armed=true;del.textContent='Toca otra vez para borrar';return}delete OV.ed[base.id];saveOV();rebuild();closeSheet();toast('Canción borrada');location.hash='canciones'}}}

/* ---------- ajustes ---------- */
function settingsSheet(){const nEd=Object.keys(OV.ed).length;const w=sheet({title:'Ajustes',tall:true,body:`
 <div class="fldl" style="margin-top:14px">Qué mostrar en los cantos</div>${modeSeg('on-paper')}
 <div class="fldl" style="margin-top:18px">Tema</div><div class="chips">${[['auto','Automático'],['light','Claro'],['dark','Oscuro']].map(([k,l])=>`<button class="chip" data-th="${k}" aria-pressed="${P.theme===k}">${l}</button>`).join('')}</div>
 <div class="fldl" style="margin-top:18px">Acordes</div><div class="chips">${[['am','C D E F G A B'],['la','Do Re Mi Fa Sol']].map(([k,l])=>`<button class="chip" data-nt="${k}" aria-pressed="${P.nt===k}">${l}</button>`).join('')}</div>
 ${canEdit()?`<h3 style="font-size:20px;margin:26px 0 6px">Tus cambios</h3><p class="note" style="margin:0 0 10px">${nEd?`Tienes ${nEd} canción${nEd>1?'es':''} nueva${nEd>1?'s':''} o editada${nEd>1?'s':''} en este celular.`:'Todavía no has editado ni agregado canciones.'} Las favoritas y las misas guardadas también viven solo en este celular.</p>
 <button class="btn" data-exp ${nEd?'':'disabled'}>Copiar mis canciones para enviarlas</button>
 <h3 style="font-size:20px;margin:26px 0 6px">Importar canciones</h3><p class="note" style="margin:0 0 10px">Carga un archivo .md con varias canciones. Cada una empieza con «# Título».</p>
 <label class="btn" style="cursor:pointer">Elegir archivo<input type="file" id="mdf" accept=".md,.markdown,.txt,text/markdown,text/plain" class="sr"></label><div id="mdp" class="note" style="margin-top:8px"></div>`:''}
 <h3 style="font-size:20px;margin:26px 0 6px">Tu acceso</h3><p class="note" style="margin:0 0 10px">${CUENTA&&PREPARA(CUENTA.rol)?'Entraste con tu cuenta de Google ('+esc(CUENTA.email)+'): puedes preparar misas y guardarlas en tu cuenta.'+(canEdit()?' Como administración, también editas cantos y videos.':''):canEdit()?'Entraste con la cuenta de administración: puedes armar misas y editar canciones.':'Entraste sin cuenta: puedes ver, cantar y compartir. Para preparar y guardar misas, pide el permiso en Mi cuenta.'}</p><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn" href="/cuenta">Mi cuenta</a></div>
 <h3 style="font-size:20px;margin:26px 0 6px">Instalar en el celular</h3><p class="note">En el navegador, abre el menú y elige «Agregar a la pantalla de inicio». Así se abre como una app y funciona aunque no haya señal en la iglesia.</p>`});
 w.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{P.ch=b.dataset.mode==='1';saveP();closeSheet();render(true)});
 w.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{P.theme=b.dataset.th;saveP();applyTheme();closeSheet();settingsSheet()});
 w.querySelectorAll('[data-nt]').forEach(b=>b.onclick=()=>{P.nt=b.dataset.nt;saveP();closeSheet();settingsSheet()});
 const mdf=w.querySelector('#mdf');const ex=w.querySelector('[data-exp]');if(ex)ex.onclick=()=>copy(toMd(Object.values(OV.ed)),'Copiado. Pégalo en un mensaje para Carlos');
 if(mdf)mdf.onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{const list=parseMd(String(rd.result));if(!list.length){$('#mdp').textContent='No encontré canciones. Cada una debe empezar con una línea «# Título».';return}
  let nw=0,up=0;for(const c of list){const ex=SONGS.find(x=>norm(x.t)===norm(c.t)&&(!c.no||x.no===c.no));if(ex){if(c.b){OV.ed[ex.id]=Object.assign({},OV.ed[ex.id]||{},{b:c.b});up++}}else{const id=uid();OV.ed[id]={id,t:c.t,a:c.a||'',k:c.k||'',ti:c.ti&&c.ti.length?c.ti:['todo'],mo:c.mo||[],sec:c.sec||'',lib:c.lib||'',b:c.b||''};nw++}}
  saveOV();rebuild();closeSheet();toast(`Importadas: ${nw} nuevas y ${up} actualizadas`);render(true)};rd.readAsText(f)}}
function toMd(list){return list.map(o=>['# '+o.t,o.no?'Número: '+o.no:'',o.lib?'Cancionero: '+o.lib:'',o.a?'Autor: '+o.a:'',o.k?'Tono: '+o.k:'','Tiempos: '+(o.ti||[]).map(k=>TI[k]?TI[k][0]:'').join(', '),'Momentos: '+(o.mo||[]).map(k=>MON[k]||'').join(', '),'',o.b||''].filter((x,i)=>x||i>6).join('\n')).join('\n\n\n')}

/* ---------- primera vez ---------- */
function onboarding(){const w=sheet({title:'¿Cómo vas a usar el cancionero?',body:`<p style="margin-top:14px">Lo puedes cambiar cuando quieras con el botón Letra / Acordes de arriba.</p>
 <button class="opt" data-ob="0"><span class="t"><b>Voy a cantar</b><small>Muestra solo la letra, grande y limpia</small></span></button>
 <button class="opt" data-ob="1"><span class="t"><b>Toco un instrumento</b><small>Muestra los acordes sobre la letra, con cambio de tono</small></span></button>`});
 w.querySelectorAll('[data-ob]').forEach(b=>b.onclick=()=>{P.ch=b.dataset.ob==='1';saveP();closeSheet();render(true)});
 w.querySelectorAll('[data-x]').forEach(x=>x.addEventListener('click',()=>{if(P.ch===null){P.ch=false;saveP()}}))}


/* ---------- buscador fijo (todas las pantallas) y Ctrl+K ---------- */
function gsMarkup(ph){return `<div class="gs" role="search"><label class="search"><span class="sr">Busca una canción</span>${ICON.search}<input type="search" class="gsq" placeholder="${esc(ph||'Busca una canción')}" autocomplete="off" enterkeyhint="search" role="combobox" aria-expanded="false" aria-autocomplete="list"><kbd class="gsk" aria-hidden="true">Ctrl K</kbd><button type="button" class="qx" data-gsx aria-label="Borrar la búsqueda" hidden>${ICON.close}</button></label><div class="gsr" role="listbox" aria-label="Resultados" hidden></div></div>`}
let gsN=0;
function gsFind(q){const qn=norm(q).trim();if(!qn)return null;if(/^\d{1,4}$/.test(qn))return SONGS.filter(s=>String(s.no)===qn).map(s=>[100,s]);
 const qs=qn.split(/\s+/);return SONGS.filter(s=>qs.every(w=>hayOf(s).includes(w))).map(s=>[score(s,qn,qs),s]).sort((a,b)=>b[0]-a[0]||a[1].no-b[1].no)}
function gsSub(s){return s.mo.length?s.mo.map(m=>MON[m]).join(', '):(s.ti||[]).filter(k=>k!=='todo').map(k=>TI[k][0]).join(', ')||'Todo el año'}
function gsBind(gs,onClose){const q=gs.querySelector('.gsq'),box=gs.querySelector('.gsr'),x=gs.querySelector('[data-gsx]');const id='gsr'+(++gsN);box.id=id;q.setAttribute('aria-controls',id);let items=[],act=-1;
 const close=()=>{box.hidden=true;q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant')};
 const mark=()=>{box.querySelectorAll('.gsi').forEach((el,j)=>el.classList.toggle('on',j===act));const el=box.querySelector('.gsi.on');if(el){q.setAttribute('aria-activedescendant',el.id);el.scrollIntoView({block:'nearest'})}};
 const draw=()=>{const v=q.value;x.hidden=!v;const r=gsFind(v);if(!r){items=[];close();return}const top=r.slice(0,40);items=top.map(z=>z[1]);act=items.length?0:-1;
  let h=`<p class="gsc">${r.length?`${fmtN(r.length)} canto${r.length>1?'s':''}`:`No encontré cantos con «${esc(v.trim())}». Prueba con otra palabra o con el número.`}</p>`,last='';
  top.forEach(([sc,s],j)=>{const g=/^\d+$/.test(norm(v).trim())?'Por número':sc>=60?'En el título':sc>=50?'Por tiempo, fiesta o momento':'En la letra';if(g!==last){h+=`<div class="gsh">${g}</div>`;last=g}
   h+=`<div class="gsi" role="option" id="${id}-${j}"><a href="#c/${esc(s.id)}" data-j="${j}" tabindex="-1"><span class="n">${esc(s.no)}</span><span class="t">${esc(s.t)}<small>${esc(gsSub(s))}</small></span></a>${canArmar()?`<button type="button" data-gsadd="${j}" aria-label="Agregar «${esc(s.t)}» a la misa">${ICON.plus}</button>`:''}</div>`});
  box.innerHTML=h;box.hidden=false;q.setAttribute('aria-expanded','true');mark()};
 const open=j=>{const s=items[j];if(!s)return;close();if(onClose)onClose();track('Búsqueda fija',{de:'barra'});location.hash='c/'+s.id};
 const add=j=>{const s=items[j];if(!s||!canArmar())return;close();if(onClose)onClose();addToMisaSheet(s)};
 q.addEventListener('input',draw);q.addEventListener('focus',()=>{if(q.value)draw()});
 q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&items.length){e.preventDefault();act=Math.min(items.length-1,act+1);mark()}else if(e.key==='ArrowUp'&&items.length){e.preventDefault();act=Math.max(0,act-1);mark()}
  else if(e.key==='Enter'){e.preventDefault();if(act<0)return;(e.ctrlKey||e.metaKey)?add(act):open(act)}else if(e.key==='Escape'){e.stopPropagation();if(!box.hidden&&q.value){q.value='';draw()}else{close();q.blur();if(onClose)onClose()}}});
 x.onclick=()=>{q.value='';draw();q.focus()};
 box.addEventListener('click',e=>{const a=e.target.closest('[data-gsadd]');if(a){e.preventDefault();add(+a.dataset.gsadd);return}const l=e.target.closest('a[data-j]');if(l){e.preventDefault();open(+l.dataset.j)}});
 document.addEventListener('pointerdown',e=>{if(!gs.isConnected)return;if(!gs.contains(e.target))close()});return q}
function gsHeader(){const bb=$('#app .brandbar');if(!bb)return null;const box=bb.querySelector('.bsrch'),btn=bb.querySelector('[data-gsopen]'),q=box.querySelector('.gsq');
 const open=()=>{bb.classList.add('on');box.hidden=false;btn.setAttribute('aria-expanded','true');q.focus()};
 const close=()=>{bb.classList.remove('on');box.hidden=true;btn.setAttribute('aria-expanded','false');q.value='';const r=box.querySelector('.gsr');if(r)r.hidden=true;btn.focus()};
 btn.onclick=open;bb.querySelector('[data-gsclose]').onclick=close;gsBind(box.querySelector('.gs'),()=>{if(q.value===''||!bb.isConnected)close()});return {open,close}}
let GSH=null;
let appRO=null;function watchAppbar(){const a=$('#app .appbar');if(!a)return;const set=()=>document.documentElement.style.setProperty('--hh',a.offsetHeight+'px');set();if(appRO)appRO.disconnect();if(window.ResizeObserver){appRO=new ResizeObserver(set);appRO.observe(a)}a.classList.toggle('compact',scrollY>40)}
window.addEventListener('scroll',()=>{const a=$('#app .appbar');if(!a)return;const on=a.classList.contains('compact');if(!on&&scrollY>70)a.classList.add('compact');else if(on&&scrollY<16)a.classList.remove('compact')},{passive:true});
function gsOverlay(){let o=$('#gsov');if(o){o.querySelector('.gsq').focus();return}o=document.createElement('div');o.id='gsov';o.className='gsov';o.innerHTML=`<div class="box" role="dialog" aria-label="Buscar canto">${gsMarkup()}<p class="gskeys"><span><kbd>↑</kbd> <kbd>↓</kbd> moverse</span><span><kbd>Enter</kbd> abrir</span>${canArmar()?'<span><kbd>Ctrl</kbd> <kbd>Enter</kbd> agregar a la misa</span>':''}<span><kbd>Esc</kbd> cerrar</span></p></div>`;document.body.appendChild(o);
 const done=()=>o.remove();o.addEventListener('pointerdown',e=>{if(e.target===o)done()});const q=gsBind(o.querySelector('.gs'),done);q.focus()}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='k'){e.preventDefault();if(sheetClose)return;const c=$('#canto');if(GSH&&$('#app .brandbar')&&(!c||c.hidden)){GSH.open()}else gsOverlay()}});

/* ---------- enrutador ---------- */
function route(){const raw=location.hash.slice(1);let h=raw;if(!/^[mn]=/.test(raw)){try{h=decodeURIComponent(raw)}catch(e){}}if(h.startsWith('n=')){const d=decodeNov(h);if(d){SHARED_NOV=d;store.set('cl2-share',{k:'novena',h:location.hash.slice(1)});return 'novhoy'}}if(h.startsWith('m=')){const d=decodeMisa(h);if(d){SHARED=d;store.set('cl2-share',{k:'misa',h:location.hash.slice(1)});return 'hoy'}}if(h==='hoy'){return 'hoy'}SHARED=h.startsWith('m=')?SHARED:null;return h||'canciones'}
let lastView='';
function render(keepScroll){if(typeof cmClose==='function'&&cmClose)cmClose();const v=route();if(!canArmar()&&(v==='misa'||v==='novena')){const sh=lastShare();location.replace('#'+(sh?sh.h:'hoy'));return}const y=window.scrollY;applyTheme();const app=$('#app');
 SCOPE=null;if(/^(mo|ti)\//.test(v)){const [k,x]=v.split('/');if(k==='mo'?(x==='otros'||MON[x]):TI[x]){SCOPE={k,v:x};app.innerHTML=viewSongs();bindSongs();if(lastView!==v)scrollTo(0,0);lastView=v;return}}
 if(v.startsWith('c/')){const s=byId(v.slice(2));if(s){app.innerHTML=viewSong(s);bindSong(s);if(lastView!==v)track('Canto abierto',{canto:s.t.slice(0,60),cancionero:libShort(s.lib)||'Propia',modo:P.ch?'Acordes':'Letra'})}else{app.innerHTML=topbar('Canción',{back:'#canciones'})+`<main class="wrap"><div class="empty"><h3>No encontré esa canción</h3><p>Puede que la hayan quitado del cancionero.</p><a class="btn pri" href="#canciones">Ver canciones</a></div></main>`+tabs('canciones')}}
 else if(v==='novena'){app.innerHTML=viewNov();bindNov()}
 else if(v==='novhoy'&&SHARED_NOV){app.innerHTML=viewNovHoy();bindNovHoy()}
 else if(v==='hoy'){app.innerHTML=viewHoy();bindHoy()}
 else if(v==='misa'){app.innerHTML=viewMisa();bindMisa()}
 else if(v==='cal'){app.innerHTML=viewCal();bindCal()}
 else{app.innerHTML=viewSongs();bindSongs()}
 GSH=gsHeader();watchAppbar();
 if(keepScroll&&lastView===v)window.scrollTo(0,y);else window.scrollTo(0,0);lastView=v}
window.addEventListener('hashchange',()=>{closeSheet();const o=$('#canto');if(o&&!o.hidden)closeCanto();render()});

/* ---------- cuenta de Google: botón, hoja y misas guardadas en la cuenta ---------- */
const GLOGIN='/api/auth/google/inicio?next=/cuenta',GENTRAR='/api/auth/google/inicio';  // sin next: el servicio vuelve al cancionero
const GICON='<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2.1 5-4.4 6.6v5.5h7.1c4.2-3.8 6.5-9.5 6.5-16.1z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.4l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7C8.1 41.1 15.5 46 24 46z"/><path fill="#FBBC05" d="M11.8 28.2c-.4-1.3-.7-2.7-.7-4.2s.3-2.9.7-4.2v-5.7H4.5C3 17.1 2 20.4 2 24s1 6.9 2.5 9.9l7.3-5.7z"/><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.5 2 8.1 6.9 4.5 14.1l7.3 5.7c1.7-5.2 6.5-9 12.2-9z"/></svg>';
const ROLN={coro:'Sin permiso para preparar misas',coordinador:'Prepara misas',admin:'Administración'};
function avatar(cls){const ini=esc(((CUENTA.nombre||CUENTA.email||'?').trim()[0]||'?').toUpperCase());return CUENTA.foto&&/^https:\/\/lh3\.googleusercontent\.com\//.test(CUENTA.foto)?`<img class="${cls}" src="${esc(CUENTA.foto)}" alt="" referrerpolicy="no-referrer" data-ini="${ini}">`:ini}
function cuentaBtn(){if(!CUENTA)return `<button type="button" class="ib bacc" data-cuenta aria-label="Mi cuenta" aria-haspopup="dialog">${ICON.user}</button>`;return `<button type="button" class="ib bacc on" data-cmenu aria-haspopup="menu" aria-expanded="false" aria-label="Menú de tu cuenta (${esc(CUENTA.email)})">${avatar('bimg')}</button>`}
// si la foto de Google no carga, queda la inicial
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&t.dataset&&t.dataset.ini)t.replaceWith(document.createTextNode(t.dataset.ini))},true);
const MI={cuenta:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',misas:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>',fav:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',adm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5"/><path d="M5 12h11"/></svg>'};
let cmClose=null;
function cuentaMenu(btn){if(cmClose){cmClose();return}const r=btn.getBoundingClientRect(),m=document.createElement('div');m.className='cmenu';m.setAttribute('role','menu');m.setAttribute('aria-label','Tu cuenta');
 m.style.top=Math.round(r.bottom+8)+'px';m.style.right=Math.max(8,Math.round(innerWidth-r.right))+'px';
 m.innerHTML=`<div class="cm-h">${avatar('cm-img').startsWith('<img')?avatar('cm-img'):`<span class="cm-ini">${avatar('')}</span>`}<div><b>${esc(CUENTA.nombre||CUENTA.email)}</b><span>${esc(CUENTA.email)}</span><small>${esc(ROLN[CUENTA.rol]||'')}</small></div></div>
 <a role="menuitem" href="/cuenta">${MI.cuenta}Mi cuenta</a>${canArmar()?`<a role="menuitem" href="#misa">${MI.misas}Mis celebraciones</a>`:''}<button type="button" role="menuitem" data-cm="fav">${MI.fav}Mis favoritas</button><button type="button" role="menuitem" data-cm="aj">${ICON.gear}Ajustes</button>${CUENTA.rol==='admin'?`<a role="menuitem" href="/cuenta#admin">${MI.adm}Administración</a>`:''}<button type="button" role="menuitem" data-cm="out">${MI.out}Salir</button>`;
 document.body.appendChild(m);btn.setAttribute('aria-expanded','true');const its=[...m.querySelectorAll('[role=menuitem]')];its[0].focus();
 const off=e=>{if(!m.isConnected){document.removeEventListener('pointerdown',off,true);return}if(!m.contains(e.target)&&e.target!==btn&&!btn.contains(e.target)&&cmClose)cmClose()};
 const key=e=>{const i=its.indexOf(document.activeElement);if(e.key==='Escape'){cmClose();btn.focus()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();its[(i+(e.key==='ArrowDown'?1:-1)+its.length)%its.length].focus()}else if(e.key==='Tab')cmClose()};
 cmClose=()=>{m.remove();btn.setAttribute('aria-expanded','false');document.removeEventListener('pointerdown',off,true);document.removeEventListener('keydown',key,true);window.removeEventListener('hashchange',cmClose);window.removeEventListener('resize',cmClose);cmClose=null};
 setTimeout(()=>{if(m.isConnected)document.addEventListener('pointerdown',off,true)},0);document.addEventListener('keydown',key,true);window.addEventListener('hashchange',cmClose);window.addEventListener('resize',cmClose);
 m.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{if(cmClose)cmClose()}));
 m.querySelector('[data-cm="fav"]').onclick=()=>{cmClose();F.fav=true;saveF();if(location.hash==='#canciones')render();else location.hash='canciones'};
 m.querySelector('[data-cm="aj"]').onclick=()=>{cmClose();settingsSheet()};
 m.querySelector('[data-cm="out"]').onclick=async()=>{cmClose();try{await fetch('/api/auth/salir',apiO({method:'POST'}))}catch(e){}try{localStorage.removeItem('cl2-cuenta')}catch(e){}CUENTA=null;location.href='/'}}
function cuentaHoja(t){sheet({title:t?t.title:'¿Preparas los cantos de la misa?',body:`<p style="margin:0 0 12px;line-height:1.5">${t?t.text:'Entra con tu cuenta de Google y pide el permiso en Mi cuenta. Con él podrás armar, guardar y compartir las misas desde cualquier celular o computador, tengas coro o cantes solo con tu guitarra.'}</p><a class="gbtn" href="${t?GLOGIN:GENTRAR}">${GICON}Entrar con Google</a><p class="cu-tip"><b>¿Cantas en un coro?</b> No necesitas cuenta: ya puedes ver, cantar y compartir.</p><p class="note" style="margin:0">Solo guardamos tu correo, tu nombre y tu foto de Google. <a href="/privacidad">Privacidad</a></p>`})}
document.addEventListener('click',e=>{if(!e.target.closest)return;const b=e.target.closest('button[data-cuenta]');if(b){e.preventDefault();cuentaHoja();return}const c=e.target.closest('button[data-cmenu]');if(c){e.preventDefault();cuentaMenu(c)}});
const apiO=(o={})=>({credentials:'same-origin',cache:'no-store',...o,headers:{'content-type':'application/json',...(o.headers||{})}});
const esJson=r=>/json/.test(r.headers.get('content-type')||'');
let cuentaLista=Promise.resolve();
// Al volver de Google con ?cuenta=1: marcar la sesión y limpiar la dirección
try{const u=new URL(location.href);if(u.searchParams.get('cuenta')==='1'){store.set('cl2-cuenta',1);u.searchParams.delete('cuenta');history.replaceState(null,'',u.pathname+u.search+u.hash)}}catch(e){}
async function cuentaCargar(){if(!store.get('cl2-cuenta',null))return;
 try{let r=await fetch('/api/yo',apiO());if(r.status===401){const rr=await fetch('/api/auth/refrescar',apiO({method:'POST'}));if(!rr.ok){store.set('cl2-cuenta',null);try{localStorage.removeItem('cl2-cuenta')}catch(e){}return}r=await fetch('/api/yo',apiO())}
  if(!r.ok||!esJson(r))return;CUENTA=await r.json();
  document.querySelectorAll('.bacc').forEach(b=>b.outerHTML=cuentaBtn());
  if(PREPARA(CUENTA.rol)){let cambio=false;if(!canArmar()){const r2=await fetch('/rol',{cache:'no-store',credentials:'same-origin'});if(r2.ok&&esJson(r2)){const j=await r2.json();if(j.rol){cambio=j.rol!==ROLE;ROLE=j.rol;store.set('cl2-rol',ROLE)}}}await misasSync();if(cambio||route()==='misa'||route()==='novena')render(true)}}catch(e){}}
const misaBody=rec=>{const enlace=encodeMisa(rec).slice(2);return /;[a-z]{2,3}:/.test(enlace)?JSON.stringify({tipo:'misa',titulo:(rec.titulo||'').slice(0,80),enlace:'m='+enlace}):null};
async function misaSube(rec){if(!sincroniza()||!rec)return;const body=misaBody(rec);if(!body)return;
 try{const r=await fetch('/api/misas'+(rec.sid?'/'+rec.sid:''),apiO({method:rec.sid?'PUT':'POST',body}));
  if(r.status===404&&rec.sid){delete rec.sid;return misaSube(rec)}
  if(r.ok&&esJson(r)){const j=await r.json();for(const x of [OV.misas.find(m=>m.id===rec.id),OV.draft&&OV.draft.id===rec.id?OV.draft:null])if(x)x.sid=j.id;saveOV()}}catch(e){}}
function novBody(rec){const dias={};for(const [k,v] of Object.entries(rec.dias||{}))if(/^[1-9]$/.test(k)&&v&&Object.keys(v).length)dias[k]=v;
 let enlace='';for(let i=1;i<=9&&!enlace;i++)if(novChosen(rec,i).length)enlace=encodeNov(rec,i);
 return JSON.stringify({tipo:'novena',titulo:novTitle(rec).slice(0,80),enlace,datos:{tipo:rec.tipo,nombre:(rec.nombre||'').slice(0,60),fin:rec.fin,mismos:!!rec.mismos,items:rec.items||{},dias}})}
async function novSube(rec){if(!sincroniza()||!rec||!novHas(rec))return;
 try{const r=await fetch('/api/misas'+(rec.sid?'/'+rec.sid:''),apiO({method:rec.sid?'PUT':'POST',body:novBody(rec)}));
  if(r.status===404&&rec.sid){delete rec.sid;return novSube(rec)}
  if(r.ok&&esJson(r)){const j=await r.json();for(const x of [(OV.novs||[]).find(n=>n.id===rec.id),OV.nov&&OV.nov.id===rec.id?OV.nov:null])if(x)x.sid=j.id;saveOV()}}catch(e){}}
async function misaBorra(rec){if(!sincroniza()||!rec||!rec.sid)return;try{await fetch('/api/misas/'+rec.sid,apiO({method:'DELETE'}))}catch(e){}}
async function misasSync(){try{const r=await fetch('/api/misas',apiO());if(!r.ok||!esJson(r))return;const L=await r.json(),vistos=new Set();
  OV.novs=OV.novs||[];
  for(const m of L){if(m.tipo==='novena'&&m.datos&&NOVT[m.datos.tipo]){vistos.add(m.id);const n=m.datos,loc=OV.novs.find(x=>x.sid===m.id),dat={tipo:n.tipo,nombre:n.nombre||'',fin:n.fin,mismos:n.mismos!==false,items:n.items||{},dias:n.dias||{}};
    if(loc)Object.assign(loc,dat);else OV.novs.push({id:uid(),sid:m.id,dia:0,guardada:(m.actualizada||'').slice(0,10),...dat});continue}
   if(m.tipo!=='misa')continue;const d=decodeMisa(m.enlace);if(!d)continue;vistos.add(m.id);d.titulo=m.titulo||d.titulo||'';const loc=OV.misas.find(x=>x.sid===m.id);
   if(loc)Object.assign(loc,{fecha:d.fecha,fiesta:d.fiesta,items:d.items,titulo:d.titulo});else OV.misas.push({id:uid(),sid:m.id,...d})}
  OV.misas=OV.misas.filter(x=>!x.sid||vistos.has(x.sid));OV.novs=OV.novs.filter(x=>!x.sid||vistos.has(x.sid));
  for(const x of OV.misas.filter(x=>!x.sid))await misaSube(x);
  for(const x of OV.novs.filter(x=>!x.sid))await novSube(x);
  OV.misas=OV.misas.slice(-60);saveOV()}catch(e){}}

/* ---------- propuestas: quien entra con Google escribe cómo debe quedar; la administración solo aprueba ---------- */
const PROP_HOJA={title:'Entra para proponer cambios',text:'Con tu cuenta de Google puedes proponer correcciones, videos y cantos nuevos. La administración los revisa y, al aprobarlos, todos los ven.'};
function conCuenta(fn){if(CUENTA)fn();else cuentaHoja(PROP_HOJA)}
async function enviarPropuesta(body,w,okMsg){const b=w.querySelector('[data-psend]'),err=w.querySelector('.perr');if(b)b.disabled=true;if(err)err.textContent='';
 try{const r=await fetch('/api/propuestas',apiO({method:'POST',body:JSON.stringify(body)}));
  if(r.status===401){closeSheet();cuentaHoja(PROP_HOJA);return}
  if(r.ok){closeSheet();toast(okMsg||'Propuesta enviada. Verás la respuesta en Mi cuenta.');track('Propuesta',{tipo:body.tipo});return}
  let d='No se pudo enviar. Inténtalo de nuevo.';try{const j=await r.json();if(r.status!==422&&j.detail)d=j.detail;else if(r.status===422)d='Revisa los datos: falta algo o no hay cambios.'}catch(e){}
  if(err)err.textContent=d}catch(e){if(err)err.textContent='Sin conexión. Inténtalo cuando tengas internet.'}
 if(b)b.disabled=false}
const esLetra=l=>{const t=l.trim();return t&&!/^(#|!)/.test(t)&&!isChordLine(l)};
const esAcorde=l=>l.trim()&&!/^(#|!)/.test(l.trim())&&isChordLine(l);
function propSheet(s0){const s=byId(s0.id)||s0,ls=String(s.b||'').split('\n');let modo=s.b?'letra':'titulo';const ed={},abiertas=new Set();let tit=s.t;
 const w=sheet({title:'Proponer una corrección',tall:true,body:'<div class="prb"></div>',foot:'<p class="perr" role="alert"></p><button class="btn pri full" data-psend disabled>Enviar</button>'});
 const box=w.querySelector('.prb'),send=w.querySelector('[data-psend]');
 const cambios=()=>modo==='titulo'?(tit.trim()&&tit.trim()!==s.t?1:0):Object.keys(ed).filter(i=>ed[i]!==ls[i]&&(modo==='letra'?esLetra(ls[i]):esAcorde(ls[i]))).length;
 const pie=()=>{const n=cambios();send.disabled=!n;send.textContent=n?`Enviar ${n} corrección${n===1?'':'es'}`:'Escribe al menos una corrección'};
 const par=(i,act)=>`<div class="pr-par"><span class="pr-l">Actualmente es</span><span class="pr-a">${esc(act)}</span><label><span class="pr-l acc">Corrección</span><input data-pin="${i}" value="${esc(i==='t'?tit:(ed[i]??act))}" autocomplete="off" spellcheck="true"></label></div>`;
 const draw=()=>{const tabs=[['letra','Letra'],['acordes','Acordes'],['titulo','Título']].filter(([k])=>k==='titulo'||s.b);
  let h=`<div class="chips" role="group" aria-label="Qué corriges">${tabs.map(([k,l])=>`<button class="chip" data-pm="${k}" aria-pressed="${modo===k}">${l}</button>`).join('')}</div>`;
  h+=`<p class="note" style="margin:10px 0">${modo==='titulo'?'Escribe el título como debe quedar.':'Toca la línea que está mal y escribe cómo debe quedar. Tú haces el cambio; la administración solo lo aprueba.'}</p>`;
  if(modo==='titulo')h+=par('t',s.t);
  else{const idx=ls.map((l,i)=>i).filter(i=>modo==='letra'?esLetra(ls[i]):esAcorde(ls[i]));
   h+=idx.length?`<div class="pr-list">${idx.map(i=>abiertas.has(i)?par(i,ls[i]):`<button class="pr-li${ed[i]!=null&&ed[i]!==ls[i]?' ch':''}" data-li="${i}">${esc(ed[i]!=null&&ed[i]!==ls[i]?ed[i]:ls[i])}</button>`).join('')}</div>`:`<p class="note">Este canto no tiene ${modo==='letra'?'letra':'acordes'} para corregir.</p>`}
  h+=`<label class="fld" style="margin-top:12px"><span>¿Por qué? (opcional)</span><input data-pnota maxlength="300" placeholder="Ej. Así está en el cancionero de la parroquia" value="${esc(box.dataset.nota||'')}"></label>`;
  box.innerHTML=h;
  box.querySelectorAll('[data-pm]').forEach(b=>b.onclick=()=>{modo=b.dataset.pm;abiertas.clear();draw()});
  box.querySelectorAll('[data-li]').forEach(b=>b.onclick=()=>{const i=+b.dataset.li;abiertas.add(i);draw();const x=box.querySelector(`[data-pin="${i}"]`);if(x){x.focus();x.setSelectionRange(x.value.length,x.value.length)}});
  box.querySelectorAll('[data-pin]').forEach(x=>x.oninput=()=>{if(x.dataset.pin==='t')tit=x.value;else ed[+x.dataset.pin]=x.value;pie()});
  const nt=box.querySelector('[data-pnota]');nt.oninput=()=>{box.dataset.nota=nt.value};pie()};
 draw();
 send.onclick=()=>{const nota=(box.dataset.nota||'').trim();
  if(modo==='titulo')return enviarPropuesta({tipo:'titulo',canto_id:s.id,canto_titulo:s.t,par:{actual:s.t,nuevo:tit.trim()},nota},w);
  const lineas=Object.keys(ed).map(Number).filter(i=>ed[i]!==ls[i]&&(modo==='letra'?esLetra(ls[i]):esAcorde(ls[i]))).map(i=>({i,actual:ls[i],nuevo:ed[i]}));
  enviarPropuesta({tipo:modo,canto_id:s.id,canto_titulo:s.t,lineas,nota},w)}}
function videoProp(s){const v=videoOf(s);
 const w=sheet({title:'Sugerir un video',body:`<p class="note" style="margin:0 0 12px">Pega el enlace de YouTube del video que ayuda a aprender el canto. Cuando la administración lo apruebe, aparecerá en «Escuchar» para todos.</p>
 <div class="pr-par" style="border-color:var(--line);background:none"><span class="pr-l">Actualmente</span><span class="pr-a">${v?`Video de YouTube (${esc(v)})`:'Sin video'}</span></div>
 <label class="fld" style="margin-top:12px"><span>Video propuesto (enlace de YouTube)</span><input data-vurl inputmode="url" autocomplete="off" placeholder="https://youtu.be/…"></label>`,foot:'<p class="perr" role="alert"></p><button class="btn pri full" data-psend disabled>Enviar sugerencia</button>'});
 const x=w.querySelector('[data-vurl]'),b=w.querySelector('[data-psend]');x.oninput=()=>{const id=ytId(x.value);b.disabled=!id||id===v};
 b.onclick=()=>{const id=ytId(x.value);if(id)enviarPropuesta({tipo:'video',canto_id:s.id,canto_titulo:s.t,par:{actual:v||'',nuevo:id}},w,'Sugerencia enviada. Verás la respuesta en Mi cuenta.')}}
function cantoNuevo(){const mo=new Set(),ti=new Set();
 const momentos=[...MAIN_MO,...EXTRA_MO].sort((a,b)=>MOI[a]-MOI[b]),tiempos=['adv','nav','ord','cua','ss','pas','todo','mar','bos','aux','sav'];
 const w=sheet({title:'Proponer un canto nuevo',tall:true,body:`<label class="fld"><span>Título</span><input data-ct maxlength="120" autocomplete="off"></label>
 <label class="fld"><span>Autor o cancionero (opcional)</span><input data-ca maxlength="120" placeholder="Ej. Cancionero de la parroquia, 2019"></label>
 <div class="fldl">Momento de la misa</div><div class="chips">${momentos.map(k=>`<button class="chip" data-cm="${k}" aria-pressed="false">${esc(MON[k])}</button>`).join('')}</div>
 <div class="fldl" style="margin-top:12px">Tiempo litúrgico</div><div class="chips">${tiempos.map(k=>`<button class="chip" data-ctl="${k}" aria-pressed="false">${esc(TI[k][0])}</button>`).join('')}</div>
 <label class="fld" style="margin-top:12px"><span>Letra con acordes</span><textarea data-cb rows="10" class="mono" spellcheck="false" placeholder="C          G\nPrimera línea del canto\n\n## Coro"></textarea></label>
 <p class="note" style="margin:6px 0 0">Acordes en la línea de arriba de la letra; «## Coro» para nombrar las partes.</p>`,foot:'<p class="perr" role="alert"></p><button class="btn pri full" data-psend disabled>Enviar para revisión</button>'});
 const t=w.querySelector('[data-ct]'),b=w.querySelector('[data-cb]'),send=w.querySelector('[data-psend]');
 const ok=()=>{send.disabled=t.value.trim().length<2||b.value.trim().length<10};t.oninput=ok;b.oninput=ok;
 w.querySelectorAll('[data-cm]').forEach(c=>c.onclick=()=>{const k=c.dataset.cm;mo.has(k)?mo.delete(k):mo.size<6&&mo.add(k);c.setAttribute('aria-pressed',mo.has(k))});
 w.querySelectorAll('[data-ctl]').forEach(c=>c.onclick=()=>{const k=c.dataset.ctl;ti.has(k)?ti.delete(k):ti.add(k);c.setAttribute('aria-pressed',ti.has(k))});
 send.onclick=()=>enviarPropuesta({tipo:'canto',canto:{t:t.value.trim(),a:w.querySelector('[data-ca]').value.trim(),mo:[...mo],ti:[...ti],b:b.value.replace(/\r/g,'').trim()}},w,'Canto enviado. Verás la respuesta en Mi cuenta.')}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-cnew]'))conCuenta(cantoNuevo)});

/* ---------- arranque ---------- */
async function boot(){applyTheme();
 try{const r=await fetch('/data/canciones.json',{credentials:'same-origin'});const ct=r.headers.get('content-type')||'';if(!r.ok||!/json/.test(ct)){location.reload();return}const j=await r.json();BASE=j.songs||[];ALIAS=j.alias||{}}
 catch(e){$('#app').innerHTML=`<div class="empty"><h3>No se pudo cargar el cancionero</h3><p>Revisa tu conexión a internet y vuelve a intentarlo.</p><button class="btn pri" onclick="location.reload()">Volver a intentar</button></div>`;return}
 try{const rr=await fetch('/rol',{cache:'no-store',credentials:'same-origin'});if(rr.status===401){try{const rs=await navigator.serviceWorker?.getRegistrations();for(const r of rs||[])await r.unregister();for(const k of await caches.keys())await caches.delete(k)}catch(e){}location.reload();return}if(rr.ok){const j=await rr.json();if(j.rol){ROLE=j.rol;store.set('cl2-rol',ROLE)}}}catch(e){}
 rebuild();migrateAlias();if(!OV.draft)draft();
 // quien llega por un enlace o QR compartido (la asamblea) ve siempre solo la letra; los músicos pueden cambiar a Acordes
 const deQR=/^#[mn]=/.test(location.hash);if(deQR&&P.ch!==false){P.ch=false;saveP()}
 render();if(P.ch===null&&!deQR)setTimeout(onboarding,350);
 if(deQR)setTimeout(()=>{const b=$('[data-hsing],[data-nhsing]');if(b&&!b.disabled){ASAMBLEA_NEXT=true;b.click()}},60);cuentaLista=cuentaCargar();
 {let i=0;const warm=()=>{const end=Math.min(SONGS.length,i+150);for(;i<end;i++)hayOf(SONGS[i]);if(i<SONGS.length)(window.requestIdleCallback||setTimeout)(warm)};(window.requestIdleCallback||setTimeout)(warm)}
 loadVideos().then(()=>{if(/^#c\//.test(location.hash))render(true)});
 loadCambios().then(ch=>{if(ch&&!($('#canto')&&!$('#canto').hidden))render(true)});
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})}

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

const TIN=Object.assign({},...TIO.map(k=>({[norm(TI[k][0])]:k})),{'todo':'todo','tiempo ordinario':'ord','ordinario':'ord','marianas':'mar','maria':'mar','virgen':'mar','auxiliadora':'aux','bosco':'bos','salesiano':'bos','savio':'sav','pentecostes':'pas','navidad':'nav','semana santa':'ss'});
const MIN=Object.assign({},...MO.map(([k,n])=>({[norm(n)]:k})),{'senor ten piedad':'per','piedad':'per','penitencial':'per','cordero':'cor','gracias':'gra','accion de gracias':'gra','salida':'fin','despedida':'fin','final':'fin','envio':'fin','ofrendas':'ofe','presentacion de ofrendas':'ofe','aclamacion':'ale','evangelio':'ale','paz':'paz'});
const splitTags=(s,map)=>[...new Set(String(s).split(/[,;\/|]/).map(x=>map[norm(x).trim()]).filter(Boolean))];
function parseMd(txt){const out=[];let cur=null;for(const raw of String(txt).replace(/\r/g,'').split('\n')){if(/^\s*```/.test(raw))continue;const m=/^#\s+(.+?)\s*$/.exec(raw);if(m){if(cur)out.push(cur);cur={t:m[1].replace(/[*_]/g,'').trim(),meta:{},lines:[]};continue}if(!cur)continue;
const mm=/^\s*[*_]*(autor|autora|tono|tiempos?|momentos?|secci[oó]n|n[uú]mero|cancionero)[*_]*\s*:\s*[*_]*(.*?)[*_]*\s*$/i.exec(raw);if(mm&&!cur.lines.some(l=>l.trim())){cur.meta[norm(mm[1]).replace(/s$/,'').replace(/^autora$/,'autor')]=mm[2].trim();continue}cur.lines.push(raw)}if(cur)out.push(cur);
return out.filter(c=>c.t).map(c=>({t:c.t.slice(0,200),lib:c.meta.cancionero,sec:c.meta.seccion,no:parseInt(c.meta.numero,10)||0,a:c.meta.autor,k:c.meta.tono,ti:c.meta.tiempo!=null?splitTags(c.meta.tiempo,TIN):null,mo:c.meta.momento!=null?splitTags(c.meta.momento,MIN):null,b:c.lines.join('\n').replace(/^\s*\n/,'').replace(/\s+$/,'').slice(0,20000)}))}

boot();
