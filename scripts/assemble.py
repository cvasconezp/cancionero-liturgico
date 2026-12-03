import json,re,statistics,collections,unicodedata
I=json.load(open('/home/claude/pdfwork/items.json'))
gaps=[i['gap'] for i in I if i['type']=='line' and 0<i['gap']<40]
med=statistics.median(gaps);print('median gap',med,collections.Counter(round(g) for g in gaps).most_common(8))
RANGES=[(1,18,'Entrada'),(19,30,'Perdón'),(31,37,'Gloria'),(38,53,'Salmos'),(54,60,'Aleluya'),(61,72,'Aclamaciones'),(73,92,'Presentación de ofrendas'),(93,101,'Santo'),(102,102,'Aclamación después de la consagración'),(103,105,'Padre nuestro'),(106,113,'Canto de paz'),(114,118,'Cordero de Dios'),(119,163,'Comunión'),(164,185,'Comunión: meditación'),(186,190,'Cantos finales'),(191,226,'María'),(227,232,'Adviento'),(233,259,'Navidad'),(260,262,'Cuaresma'),(263,270,'Pascua'),(271,288,'Pentecostés'),(289,304,'Taizé'),(305,334,'Adoración'),(335,342,'Matrimonio'),(343,345,'Difuntos'),(346,349,'Bautizo'),(350,354,'Vocación'),(355,397,'Evangelización'),(398,399,'Liturgias especiales'),(400,401,'Misa a la chilena'),(402,402,'Misa pampina'),(403,410,'Popular'),(411,438,'Juegos y dinámicas'),(439,439,'Otros'),(440,454,'Verbum Dei')]
MAP={'Entrada':(['todo'],['ent']),'Perdón':(['todo'],['per']),'Gloria':(['todo'],['glo']),'Salmos':(['todo'],['sl']),'Aleluya':(['todo'],['ale']),'Aclamaciones':(['todo'],['ale']),'Presentación de ofrendas':(['todo'],['ofe']),'Santo':(['todo'],['san']),'Aclamación después de la consagración':(['todo'],['san']),'Padre nuestro':(['todo'],['pn']),'Canto de paz':(['todo'],['paz']),'Cordero de Dios':(['todo'],['cor']),'Comunión':(['todo'],['com']),'Comunión: meditación':(['todo'],['gra','com']),'Cantos finales':(['todo'],['fin']),'María':(['mar'],['fin']),'Adviento':(['adv'],[]),'Navidad':(['nav'],[]),'Cuaresma':(['cua'],[]),'Pascua':(['pas'],[]),'Pentecostés':(['pas'],[]),'Taizé':(['todo'],[]),'Adoración':(['todo'],[]),'Matrimonio':([],[]),'Difuntos':([],[]),'Bautizo':([],[]),'Vocación':(['todo'],[]),'Evangelización':(['todo'],[]),'Liturgias especiales':(['ss'],[]),'Misa a la chilena':(['todo'],[]),'Misa pampina':(['mar'],[]),'Popular':([],[]),'Juegos y dinámicas':([],[]),'Otros':([],[]),'Verbum Dei':(['todo'],[])}
SPECIAL={400:(['todo'],['glo']),401:(['todo'],['ofe']),398:(['ss'],[]),399:(['ss'],[]),227:(['adv'],['ent']),102:(['todo'],['san'])}
def cat(n):
    for a,b,c in RANGES:
        if a<=n<=b: return c
COUNTRIES={'Chile','España','Argentina','México','Mexico','Perú','Peru','Colombia','Ecuador','Venezuela','Uruguay','Paraguay','Bolivia','Brasil','Italia','Francia','EEUU','USA','Cuba','Guatemala','Honduras','Nicaragua','Panamá','Francia','Portugal','Alemania','Polonia','Inglaterra','Irlanda','Canadá','Taizé'}
ROOT=r'(?:[Dd][Oo]|[Rr][Ee]|[Mm][Ii]|[Ff][Aa]|[Ss][Oo][Ll]|[Ll][Aa]|[Ss][Ii]|[A-G])'
CH=ROOT+r'[#b♯]?(?:maj|min|dim|aug|sus|add|m|M|º|°|\+|\d)*(?:/'+ROOT+r'[#b♯]?)?'
TOK=re.compile(r'^[-–]?\(?'+CH+r'(?:[-–]'+CH+r'|[-–]\d+)*[-–]?\)?$')
EXTRA=re.compile(r'^(?:[|\-/%:.–—…]+|[-+]\d+|\d+|cte|bis|x\d+|\d+x|n\.?c\.?|\*+|\([^)]*\)|//:?|:?//|intro:?|introducci[oó]n:?|m|M|min|inv|arpegiado)$',re.I)
SEQ=re.compile(r'^(?:'+CH+r')+$')
def is_chord_tok(t): return bool(TOK.match(t))
ONE=re.compile(CH)
def _sp(t):
    if not t: return []
    for k in range(len(t),0,-1):
        if ONE.fullmatch(t[:k]):
            rest=_sp(t[k:]) if k<len(t) else []
            if rest is not None: return [t[:k]]+rest
    return None
def split_concat(t):
    if is_chord_tok(t) or not SEQ.fullmatch(t): return [t]
    r=_sp(t)
    return r if r else [t]
