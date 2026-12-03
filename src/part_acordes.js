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

