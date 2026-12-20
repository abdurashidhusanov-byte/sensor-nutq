const fs=require('fs'),vm=require('vm'),crypto=require('crypto');
const root=process.argv[2];
const SN={};
for(const f of ['js/data.js','js/common.js']){const ctx={SN,console};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),ctx);}
const C=SN.CONTENT.uz, out=new Set(), add=s=>{if(s&&typeof s==='string')out.add(s.trim());};
for(const s of C.sounds){(s.syllables||[]).forEach(add);(s.words||[]).forEach(w=>add(w.w));(s.phrases||[]).forEach(add);(s.tw||[]).forEach(add);if(s.img)add(s.img.t);}
C.imitation.forEach(x=>{add(x.w);add(x.s);});
C.sequences.forEach(q=>{add(q.t);q.items.forEach(add);});
C.rhythm.forEach(r=>add(r.join('')));
C.complete.forEach(x=>{add(x.q.replace('...',''));add(x.a);});
C.subjects.forEach(s=>{add(s.w);C.actions.forEach(a=>add(`${s.w} ${a.w}`));});
C.actions.forEach(a=>add(a.w));
(C.generalTw||[]).forEach(add);
SN.LEXICON.forEach(c=>{add(c.t.uz);c.items.forEach(w=>{add(w.uz);add(`${w.uz} qani?`);});});
Object.values(SN.GYM).forEach(g=>{add(g.name.uz);add(g.name.uz+'. '+g.text.uz);});
(SN.BREAKS||[]).forEach(b=>{const t=b.text||b.t;if(t&&t.uz)add(t.uz);});
['zzz','sss','jjj','shhh','mmm','fff','Barakalla!',"Zo'r!",'Ajoyib!','Qoyil!','Juda yaxshi!',"Yana bir bor urinib ko'r!",'Yana bir marta!','Salom! Men Sensor-Nutqman. Qush, quyon, shaftoli.'].forEach(add);
const ISO={'q':'q, q, q','g\'':"g'g'g'",'x':'xxx','h':'hhh','s':'sss','z':'zzz','sh':'shshsh','ch':'ch, ch, ch','j':'jjj','r':'rrr','l':'lll','ng':'ng, ng','o\'':"o'o'o'"};
const norm=s=>s.toLowerCase().replace(/[ʻʼ‘’`´]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
const items={};for(const t of out){const k=norm(t);if(!k)continue;if(!items[k])items[k]={text:t,file:crypto.createHash('md5').update(k).digest('hex').slice(0,10)+'.mp3'};}
for(const s of C.sounds){const sym=s.letter.split(' ')[1];const k=norm(sym);items[k]={text:sym,synth:ISO[sym]||sym,file:'iso_'+s.id+'.mp3'};}
fs.writeFileSync(process.argv[3],JSON.stringify(items,null,0));
console.log(Object.keys(items).length);
