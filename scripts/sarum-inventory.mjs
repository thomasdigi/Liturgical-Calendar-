import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const R=new URL('../', import.meta.url).pathname;
const { SARUM_MASS, SARUM_OFFICE } = await import(R+'web/js/rites/sarum.js');
const { PARVUM } = await import(R+'web/js/rites/parvum-sarum.js');
const rows=[]; let group='';
const walk=(n)=>{let c=0;if(Array.isArray(n))for(const x of n)c+=walk(x);else if(n&&typeof n==='object'){if(n.prayer||n.h||n.rubric||n.use||n.psalm)c++;for(const v of Object.values(n))if(v&&typeof v==='object')c+=walk(v)}return c;};
for (const [book,list] of [['Mass',SARUM_MASS],['Office',SARUM_OFFICE],['Little Office',PARVUM]]) {
  group=''; for (const e of list) {
    const [id,title,parts]=e;
    if (id==='§'||String(id).startsWith('§')) { group=(title?.en||title||id); continue; }
    let blocks='', kind='inline', digest='';
    const f=R+'web/sarum/'+id+'.json';
    if (typeof parts==='function'||parts==null) { kind=existsSync(f)?'lazy json':'lazy (no file)'; if(existsSync(f)){const s=readFileSync(f);digest=createHash('sha1').update(s).digest('hex').slice(0,10);blocks=JSON.parse(s).length;} }
    else { blocks=walk(parts); digest=createHash('sha1').update(JSON.stringify(parts)).digest('hex').slice(0,10); }
    rows.push({book,group,id,title:(title?.en||title||'').toString().replace(/"/g,"'"),kind,blocks,digest});
  }
}
const esc=(v)=>/[",\n]/.test(String(v))?'"'+String(v).replace(/"/g,'""')+'"':String(v);
writeFileSync(R+'reports/sarum/baseline.csv','book,group,id,title,kind,blocks,digest\n'+rows.map(r=>Object.values(r).map(esc).join(',')).join('\n')+'\n');
// compare with plan inventory
const plan=readFileSync(R+'reports/sarum/plan-app-audit.csv','utf8').replace(/^\uFEFF/,'').split('\n').slice(1).filter(Boolean).map(l=>l.split(',')[2]);
const have=new Set(rows.map(r=>r.id)), pl=new Set(plan);
const counts={}; for(const r of rows){counts[r.book+' / '+r.group]=(counts[r.book+' / '+r.group]||0)+1;}
console.log(JSON.stringify(counts,null,1));
console.log('app entries',rows.length,'plan rows',plan.length);
console.log('in app, not in plan:',[...have].filter(x=>!pl.has(x)).join(' '));
console.log('in plan, not in app:',[...pl].filter(x=>!have.has(x)).join(' '));
