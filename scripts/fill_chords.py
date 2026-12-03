import json,re,sys
src=open('/home/claude/scripts/assemble.py').read()
ns={};exec(src[src.index("ROOT="):src.index("def lyric_render")],{'re':re},ns)
TOK,EXTRA=ns['TOK'],ns['EXTRA']
def is_ch(l):
    t=l.split()
    if not t: return False
    real=0
    for x in t:
        if TOK.match(x): real+=1
        elif not EXTRA.match(x): return False
    return real>0
V='aeiouáéíóúüAEIOUÁÉÍÓÚÜ'
ONSET={'bl','br','cl','cr','dr','fl','fr','gl','gr','pl','pr','tr','ch','ll','rr','qu','gu','kr','tl'}
def syl_starts(line):
    st=[];i=0;n=len(line)
    while i<n:
        if line[i] in V or (line[i] in 'yY' and (i+1==n or not line[i+1].isalpha()) and i>0 and line[i-1].isalpha()):
            j=i
            while j<n and (line[j] in V): j+=1
            if j==i: j=i+1
            s=i
            if s>0 and line[s-1].isalpha() and line[s-1] not in V:
                s-=1
                if s>0 and line[s-1].isalpha() and line[s-1] not in V and (line[s-1]+line[s]).lower() in ONSET: s-=1
            st.append(s);i=j
        else: i+=1
    return st
def blocks(lines):
    out=[];cur=[]
    for l in lines:
        if not l.strip():
            if cur: out.append(cur);cur=[]
            out.append(None)
        else: cur.append(l)
    if cur: out.append(cur)
    return out
def units(b):
    u=[];i=0
    while i<len(b):
        l=b[i]
        if l.lstrip().startswith(('##','!')): u.append(('x',l));i+=1;continue
        if is_ch(l):
            if i+1<len(b) and b[i+1].strip() and not is_ch(b[i+1]) and not b[i+1].lstrip().startswith(('##','!')):
                u.append(('p',l,b[i+1]));i+=2;continue
            u.append(('c',l));i+=1;continue
        u.append(('l',l));i+=1
    return u
def caps(ls):
    t=''.join(ls);le=[c for c in t if c.isalpha()]
    return le and sum(c.isupper() for c in le)/len(le)>0.7
def lyr_lines(u): return [x[2] if x[0]=='p' else x[1] for x in u if x[0] in 'pl']
def map_line(cl,tl,nl):
    ts=syl_starts(tl);ns_=syl_starts(nl)
    if not ts or not ns_: return None
    out=''
    for m in re.finditer(r'\S+',cl):
        c=m.start();k=0
        if c>=len(tl.rstrip()): k=None
        else:
            for idx,s in enumerate(ts):
                if s<=c: k=idx
        if k is None: pos=len(nl.rstrip())+1
        else:
            k2=round(k*(len(ns_)-1)/max(1,len(ts)-1)) if len(ts)>1 else 0
            pos=ns_[min(k2,len(ns_)-1)]
            if c<ts[0]: pos=0
        if out and pos<=len(out): pos=len(out)+1
        out+=' '*(pos-len(out))+m.group()
    return out
def fill(body):
    if '##!' in body: return body,0
    L=body.split('\n');B=blocks(L)
    info=[]
    for b in B:
        if b is None: info.append(None);continue
        u=units(b);ly=lyr_lines(u);np_=sum(1 for x in u if x[0]=='p')
        info.append({'b':b,'u':u,'n':len(ly),'caps':caps(ly),'chorded':np_>0 and np_>=len(ly)*0.5,'bare':np_==0 and not any(x[0]=='c' for x in u) and len(ly)>0})
    filled=0;out=[]
    for i,it in enumerate(info):
        if it is None: out.append('');continue
        if not it['bare']: out+=it['b'];continue
        cands=[(j,x) for j,x in enumerate(info) if x and x['chorded'] and x['n']==it['n']]
        if not cands: out+=it['b'];continue
        same=[c for c in cands if c[1]['caps']==it['caps']] or cands
        prev=[c for c in same if c[0]<i]
        j,T=(prev[-1] if prev else same[0])
        tpairs=[x for x in T['u'] if x[0] in 'pl']
        newb=[];k=0
        for x in it['u']:
            if x[0]!='l': newb.append(x[1]);continue
            t=tpairs[k];k+=1
            if t[0]=='p':
                cl=map_line(t[1],t[2],x[1])
                if cl: newb.append(cl)
            newb.append(x[1])
        out+=newb;filled+=1
    nb='\n'.join(out)
    if filled: nb='! Algunos acordes se completaron con los de la estrofa de igual melodía; revísalos al tocar.\n'+nb if not nb.startswith('!') else nb.split('\n',1)[0]+'\n! Algunos acordes se completaron con los de la estrofa de igual melodía; revísalos al tocar.\n'+nb.split('\n',1)[1]
    return nb,filled
if __name__=='__main__':
    p=sys.argv[1];d=json.load(open(p));tot=0;songs=0
    for s in d['songs']:
        if not s.get('b'): continue
        nb,f=fill(s['b'])
        if f: s['b']=nb;tot+=f;songs+=1
    json.dump(d,open(p,'w'),ensure_ascii=False,separators=(',',':'))
    print('canciones',songs,'estrofas completadas',tot)
