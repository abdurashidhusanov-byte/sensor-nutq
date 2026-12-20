import json, re, sys, subprocess, os, numpy as np, onnxruntime as ort
M=os.environ.get('MMS_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)),'model'))+'/'
vocab=json.load(open(M+'vocab.json'))
NUM={'10':"o'n",'1':'bir','2':'ikki','3':'uch','4':"to'rt",'5':'besh','6':'olti','7':'yetti','8':'sakkiz','9':"to'qqiz",'20':'yigirma','15':"o'n besh"}
V='aeiouo'
def cyr(t):
    t=t.lower()
    t=re.sub(r"[ʻʼ‘’`´]","'",t)
    t=re.sub(r'\d+',lambda m:' '+NUM.get(m.group(),m.group())+' ',t)
    t=t.replace('-',' ')
    out=[];i=0;prev=' '
    while i<len(t):
        c=t[i]; n2=t[i:i+2]; n3=t[i:i+3]
        if n2 in ("o'","g'"): out.append('ў' if c=='o' else 'ғ'); i+=2; prev='o'; continue
        if n3=="yo'": out.append('йў'); i+=3; prev='o'; continue
        if n2=='sh': out.append('ш'); i+=2; prev='s'; continue
        if n2=='ch': out.append('ч'); i+=2; prev='c'; continue
        if n2 in ('ya','yo','yu','ye'): out.append({'ya':'я','yo':'ё','yu':'ю','ye':'е'}[n2]); i+=2; prev='a'; continue
        if c=='e': out.append('э' if not prev.isalpha() else 'е'); i+=1; prev='e'; continue
        if c=="'": out.append('ъ' if prev in V else ''); i+=1; continue
        m={'a':'а','b':'б','d':'д','f':'ф','g':'г','h':'ҳ','i':'и','j':'ж','k':'к','l':'л','m':'м','n':'н','o':'о','p':'п','q':'қ','r':'р','s':'с','t':'т','u':'у','v':'в','x':'х','y':'й','z':'з','c':'с','w':'в'}
        out.append(m.get(c,c)); prev=c; i+=1
    return ''.join(out)
def ids(seg):
    toks=[vocab[ch] for ch in seg if ch in vocab]
    r=[0]
    for x in toks: r+= [x,0]
    return r
sess=ort.InferenceSession(M+'model.onnx',providers=['CPUExecutionProvider'])
def synth(text):
    parts=[p.strip() for p in re.split(r'[.!?,:;«»"()]+',text) if p.strip()]
    wav=[]
    for p in parts:
        c=re.sub(r'\s+',' ',cyr(p)).strip()
        if not c: continue
        a=np.array([ids(c)],dtype=np.int64)
        w=sess.run(None,{'input_ids':a,'attention_mask':np.ones_like(a)})[0][0]
        wav.append(w); wav.append(np.zeros(int(16000*0.22),dtype=np.float32))
    if not wav: return None
    w=np.concatenate(wav[:-1]); w=w/max(1e-6,np.abs(w).max())*0.9
    return w.astype(np.float32)
items=json.load(open(sys.argv[1])); outd=sys.argv[2]; os.makedirs(outd,exist_ok=True)
only=sys.argv[3:] 
for k,v in items.items():
    if only and k not in only: continue
    f=os.path.join(outd,v['file'])
    if os.path.exists(f) and not only: continue
    w=synth(v.get('synth',v['text']))
    if w is None: print('EMPTY',k); continue
    pcm=(np.clip(w,-1,1)*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar','16000','-ac','1','-i','-','-codec:a','libmp3lame','-b:a','32k',f],input=pcm,check=True)
print('done')
