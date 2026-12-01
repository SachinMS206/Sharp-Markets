/* ===== Credit desk: market structure (rating ladder, spread curve, cliffs, regions, cycle),
   the single-name monitor (CreditGrades equity-implied CDS), name pages, a CDS pricer and the method.
   Data: RESEARCH.credit_macro (research layer, official sources) and CREDIT (credit.js, daily). ===== */
const CM=()=>HAS_RES&&RESEARCH.credit_macro?RESEARCH.credit_macro:null;
const HAS_CDS=typeof CREDIT!=="undefined"&&CREDIT&&CREDIT.names&&Object.keys(CREDIT.names).length>0;
const CDS=()=>HAS_CDS?Object.entries(CREDIT.names).map(([tk,v])=>({tk,...v})):[];
const bp=(v,d=0)=>v==null||!isFinite(v)?"—":nf(v,d)+" bp",bpc=(v,d=0)=>v==null?"—":`<span class="${v>0?"dn":v<0?"up":""}">${sg(v,d," bp")}</span>`;
const pctl=p=>{if(p==null)return"—";const n=Math.round(p*100),t=n%100,u=n%10;return n+(t>=11&&t<=13?"th":u===1?"st":u===2?"nd":u===3?"rd":"th")};
const tone=p=>p==null?"":p>=.8?"wide":p<=.2?"tight":"middling";
const ym=d=>d.slice(0,7);

/* ---------- CreditGrades in the browser (same formulas as pipeline/creditgrades.py) ---------- */
const CG={Lbar:.5,lam:.3,R:.4};
const Phi=x=>.5*(1+erfJS(x/Math.SQRT2));
function erfJS(x){const t=1/(1+.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x>=0?y:-y}
function cgFirm(S,vol,D,r){const sig=vol*S/(S+CG.Lbar*D),d=(S+CG.Lbar*D)/(CG.Lbar*D)*Math.exp(CG.lam**2);return{S,vol,D,r,sig,d}}
function cgSurv(f,t){if(!f.D)return 1;const a=Math.sqrt(f.sig**2*t+CG.lam**2),l=Math.log(f.d);return Math.min(1,Math.max(0,Phi(-a/2+l/a)-f.d*Phi(-a/2-l/a)))}
function cgSpread(f,t=5){if(!f.D)return 0;const r=f.r,s2=f.sig**2,d=f.d,l=Math.log(d),xi=CG.lam**2/s2,z=Math.sqrt(.25+2*r/s2);
 const G=u=>{const su=f.sig*Math.sqrt(u);return d**(z+.5)*Phi(-l/su-z*su)+d**(-z+.5)*Phi(-l/su+z*su)};
 const H=Math.exp(r*xi)*(G(t+xi)-G(xi)),p0=cgSurv(f,0),pt=cgSurv(f,t),den=p0-pt*Math.exp(-r*t)-H;return den>0?r*(1-CG.R)*(1-p0+H)/den:NaN}

/* ---------- market-implied rating: nearest bucket on today's ICE BofA ladder ---------- */
function impliedRating(s){const L=CM()&&CM().ladder;if(!L||!L.length||s==null)return"—";
 let best=L[0];for(const x of L)if(Math.abs(Math.log(Math.max(s,1)/x.level))<Math.abs(Math.log(Math.max(s,1)/best.level)))best=x;return best.rating}

/* ---------- sortable table ---------- */
function sortable(tbl){tbl.querySelectorAll("th[data-k]").forEach(th=>{th.style.cursor="pointer";th.tabIndex=0;th.setAttribute("aria-sort","none");
 const go=()=>{const k=th.dataset.k,asc=th.getAttribute("aria-sort")!=="ascending",body=tbl.tBodies[0];
  tbl.querySelectorAll("th[data-k]").forEach(h=>h.setAttribute("aria-sort","none"));th.setAttribute("aria-sort",asc?"ascending":"descending");
  [...body.rows].sort((a,b)=>{const x=a.dataset[k],y=b.dataset[k],nx=parseFloat(x),ny=parseFloat(y);const c=isFinite(nx)&&isFinite(ny)?nx-ny:String(x).localeCompare(String(y));return asc?c:-c}).forEach(r=>body.appendChild(r))};
 th.onclick=go;th.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}}})}

const noCredit=t=>head({t,hub:["Credit","credit"],d:"The credit data has not been generated in this copy of the site yet."})+`<div class="band"><div class="wrap"><p>It is built by <a href="${GH}/tree/main/pipeline" target="_blank" rel="noopener">the data pipeline</a> after each US close.</p></div></div>`;

