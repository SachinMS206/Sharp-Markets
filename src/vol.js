/* ===== Options volatility surface: Deribit's full BTC and ETH option chains, live in the browser.
   Smile per expiry (out-of-the-money mark IVs), ATM term structure, 25-delta risk reversals and
   butterflies, and the risk-neutral density of the price at expiry (Breeden–Litzenberger). ===== */
const VOLC=["var(--acc)","#e08a1e","#2a9d8f","#c44e9b","#7a5af8","var(--mute)"];
const MONS={JAN:0,FEB:1,MAR:2,APR:3,MAY:4,JUN:5,JUL:6,AUG:7,SEP:8,OCT:9,NOV:10,DEC:11};
function parseInst(n){const m=/^(\w+)-(\d{1,2})([A-Z]{3})(\d{2})-(\d+(?:d\d+)?)-([CP])$/.exec(n);if(!m)return null;
 return{exp:Date.UTC(2000+ +m[4],MONS[m[3]],+m[2],8),K:+m[5].replace("d","."),cp:m[6]}}
function buildSurface(rows,now=Date.now()){const by={};
 for(const r of rows){const p=parseInst(r.instrument_name);if(!p||!(r.mark_iv>0)||!(r.underlying_price>0))continue;(by[p.exp]=by[p.exp]||[]).push({...p,iv:r.mark_iv/100,F:r.underlying_price,oi:r.open_interest||0})}
 const out=[];
 for(const e of Object.keys(by).map(Number).sort((a,b)=>a-b)){const L=by[e],T=(e-now)/(365*864e5);if(T<2/365)continue;
  const Fs=L.map(r=>r.F).sort((a,b)=>a-b),F=Fs[Fs.length>>1];
  const pts=L.filter(r=>r.cp==="C"?r.K>=F:r.K<F).map(r=>({k:Math.log(r.K/F),iv:r.iv,K:r.K})).sort((a,b)=>a.k-b.k);
  if(pts.length<5)continue;
  const ivAt=k=>{if(k<=pts[0].k)return pts[0].iv;if(k>=pts[pts.length-1].k)return pts[pts.length-1].iv;let i=1;while(pts[i].k<k)i++;const a=pts[i-1],b=pts[i];return a.iv+(b.iv-a.iv)*(k-a.k)/(b.k-a.k)};
  const atm=ivAt(0),sT=Math.sqrt(T),cDelta=k=>ncdf((-k+ivAt(k)**2*T/2)/(ivAt(k)*sT));
  const findK=(target,lo,hi)=>{for(let i=0;i<60;i++){const m=(lo+hi)/2;if((cDelta(m)-target)*(cDelta(lo)-target)>0)lo=m;else hi=m}return(lo+hi)/2};
  const k25c=findK(0.25,0,3*atm*sT+0.5),k25p=findK(0.75,-3*atm*sT-0.5,0),c25=ivAt(k25c),p25=ivAt(k25p);
  out.push({exp:e,T,days:T*365,F,pts,ivAt,atm,rr:c25-p25,bf:(c25+p25)/2-atm,move:atm*sT,oi:L.reduce((a,r)=>a+r.oi,0)})}
 return out}
/* Risk-neutral density: second derivative of call prices in strike (forward measure, so r = q = 0) */
function rnDensity(s,n=241){const w=4*s.atm*Math.sqrt(s.T),K=[...Array(n)].map((_,i)=>s.F*Math.exp(-w+2*w*i/(n-1)));
 const C=K.map(k=>bs(s.F,k,s.T,0,s.ivAt(Math.log(k/s.F)),0).c),d=[];
 for(let i=1;i<n-1;i++){const h1=K[i]-K[i-1],h2=K[i+1]-K[i];d.push([K[i],Math.max(0,2*((C[i+1]-C[i])/h2-(C[i]-C[i-1])/h1)/(h1+h2))])}
 let tot=0;for(let i=1;i<d.length;i++)tot+=(d[i][1]+d[i-1][1])/2*(d[i][0]-d[i-1][0]);
 const pdf=d.map(([k,v])=>[k,v/tot]),cdf=[];let c=0;for(let i=0;i<pdf.length;i++){if(i)c+=(pdf[i][1]+pdf[i-1][1])/2*(pdf[i][0]-pdf[i-1][0]);cdf.push([pdf[i][0],c])}
 const q=p=>{const j=cdf.findIndex(r=>r[1]>=p);return j<0?cdf[cdf.length-1][0]:cdf[j][0]},below=x=>{const j=cdf.findIndex(r=>r[0]>=x);return j<0?1:cdf[j][1]};
 return{pdf,q,below}}

