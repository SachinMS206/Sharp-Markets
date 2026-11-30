/* ===== Trade ideas and deep dives ===== */
const IDEA_LEVEL={
 breakeven:()=>{const a=instById("us10y"),b=instById("tips10");return a&&b?a.last-b.last:null},
 s5s30:()=>{const g=k=>(CURVE.find(c=>c[0]===k)||[])[1];const a=g("5Y"),b=g("30Y");return a!=null&&b!=null?(b-a)*100:null},
 gold:()=>instById("gold").last, usdjpy:()=>instById("usdjpy").last, funding:()=>LIVE_FUND!=null?LIVE_FUND:null};
let LIVE_FUND=null;
async function liveFunding(){try{const [meta,ctx]=await getJSON("https://api.hyperliquid.xyz/info",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({type:"metaAndAssetCtxs"})});
 const i=meta.universe.findIndex(u=>u.name==="BTC");LIVE_FUND=+ctx[i].funding*24*365*100;setLive("Hyperliquid");return LIVE_FUND}catch(e){return null}}
/* Black–Scholes value of a call spread (Garman–Kohlhagen for FX: r = domestic JPY rate, q = foreign USD rate) */
const spreadVal=(o,S,T)=>bs(S,o.K1,Math.max(T,1e-6),o.rd/100,o.vol/100,o.rf/100).c-bs(S,o.K2,Math.max(T,1e-6),o.rd/100,o.vol/100,o.rf/100).c;
function ideaStatus(x){const lv=IDEA_LEVEL[x.levelKey](),sgn=/short/i.test(x.dir)?-1:1;
 if(x.option){const prem=spreadVal(x.option,x.entry,x.option.T),now=lv!=null?spreadVal(x.option,lv,x.option.T*0.95):null;return{lv,prem,pnl:now!=null?now-prem:null,txt:now!=null?`${sg((now/prem-1)*100,0)} on premium`:"—"}}
 if(x.levelKey==="funding")return{lv,pnl:lv!=null?lv-4:null,txt:lv!=null?`Earning ${nf(lv,1)}% a year (${sg(lv-4,1,"")} pts over cash)`:"Live on the published site"};
 if(lv==null)return{lv,pnl:null,txt:"—"};
 const pnl=x.pnlUnit==="%"?(lv/x.entry-1)*100*sgn:(lv-x.entry)*(x.pnlMult||1)*sgn;return{lv,pnl,txt:sg(pnl,x.pnlUnit==="%"?2:0,x.pnlUnit==="%"?"%":" bp")}}
const fmtLv=(x,v)=>v==null?"—":nf(v,x.dp)+(x.unit||"");
const rr=x=>x.target!=null&&x.stop!=null?Math.abs(x.target-x.entry)/Math.abs(x.entry-x.stop):null;

route("ideas",{title:"Trade ideas",html:()=>head({t:"What I think is mispriced",d:"Trade ideas with a thesis, an entry, a target, a stop and what would prove me wrong. Tracked against the market from the day they were pitched."})+`<div class="band"><div class="wrap">
 <div class="scroll"><table class="stack" id="idT"><thead><tr><th>Idea</th><th>Direction</th><th class="n">Entry</th><th class="n">Latest</th><th class="n">P&amp;L</th><th>Conviction</th><th>Horizon</th></tr></thead><tbody>${IDEAS.map(x=>`<tr class="click" onclick="location.hash='idea-${x.id}'"><td><b>${esc(x.short)}</b><br><span class="small mute">${esc(x.asset)} · pitched ${esc(x.date)}</span></td><td>${esc(x.dir)}</td><td class="n">${fmtLv(x,x.entry)}</td><td class="n" data-idl="${x.id}">—</td><td class="n" data-idp="${x.id}">—</td><td><span class="tag">${esc(x.conv)}</span></td><td class="small">${esc(x.horizon)}</td></tr>`).join("")}</tbody></table></div>
 <p class="note">Latest levels come from the most recent recorded close; bitcoin funding is live. P&amp;L is in the idea's own units, before costs.</p>
 <div class="grid g2" style="margin-top:28px">${IDEAS.map(x=>`<a href="#idea-${x.id}" class="card idc" style="text-decoration:none;display:block"><span class="tag">${esc(x.asset)}</span> <span class="tag">${esc(x.conv)} conviction</span><h3 style="margin:10px 0 6px">${esc(x.title)}</h3><p class="mute" style="margin:0 0 10px">${esc(x.oneLine)}</p><div class="stats" style="margin:0">${stat("Entry",fmtLv(x,x.entry))}${stat("Target",x.target!=null?fmtLv(x,x.target):"Carry")}${stat("Stop",x.stop!=null?fmtLv(x,x.stop):"Premium")}${rr(x)?stat("Reward : risk",nf(rr(x),1)+" : 1"):""}</div></a>`).join("")}</div>
 <section class="part"><h2>How each idea is built</h2><div class="grid g3">
  <div><h3>1. What is mispriced</h3><p class="mute">A specific number the market is pricing, and the evidence that it is wrong. Not "I like gold", but "positioning is at the 6th percentile while the catalyst is already priced".</p></div>
  <div><h3>2. Why, and why now</h3><p class="mute">The mechanism that closes the gap, and a dated catalyst that should force it: a data release, a central-bank meeting, a flow.</p></div>
  <div><h3>3. How it could go wrong</h3><p class="mute">The risks, a stop or a defined-risk structure, a size, and the observation that would make me exit, written down before the trade, not after.</p></div></div></section>
 <p class="note">These are my personal views, written for learning and discussion. They are not investment advice or a recommendation to trade.</p></div></div>`,
 init(){const fill=()=>IDEAS.forEach(x=>{const s=ideaStatus(x),l=$(`[data-idl="${x.id}"]`),p=$(`[data-idp="${x.id}"]`);if(!l)return;l.textContent=x.option?fmtLv(x,s.lv):x.levelKey==="funding"?(s.lv!=null?nf(s.lv,1)+"% a year":"live"):fmtLv(x,s.lv);p.textContent=s.txt;p.className="n "+cl(s.pnl)});
  fill();liveFunding().then(fill);const iv=setInterval(()=>liveFunding().then(fill),6e4);window.__cleanup=()=>clearInterval(iv)}});

