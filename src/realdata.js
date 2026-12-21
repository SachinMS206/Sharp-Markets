/* ===== Real data from the pipeline (history.js, written by `python -m pipeline` in GitHub Actions).
   Where the pipeline has a newer observation than the recorded close, it wins; charts switch from
   modelled paths to real daily closes. Without history.js the site falls back to recorded data. ===== */
const MON3=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const dLab=iso=>{const p=iso.split("-");return +p[2]+" "+MON3[+p[1]-1]};
const HAS_HIST=typeof HIST!=="undefined"&&HIST&&HIST.series;
const ASOF_ISO=(()=>{const m=/(\d{1,2}) ([A-Z][a-z]+) (\d{4})/.exec(ASOF);return m?`${m[3]}-${String(MON3.indexOf(m[2].slice(0,3))+1).padStart(2,"0")}-${m[1].padStart(2,"0")}`:"1970-01-01"})();
/* the date a recorded INST value refers to: "(27 Nov)" in its name, else the ASOF date */
function recISO(i){const m=/\((\d{1,2}) ([A-Z][a-z]{2})\)/.exec(i.name);if(!m)return ASOF_ISO;const mo=MON3.indexOf(m[2])+1,y=+ASOF_ISO.slice(0,4)-(mo>+ASOF_ISO.slice(5,7)?1:0);return `${y}-${String(mo).padStart(2,"0")}-${m[1].padStart(2,"0")}`}
const HIST_USED={};
/* the date shown as "the close": the newest US trading-day close the pipeline has (stocks and Treasuries),
   so it moves forward with every refresh; falls back to the recorded ASOF without history.js */
let ASOF_NOW=ASOF,ASOF_NOW_SHORT=ASOF_SHORT,NEWEST_ISO=ASOF_ISO;
(()=>{if(!HAS_HIST)return;const ds=["spx","ccmp","indu","us10y"].map(k=>HIST.series[k]&&HIST.series[k].latest&&HIST.series[k].latest.date).filter(Boolean).sort();
 const d=ds.pop();if(!d||d<=ASOF_ISO)return;NEWEST_ISO=d;const t=new Date(d+"T12:00:00Z");
 const day=t.toLocaleDateString("en-GB",{weekday:"long",timeZone:"UTC"}),mon=t.toLocaleDateString("en-GB",{month:"long",timeZone:"UTC"});
 ASOF_NOW=`${day} ${+d.slice(8)} ${mon} ${d.slice(0,4)}, after the New York close`;ASOF_NOW_SHORT=`${+d.slice(8)} ${MON3[+d.slice(5,7)-1]} ${d.slice(0,4)}`})();
