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