IDEAS.forEach((x,k)=>route("idea-"+x.id,{title:x.short,top:"ideas",html:()=>{const dd=DEEP.find(d=>d.idea===x.id);return head({t:x.title,hub:["Trade ideas","ideas"],d:x.oneLine})+`<div class="band"><div class="wrap">
 <div class="stats">${stat("Direction",esc(x.dir))}${stat("Entry ("+esc(x.date)+")",fmtLv(x,x.entry))}${stat("Target",x.target!=null?fmtLv(x,x.target):"Carry")}${stat("Stop",x.stop!=null?fmtLv(x,x.stop):"Premium paid")}${rr(x)?stat("Reward : risk",nf(rr(x),1)+" : 1"):""}${stat("Conviction",esc(x.conv))}${stat("Horizon",esc(x.horizon))}</div>
 <div class="grid g2" style="align-items:start;margin-top:8px">
  <div><h2>What is mispriced</h2><p>${esc(x.mispriced)}</p><h3>The trade</h3><p>${esc(x.instrument)}</p><h3>Why I think it works</h3><ol>${x.why.map(w=>`<li style="margin-bottom:8px">${esc(w)}</li>`).join("")}</ol></div>
  <div><div class="card"><div class="fp-h"><h3 style="margin:0">Where it stands</h3><span class="pill" id="ipP">Last close</span></div><div class="stats" id="ipS" style="margin:10px 0 0"></div></div>
   <div class="card" style="margin-top:14px"><h3 style="margin-top:0">${x.option?"Payoff at expiry, priced with Black–Scholes":"P&amp;L against the level"}</h3><div class="chart" id="ipC" style="min-height:260px"></div>${x.option?`<p class="small mute">Assumes ${x.option.vol}% implied volatility, JPY rate ${x.option.rd}% and USD rate ${x.option.rf}% (Garman–Kohlhagen). Premium recalculates from the latest level.</p>`:""}</div>
   ${x.live&&x.live!=="funding"?`<div id="ipTV" style="height:320px;margin-top:14px"></div>`:""}</div></div>
 <div class="grid g3" style="margin-top:24px"><div class="card"><h3 style="margin-top:0">Catalysts</h3><ul style="padding-left:18px;margin:0">${x.catalysts.map(c=>`<li>${esc(c)}</li>`).join("")}</ul></div>
  <div class="card"><h3 style="margin-top:0">Risks</h3><ul style="padding-left:18px;margin:0">${x.risks.map(c=>`<li>${esc(c)}</li>`).join("")}</ul></div>
  <div class="card"><h3 style="margin-top:0">What would make me wrong</h3><p style="margin:0">${esc(x.wrong)}</p><h3>Sizing</h3><p class="mute" style="margin:0">${esc(x.sizing)}</p></div></div>
 ${dd?`<p style="margin-top:20px"><a class="btn" href="#dd-${dd.id}">Read the research behind it: ${esc(dd.t)} →</a></p>`:""}
 <p class="small mute" style="margin-top:16px">Sources: ${(x.src||[]).map(srcLink).filter(Boolean).join("; ")}. Personal view for learning and discussion; not investment advice.</p>
 <p style="display:flex;gap:10px;flex-wrap:wrap">${k>0?`<a class="btn" href="#idea-${IDEAS[k-1].id}">← ${esc(IDEAS[k-1].short)}</a>`:""}<a class="btn" href="#ideas">All ideas</a>${k<IDEAS.length-1?`<a class="btn" href="#idea-${IDEAS[k+1].id}">${esc(IDEAS[k+1].short)} →</a>`:""}</p></div></div>`},
 init(){const draw=()=>{const s=ideaStatus(x);
   $("#ipS").innerHTML=stat("Latest",x.levelKey==="funding"?(s.lv!=null?nf(s.lv,1)+"% a year":"—"):fmtLv(x,s.lv))+stat(x.option?"Premium at entry":"P&L",x.option?nf(s.prem,2)+" yen":`<span class="${cl(s.pnl)}">${esc(s.txt)}</span>`)+(x.option?stat("Now",`<span class="${cl(s.pnl)}">${esc(s.txt)}</span>`):"")+(x.levelKey!=="funding"&&s.lv!=null&&x.target!=null?stat("To target",fmtLv(x,Math.abs(x.target-s.lv)).replace(x.unit||"","")+(x.unit||"")):"");
   if(x.levelKey==="funding"&&s.lv!=null){$("#ipP").className="pill on";$("#ipP").innerHTML="<i></i>Live funding"}
   const pts=[],L=x.option?[x.option.K1-6,x.option.K2+4]:x.levelKey==="funding"?[-10,30]:[Math.min(x.stop??x.entry,x.entry)*0.97,Math.max(x.target??x.entry,x.entry)*1.03];
   for(let i=0;i<=80;i++){const v=L[0]+(L[1]-L[0])*i/80;let p;
    if(x.option){p=Math.max(0,Math.min(v,x.option.K2)-x.option.K1)-spreadVal(x.option,x.entry,x.option.T)}else if(x.levelKey==="funding"){p=v-4}else p=x.pnlUnit==="%"?(v/x.entry-1)*100:(v-x.entry)*(x.pnlMult||1);pts.push([v,p])}
   const P=[];if(s.lv!=null&&s.lv>=L[0]&&s.lv<=L[1])P.push({x:s.lv,y:pts.reduce((a,b)=>Math.abs(b[0]-s.lv)<Math.abs(a[0]-s.lv)?b:a)[1],label:"Now"});
   xy($("#ipC"),{series:[{pts,color:"var(--acc)",w:2.6},...(x.option?[{pts:pts.map(p=>[p[0],spreadVal(x.option,p[0],x.option.T/2)-spreadVal(x.option,x.entry,x.option.T)]),color:"var(--mute)",dash:1}]:[])],zeroY:1,points:P,
    xl:x.option?"USD/JPY at expiry (dashed: value with two weeks left)":x.levelKey==="funding"?"Funding, % a year (excess over 4% cash)":"Level",xf:v=>nf(v,x.dp>2?2:x.dp),yf:v=>nf(v,x.option?2:x.pnlUnit==="%"?1:0)+(x.option?"":x.pnlUnit==="%"?"%":x.levelKey==="funding"?"":"")})};
  draw();if(x.levelKey==="funding"){liveFunding().then(draw);const iv=setInterval(()=>liveFunding().then(draw),6e4);window.__cleanup=()=>clearInterval(iv)}
  if(x.live&&x.live!=="funding")tv($("#ipTV"),"symbol-overview",{symbols:[[x.short,x.live+"|1D"]],chartOnly:false,autosize:true,chartType:"area",dateRanges:["1m|30","3m|60","12m|1D","60m|1W"]},{html:()=>""})}}));