def is_chord_line(ws):
    toks=[w[2] for w in ws if not EXTRA.match(w[2])]
    if not toks: return False
    good=sum(1 for t in toks if is_chord_tok(t) or (SEQ.match(t) and len(split_concat(t))>1))
    return good==len(toks)
def lyric_render(ws,cw):
    s='';cx=[]
    for i,(x0,x1,t) in enumerate(ws):
        if i:
            g=x0-ws[i-1][1]
            if g>=0.9: 
                n=1 if g<cw*2.4 else max(1,int(round(g/cw)))
                for k in range(n): cx.append(ws[i-1][1]+g*k/n); s+=' '
        n=len(t)
        for k in range(n): cx.append(x0+(x1-x0)*k/n)
        s+=t
    return s,cx
def chord_render(ws,x0,cw,lyr=None):
    toks=[]
    for (a,b,t) in ws:
        parts=split_concat(t)
        if len(parts)>1:
            step=(b-a)/len(t);pos=a
            for p_ in parts: toks.append((pos,p_)); pos+=step*len(p_)
        else: toks.append((a,t))
    if lyr is None:
        s=''
        for a,t in toks:
            col=int(round((a-x0)/cw))
            if s and col<=len(s): col=len(s)+1
            s+=' '*(col-len(s))+t
        return s,0
    ls,cx=lyr
    lead=0
    if toks and cx and toks[0][0]<cx[0]-cw*0.6: lead=int(round((cx[0]-toks[0][0])/cw))
    s=''
    for a,t in toks:
        idx=None
        for i,x in enumerate(cx):
            if x>=a-cw*0.45: idx=i;break
        if idx is None: idx=len(ls)+max(1,int(round((a-(cx[-1] if cx else a))/cw)))-1
        col=idx+lead if (cx and a>=cx[0]-cw*0.6) else int(round((a-toks[0][0])/cw))
        if s and col<=len(s): col=len(s)+1
        s+=' '*(col-len(s))+t
    return s,lead
songs=[];cur=None
seq=[]  # flatten with song boundaries
for it in I:
    if it['type']=='title':
        cur={'n':int(it['n']),'t':it['name'].strip(),'author':it['author'].strip(),'raw':[],'p':it['p']};songs.append(cur);continue
    if it['type']=='col':
        if cur: cur['raw'].append(None)
        continue
    if cur is None: continue
    cur['raw'].append(it)
for s_ in songs:
    out=[];R=s_['raw'];i=0
    while i<len(R):
        it=R[i]
        if it is None:
            if out and out[-1]!='': out.append('')
            i+=1;continue
        if it['gap']>med*1.55 and out and out[-1]!='': out.append('')
        ws=it['w']
        if is_chord_line(ws):
            nxt=R[i+1] if i+1<len(R) else None
            if nxt is not None and not is_chord_line(nxt['w']) and nxt['gap']<med*1.4:
                lyr=lyric_render(nxt['w'],it['cw'])
                cl,lead=chord_render(ws,it['x0'],it['cw'],lyr)
                out.append(cl);out.append(' '*lead+lyr[0]);i+=2;continue
            cl,_=chord_render(ws,it['x0'],it['cw'])
            out.append(cl);i+=1;continue
        out.append(lyric_render(ws,it['cw'])[0]);i+=1
    s_['lines']=out
# clean
def fix_title(t):
    t=re.sub(r'\s+',' ',t).strip()
    t=re.sub(r'\(\s+','(',t);t=re.sub(r'\s+\)',')',t)
    return t
for s in songs:
    L=s['lines']
    while L and not L[0].strip(): L.pop(0)
    while L and not L[-1].strip(): L.pop()
    out=[];blank=0
    for l in L:
        if not l.strip():
            blank+=1
            if blank==1: out.append('')
            continue
        blank=0
        st=l.strip()
        if re.match(r'^\(?\s*(cej|cel\b|cel\.|cejillo|cejilla|capo)',st,re.I) or re.match(r'^notas?\s*:',st,re.I): out.append('! '+st);continue
        out.append(l)
    # common left indent removal
    ind=min([len(l)-len(l.lstrip()) for l in out if l.strip() and not l.startswith('! ')] or [0])
    out=[l[ind:] if not l.startswith('! ') else l for l in out]
    out=[l.rstrip() for l in out]
    s['body']='\n'.join(out)
    s['t']=fix_title(s['t'])
    a=re.sub(r'\s+',' ',s['author']).strip()
    w=a.split(' ')
    if len(w)>1 and w[-1] in COUNTRIES: a=' '.join(w[:-1])+' · '+w[-1]
    elif a in COUNTRIES: a=a
    s['a']=a
    c=cat(s['n']);s['sec']=c
    ti,mo=SPECIAL.get(s['n'],MAP[c]);s['ti']=list(ti);s['mo']=list(mo)
json.dump(songs,open('/home/claude/pdfwork/songs.json','w'),ensure_ascii=False,indent=0)
empty=[(s['n'],s['t']) for s in songs if len(s['body'])<40]
print('songs',len(songs),'short bodies',empty[:20])
print('authors sample',[s['a'] for s in songs[:15]])
for n in (1,4,51,73,153,251):
    s=songs[n-1];print('\n#####',s['n'],s['t'],'|',s['a'],'|',s['sec']);print(s['body'][:900])