let VOL_CCY="BTC";
route("vol-surface",{title:"Options surface",top:"crypto",secs:["vs-smile","vs-term","vs-table","vs-density","vs-read"],
 html:()=>head({t:"Options volatility surface",hub:["Crypto","crypto"],d:"Every listed bitcoin and ether option on Deribit, the largest crypto options exchange, turned into the smile, the term structure, skew and the market's own probability distribution. Recomputed every minute.",nav:[["Smile","vs-smile"],["Term structure","vs-term"],["Skew by expiry","vs-table"],["Implied distribution","vs-density"],["How to read it","vs-read"]]})+`<div class="band"><div class="wrap">
 <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="pill" id="vsP">Connecting…</span><div class="chips" id="vsC">${["BTC","ETH"].map(c=>`<button aria-pressed="${c===VOL_CCY}" data-c="${c}">${c==="BTC"?"Bitcoin":"Ether"}</button>`).join("")}</div></div>
 <div class="stats" id="vsS" style="margin-top:16px"></div>
 <section class="part" id="vs-smile"><h2>The smile</h2><div class="chart" id="vsSm" style="min-height:340px"></div><div class="legend" id="vsL"></div><p class="note">Implied volatility of out-of-the-money options (puts below the forward, calls above) against strike as a % of each expiry's forward. Deribit mark IVs.</p></section>
 <section class="part" id="vs-term"><h2>Term structure</h2><div class="chart" id="vsT" style="min-height:280px"></div><p class="note">At-the-money implied volatility by days to expiry. Upward sloping is normal; an inverted front end means the market expects turbulence now.</p></section>
 <section class="part" id="vs-table"><h2>Skew by expiry</h2><div id="vsTb"></div><p class="note">25-delta risk reversal = IV of the 25-delta call minus IV of the 25-delta put: negative means downside protection costs more than upside. Butterfly = average of the two minus ATM: how fat the tails are priced. Implied move = ATM IV × √time, one standard deviation to expiry.</p></section>
 <section class="part" id="vs-density"><h2>What the market thinks the price will be</h2><div class="field" style="max-width:320px"><label for="vsE">Expiry</label><select id="vsE"></select></div><div class="grid g2" style="align-items:start"><div class="chart" id="vsD" style="min-height:300px"></div><div class="stats" id="vsQ"></div></div><p class="note">Risk-neutral density from the Breeden–Litzenberger result: the second derivative of call prices with respect to strike. Calls are priced from the interpolated smile. It is the distribution that prices the options, including the premium investors pay for protection, not a forecast.</p></section>
 <section class="part" id="vs-read"><h2>How to read it</h2><div class="grid g3"><div><h3>Skew is fear, priced</h3><p class="mute">When puts trade at higher volatility than calls, investors are paying up for crash protection. In crypto the skew often flips positive in rallies, when traders chase upside calls.</p></div><div><h3>The term structure is a calendar of risk</h3><p class="mute">A kink at one expiry usually marks an event: a Fed meeting, an ETF decision, a large options expiry. Compare it with the <a href="#calendar">calendar</a>.</p></div><div><h3>How a desk would use it</h3><p class="mute">To price and hedge an option book, to pick strikes that are cheap relative to the smile, and to size trades from the implied move rather than a guess. The <a href="#idea-basis">basis trade</a> and the <a href="#sig-options">options signal</a> sit next to it.</p></div></div></section></div></div>`,
 init(){let S=[],t0=null;
  const draw=()=>{if(!S.length||!$("#vsSm"))return;const pick=S.filter(s=>s.days>=5).filter((s,i,a)=>i===0||a.length<=6||[7,30,60,90,180,365].some(d=>Math.abs(s.days-d)<Math.abs((a[i-1]||s).days-d)&&!a.slice(0,i).some(p=>Math.abs(p.days-d)<=Math.abs(s.days-d)))).slice(0,6);
   const lab=s=>new Date(s.exp).toISOString().slice(0,10);
   xy($("#vsSm"),{series:pick.map((s,i)=>({color:VOLC[i],pts:s.pts.filter(p=>Math.abs(p.k)<1.2).map(p=>[Math.exp(p.k)*100,p.iv*100])})),xf:v=>nf(v,0)+"%",yf:v=>nf(v,0)+"%",xl:"Strike as % of forward"});
   $("#vsL").innerHTML=pick.map((s,i)=>`<span><i style="background:${VOLC[i]}"></i>${lab(s)} (${nf(s.days,0)}d)</span>`).join("");
   xy($("#vsT"),{series:[{color:"var(--acc)",pts:S.map(s=>[s.days,s.atm*100])},{color:"var(--acc)",dots:1,pts:S.map(s=>[s.days,s.atm*100])}],xf:v=>nf(v,0)+"d",yf:v=>nf(v,0)+"%",xl:"Days to expiry"});
   $("#vsTb").innerHTML=`<div class="scroll"><table class="stack"><thead><tr><th>Expiry</th><th class="n">Days</th><th class="n">Forward</th><th class="n">ATM IV</th><th class="n">25Δ risk reversal</th><th class="n">25Δ butterfly</th><th class="n">Implied move</th><th class="n">Open interest</th></tr></thead><tbody>${S.map(s=>`<tr><td><b>${lab(s)}</b></td><td class="n">${nf(s.days,0)}</td><td class="n">$${nf(s.F,0)}</td><td class="n">${nf(s.atm*100,1)}%</td><td class="n ${cl(s.rr)}">${sg(s.rr*100,1," pts")}</td><td class="n">${nf(s.bf*100,1)} pts</td><td class="n">±${nf(s.move*100,1)}%</td><td class="n">${nf(s.oi,0)}</td></tr>`).join("")}</tbody></table></div>`;
   const sel=$("#vsE"),keep=sel.value;sel.innerHTML=S.map(s=>`<option value="${s.exp}">${lab(s)} (${nf(s.days,0)} days)</option>`).join("");
   const near=S.reduce((a,s)=>Math.abs(s.days-30)<Math.abs(a.days-30)?s:a,S[0]);sel.value=S.some(s=>String(s.exp)===keep)?keep:String(near.exp);dens()};
  const dens=()=>{const s=S.find(x=>String(x.exp)===$("#vsE").value);if(!s)return;const D=rnDensity(s);
   xy($("#vsD"),{series:[{color:"var(--acc)",pts:D.pdf}],xf:v=>"$"+(v>=1e4?nf(v/1e3,0)+"k":nf(v,0)),yf:()=>"",xl:"Price at expiry",points:[{x:s.F,y:Math.max(...D.pdf.map(p=>p[1]))*0.5,label:"Forward",color:"var(--ink)"}]});
   $("#vsQ").innerHTML=stat("5th percentile","$"+nf(D.q(.05),0))+stat("Median","$"+nf(D.q(.5),0))+stat("95th percentile","$"+nf(D.q(.95),0))+stat("P(down 20% or more)",nf(D.below(s.F*0.8)*100,1)+"%")+stat("P(up 20% or more)",nf((1-D.below(s.F*1.2))*100,1)+"%")+stat("Implied move","±"+nf(s.move*100,1)+"%")};
  const run=async()=>{try{const r=await getJSON(`https://www.deribit.com/api/v2/public/get_book_summary_by_currency?currency=${VOL_CCY}&kind=option`);if(!$("#vsSm"))return;S=buildSurface(r.result);
    const f=S.find(s=>s.days>=25)||S[0];
    $("#vsS").innerHTML=stat("Options priced",nf(r.result.length,0))+stat("Expiries",S.length)+stat("30-day ATM IV",nf(f.atm*100,1)+"%")+stat("30-day risk reversal",sg(f.rr*100,1," pts"))+stat("Implied daily move","±"+nf(f.atm*100/Math.sqrt(365),2)+"%");
    t0=Date.now();$("#vsP").className="pill on";$("#vsP").innerHTML="<i></i>Live · Deribit";setLive("Deribit");draw()}
   catch(e){if(!$("#vsP"))return;$("#vsP").className="pill";$("#vsP").textContent="Offline here: the surface loads live on the published site"}};
  $$("#vsC button").forEach(b=>b.onclick=()=>{VOL_CCY=b.dataset.c;$$("#vsC button").forEach(x=>x.setAttribute("aria-pressed",x===b));run()});
  $("#vsE").onchange=dens;run();const iv=setInterval(run,6e4);window.__cleanup=()=>clearInterval(iv)}});