/* ================= Credit overview ================= */
route("credit",{title:"Credit",secs:["cr-now","cr-ladder","cr-curve","cr-cliffs","cr-global","cr-cycle","cr-names"],
 html:()=>{const C=CM();if(!C)return noCredit("Credit");
  const ig=C.indices.find(x=>x.id==="BAMLC0A0CM"),hy=C.indices.find(x=>x.id==="BAMLH0A0HYM2"),S=C.spreads,E=C.ebp;
  const names=CDS().filter(n=>!n.stale).sort((a,b)=>(b.chg_1m??0)-(a.chg_1m??0));
  return head({t:"Credit",d:"Where corporate credit trades, how stressed it is and which names are moving: the rating ladder, the spread curve, Europe and emerging markets, the credit cycle and thirty single names.",
   nav:[["Now","cr-now"],["Rating ladder","cr-ladder"],["Spread curve","cr-curve"],["Quality cliffs","cr-cliffs"],["Global","cr-global"],["Credit cycle","cr-cycle"],["Single names","cr-names"]]})+`<div class="band"><div class="wrap">
  <section class="part" id="cr-now" style="margin-top:0"><div class="stats">${stat("US investment grade",bp(ig&&ig.level))}${stat("US high yield",bp(hy&&hy.level))}${S.hy_ig?stat("High yield − IG",bp(S.hy_ig.level)):""}${C.hy_implied_default!=null?stat("Default rate priced in HY",nf(C.hy_implied_default*100,1)+"% a year"):""}${E?stat("Excess bond premium",sg(E.ebp*100,0," bp")):""}${S.ccc_b?stat("CCC − B",bp(S.ccc_b.level)):""}</div>
   <p style="max-width:860px">${hy?`High-yield spreads are ${bp(hy.level)}, ${tone(hy.pct)} by the standard of the history available (${pctl(hy.pct)} percentile since ${hy.since.slice(0,4)}), and ${hy.chg["1m"]>0?"wider":"tighter"} by ${bp(Math.abs(hy.chg["1m"]))} over the month. `:""}${ig?`Investment grade is ${bp(ig.level)} (${pctl(ig.pct)} percentile). `:""}${C.hy_implied_default!=null?`At 40% recovery the high-yield spread pays for about ${nf(C.hy_implied_default*100,1)}% of the index defaulting each year; realised default rates have averaged roughly 3–4% over long periods, so the gap is the risk premium. `:""}${E?`The Fed's excess bond premium, the part of corporate spreads not explained by default risk, is ${sg(E.ebp*100,0," bp")} (${pctl(E.pct)} percentile since ${E.since.slice(0,4)}): ${E.ebp>0?"investors are demanding more than fundamentals justify, which has tended to precede slower growth":"risk appetite is healthy; spreads are, if anything, rich to fundamentals"}.`:""}</p></section>

  <section class="part" id="cr-ladder"><h2>The rating ladder</h2><p class="mute" style="max-width:820px">Option-adjusted spread over Treasuries for each ICE BofA US corporate rating bucket. Changes in basis points; the percentile places today's level in the history FRED provides for that index.</p>
   <div class="scroll"><table class="stack"><thead><tr><th>Rating</th><th class="n">Spread</th><th class="n">1 day</th><th class="n">1 week</th><th class="n">1 month</th><th class="n">3 months</th><th class="n">1 year</th><th class="n">Percentile</th><th class="n">Range</th></tr></thead><tbody>${C.ladder.map(x=>`<tr><td><b>${esc(x.rating)}</b></td><td class="n">${bp(x.level)}</td><td class="n">${bpc(x.chg["1d"])}</td><td class="n">${bpc(x.chg["1w"])}</td><td class="n">${bpc(x.chg["1m"])}</td><td class="n">${bpc(x.chg["3m"])}</td><td class="n">${bpc(x.chg["1y"])}</td><td class="n">${pctl(x.pct)}</td><td class="n">${nf(x.lo,0)}–${nf(x.hi,0)}</td></tr>`).join("")}</tbody></table></div>
   <div class="chart" id="crLad" style="min-height:300px;margin-top:18px"></div><div class="legend">${C.ladder.filter(x=>["A","BBB","BB","B"].includes(x.rating)).map((x,i)=>`<span><i style="background:${["var(--mute)","var(--acc)","var(--ink)","var(--dn)"][i]}"></i>${x.rating}</span>`).join("")}</div>
   <p class="note">Each step down the ladder costs more than the last: the market prices default risk as convex in credit quality. Data: ICE BofA indices via FRED, weekly points.</p></section>

  <section class="part" id="cr-curve"><h2>The spread curve</h2><p class="mute" style="max-width:820px">Investment-grade spread by maturity bucket, today against a month and a year ago. An upward slope is normal: lenders want more for lending longer. A flattening or inverted credit curve is a stress signal, because near-term default risk is being priced up.</p>
   <div class="chart" id="crCurve" style="min-height:280px"></div><div class="legend"><span><i style="background:var(--acc)"></i>Today</span><span><i style="background:var(--ink)"></i>1 month ago</span><span><i style="background:var(--mute)"></i>1 year ago</span></div>
   ${C.maturity.length>1?`<p class="small">Curve slope (longest minus shortest bucket): <b>${bp(C.maturity[C.maturity.length-1].now-C.maturity[0].now)}</b>, ${sg(C.maturity[C.maturity.length-1].now-C.maturity[0].now-(C.maturity[C.maturity.length-1].m1-C.maturity[0].m1),0," bp")} over the month.</p>`:""}</section>

  <section class="part" id="cr-cliffs"><h2>Quality cliffs</h2><p class="mute" style="max-width:820px">The extra spread for stepping down a notch. The BB−BBB gap is the investment-grade cliff: a downgrade to BB forces many funds to sell (a "fallen angel"). CCC−B measures stress at the bottom of the market, where defaults actually happen.</p>
   <div class="scroll"><table><thead><tr><th>Gap</th><th class="n">Now</th><th class="n">1 month</th><th class="n">1 year</th><th class="n">Percentile</th></tr></thead><tbody>${Object.values(S).map(x=>`<tr><td>${esc(x.label)}</td><td class="n">${bp(x.level)}</td><td class="n">${bpc(x.chg["1m"])}</td><td class="n">${bpc(x.chg["1y"])}</td><td class="n">${pctl(x.pct)}</td></tr>`).join("")}</tbody></table></div>
   <div class="chart" id="crCliff" style="min-height:260px;margin-top:18px"></div><div class="legend"><span><i style="background:var(--acc)"></i>BB − BBB</span><span><i style="background:var(--dn)"></i>CCC − B</span></div></section>

  <section class="part" id="cr-global"><h2>US, Europe and emerging markets</h2>
   <div class="scroll"><table><thead><tr><th>Market</th><th class="n">Spread</th><th class="n">1 month</th><th class="n">1 year</th><th class="n">Percentile</th></tr></thead><tbody>${C.indices.map(x=>`<tr><td>${esc(x.name)}</td><td class="n">${bp(x.level)}</td><td class="n">${bpc(x.chg["1m"])}</td><td class="n">${bpc(x.chg["1y"])}</td><td class="n">${pctl(x.pct)}</td></tr>`).join("")}</tbody></table></div>
   <div class="chart" id="crGlob" style="min-height:280px;margin-top:18px"></div><div class="legend"><span><i style="background:var(--ink)"></i>US high yield</span><span><i style="background:var(--acc)"></i>Euro high yield</span><span><i style="background:var(--dn)"></i>EM high yield</span></div>
   ${C.yields.length?`<p class="small">All-in yields: ${C.yields.map(y=>`${esc(y.name)} <b>${nf(y.level,2)}%</b> (${sg(y.chg["1m"],2,"pp")} on the month)`).join(" · ")}. Spread and yield can tell different stories: a tight spread with a high yield still attracts yield buyers.</p>`:""}</section>

  <section class="part" id="cr-cycle"><h2>The credit cycle</h2><div class="grid g2">
   ${E?`<div><h3>Excess bond premium</h3><div class="chart" id="crEbp" style="min-height:240px"></div><div class="legend"><span><i style="background:var(--mute)"></i>GZ credit spread</span><span><i style="background:var(--acc)"></i>Excess bond premium</span></div><p class="note">Gilchrist and Zakrajšek split corporate bond spreads into expected default losses and a premium for bearing credit risk (the EBP). A rising EBP has predicted slower growth and recessions. Federal Reserve Board, monthly, percentage points.${E.prob!=null?` The Fed's model puts the 12-month recession probability at ${nf(E.prob*100,0)}%.`:""}</p></div>`:""}
   ${C.cycle.sloos?`<div><h3>Bank lending standards</h3><div class="chart" id="crSloos" style="min-height:240px"></div><p class="note">Net share of banks tightening standards on commercial and industrial loans to large and middle-market firms (Senior Loan Officer Survey, quarterly). Above zero: credit is getting harder to get. Latest ${nf(C.cycle.sloos.level,1)}% (${C.cycle.sloos.date}).</p></div>`:""}
   ${C.cycle.dq_business||C.cycle.dq_cards?`<div><h3>Delinquencies</h3><div class="chart" id="crDq" style="min-height:240px"></div><div class="legend"><span><i style="background:var(--ink)"></i>Business loans</span><span><i style="background:var(--dn)"></i>Credit cards</span></div><p class="note">Delinquency rates at US commercial banks, per cent of loans, quarterly (Federal Reserve). Cards turn first; business loans lag the cycle.</p></div>`:""}
   ${C.baa_aaa?`<div><h3>Moody's Baa − Aaa since 1986</h3><div class="chart" id="crBaa" style="min-height:240px"></div><p class="note">The longest free daily credit spread: the gap between Baa and Aaa corporate yields. Now ${bp(C.baa_aaa.level)}, ${pctl(C.baa_aaa.pct)} percentile since 1986. It peaked in 2008 and 2020.</p></div>`:""}
  </div></section>

  <section class="part" id="cr-names"><h2>Single names</h2>${HAS_CDS?`<p class="mute" style="max-width:820px">Equity-implied five-year CDS spreads for ${CDS().length} US companies, from the CreditGrades model. Biggest moves over the past month:</p>
   <div class="grid g4">${names.slice(0,4).concat(names.slice(-4).reverse()).slice(0,8).map(n=>`<a href="#cds-${n.tk}"><div class="card"><span class="tag">${esc(n.sector)}</span><h3 style="margin:.2em 0">${esc(n.name)}</h3><p style="margin:0"><b>${bp(n.cds5_bp)}</b> ${bpc(n.chg_1m)} <span class="mute small">1m</span></p></div></a>`).join("")}</div>
   <p><a class="btn" href="#cds-monitor">Open the credit monitor</a> <a href="#t-cds-pricer" style="margin-left:14px">CDS pricer</a> · <a href="#cds-method">How the spreads are made</a></p>`:`<p>The single-name monitor is being set up. <a href="#cds-method">How it works</a>.</p>`}</section>
  </div></div>`},
 init(){const C=CM();if(!C)return;
  const lad=C.ladder.filter(x=>["A","BBB","BB","B"].includes(x.rating)),base=lad[0];
  if(base)chart($("#crLad"),{x:base.weekly.map(r=>r[0]),series:lad.map((x,i)=>({name:x.rating,data:alignTo(base.weekly,x.weekly),color:["var(--mute)","var(--acc)","var(--ink)","var(--dn)"][i]})),yf:v=>nf(v,0)});
  if(C.maturity.length)chart($("#crCurve"),{x:C.maturity.map(m=>m.bucket),series:[{name:"Today",data:C.maturity.map(m=>m.now),color:"var(--acc)"},{name:"1 month ago",data:C.maturity.map(m=>m.m1),color:"var(--ink)",dash:1},{name:"1 year ago",data:C.maturity.map(m=>m.y1),color:"var(--mute)",dash:1}],yf:v=>nf(v,0),marks:C.maturity.map((_,i)=>i)});
  const a=C.spreads.bb_bbb,b=C.spreads.ccc_b;if(a&&b)chart($("#crCliff"),{x:a.weekly.map(r=>r[0]),series:[{name:"BB − BBB",data:a.weekly.map(r=>r[1]),color:"var(--acc)"},{name:"CCC − B",data:alignTo(a.weekly,b.weekly),color:"var(--dn)"}],yf:v=>nf(v,0)});
  const us=C.indices.find(x=>x.id==="BAMLH0A0HYM2"),eu=C.indices.find(x=>x.id==="BAMLHE00EHYIOAS"),em=C.indices.find(x=>x.id==="BAMLEMHBHYCRPIOAS");
  if(us)chart($("#crGlob"),{x:us.monthly.map(r=>r[0]),series:[{name:"US HY",data:us.monthly.map(r=>r[1]),color:"var(--ink)"},eu&&{name:"Euro HY",data:alignTo(us.monthly,eu.monthly),color:"var(--acc)"},em&&{name:"EM HY",data:alignTo(us.monthly,em.monthly),color:"var(--dn)"}].filter(Boolean),yf:v=>nf(v,0)});
  const E=C.ebp;if(E&&$("#crEbp")){const s=E.series.slice(-360);chart($("#crEbp"),{x:s.map(r=>r[0]),series:[{name:"GZ spread",data:s.map(r=>r[1]),color:"var(--mute)"},{name:"EBP",data:s.map(r=>r[2]),color:"var(--acc)"}],ref:0,yf:v=>nf(v,1)})}
  const sl=C.cycle.sloos;if(sl&&$("#crSloos"))chart($("#crSloos"),{x:sl.series.map(r=>ym(r[0])),series:[{name:"Net tightening",data:sl.series.map(r=>r[1]),color:"var(--acc)"}],ref:0,yf:v=>nf(v,0)+"%",hatch:"sl"});
  const q1=C.cycle.dq_business,q2=C.cycle.dq_cards;if(q1&&$("#crDq"))chart($("#crDq"),{x:q1.series.map(r=>ym(r[0])),series:[{name:"Business",data:q1.series.map(r=>r[1]),color:"var(--ink)"},q2&&{name:"Cards",data:alignTo(q1.series,q2.series),color:"var(--dn)"}].filter(Boolean),yf:v=>nf(v,1)+"%"});
  const B=C.baa_aaa;if(B&&$("#crBaa"))chart($("#crBaa"),{x:B.monthly.map(r=>r[0]),series:[{name:"Baa − Aaa",data:B.monthly.map(r=>r[1]),color:"var(--acc)"}],yf:v=>nf(v,0),hatch:"ba"})}});
function alignTo(base,other){const m=new Map(other.map(r=>[r[0],r[1]]));return base.map(r=>m.has(r[0])?m.get(r[0]):null)}

/* ================= Single-name monitor ================= */
route("cds-monitor",{title:"Credit monitor",top:"credit",secs:["cm-table","cm-map","cm-read"],
 html:()=>{if(!HAS_CDS)return noCredit("Credit monitor");const N=CDS(),sectors=[...new Set(N.map(n=>n.sector))].sort();
  const widest=N.slice().sort((a,b)=>b.cds5_bp-a.cds5_bp)[0],mover=N.slice().sort((a,b)=>Math.abs(b.chg_1w??0)-Math.abs(a.chg_1w??0))[0];
  return head({t:"Credit monitor",hub:["Credit","credit"],d:`Equity-implied five-year CDS spreads for ${N.length} US companies, updated after each close. Model-implied from share prices and SEC filings, not traded quotes.`,nav:[["Monitor","cm-table"],["Spread vs leverage","cm-map"],["How to read it","cm-read"]]})+`<div class="band"><div class="wrap">
  <section class="part" id="cm-table" style="margin-top:0"><div class="stats">${stat("Names",N.length)}${stat("Median 5y spread",bp(median(N.map(n=>n.cds5_bp))))}${stat("Widest",esc(widest.name)+" "+bp(widest.cds5_bp))}${stat("Biggest move this week",esc(mover.name)+" "+sg(mover.chg_1w,0," bp"))}</div>
   <div class="chips" role="group" aria-label="Filter by sector"><button aria-pressed="true" data-s="">All</button>${sectors.map(s=>`<button aria-pressed="false" data-s="${esc(s)}">${esc(s)}</button>`).join("")}</div>
   <div class="scroll"><table id="cmT" class="stack"><thead><tr><th data-k="name">Company</th><th data-k="sector">Sector</th><th class="n" data-k="cds">5y CDS</th><th class="n" data-k="d1">1 day</th><th class="n" data-k="w1">1 week</th><th class="n" data-k="m1">1 month</th><th class="n" data-k="z">vs 1-year avg (z)</th><th class="n" data-k="pd">5y default prob.</th><th class="n" data-k="rt">Trades like</th><th class="n" data-k="sh">If shares −20%</th><th>1 year</th></tr></thead><tbody>
   ${N.sort((a,b)=>b.cds5_bp-a.cds5_bp).map(n=>`<tr data-name="${esc(n.name)}" data-sector="${esc(n.sector)}" data-cds="${n.cds5_bp}" data-d1="${n.chg_1d??0}" data-w1="${n.chg_1w??0}" data-m1="${n.chg_1m??0}" data-z="${n.z_1y??0}" data-pd="${n.pd5}" data-rt="${n.cds5_bp}" data-sh="${n.eq_down20_bp-n.cds5_bp}"><td><a href="#cds-${n.tk}"><b>${esc(n.name)}</b></a> <span class="mute small">${n.tk}</span>${n.stale?' <span class="mute small">(stale)</span>':""}</td><td>${esc(n.sector)}</td><td class="n"><b>${bp(n.cds5_bp)}</b></td><td class="n">${bpc(n.chg_1d)}</td><td class="n">${bpc(n.chg_1w)}</td><td class="n">${bpc(n.chg_1m)}</td><td class="n">${n.z_1y==null?"—":sg(n.z_1y,1,"")}</td><td class="n">${nf(n.pd5*100,1)}%</td><td class="n">${impliedRating(n.cds5_bp)}</td><td class="n">${sg(n.eq_down20_bp-n.cds5_bp,0," bp")}</td><td>${spark(n.hist.map(h=>h[1]),n.chg_1m>0?"var(--dn)":"var(--up)",110,28)}</td></tr>`).join("")}</tbody></table></div>
   <p class="note">Click a column to sort. "Trades like" is the rating bucket whose market spread today is closest to the name's implied spread (a market-implied rating, not an agency rating). "If shares −20%": the change in the implied spread if the share price fell 20% with debt and volatility unchanged. Data as of ${CDS()[0].date}.</p></section>
  <section class="part" id="cm-map"><h2>Spread against leverage</h2><div class="chart" id="cmMap" style="min-height:380px"></div><p class="note">Market leverage (expected debt recovery ÷ (equity + expected debt recovery)) against the implied five-year spread, log scale. Names above the pack have high equity volatility for their leverage; names below have stable equity.</p></section>
  <section class="part" id="cm-read"><h2>How to read it</h2><div class="grid g3"><div><h3>What it is</h3><p class="mute">The spread a CDS dealer would need to quote for the equity market's view of the company to hold. When the shares fall or get more volatile, the implied spread widens, often before agency ratings move.</p></div><div><h3>What it is not</h3><p class="mute">A traded quote. Real CDS also prices liquidity, the dealer's balance sheet and technical demand (hedging of loans and bonds), so actual spreads can differ by a lot, especially for very safe names.</p></div><div><h3>How a desk uses it</h3><p class="mute">To screen for names where equity and credit disagree (capital-structure arbitrage), to see stress building across a sector, and to sanity-check a quote. <a href="#cds-method">Full method</a>.</p></div></div></section>
  </div></div>`},
 init(){if(!HAS_CDS)return;const t=$("#cmT");sortable(t);
  $$(".chips button").forEach(b=>b.onclick=()=>{$$(".chips button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));const s=b.dataset.s;[...t.tBodies[0].rows].forEach(r=>r.hidden=!!s&&r.dataset.sector!==s)});
  xy($("#cmMap"),{series:[],points:CDS().map(n=>({x:n.leverage*100,y:Math.log10(Math.max(n.cds5_bp,1)),label:n.tk,color:n.chg_1m>0?"var(--dn)":"var(--acc)"})),xf:v=>nf(v,0)+"%",yf:v=>nf(10**v,0)+" bp",xl:"Market leverage"})}});

/* ================= Name pages ================= */
if(HAS_CDS)for(const [tk,n] of Object.entries(CREDIT.names))route("cds-"+tk,{title:n.name+" credit",top:"credit",html:()=>{
 const f=n.filing,secUrl=`https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${n.cik}&type=10-Q&dateb=&owner=include&count=40`;
 return head({t:`${n.name}: implied CDS ${bp(n.cds5_bp)}`,hub:["Credit monitor","cds-monitor"],d:`${n.sector} · ${tk} · equity-implied (CreditGrades), as of ${n.date}${n.stale?" (last good update; today's refresh failed)":""}`})+`<div class="band"><div class="wrap">
  <div class="stats">${stat("5y spread",bp(n.cds5_bp))}${stat("1 month",sg(n.chg_1m,0," bp"))}${stat("1-year range",`${nf(n.lo_1y,0)}–${nf(n.hi_1y,0)} bp`)}${stat("5y default probability",nf(n.pd5*100,1)+"%")}${stat("1y default probability",nf(n.pd1*100,2)+"%")}${stat("Trades like",impliedRating(n.cds5_bp))}</div>
  <div class="grid g2" style="align-items:start"><div><h2>Five-year spread, past year</h2><div class="chart" id="nmH" style="min-height:280px"></div></div>
  <div><h2>CDS curve</h2><div class="chart" id="nmC" style="min-height:280px"></div><p class="note">${n.cds_bp["1"]>n.cds_bp["10"]?"Inverted: the model sees most of the default risk as near-term, the shape distressed names show.":"Upward-sloping: risk builds with time, the normal shape for a solvent company."}</p></div></div>
  <h2>What if</h2><p class="mute" style="max-width:820px">Move the inputs and the model reprices instantly, the same calculation the pipeline runs.</p>
  <div class="tool"><div class="inputs">${F("nS","Share price ($)",n.price)}${F("nV","Equity volatility (%)",+(n.eq_vol*100).toFixed(1))}${F("nD","Liabilities per share ($)",n.debt_ps)}${F("nT","Maturity (years)",5)}</div><div class="stats" id="nmOut"></div></div>
  <h2>Inputs and sources</h2><div class="scroll"><table><tbody>
   <tr><td>Share price</td><td class="n">$${nf(n.price,2)}</td><td class="mute small">Tiingo end-of-day close, ${n.date}</td></tr>
   <tr><td>Equity volatility</td><td class="n">${nf(n.eq_vol*100,1)}%</td><td class="mute small">252-day realised, adjusted closes</td></tr>
   <tr><td>Total liabilities</td><td class="n">$${nf(f.liabilities_bn,1)}bn</td><td class="mute small">${f.form} for the period to ${f.period_end}, filed ${f.filed} (<a href="${secUrl}" target="_blank" rel="noopener">SEC EDGAR</a>)</td></tr>
   <tr><td>Liabilities per share</td><td class="n">$${nf(n.debt_ps,2)}</td><td class="mute small">Point-in-time: only filings public on the date are used</td></tr>
   <tr><td>Asset volatility</td><td class="n">${nf(n.asset_vol*100,1)}%</td><td class="mute small">Equity volatility de-levered</td></tr>
   <tr><td>Market leverage</td><td class="n">${nf(n.leverage*100,1)}%</td><td class="mute small">0.5 × debt ÷ (equity + 0.5 × debt)</td></tr></tbody></table></div>
  <p class="note">Model-implied, not a traded quote. <a href="#cds-method">Method and limits</a> · <a href="#cds-monitor">All names</a></p></div></div>`},
 init(){chart($("#nmH"),{x:n.hist.map(h=>h[0]),series:[{name:"5y",data:n.hist.map(h=>h[1]),color:"var(--acc)"}],yf:v=>nf(v,0)+" bp",endLabel:1,hatch:"nh"});
  const T=["1","3","5","7","10"];chart($("#nmC"),{x:T.map(t=>t+"y"),series:[{name:"Spread",data:T.map(t=>n.cds_bp[t]),color:"var(--ink)"}],yf:v=>nf(v,0)+" bp",marks:[0,1,2,3,4]});
  const r=Math.log(1+(lastOf("us5y")||4)/100),out=()=>{const S=+$("#nS").value,V=+$("#nV").value/100,D=+$("#nD").value,T=+$("#nT").value;if(!(S>0&&V>0&&D>=0&&T>0))return;
   const fm=cgFirm(S,V,D,r),s=cgSpread(fm,T)*1e4;$("#nmOut").innerHTML=stat(`${nf(T,0)}y spread`,bp(s))+stat("Change vs today",sg(s-(T===5?n.cds5_bp:cgSpread(cgFirm(n.price,n.eq_vol,n.debt_ps,r),T)*1e4),0," bp"))+stat(`Default prob. by ${nf(T,0)}y`,nf((1-cgSurv(fm,T))*100,1)+"%")+stat("Asset volatility",nf(fm.sig*100,1)+"%")};
  ["nS","nV","nD","nT"].forEach(id=>$("#"+id).oninput=out);out()}});

/* ================= Method ================= */
route("cds-method",{title:"How the credit monitor works",top:"credit",html:()=>head({t:"How the credit monitor works",hub:["Credit","credit"],d:"CreditGrades, the equity-implied CDS model built by RiskMetrics with JPMorgan, Goldman Sachs and Deutsche Bank, run every evening on public data."})+`<div class="band"><div class="wrap" style="max-width:860px">
 <h2>Why not real CDS quotes?</h2><p>Single-name CDS prices come from dealers and are licensed by S&amp;P Global (Markit), ICE and Bloomberg; they cannot be republished on a public site. The equity market is public, liquid and fast, and a structural model turns it into a credit spread. Desks use exactly this to screen for names where equity and credit disagree.</p>
 <h2>The model</h2><p>A company defaults when the value of its assets <i>V</i> falls to a barrier <i>L̄D</i>: debt per share <i>D</i> times the recovery lenders can expect. Recovery is uncertain (lognormal, mean <i>L̄</i> = 0.5, standard deviation λ = 0.3), which lets the model produce sensible spreads even at short maturities, where a pure Merton model gives almost zero.</p>
 <ul><li>Asset volatility: σ = σ<sub>S</sub> × S ÷ (S + L̄D)</li><li>Distance to the barrier: d = (S + L̄D) ÷ (L̄D) × e<sup>λ²</sup></li><li>Survival to t: P(t) = Φ(−A/2 + ln d ÷ A) − d·Φ(−A/2 − ln d ÷ A), with A² = σ²t + λ²</li><li>The par CDS spread follows in closed form (Finger et al., 2002). Recovery on the CDS is 40%, the market convention for senior unsecured debt.</li></ul>
 <p>The closed form is unit-tested against a brute-force integration of the survival curve: they agree to a fraction of a basis point.</p>
 <h2>The inputs</h2><ul><li><b>Share price:</b> Tiingo end-of-day close.</li><li><b>Equity volatility:</b> 252-day realised volatility of daily log returns (split- and dividend-adjusted).</li><li><b>Debt per share:</b> total liabilities from the latest 10-K or 10-Q in SEC EDGAR, divided by shares outstanding from the same filing. A filing is used only from the day it was filed, so the history has no look-ahead; share counts are adjusted for any split after the filing.</li><li><b>Risk-free rate:</b> the 5-year Treasury yield from the site's data pipeline.</li></ul>
 <h2>Limits</h2><ul><li>Banks and insurers are left out: their balance sheets are mostly deposits and policy reserves, which the model would read as debt.</li><li>Total liabilities include items that are not debt (payables, deferred tax), so the barrier is conservative for some companies; the parameters follow the original calibration rather than being fitted to each name.</li><li>Real CDS adds liquidity and supply-and-demand premia. For very safe names the model's spread is typically below the traded one; for distressed names it can overshoot.</li><li>Realised volatility lags: after a shock, implied spreads keep rising for a while as the volatility window fills.</li></ul>
 <p class="note">Code: <a href="${GH}/blob/main/pipeline/creditgrades.py" target="_blank" rel="noopener">creditgrades.py</a>, <a href="${GH}/blob/main/pipeline/credit.py" target="_blank" rel="noopener">credit.py</a>, tests in <a href="${GH}/blob/main/tests/test_credit.py" target="_blank" rel="noopener">test_credit.py</a>. Reference: Finger, C. et al. (2002), CreditGrades Technical Document, RiskMetrics Group.</p></div></div>`});

/* ================= CDS pricer (Lab tool) ================= */
function cdsPrice({s,c,R,T,r,N}){/* flat hazard, quarterly premium with accrual on default, continuous discounting */
 const sched=[];for(let t=.25;t<=T+1e-9;t+=.25)sched.push(t);
 const legs=lam=>{let rpv=0,prot=0,prev=0;for(const t of sched){const q=Math.exp(-lam*t),df=Math.exp(-r*t),qp=Math.exp(-lam*prev),dt=t-prev;rpv+=dt*df*q+.5*dt*df*(qp-q);prot+=(1-R)*df*(qp-q);prev=t}return{rpv,prot}};
 let lo=0,hi=5;for(let i=0;i<100;i++){const m=(lo+hi)/2,L=legs(m);(L.prot/L.rpv>s?hi=m:lo=m)}
 const lam=(lo+hi)/2,L=legs(lam),up=(s-c)*L.rpv;
 const L2=(()=>{let a=0,b=5;for(let i=0;i<100;i++){const m=(a+b)/2,x=legs(m);(x.prot/x.rpv>s+1e-4?b=m:a=m)}return legs((a+b)/2)})();
 const cs01=((s+1e-4-c)*L2.rpv-up)*N;
 return{lam,rpv:L.rpv,up,upUsd:up*N,price:100*(1-up),cs01,pd:1-Math.exp(-lam*T),jtd:N*(1-R)-up*N}}
tool("cds-pricer","CDS pricer","Lab","Credit","Turn a CDS spread into an upfront payment, a default probability and risk (CS01), the way trades settle since the 2009 standard contract.",
 ()=>`<div class="tool"><div class="inputs">${F("cpN","Notional ($)",10000000)}${F("cpS","Par spread (bp)",350)}<div class="field"><label for="cpC">Standard coupon</label><select id="cpC"><option value="100">100 bp (investment grade)</option><option value="500" selected>500 bp (high yield)</option></select></div>${F("cpR","Recovery (%)",40)}${F("cpT","Maturity (years)",5)}${F("cpr","Risk-free rate (%)",+(lastOf("us5y")||4).toFixed(2))}</div><div class="stats" id="cpOut"></div><p class="small mute" id="cpTxt"></p></div>
 <p class="note">Since the 2009 "Big Bang", single-name CDS pay a fixed 100 or 500 bp coupon and the difference is settled upfront. Buying protection at a 350 bp spread on a 500 bp coupon means paying 500 bp a year but receiving an upfront payment, because the coupon is more than the risk is worth. Flat hazard rate, quarterly premiums with accrued premium on default, continuous discounting: a simplified version of the ISDA Standard Model.</p>`,
 ()=>{const go=()=>{const N=+$("#cpN").value,s=+$("#cpS").value/1e4,c=+$("#cpC").value/1e4,R=+$("#cpR").value/100,T=+$("#cpT").value,r=+$("#cpr").value/100;if(!(N>0&&s>0&&T>0&&R>=0&&R<1))return;
  const p=cdsPrice({s,c,R,T,r,N});
  $("#cpOut").innerHTML=stat("Upfront (buyer pays)",(p.up>=0?"":"−")+nf(Math.abs(p.up*100),2)+"% · "+money(p.upUsd,0))+stat("Quoted price",nf(p.price,2))+stat("Hazard rate",nf(p.lam*100,2)+"% a year")+stat(`Default prob. by ${nf(T,0)}y`,nf(p.pd*100,1)+"%")+stat("RPV01 (risky duration)",nf(p.rpv,3))+stat("CS01 (per +1 bp)",money(p.cs01,0))+stat("Jump to default (seller)",money(-p.jtd,0));
  $("#cpTxt").textContent=`Credit triangle check: spread ≈ hazard × (1 − recovery) = ${nf(p.lam*(1-R)*1e4,0)} bp. A protection buyer gains about ${money(p.cs01,0)} for each basis point the spread widens.`};
  ["cpN","cpS","cpC","cpR","cpT","cpr"].forEach(id=>$("#"+id).oninput=go);go()});