/* Deep dives */
route("deep-dives",{title:"Deep dives",top:"research",html:()=>head({t:"Deep dives",hub:["Research","research"],d:"Long-form research on the stories moving markets, each with the numbers, the mechanism and what to watch."})+`<div class="band"><div class="wrap"><div class="grid g2">${DEEP.map(d=>`<a href="#dd-${d.id}" class="card" style="text-decoration:none;display:block"><span class="tag">${esc(d.tag)}</span> <span class="small mute">${esc(d.d)} · ${esc(d.read)} read</span><h3 style="margin:10px 0">${esc(d.t)}</h3><div class="stats" style="margin:0">${d.key.map(k=>stat(esc(k[0]),esc(k[1]))).join("")}</div></a>`).join("")}</div></div></div>`});
DEEP.forEach(d=>route("dd-"+d.id,{title:d.t,top:"research",html:()=>{const idea=d.idea&&IDEAS.find(x=>x.id===d.idea);return head({t:d.t,hub:["Deep dives","deep-dives"]})+`<div class="band"><div class="wrap"><article class="note-body">
 <div class="dateline">${esc(d.tag)} · ${esc(d.d)} · ${esc(d.read)} read</div><div class="stats">${d.key.map(k=>stat(esc(k[0]),esc(k[1]))).join("")}</div>
 ${d.s.map(s=>`<h3>${esc(s[0])}</h3><p>${esc(s[1])}</p>`).join("")}
 ${idea?`<div class="card" style="margin-top:24px"><span class="tag">Trade idea</span><h3 style="margin:8px 0">${esc(idea.title)}</h3><p class="mute" style="margin:0 0 10px">${esc(idea.oneLine)}</p><a class="btn pri" href="#idea-${idea.id}">See the pitch →</a></div>`:""}
 <p class="small mute" style="margin-top:20px">Sources: ${(d.src||[]).map(srcLink).filter(Boolean).join("; ")}.</p></article></div></div>`}}));