function applyHistory(){if(!HAS_HIST)return;
 const S=HIST.series,monthNo=MON3.indexOf(MONTH_LABEL)+1;
 /* 1. latest values */
 for(const k in S){const s=S[k],L=s.latest;if(!s.inst||!L)continue;const i=instById(s.inst);if(!i)continue;
  const was=recISO(i);if(L.date<was)continue;
  const src="hist_"+k;SOURCES[src]=[`${s.label}: ${s.source==="fred"?"FRED "+s.id:s.source==="coinbase"?"Coinbase "+s.id:"CoinGecko "+s.id}, ${dLab(L.date)} (data pipeline)`,s.url];
  i.last=+L.value.toFixed(i.dp??2);i.src=src;i.name=i.name.replace(/\s*\([^)]*\)\s*$/,"")+(L.date<NEWEST_ISO?` (${dLab(L.date)})`:"");
  i.day=s.kind==="rate"||i.bp?null:(L.day==null?null:+L.day.toFixed(2));
  i.mon=+L.date.slice(5,7)===monthNo&&L.mtd!=null?+L.mtd.toFixed(s.kind==="rate"?3:2):i.mon;
  i.piped=L.date;HIST_USED[s.inst]=L.date}
 const hy=instById("hy"),rw=RW.find(r=>/High-yield/.test(r[0]));if(hy&&hy.piped&&rw){rw[1]=nf(hy.last*100,0)+" bp";rw[2]=`${dLab(hy.piped)}; 377 bp on 26 Nov was the widest since May 2025`}
 /* 2. yield curve and the spreads derived from it */
 const C={"3M":"us3m","1Y":"us1y","2Y":"us2y","5Y":"us5y","10Y":"us10y","30Y":"us30y"},last=k=>S[k]&&S[k].latest;
 const cd=last("us10y");if(cd&&Object.values(C).every(k=>last(k)&&last(k).date===cd.date)){
  CURVE.forEach(c=>{if(C[c[0]])c[1]=last(C[c[0]]).value});CURVE_DATE=cd.date;
  const v=k=>last(k).value,bp=x=>sg(x*100,0," bp");
  SPREADS.splice(0,SPREADS.length,["10Y − 2Y",bp(v("us10y")-v("us2y"))],["10Y − 3M",bp(v("us10y")-v("us3m"))],["10Y real",nf(v("tips10"),2)+"%"],["Breakeven (10Y)",nf(v("us10y")-v("tips10"),2)+"%"])}
 /* 3. charts: real daily closes over the last three months (crypto: 92 days) */
 const win=(k,n)=>S[k]?S[k].obs.slice(-n):null;
 const group=(keys,n)=>{const W={};keys.forEach(k=>{let o=win(k,n);if(!o)return;const i=instById(k);
   if(i&&!i.piped&&recISO(i)>o[o.length-1][0])o=[...o,[recISO(i),i.last]]; // the recorded close is newer: add it as the last point
   W[k]=o});const ks=Object.keys(W);if(!ks.length)return;
  const D=[...new Set(ks.flatMap(k=>W[k].map(r=>r[0])))].sort().filter(d=>d>=ks.map(k=>W[k][0][0]).sort().pop());
  ks.forEach(k=>{const m=new Map(W[k]);let pv=W[k][0][1];const vals=D.map(d=>{if(m.has(d))pv=m.get(d);return pv});
   PATHS[k]={x:D.map(dLab),iso:D,anch:[],real:true,src:S[k].label};SERIES[k]=vals})};
 group(["spx","ccmp","indu"],64);group(["us10y"],64);group(["eurusd"],64);group(["usdjpy"],64);group(["btc"],92);group(["eth"],92);
 MODELLED="Lines are real daily closes collected by the data pipeline (FRED, Coinbase); where a series has no pipeline source (dollar index, gold), circles mark recorded closes and the path between them is modelled."}
let CURVE_DATE=null;

