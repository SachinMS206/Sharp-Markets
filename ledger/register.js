const fs=require('fs'),cp=require('child_process'),crypto=require('crypto');
const vm=require('vm');const load=src=>{const c={};vm.createContext(c);vm.runInContext(src.replace(/^(const|let) /gm,'var '),c);return c};
const cur=load(fs.readFileSync('data.js','utf8')).IDEAS;
const key=x=>JSON.stringify([x.id,x.dir,x.date,x.entry,x.target,x.stop]);
const EXPR={breakevens:{a:"us10y",op:"-",b:"tips10",mult:1},steepener:{a:"us30y",op:"-",b:"us5y",mult:100},usdjpy:{a:"usdjpy"},oil:{a:"brent"},credit:{a:"hy",op:"-",b:"ig",mult:100},eurgbp:{a:"eurusd",op:"/",b:"gbpusd"}};
const out=cur.map(x=>{const shas=cp.execSync(`git log --format=%H -S'id:"${x.id}"' -- data.js`).toString().trim().split("\n");let first=null;for(const h of shas.reverse()){try{const G=load(cp.execSync(`git show ${h}:data.js`).toString());if((G.IDEAS||[]).some(y=>y.id===x.id)){first=h;break}}catch(e){}}
 let G;try{G=load(cp.execSync(`git show ${first}:data.js`).toString())}catch(e){console.error(x.id,first,e.message)}const old=(G&&G.IDEAS||[]).find(y=>y.id===x.id)||{};
 const same=key(old)===key(x);
 const when=cp.execSync(`git show -s --format=%cI ${first}`).toString().trim();
 return {id:x.id,short:x.short,dir:x.dir,date:x.date,entry:x.entry,target:x.target,stop:x.stop,option:x.option||null,
  pnl_unit:x.pnlUnit||"",expr:EXPR[x.id]||null,first_commit:first,first_committed:when,unchanged_since_first_commit:same,
  hash:crypto.createHash('sha256').update(key(x)).digest('hex')}});
fs.writeFileSync('ledger/ideas.json',JSON.stringify({note:"Register of published trade pitches. The hash covers [id, direction, date, entry, target, stop]; tests fail if data.js no longer matches it.",ideas:out},null,1));
out.forEach(o=>console.log(o.id,o.first_commit.slice(0,7),o.unchanged_since_first_commit,o.hash.slice(0,10)));