/* ===== The Data pipeline page: what is collected, from where, when, and whether it passed its checks ===== */
const REPO="https://github.com/SachinMS206/Sharp-Markets";
route("data",{title:"Data pipeline",top:"markets",secs:["dp-series","dp-how","dp-checks"],
 html:()=>{if(!HAS_HIST)return head({t:"Data pipeline",hub:["Markets","markets"],d:"The pipeline's output (history.js) is not loaded in this copy of the site."})+`<div class="band"><div class="wrap"><p>See the <a href="${REPO}/tree/main/pipeline" target="_blank" rel="noopener">pipeline code on GitHub</a>.</p></div></div>`;
 const S=HIST.series,K=Object.keys(S),C=Object.fromEntries(HIST.checks.map(c=>[c.key,c])),warn=HIST.checks.filter(c=>c.warnings&&c.warnings.length).length,
  gen=new Date(HIST.generated),obs=K.reduce((a,k)=>a+S[k].obs.length,0),fmtV=(s,v)=>s.kind==="rate"?nf(v,2)+"%":nf(v,v<10?4:2);
 return head({t:"Data pipeline",hub:["Markets","markets"],d:"A Python job fetches official daily data every weekday, checks it, and publishes it here. No figure on this page was typed in by hand.",nav:[["Every series","dp-series"],["How it works","dp-how"],["Checks","dp-checks"]]})+`<div class="band"><div class="wrap">
 <div class="stats" style="margin-top:0">${stat("Series passing checks",HIST.series_ok+" / "+HIST.series_total)}${stat("Observations",nf(obs,0))}${stat("Last run",gen.toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",timeZone:"UTC"})+" UTC")}${stat("Free public feeds","3")}${stat("Warnings",warn)}${stat("Pipeline version",esc(HIST.pipeline))}</div>
 <section class="part" id="dp-series"><h2>Every series</h2><div class="scroll"><table class="stack"><thead><tr><th>Series</th><th>Source</th><th>Latest</th><th class="n">Value</th><th class="n">Day</th><th>Last year</th><th>Checks</th></tr></thead><tbody>${K.map(k=>{const s=S[k],L=s.latest,c=C[k]||{},w=(c.errors||[]).concat(c.warnings||[]);
  return `<tr><td><b>${esc(s.label)}</b>${s.inst?` <a class="small" href="#" data-open="${s.inst}">quote</a>`:""}</td><td class="small"><a href="${esc(s.url)}" target="_blank" rel="noopener">${s.source==="fred"?"FRED":s.source==="coinbase"?"Coinbase":"CoinGecko"} ${esc(s.id)}</a></td><td style="white-space:nowrap">${dLab(L.date)}</td><td class="n">${fmtV(s,L.value)}</td><td class="n ${cl(L.day)}">${L.day==null?"—":s.kind==="rate"?sg(L.day*100,0," bp"):sg(L.day)}</td><td style="color:var(--acc);min-width:120px">${spark(s.obs.slice(-260).map(r=>r[1]),"currentColor")}</td><td class="small ${c.ok===false||s.carried?"dn":w.length?"mute":"up"}">${s.carried?"Kept last good copy":c.ok===false?"Failed":w.length?esc(w.join("; ")):"Passed"}</td></tr>`}).join("")}</tbody></table></div>
 <p class="note">Rates and spreads in per cent, daily change in basis points; FX is the Federal Reserve's noon New York rate; oil is EIA spot, published with a lag of several days. Raw output: <a href="history.json" target="_blank" rel="noopener">history.json</a>.</p></section>
 <section class="part" id="dp-how"><h2>How it works</h2><div class="grid g4">
  <div class="card"><span class="tag">1 · Fetch</span><h3>Official sources</h3><p class="mute small" style="margin:0">Federal Reserve Economic Data (FRED) for equities, Treasury yields, credit spreads, FX and oil; Coinbase's public candles for crypto. Standard library only: no API keys, no dependencies.</p></div>
  <div class="card"><span class="tag">2 · Validate</span><h3>Checks before publishing</h3><p class="mute small" style="margin:0">Every series is checked for order, plausible range, future dates, one-day jumps and staleness. A series that fails keeps its last good copy, so one bad feed never blanks the site.</p></div>
  <div class="card"><span class="tag">3 · Derive</span><h3>Changes and spreads</h3><p class="mute small" style="margin:0">Daily and month-to-date changes (per cent for prices, points for yields), the yield curve, 10Y−2Y and 10Y−3M, and breakeven inflation.</p></div>
  <div class="card"><span class="tag">4 · Publish</span><h3>Committed by GitHub Actions</h3><p class="mute small" style="margin:0">Runs at 06:40 and 22:40 UTC on weekdays, tests itself first, and commits <code>history.js</code> only if the data changed. The commit redeploys the site.</p></div></div>
  <p style="margin-top:16px"><a class="btn" href="${REPO}/tree/main/pipeline" target="_blank" rel="noopener">Read the code</a> <a class="btn" href="${REPO}/actions/workflows/data.yml" target="_blank" rel="noopener">See every run</a> <a class="btn" href="${REPO}/blob/main/tests/test_pipeline.py" target="_blank" rel="noopener">The tests</a></p>
  <p class="mute" style="max-width:760px">What it does not cover yet: the dollar index (ICE), gold and silver, copper, and non-US indices have no free official daily feed, so they are still recorded from dated news sources after each close and marked with their date. The daily note and the research are written separately.</p></section>
 <section class="part" id="dp-checks"><h2>Checks</h2><table><thead><tr><th>Check</th><th>Rule</th><th>If it fails</th></tr></thead><tbody>
  <tr><td>Order</td><td>Dates strictly increasing</td><td>Series not published</td></tr><tr><td>Range</td><td>Every value inside a plausible band (e.g. 10-year yield −1% to 15%)</td><td>Series not published</td></tr>
  <tr><td>Future</td><td>No observation dated after today (UTC)</td><td>Series not published</td></tr><tr><td>Jump</td><td>One-day move above a per-series limit (15% for the S&amp;P 500, 1 point for yields)</td><td>Warning, published</td></tr>
  <tr><td>Staleness</td><td>Latest observation older than 3–14 days, depending on the source</td><td>Warning, published</td></tr></tbody></table></section></div></div>`},
 init(){$$("[data-open]").forEach(a=>a.onclick=e=>{e.preventDefault();openQuote(a.dataset.open)})}});
