/* ===== Tools: 11 lab calculators + 9 simulators ===== */
const TOOLS=[];
const F=(id,label,val,a="")=>`<div class="field"><label for="${id}">${label}</label><input id="${id}" type="number" value="${val}" step="any" ${a}></div>`;
const V=id=>{const v=parseFloat($("#"+id).value);return isFinite(v)?v:0};
const ncdf=x=>{const t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-p:p};
const npdf=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
function bind(ids,fn){ids.forEach(i=>{const e=$("#"+i);if(e)e.oninput=fn});fn()}
function tool(slug,name,group,cat,desc,html,init){TOOLS.push({slug,name,group,cat,desc});
 route("t-"+slug,{title:name,top:"tools",html:()=>head({t:name,hub:[group,group==="Lab"?"lab":"simulators"],d:desc})+`<div class="band"><div class="wrap">${html()}<p class="note" style="margin-top:28px">For information and learning only. Not investment advice. <a href="#tools">All tools</a></p></div></div>`,init})}
const stat=(l,v)=>`<div><small>${l}</small><b>${v}</b></div>`;
const money=(v,d=2)=>(v<0?"−$":"$")+nf(Math.abs(v),d);

/* 1 Options payoff */
const PRESETS={"Long call":[["call",1,100,5]],"Long put":[["put",1,100,4.5]],"Covered call":[["stock",1,100,0],["call",-1,110,2]],"Straddle":[["call",1,100,5],["put",1,100,4.5]],"Bull call spread":[["call",1,95,7.5],["call",-1,110,2]],"Iron condor":[["put",1,85,.8],["put",-1,90,1.8],["call",-1,110,2],["call",1,115,.9]],"Butterfly":[["call",1,90,11.5],["call",-2,100,5],["call",1,110,2]]};
tool("options-payoff","Options payoff diagram","Lab","Options","Build a strategy leg by leg and see its profit or loss at expiry.",()=>`<div class="chips" id="opP">${Object.keys(PRESETS).map((k,i)=>`<button aria-pressed="${i===3}" data-k="${k}">${k}</button>`).join("")}</div>
 <div class="tool"><div class="inputs"><div id="opL"></div><button class="sm" id="opAdd">+ Add leg</button><p class="small mute" style="margin-top:10px">Quantity: positive to buy, negative to sell. Premium per unit.</p></div><div class="result"><div class="chart" id="opC" style="min-height:340px"></div><div class="stats" id="opS"></div></div></div>`,
 ()=>{let legs=PRESETS.Straddle.map(l=>[...l]);
  const draw=()=>{$("#opL").innerHTML=legs.map((l,i)=>`<div class="grid" style="grid-template-columns:1.2fr .8fr 1fr 1fr auto;gap:6px;margin-bottom:8px;align-items:end"><div><label>Type</label><select data-i="${i}" data-f="0"><option ${l[0]==="call"?"selected":""}>call</option><option ${l[0]==="put"?"selected":""}>put</option><option ${l[0]==="stock"?"selected":""}>stock</option></select></div><div><label>Qty</label><input data-i="${i}" data-f="1" type="number" value="${l[1]}"></div><div><label>Strike</label><input data-i="${i}" data-f="2" type="number" value="${l[2]}"></div><div><label>Premium</label><input data-i="${i}" data-f="3" type="number" step="0.1" value="${l[3]}"></div><button class="sm" data-del="${i}" aria-label="Remove leg">✕</button></div>`).join("");
   $$("#opL [data-f]").forEach(e=>e.oninput=e.onchange=()=>{const l=legs[e.dataset.i];l[e.dataset.f]=e.dataset.f==="0"?e.value:parseFloat(e.value)||0;calc()});
   $$("#opL [data-del]").forEach(b=>b.onclick=()=>{legs.splice(b.dataset.del,1);draw()});calc()};
  const pl=S=>legs.reduce((a,[t,q,K,p])=>a+q*((t==="call"?Math.max(S-K,0):t==="put"?Math.max(K-S,0):S-K)-p),0);
  const calc=()=>{if(!legs.length){$("#opS").innerHTML="";$("#opC").innerHTML='<p class="mute">Add a leg to begin.</p>';return}const Ks=legs.map(l=>l[2]),lo=Math.max(0,Math.min(...Ks)*.6),hi=Math.max(...Ks)*1.4,N=121,xs=[],ys=[];
   for(let i=0;i<N;i++){const S=lo+(hi-lo)*i/(N-1);xs.push(S);ys.push(pl(S))}
   xy($("#opC"),{series:[{pts:xs.map((x,i)=>[x,ys[i]]),color:"var(--acc)",w:2.6}],zeroY:1,xl:"Price at expiry",yf:v=>nf(v,1),xf:v=>nf(v,0)});
   const be=[];for(let i=1;i<N;i++)if(Math.sign(ys[i])!==Math.sign(ys[i-1])&&ys[i-1]!==0)be.push(xs[i-1]+(xs[i]-xs[i-1])*(-ys[i-1])/(ys[i]-ys[i-1]));
   const slopeHi=pl(hi*10)-pl(hi*9),slopeLo=pl(0)-pl(lo);const mx=slopeHi>1e-9?"Unlimited":nf(Math.max(...ys,pl(0)),2),mn=slopeHi<-1e-9?"Unlimited":nf(Math.min(...ys,pl(0)),2);
   const net=-legs.reduce((a,l)=>a+l[1]*l[3],0);
   $("#opS").innerHTML=stat("Max profit",mx)+stat("Max loss",mn)+stat("Breakevens",be.length?be.map(b=>nf(b,2)).join(", "):"None")+stat(net>=0?"Net credit":"Net debit",nf(Math.abs(net),2))};
  $$("#opP button").forEach(b=>b.onclick=()=>{$$("#opP button").forEach(x=>x.setAttribute("aria-pressed",x===b));legs=PRESETS[b.dataset.k].map(l=>[...l]);draw()});
  $("#opAdd").onclick=()=>{legs.push(["call",1,100,5]);draw()};draw()});

/* 2 Black-Scholes */
function bs(S,K,T,r,s,q){const d1=(Math.log(S/K)+(r-q+s*s/2)*T)/(s*Math.sqrt(T)),d2=d1-s*Math.sqrt(T),dq=Math.exp(-q*T),dr=Math.exp(-r*T);
 return{c:S*dq*ncdf(d1)-K*dr*ncdf(d2),p:K*dr*ncdf(-d2)-S*dq*ncdf(-d1),dc:dq*ncdf(d1),dp:dq*(ncdf(d1)-1),g:dq*npdf(d1)/(S*s*Math.sqrt(T)),v:S*dq*npdf(d1)*Math.sqrt(T)/100,
  tc:(-S*dq*npdf(d1)*s/(2*Math.sqrt(T))-r*K*dr*ncdf(d2)+q*S*dq*ncdf(d1))/365,tp:(-S*dq*npdf(d1)*s/(2*Math.sqrt(T))+r*K*dr*ncdf(-d2)-q*S*dq*ncdf(-d1))/365,rc:K*T*dr*ncdf(d2)/100,rp:-K*T*dr*ncdf(-d2)/100}}
tool("black-scholes","Black–Scholes pricer","Lab","Options","Price European calls and puts and read every Greek.",()=>`<div class="tool"><div class="inputs">${F("bS","Spot price",100)}${F("bK","Strike",100)}${F("bT","Time to expiry (years)",1)}${F("bR","Risk-free rate (%)",4.6)}${F("bV","Volatility (%)",24)}${F("bQ","Dividend yield (%)",0)}</div>
 <div class="result"><div class="grid g2"><div><small class="mute">Call</small><div class="big" id="bC"></div></div><div><small class="mute">Put</small><div class="big" id="bP"></div></div></div><div class="scroll"><table style="margin-top:16px"><thead><tr><th>Greek</th><th class="n">Call</th><th class="n">Put</th><th>Means</th></tr></thead><tbody id="bG"></tbody></table></div><h3 style="margin-top:20px">Value against spot today</h3><div class="chart" id="bCh" style="min-height:260px"></div><div class="legend"><span><i style="background:var(--acc)"></i>Call</span><span><i style="background:var(--dn)"></i>Put</span></div></div></div>`,
 ()=>bind(["bS","bK","bT","bR","bV","bQ"],()=>{const S=V("bS"),K=V("bK"),T=Math.max(V("bT"),1e-4),r=V("bR")/100,s=Math.max(V("bV"),.01)/100,q=V("bQ")/100,o=bs(S,K,T,r,s,q);
  $("#bC").textContent=nf(o.c,2);$("#bP").textContent=nf(o.p,2);
  $("#bG").innerHTML=[["Delta",o.dc,o.dp,"Change in value per 1 move in spot"],["Gamma",o.g,o.g,"Change in delta per 1 move in spot"],["Vega",o.v,o.v,"Per 1 point of volatility"],["Theta",o.tc,o.tp,"Per calendar day"],["Rho",o.rc,o.rp,"Per 1 point of rates"]].map(g=>`<tr><td>${g[0]}</td><td class="n">${nf(g[1],4)}</td><td class="n">${nf(g[2],4)}</td><td class="mute small">${g[3]}</td></tr>`).join("");
  const xs=[],c=[],p=[];for(let i=0;i<=60;i++){const x=K*(.5+i/60);xs.push(x);const b=bs(x,K,T,r,s,q);c.push([x,b.c]);p.push([x,b.p])}
  xy($("#bCh"),{series:[{pts:c,color:"var(--acc)"},{pts:p,color:"var(--dn)"}],points:[{x:S,y:o.c,label:"Call "+nf(o.c,2)}],xf:v=>nf(v,0),yf:v=>nf(v,0),xl:"Spot"})}));

/* 3 Bond price and duration */
function bond(F0,c,y,n,f){const N=Math.max(1,Math.round(n*f)),cp=F0*c/f,yy=y/f;let P=0,D=0,C=0;for(let k=1;k<=N;k++){const cf=cp+(k===N?F0:0),df=Math.pow(1+yy,-k);P+=cf*df;D+=k/f*cf*df;C+=cf*df*k*(k+1)/(f*f)}
 const mac=D/P;return{P,mac,mod:mac/(1+yy),conv:C/(P*Math.pow(1+yy,2))}}
tool("bond-calculator","Bond price and duration","Lab","Bonds","Price a bond from its yield and see how much it moves when rates do.",()=>`<div class="tool"><div class="inputs">${F("dF","Face value",100)}${F("dC","Coupon (% a year)",4.5)}${F("dY","Yield to maturity (%)",4.94)}${F("dN","Years to maturity",10)}<div class="field"><label for="dQ">Coupons a year</label><select id="dQ"><option value="2">2</option><option value="1">1</option><option value="4">4</option></select></div></div>
 <div class="result"><small class="mute">Price</small><div class="big" id="dP"></div><div class="stats" id="dS"></div><h3>Price against yield</h3><div class="chart" id="dCh" style="min-height:260px"></div><p class="small mute">Dashed line: the duration estimate. The gap between the two is convexity.</p></div></div>`,
 ()=>{$("#dQ").onchange=()=>calc();const calc=()=>{const Fv=V("dF"),c=V("dC")/100,y=V("dY")/100,n=V("dN"),f=+$("#dQ").value,b=bond(Fv,c,y,n,f);
  $("#dP").textContent=nf(b.P,3);$("#dS").innerHTML=stat("Macaulay duration",nf(b.mac,2)+" yrs")+stat("Modified duration",nf(b.mod,2))+stat("Convexity",nf(b.conv,1))+stat("DV01",nf(b.P*b.mod/1e4,4))+stat("Price if +1%",nf(bond(Fv,c,y+.01,n,f).P,2));
  const a=[],t=[];for(let i=0;i<=50;i++){const yy=Math.max(.0001,y-.04+i*.0016);a.push([yy*100,bond(Fv,c,yy,n,f).P]);t.push([yy*100,b.P*(1-b.mod*(yy-y))])}
  xy($("#dCh"),{series:[{pts:a,color:"var(--acc)"},{pts:t,color:"var(--mute)",dash:1}],points:[{x:y*100,y:b.P,label:nf(b.P,2)}],xf:v=>nf(v,1)+"%",yf:v=>nf(v,0),xl:"Yield"})};bind(["dF","dC","dY","dN"],calc)});

/* 4 Yield to maturity */
tool("yield-to-maturity","Yield to maturity","Lab","Bonds","Find the yield implied by a bond's price.",()=>`<div class="tool"><div class="inputs">${F("yP","Price",96.5)}${F("yF","Face value",100)}${F("yC","Coupon (% a year)",4.25)}${F("yN","Years to maturity",7)}<div class="field"><label for="yQ">Coupons a year</label><select id="yQ"><option value="2">2</option><option value="1">1</option><option value="4">4</option></select></div></div>
 <div class="result"><small class="mute">Yield to maturity</small><div class="big" id="yY"></div><div class="stats" id="yS"></div><div class="chart" id="yCh" style="min-height:260px"></div></div></div>`,
 ()=>{const calc=()=>{const P=V("yP"),Fv=V("yF"),c=V("yC")/100,n=V("yN"),f=+$("#yQ").value;let lo=-.05,hi=1;for(let i=0;i<100;i++){const m=(lo+hi)/2;bond(Fv,c,m,n,f).P>P?lo=m:hi=m}const y=(lo+hi)/2;
  $("#yY").textContent=nf(y*100,3)+"%";$("#yS").innerHTML=stat("Current yield",nf(c*Fv/P*100,3)+"%")+stat(P<Fv?"Discount":"Premium",nf(Math.abs(Fv-P),2))+stat("Modified duration",nf(bond(Fv,c,y,n,f).mod,2));
  const a=[];for(let i=0;i<=50;i++){const yy=Math.max(.0001,y-.04+i*.0016);a.push([yy*100,bond(Fv,c,yy,n,f).P])}xy($("#yCh"),{series:[{pts:a,color:"var(--acc)"}],points:[{x:y*100,y:P,label:"Price "+nf(P,2)}],xf:v=>nf(v,1)+"%",yf:v=>nf(v,0),xl:"Yield"})};$("#yQ").onchange=calc;bind(["yP","yF","yC","yN"],calc)});

/* 5 Portfolio analyser */
const ASSETS=[["US equities",7,16],["International equities",7.5,18],["Government bonds",4.6,6.5],["Corporate bonds",5.5,8],["Gold",4,15],["Cash",4,.5]];
const CORR=[[1,.85,-.1,.35,.05,0],[.85,1,-.05,.4,.15,0],[-.1,-.05,1,.75,.3,.1],[.35,.4,.75,1,.2,.05],[.05,.15,.3,.2,1,0],[0,0,.1,.05,0,1]];
function pstats(w,mu,sd,C){let m=0,v=0;const n=w.length,mc=[];for(let i=0;i<n;i++){m+=w[i]*mu[i];let s=0;for(let j=0;j<n;j++)s+=C[i][j]*sd[i]*sd[j]*w[j];mc.push(s);v+=w[i]*s}return{m,v:Math.sqrt(v),rc:mc.map((s,i)=>v?w[i]*s/v:0)}}
tool("portfolio-analyser","Portfolio analyser","Lab","Risk & portfolio","Set weights and see expected return, volatility, Sharpe ratio and where the risk really comes from.",()=>`<div class="tool"><div class="inputs">${ASSETS.map((a,i)=>`<div class="field"><label for="pw${i}">${a[0]} <span id="pl${i}"></span></label><input id="pw${i}" type="range" min="0" max="100" value="${[40,15,25,10,5,5][i]}" style="padding:0"></div>`).join("")}${F("pRf","Risk-free rate (%)",4)}<p class="small mute">Assumptions: long-run return and volatility of ${ASSETS.map(a=>a[0].toLowerCase()+" "+a[1]+"%/"+a[2]+"%").join(", ")}; stated correlations. Edit to your own view.</p></div>
 <div class="result"><div class="stats" id="paS"></div><p id="paW" class="small dn"></p><h3>Share of weight against share of risk</h3><div class="bars" id="paB"></div></div></div>`,
 ()=>bind(ASSETS.map((_,i)=>"pw"+i).concat("pRf"),()=>{const raw=ASSETS.map((_,i)=>V("pw"+i)),tot=raw.reduce((a,b)=>a+b,0)||1,w=raw.map(x=>x/tot);
  ASSETS.forEach((_,i)=>$("#pl"+i).textContent=nf(w[i]*100,0)+"%");const s=pstats(w,ASSETS.map(a=>a[1]),ASSETS.map(a=>a[2]),CORR);
  $("#paS").innerHTML=stat("Expected return",nf(s.m,2)+"%")+stat("Volatility",nf(s.v,2)+"%")+stat("Sharpe ratio",nf((s.m-V("pRf"))/s.v,2))+stat("Bad year (−2σ)",nf(s.m-2*s.v,1)+"%");
  $("#paW").textContent=Math.abs(tot-100)>.5?`Sliders add to ${nf(tot,0)}; weights are scaled to 100%.`:"";
  $("#paB").innerHTML=ASSETS.map((a,i)=>`<div class="row"><span>${a[0]}</span><span class="trk"><i style="width:${w[i]*100}%;background:var(--mute);opacity:.5;height:50%"></i><i style="top:50%;width:${Math.max(0,s.rc[i])*100}%;background:var(--acc)"></i></span><span style="text-align:right">${nf(s.rc[i]*100,0)}% risk</span></div>`).join("")+`<p class="small mute">Grey: weight. Blue: contribution to volatility.</p>`}));

/* 6 Risk and correlation */
function sampleTwo(){const r=rng(7),a=[100],b=[50];for(let i=0;i<250;i++){const z=gauss(r),e=gauss(r);a.push(a[i]*(1+.0004+.012*z));b.push(b[i]*(1+.0003+.016*(.6*z+.8*e)))}return a.map((x,i)=>nf(x,2).replace(/,/g,"")+","+nf(b[i],2).replace(/,/g,"")).join("\n")}
tool("risk-correlation","Risk and correlation","Lab","Risk & portfolio","Paste two price series and measure volatility, correlation and beta.",()=>`<div class="tool"><div class="inputs"><div class="field"><label for="rcT">Prices: two columns (A, B), oldest first</label><textarea id="rcT" style="min-height:260px;font-family:ui-monospace,monospace;font-size:14px">${sampleTwo()}</textarea></div><div class="field"><label for="rcF">Observations per year</label><input id="rcF" type="number" value="252"></div><p class="small mute">Loaded with a sample pair; paste your own from a spreadsheet.</p></div>
 <div class="result"><div class="stats" id="rcS"></div><h3>Daily returns, A against B</h3><div class="chart" id="rcC" style="min-height:320px"></div></div></div>`,
 ()=>bind(["rcT","rcF"],()=>{const rows=$("#rcT").value.trim().split(/\n+/).map(l=>l.split(/[,\t; ]+/).map(Number)).filter(r=>r.length>=2&&r[0]>0&&r[1]>0);
  if(rows.length<5){$("#rcS").innerHTML=stat("Need","5+ rows");return}const ra=[],rb=[];for(let i=1;i<rows.length;i++){ra.push(rows[i][0]/rows[i-1][0]-1);rb.push(rows[i][1]/rows[i-1][1]-1)}
  const mean=x=>x.reduce((a,b)=>a+b,0)/x.length,ma=mean(ra),mb=mean(rb);let va=0,vb=0,cv=0;ra.forEach((x,i)=>{va+=(x-ma)**2;vb+=(rb[i]-mb)**2;cv+=(x-ma)*(rb[i]-mb)});const n=ra.length-1;va/=n;vb/=n;cv/=n;const f=V("rcF")||252,rho=cv/Math.sqrt(va*vb),beta=cv/vb;
  $("#rcS").innerHTML=stat("Volatility A",nf(Math.sqrt(va*f)*100,1)+"%")+stat("Volatility B",nf(Math.sqrt(vb*f)*100,1)+"%")+stat("Correlation",nf(rho,2))+stat("Beta of A to B",nf(beta,2))+stat("Return A (ann.)",nf(ma*f*100,1)+"%")+stat("Observations",ra.length);
  const xs=rb.map(x=>x*100),lo=Math.min(...xs),hi=Math.max(...xs),a0=(ma-beta*mb)*100;
  xy($("#rcC"),{series:[{pts:rb.map((x,i)=>[x*100,ra[i]*100]),color:"var(--acc)",dots:1},{pts:[[lo,a0+beta*lo],[hi,a0+beta*hi]],color:"var(--ink)"}],xf:v=>nf(v,1)+"%",yf:v=>nf(v,1)+"%",xl:"Return of B"})}));

/* 7 Efficient frontier */
tool("efficient-frontier","Two-asset efficient frontier","Lab","Risk & portfolio","Mix two assets and find the minimum-risk and best risk-adjusted portfolios.",()=>`<div class="tool"><div class="inputs"><div class="grid g2" style="gap:8px">${F("eM1","A return (%)",7)}${F("eS1","A volatility (%)",16)}${F("eM2","B return (%)",4.6)}${F("eS2","B volatility (%)",6.5)}</div>${F("eR","Correlation",-.1,'min="-1" max="1" step="0.05"')}${F("eF","Risk-free rate (%)",4)}</div>
 <div class="result"><div class="chart" id="eC" style="min-height:360px"></div><div class="stats" id="eS"></div></div></div>`,
 ()=>bind(["eM1","eS1","eM2","eS2","eR","eF"],()=>{const m1=V("eM1"),s1=V("eS1"),m2=V("eM2"),s2=V("eS2"),r=Math.max(-1,Math.min(1,V("eR"))),rf=V("eF");
  const P=w=>({m:w*m1+(1-w)*m2,s:Math.sqrt(w*w*s1*s1+(1-w)**2*s2*s2+2*w*(1-w)*r*s1*s2)}),pts=[];for(let i=0;i<=100;i++){const p=P(i/100);pts.push([p.s,p.m])}
  const wmv=Math.min(1,Math.max(0,(s2*s2-r*s1*s2)/(s1*s1+s2*s2-2*r*s1*s2)));let best=0,bw=0;for(let i=0;i<=1000;i++){const p=P(i/1000),sh=(p.m-rf)/p.s;if(sh>best||i===0){best=sh;bw=i/1000}}
  const mv=P(wmv),tg=P(bw);xy($("#eC"),{x0:0,series:[{pts,color:"var(--acc)",w:2.8},{pts:[[0,rf],[tg.s*1.6,rf+best*tg.s*1.6]],color:"var(--mute)",dash:1}],points:[{x:mv.s,y:mv.m,label:"Minimum risk",color:"var(--ink)"},{x:tg.s,y:tg.m,label:"Best Sharpe",color:"var(--up)"}],xf:v=>nf(v,0)+"%",yf:v=>nf(v,1)+"%",xl:"Volatility"});
  $("#eS").innerHTML=stat("Min-risk weight in A",nf(wmv*100,0)+"%")+stat("Its volatility",nf(mv.s,2)+"%")+stat("Best-Sharpe weight in A",nf(bw*100,0)+"%")+stat("Its Sharpe",nf(best,2))}));

/* 8 Position size and VaR */
tool("position-sizing","Position size and value at risk","Lab","Risk & portfolio","Size a trade from your stop, then see what a bad day could cost.",()=>`<div class="tool"><div class="inputs"><h3>Size the trade</h3>${F("zA","Account ($)",25000)}${F("zR","Risk per trade (%)",1)}${F("zE","Entry price",100)}${F("zS","Stop price",94)}<h3 style="margin-top:18px">Value at risk</h3>${F("zV","Annual volatility (%)",28)}${F("zH","Horizon (days)",1)}<div class="field"><label for="zC">Confidence</label><select id="zC"><option value="1.645">95%</option><option value="2.326">99%</option></select></div></div>
 <div class="result"><small class="mute">Buy</small><div class="big" id="zN"></div><div class="stats" id="zO"></div><div class="stats" id="zVo"></div><p class="small mute">Parametric VaR assumes normal returns; real markets have fatter tails, so treat it as a floor on bad days, not a ceiling.</p></div></div>`,
 ()=>{const calc=()=>{const A=V("zA"),r=V("zR")/100,E=V("zE"),S=V("zS"),risk=Math.abs(E-S)||1e-9,n=Math.floor(A*r/risk),pv=n*E,z=+$("#zC").value,s=V("zV")/100*Math.sqrt(V("zH")/252);
  $("#zN").textContent=nf(n,0)+" shares";$("#zO").innerHTML=stat("Position value",money(pv,0))+stat("Share of account",nf(pv/A*100,1)+"%")+stat("Loss at stop",money(n*risk,0))+stat("Stop distance",nf(risk/E*100,2)+"%");
  const es=npdf(z)/(1-ncdf(z))*s*pv;$("#zVo").innerHTML=stat("Value at risk",money(z*s*pv,0))+stat("Expected shortfall",money(es,0))+stat("1σ move",money(s*pv,0))};$("#zC").onchange=calc;bind(["zA","zR","zE","zS","zV","zH"],calc)});

/* 9 DCF */
tool("dcf","Discounted cash flow","Lab","Valuation & growth","Value a company from its free cash flow, then test the assumptions that matter.",()=>`<div class="tool"><div class="inputs">${F("vF","Free cash flow this year ($m)",1000)}${F("vG1","Growth, years 1–5 (%)",10)}${F("vG2","Growth, years 6–10 (%)",5)}${F("vW","WACC (%)",9)}${F("vT","Terminal growth (%)",2.5)}${F("vD","Net debt ($m)",2000)}${F("vS","Shares (m)",500)}</div>
 <div class="result"><small class="mute">Value per share</small><div class="big" id="vO"></div><div class="stats" id="vSt"></div><div class="chart" id="vC" style="min-height:220px"></div><h3 style="margin-top:16px">Per share, by WACC and terminal growth</h3><div class="scroll"><table id="vX"></table></div></div></div>`,
 ()=>{const dcf=(F0,g1,g2,w,g)=>{let f=F0,pv=0;const cf=[];for(let y=1;y<=10;y++){f*=1+(y<=5?g1:g2);const d=f/Math.pow(1+w,y);pv+=d;cf.push([f,d])}const tv=f*(1+g)/(w-g),ptv=tv/Math.pow(1+w,10);return{ev:pv+ptv,pv,ptv,cf}};
  bind(["vF","vG1","vG2","vW","vT","vD","vS"],()=>{const F0=V("vF"),g1=V("vG1")/100,g2=V("vG2")/100,w=V("vW")/100,g=V("vT")/100,D=V("vD"),S=V("vS")||1;
   if(w<=g){$("#vO").textContent="WACC must exceed terminal growth";return}const o=dcf(F0,g1,g2,w,g),ps=(o.ev-D)/S;
   $("#vO").textContent="$"+nf(ps,2);$("#vSt").innerHTML=stat("Enterprise value",money(o.ev,0)+"m")+stat("Equity value",money(o.ev-D,0)+"m")+stat("Terminal share of EV",nf(o.ptv/o.ev*100,0)+"%")+stat("Implied EV/FCF",nf(o.ev/F0,1)+"×");
   chart($("#vC"),{kind:"bar",x:o.cf.map((_,i)=>"Y"+(i+1)),series:[{data:o.cf.map(c=>c[1]),color:"var(--acc)"}],yf:v=>nf(v,0)});
   const W=[-1,-.5,0,.5,1].map(d=>w+d/100),G=[-.5,0,.5].map(d=>g+d/100);
   $("#vX").innerHTML=`<thead><tr><th>WACC \\ g</th>${G.map(x=>`<th class="n">${nf(x*100,1)}%</th>`).join("")}</tr></thead><tbody>${W.map(ww=>`<tr><th>${nf(ww*100,1)}%</th>${G.map(gg=>{const v=ww>gg?(dcf(F0,g1,g2,ww,gg).ev-D)/S:null;return `<td class="n" style="${Math.abs(ww-w)<1e-9&&Math.abs(gg-g)<1e-9?"font-weight:700;background:var(--accbg)":""}">${v==null?"—":nf(v,2)}</td>`}).join("")}</tr>`).join("")}</tbody>`})});

/* 10 Compound growth */
tool("compound-growth","Compound growth","Lab","Valuation & growth","See what steady saving and compounding add up to.",()=>`<div class="tool"><div class="inputs">${F("gI","Starting amount ($)",5000)}${F("gM","Added each month ($)",300)}${F("gR","Return a year (%)",7)}${F("gY","Years",25)}${F("gF","Annual fee (%)",.2)}</div>
 <div class="result"><small class="mute">After <span id="gYy"></span> years</small><div class="big" id="gO"></div><div class="stats" id="gS"></div><div class="chart" id="gC" style="min-height:280px"></div><div class="legend"><span><i style="background:var(--acc)"></i>Value</span><span><i style="background:var(--mute)"></i>Money put in</span></div></div></div>`,
 ()=>bind(["gI","gM","gR","gY","gF"],()=>{const I=V("gI"),M=V("gM"),r=(V("gR")-V("gF"))/100/12,Y=Math.min(80,Math.max(1,Math.round(V("gY"))));let v=I,c=I;const val=[I],con=[I];
  for(let m=1;m<=Y*12;m++){v=v*(1+r)+M;c+=M;if(m%12===0){val.push(v);con.push(c)}}
  $("#gYy").textContent=Y;$("#gO").textContent=money(v,0);$("#gS").innerHTML=stat("Put in",money(c,0))+stat("Growth",money(v-c,0))+stat("Growth share",nf((v-c)/v*100,0)+"%");
  chart($("#gC"),{x:val.map((_,i)=>"Yr "+i),series:[{data:val,color:"var(--acc)"},{data:con,color:"var(--mute)",dash:1}],hatch:"cg",yf:v=>"$"+(v>=1e6?nf(v/1e6,1)+"m":nf(v/1e3,0)+"k")})}));

/* 11 Real return */
tool("real-return","Real return after inflation","Lab","Valuation & growth","Strip out inflation and tax to see what a return is really worth.",()=>`<div class="tool"><div class="inputs">${F("xN","Nominal return (%)",4.94)}${F("xI","Inflation (%)",3.3)}${F("xT","Tax on returns (%)",20)}${F("xY","Years",10)}</div>
 <div class="result"><small class="mute">Real return after tax, a year</small><div class="big" id="xO"></div><div class="stats" id="xS"></div><div class="chart" id="xC" style="min-height:260px"></div><p class="small mute">Defaults: the 10-year Treasury yield and US core PCE inflation on the record.</p></div></div>`,
 ()=>bind(["xN","xI","xT","xY"],()=>{const n=V("xN")/100,i=V("xI")/100,t=V("xT")/100,Y=Math.max(1,Math.round(V("xY"))),at=n*(1-t),real=(1+at)/(1+i)-1;
  $("#xO").textContent=nf(real*100,2)+"%";$("#xO").className="big "+cl(real);$("#xS").innerHTML=stat("Real, before tax",nf(((1+n)/(1+i)-1)*100,2)+"%")+stat("After tax, nominal",nf(at*100,2)+"%")+stat("$100 buys after "+Y+" yrs",money(100/Math.pow(1+i,Y),2))+stat("$100 grows to (real)",money(100*Math.pow(1+real,Y),2));
  chart($("#xC"),{x:Array.from({length:Y+1},(_,k)=>"Yr "+k),series:[{data:Array.from({length:Y+1},(_,k)=>100*Math.pow(1+real,k)),color:"var(--acc)"}],ref:100,yf:v=>"$"+nf(v,0)})}));

/* ===== Simulators ===== */
/* 12 Trading simulator */
tool("trading-simulator","Trading Simulator","Simulators","Market replays","Trade an unnamed market day by day. You see only the past; the future arrives one bar at a time.",()=>`<div class="game"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px"><button class="pri" id="tsPlay">Play</button><button id="tsStep">Next day</button><select id="tsSp" style="width:auto"><option value="400">Slow</option><option value="160" selected>Normal</option><option value="50">Fast</option></select><button id="tsNew">New market</button><span class="mute small" id="tsDay"></span></div>
 <div class="chart" id="tsC" style="min-height:340px"></div><div style="display:flex;gap:10px;flex-wrap:wrap;margin:14px 0"><button class="acc" id="tsB">Buy 100</button><button id="tsS" style="border-color:var(--dn);color:var(--dn)">Sell 100</button><button id="tsF">Flatten</button></div><div class="stats" id="tsO"></div><p class="small mute">Prices are simulated (random walk with changing volatility). Starting cash $100,000; trades fill at the close with a 0.05% cost.</p></div>`,
 ()=>{let P,d,cash,pos,timer=null,eq;const N=250;
  const nw=()=>{const r=rng(Date.now()%1e9),a=[100];let v=.012;for(let i=1;i<N;i++){v=Math.max(.004,Math.min(.05,v*(1+.15*gauss(r))));a.push(a[i-1]*Math.exp(.0002+v*gauss(r)))}P=a;d=40;cash=1e5;pos=0;eq=[];stop();draw()};
  const val=()=>cash+pos*P[d];const trade=q=>{if(d>=N-1)return;cash-=q*P[d]+Math.abs(q*P[d])*.0005;pos+=q;draw()};
  const draw=()=>{eq[d]=val();chart($("#tsC"),{x:P.slice(0,d+1).map((_,i)=>"Day "+i),series:[{data:P.slice(0,d+1),color:"var(--ink)"}],yf:v=>nf(v,2),endLabel:1});
   $("#tsDay").textContent=`Day ${d} of ${N-1}`;const pl=val()-1e5;$("#tsO").innerHTML=stat("Price",nf(P[d],2))+stat("Position",pos+" units")+stat("Cash",money(cash,0))+`<div><small>Profit / loss</small><b class="${cl(pl)}">${money(pl,0)}</b></div>`+stat("Buy and hold",nf((P[d]/P[40]-1)*100,1)+"%");
   if(d>=N-1){stop();$("#tsDay").textContent="Market closed. Final P/L "+money(pl,0)}};
  const step=()=>{if(d<N-1){d++;draw()}};const stop=()=>{clearInterval(timer);timer=null;$("#tsPlay").textContent="Play"};
  $("#tsPlay").onclick=()=>{if(timer)return stop();timer=setInterval(step,+$("#tsSp").value);$("#tsPlay").textContent="Pause"};
  $("#tsSp").onchange=()=>{if(timer){stop();$("#tsPlay").click()}};$("#tsStep").onclick=step;$("#tsNew").onclick=nw;$("#tsB").onclick=()=>trade(100);$("#tsS").onclick=()=>trade(-100);$("#tsF").onclick=()=>trade(-pos);
  window.__cleanup=()=>clearInterval(timer);nw()});

/* 13 Panic test */
const CRASHES={"2020: the Covid crash":{x:26,a:[[0,3386],[5,2237],[13,2971],[26,3386]],seed:3,unit:"week",note:"S&P 500 peak 19 Feb 2020, trough 23 Mar, back to the peak by mid-August."},
 "2007–09: the financial crisis":{x:26,a:[[0,1565],[17,677],[26,1115]],seed:5,unit:"month",note:"S&P 500 peak 9 Oct 2007, trough 9 Mar 2009, 1,115 at the end of 2009."}};
tool("panic-test","Panic Test","Simulators","Market replays","Live through a real crash one step at a time. Hold, or sell? Most people sell near the bottom.",()=>`<div class="game"><div class="chips" id="ptC">${Object.keys(CRASHES).map((k,i)=>`<button aria-pressed="${i===0}" data-k="${k}">${k.split(":")[0]}</button>`).join("")}</div><p class="mute" id="ptN">You have $10,000 in the market. The name of the episode stays hidden until the end.</p>
 <div class="chart" id="ptCh" style="min-height:320px"></div><div style="display:flex;gap:10px;flex-wrap:wrap;margin:14px 0"><button class="pri" id="ptH">Hold</button><button id="ptS" style="border-color:var(--dn);color:var(--dn)">Sell everything</button><button id="ptB">Buy back in</button></div><div class="stats" id="ptO"></div><p class="small mute">Recorded levels at peak, trough and end; the steps between are modelled.</p></div>`,
 ()=>{let k=Object.keys(CRASHES)[0],P,i,inv,cash,units,sold;
  const start=()=>{const c=CRASHES[k];P=bridge({x:Array(c.x+1),anch:c.a,vol:.035,seed:c.seed});i=1;cash=0;units=1e4/P[0];inv=true;sold=[];draw()};
  const v=()=>cash+units*P[i];
  const draw=()=>{const c=CRASHES[k];chart($("#ptCh"),{x:P.slice(0,i+1).map((_,j)=>c.unit+" "+j),series:[{data:P.slice(0,i+1).map((p,j)=>p),color:"var(--ink)"}],yf:x=>nf(x,0),endLabel:1});
   const end=i>=c.x;$("#ptO").innerHTML=stat("Your money",money(v(),0))+stat("You are",inv?"Invested":"In cash")+stat("Market from peak",nf((P[i]/P[0]-1)*100,1)+"%")+(end?stat("Buy and hold",money(1e4*P[i]/P[0],0)):"");
   $("#ptN").innerHTML=end?`<b>${esc(k)}.</b> ${esc(c.note)} ${sold.length?`You sold at ${c.unit} ${sold.join(", ")}.`:"You held throughout."}`:`${c.unit[0].toUpperCase()+c.unit.slice(1)} ${i} of ${c.x}. What do you do?`;
   $$("#ptH,#ptS,#ptB").forEach(b=>b.disabled=end)};
  const next=()=>{if(i<CRASHES[k].x){i++;draw()}};
  $("#ptH").onclick=next;$("#ptS").onclick=()=>{if(inv){cash=units*P[i];units=0;inv=false;sold.push(i)}next()};$("#ptB").onclick=()=>{if(!inv){units=cash/P[i];cash=0;inv=true}next()};
  $$("#ptC button").forEach(b=>b.onclick=()=>{$$("#ptC button").forEach(x=>x.setAttribute("aria-pressed",x===b));k=b.dataset.k;start()});start()});

/* 14 Name the crash */
tool("name-the-crash","Name the crash","Simulators","Market replays","A drawdown, a clue, four choices. How well do you know market history?",()=>`<div class="game"><div class="stats" id="ncS"></div><div class="chart" id="ncC" style="min-height:280px"></div><p id="ncQ" style="font:500 19px var(--ser);margin-top:12px"></p><div class="choices" id="ncA"></div><button id="ncN" class="pri" hidden>Next</button></div>`,
 ()=>{let score=0,n=0,order=[...BEARS].sort(()=>Math.random()-.5),cur;
  const ask=()=>{if(!order.length)order=[...BEARS].sort(()=>Math.random()-.5);cur=order.pop();const m=Math.max(4,cur.months+Math.round(cur.months*.6)),path=bridge({x:Array(m+1),anch:[[0,100],[cur.months,100+cur.dd],[m,100+cur.dd*.6]],vol:.03,seed:cur.months*13+7});
   chart($("#ncC"),{x:path.map((_,i)=>"month "+i),series:[{data:path,color:"var(--dn)"}],hatch:"nc",ref:100,yf:v=>nf(v-100,0)+"%"});
   $("#ncQ").textContent=`Down ${-cur.dd}% over ${cur.months} month${cur.months>1?"s":""}. Clue: ${cur.cause.split(";")[0].split(",")[0].toLowerCase()}…`;
   const opts=[cur,...BEARS.filter(b=>b!==cur).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5);
   $("#ncA").innerHTML=opts.map(o=>`<button data-n="${esc(o.n)}">${esc(o.n)} (${o.peak.slice(-4)})</button>`).join("");$("#ncN").hidden=true;
   $$("#ncA button").forEach(b=>b.onclick=()=>{n++;const ok=b.dataset.n===cur.n;if(ok)score++;$$("#ncA button").forEach(x=>{x.disabled=true;if(x.dataset.n===cur.n)x.classList.add("right");else if(x===b)x.classList.add("wrong")});
    $("#ncQ").textContent=`${ok?"Right.":"Not this time."} ${cur.n}, ${cur.peak} to ${cur.trough}: ${cur.cause}.`;$("#ncN").hidden=false;sc()})};
  const sc=()=>$("#ncS").innerHTML=stat("Score",score+" / "+n)+stat("Episodes",BEARS.length);$("#ncN").onclick=ask;sc();ask()});

/* 15 Your fund */
const STRATS=[["Equity long/short",8,10],["Global macro",7,9],["Credit",6,6],["Quant",9,12]];
tool("your-fund","Your fund","Simulators","Strategy games","Run a hedge fund for five years. Allocate, charge 2 and 20, and keep your investors.",()=>`<div class="tool"><div class="inputs">${STRATS.map((s,i)=>`<div class="field"><label for="yf${i}">${s[0]} <span id="yfl${i}"></span></label><input id="yf${i}" type="range" min="0" max="100" value="25" style="padding:0"></div>`).join("")}${F("yfL","Leverage (×)",1.5,'min="1" max="5" step="0.5"')}<button class="pri" id="yfGo" style="width:100%">Run five years</button><p class="small mute" style="margin-top:10px">Assumed gross return/volatility before leverage: ${STRATS.map(s=>s[0]+" "+s[1]+"%/"+s[2]+"%").join("; ")}. Strategy correlations 0.3. Investors redeem 25% after a losing year and add 20% after a year above 10%.</p></div>
 <div class="result"><div class="stats" id="yfS"></div><div class="chart" id="yfC" style="min-height:300px"></div><div id="yfY"></div></div></div>`,
 ()=>{const lab=()=>{const w=STRATS.map((_,i)=>V("yf"+i)),t=w.reduce((a,b)=>a+b,0)||1;STRATS.forEach((_,i)=>$("#yfl"+i).textContent=nf(w[i]/t*100,0)+"%");return w.map(x=>x/t)};bind(STRATS.map((_,i)=>"yf"+i),lab);
  const run=()=>{const w=lab(),L=Math.max(1,Math.min(5,V("yfL"))),r=rng(Date.now()%1e9);let aum=100,nav=100,hwm=100;const A=[100],rows=[];
   for(let y=1;y<=5;y++){const common=gauss(r);let g=0;STRATS.forEach((s,i)=>{g+=w[i]*(s[1]/100+s[2]/100*(Math.sqrt(.3)*common+Math.sqrt(.7)*gauss(r)))});g=g*L-(L-1)*.045;
    const gross=nav*(1+g),mgmt=nav*.02,perf=Math.max(0,gross-mgmt-hwm)*.2,newNav=gross-mgmt-perf,net=newNav/nav-1;hwm=Math.max(hwm,newNav);nav=newNav;
    const fees=aum*(mgmt+perf)/(gross/(1+g));aum=aum*(1+net);const flow=net<0?-.25:net>.10?.2:0;aum*=1+flow;A.push(aum);rows.push([y,net,flow,fees])}
   const nets=rows.map(r=>r[1]),m=nets.reduce((a,b)=>a+b,0)/5,sd=Math.sqrt(nets.reduce((a,b)=>a+(b-m)**2,0)/4);
   $("#yfS").innerHTML=stat("Assets under management",money(aum,0)+"m")+stat("Investor return, a year",nf((Math.pow(nav/100,1/5)-1)*100,1)+"%")+stat("Sharpe (vs 4%)",nf((m-.04)/(sd||1),2))+stat("Verdict",aum>150?"Investors love you":aum>90?"Still in business":"Winding down");
   chart($("#yfC"),{x:A.map((_,i)=>"Yr "+i),series:[{data:A,color:"var(--acc)"}],hatch:"yf",ref:100,yf:v=>"$"+nf(v,0)+"m"});
   $("#yfY").innerHTML=`<table><thead><tr><th>Year</th><th class="n">Net return</th><th class="n">Flows</th><th class="n">Fees earned</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td class="n ${cl(r[1])}">${sg(r[1]*100,1)}</td><td class="n ${cl(r[2])}">${r[2]?sg(r[2]*100,0):"—"}</td><td class="n">${money(r[3],1)}m</td></tr>`).join("")}</tbody></table>`};
  $("#yfGo").onclick=run;run()});

/* 16 Guess the Fed */
const FEDQ=[
 {d:"December 2015",ctx:"Rates have been near zero for seven years. Unemployment is down to 5%; inflation is still under 2% but the committee says the recovery is durable.",a:"Hike 25",n:"Raised to 0.25–0.50%, the first increase since 2006."},
 {d:"December 2018",ctx:"The Fed has hiked three times this year. Stocks are falling hard, the president is criticising the Fed, but unemployment is under 4%.",a:"Hike 25",n:"Raised to 2.25–2.50%. Markets fell further; the Fed paused in January."},
 {d:"July 2019",ctx:"Trade-war worries, slowing global growth and below-target inflation. The economy is still growing and unemployment is near a 50-year low.",a:"Cut 25",n:"Cut to 2.00–2.25%, the first cut since 2008, called 'insurance'."},
 {d:"15 March 2020 (Sunday)",ctx:"A pandemic is shutting down the economy. Markets are in free fall and funding markets are seizing up.",a:"Cut 50 or more",n:"Emergency cut of a full point to 0–0.25%, plus asset purchases."},
 {d:"March 2022",ctx:"Inflation is near 8%, unemployment under 4%, war in Ukraine has just pushed up commodity prices. Rates are still at zero.",a:"Hike 25",n:"Raised to 0.25–0.50%, the start of the fastest hiking cycle in 40 years."},
 {d:"June 2022",ctx:"May's inflation print came in at 8.6%, a 40-year high, days before the meeting. Markets expected a half-point.",a:"Hike 50 or more",n:"Raised 75 bp to 1.50–1.75%, the largest move since 1994."},
 {d:"July 2023",ctx:"Inflation is falling from its peak but core inflation is sticky. The Fed paused in June after ten straight hikes.",a:"Hike 25",n:"Raised to 5.25–5.50%: the last hike of the cycle."},
 {d:"September 2024",ctx:"Inflation is close to target and unemployment has risen to about 4.2%. The Fed has held at 5.25–5.50% for a year.",a:"Cut 50 or more",n:"Cut 50 bp to 4.75–5.00%, a bigger first step than many expected."},
 {d:"September 2026",ctx:"Inflation has turned back up, driven by energy, and is well above target. Payroll growth is slowing.",a:"Hike 25",n:"Raised a quarter-point, followed by a hold in October with two dissents for another hike."}];
tool("guess-the-fed","Guess the Fed","Simulators","Strategy games","Read the room as the committee did, then see what it actually decided.",()=>`<div class="game"><div class="stats" id="gfS"></div><span class="tag" id="gfD"></span><p id="gfQ" style="font:500 21px/1.4 var(--ser);margin:12px 0"></p><div class="choices" id="gfA"></div><p id="gfR"></p><button class="pri" id="gfN" hidden>Next meeting</button></div>`,
 ()=>{let k=0,s=0,n=0;const ask=()=>{const q=FEDQ[k%FEDQ.length];$("#gfD").textContent=q.d;$("#gfQ").textContent=q.ctx;$("#gfR").textContent="";$("#gfN").hidden=true;
  $("#gfA").innerHTML=["Cut 50 or more","Cut 25","Hold","Hike 25","Hike 50 or more"].map(o=>`<button data-o="${o}">${o}</button>`).join("");
  $$("#gfA button").forEach(b=>b.onclick=()=>{n++;const ok=b.dataset.o===q.a;if(ok)s++;$$("#gfA button").forEach(x=>{x.disabled=true;if(x.dataset.o===q.a)x.classList.add("right");else if(x===b)x.classList.add("wrong")});$("#gfR").textContent=(ok?"Right. ":"The Fed chose: "+q.a+". ")+q.n;$("#gfN").hidden=false;$("#gfS").innerHTML=stat("Score",s+" / "+n)})};
  $("#gfN").onclick=()=>{k++;ask()};$("#gfS").innerHTML=stat("Score","0 / 0")+stat("Meetings",FEDQ.length);ask()});

/* 17 Portfolio Builder */
const PB=[["Stocks",7,16],["Bonds",4.5,6.5],["Gold",4,15],["Cash",3.5,.5]];
tool("portfolio-builder","Portfolio Builder","Simulators","Strategy games","Pick a mix and run a thousand futures. See the range, not just the average.",()=>`<div class="tool"><div class="inputs">${PB.map((a,i)=>`<div class="field"><label for="pb${i}">${a[0]} <span id="pbl${i}"></span></label><input id="pb${i}" type="range" min="0" max="100" value="${[60,30,5,5][i]}" style="padding:0"></div>`).join("")}${F("pbA","Starting amount ($)",10000)}${F("pbY","Years",20)}<button class="pri" id="pbGo" style="width:100%">Run 1,000 futures</button><p class="small mute" style="margin-top:10px">Assumptions: ${PB.map(a=>a[0].toLowerCase()+" "+a[1]+"%/"+a[2]+"%").join(", ")}; stock–bond correlation 0. Illustrative, not a forecast.</p></div>
 <div class="result"><div class="stats" id="pbS"></div><div class="chart" id="pbC" style="min-height:320px"></div><div class="legend"><span><i style="background:var(--acc)"></i>Median</span><span><i style="background:var(--mute)"></i>10th and 90th percentile</span></div></div></div>`,
 ()=>{const w=()=>{const x=PB.map((_,i)=>V("pb"+i)),t=x.reduce((a,b)=>a+b,0)||1;PB.forEach((_,i)=>$("#pbl"+i).textContent=nf(x[i]/t*100,0)+"%");return x.map(v=>v/t)};bind(PB.map((_,i)=>"pb"+i),w);
  const run=()=>{const W=w(),A=V("pbA"),Y=Math.max(1,Math.min(50,Math.round(V("pbY")))),r=rng(42),paths=[],worst=[],dds=[];
   for(let s=0;s<1000;s++){let v=A,pk=A,dd=0,wy=1;const p=[A];for(let y=0;y<Y;y++){let g=0;PB.forEach((a,i)=>g+=W[i]*(a[1]/100+a[2]/100*gauss(r)));v*=1+g;wy=Math.min(wy,g);pk=Math.max(pk,v);dd=Math.min(dd,v/pk-1);p.push(v)}paths.push(p);worst.push(wy);dds.push(dd)}
   const pc=(arr,q)=>{const a=[...arr].sort((x,y)=>x-y);return a[Math.floor(q*(a.length-1))]};const P=q=>Array.from({length:Y+1},(_,y)=>pc(paths.map(p=>p[y]),q));
   const fin=paths.map(p=>p[Y]);$("#pbS").innerHTML=stat("Median outcome",money(pc(fin,.5),0))+stat("Bad case (10th pct)",money(pc(fin,.1),0))+stat("Good case (90th pct)",money(pc(fin,.9),0))+stat("Chance of ending below start",nf(fin.filter(v=>v<A).length/10,0)+"%")+stat("Typical worst drawdown",nf(pc(dds,.5)*100,0)+"%")+stat("Typical worst year",nf(pc(worst,.5)*100,0)+"%");
   chart($("#pbC"),{x:Array.from({length:Y+1},(_,i)=>"Yr "+i),series:[{data:P(.5),color:"var(--acc)"},{data:P(.1),color:"var(--mute)",dash:1},{data:P(.9),color:"var(--mute)",dash:1}],yf:v=>"$"+(v>=1e6?nf(v/1e6,1)+"m":nf(v/1e3,0)+"k")})};$("#pbGo").onclick=run;run()});

/* 18 Recession call */
const RECQ=[
 {d:"Late 2000",ctx:"The yield curve inverted earlier in the year. The dot-com bubble is deflating and the Fed has hiked to 6.5%. Unemployment is about 4%.",a:true,n:"Yes. A recession began in March 2001."},
 {d:"Autumn 1998",ctx:"Russia has defaulted, LTCM has collapsed and the curve briefly inverted. Unemployment is about 4.5%.",a:false,n:"No. The Fed cut three times and the expansion ran on to 2001."},
 {d:"Late 2006",ctx:"The curve has been inverted for months. House prices have stopped rising. Unemployment is about 4.5% and stocks are near records.",a:true,n:"Yes. A recession began in December 2007."},
 {d:"Summer 2019",ctx:"The 3-month to 10-year spread has inverted. Trade war, slowing manufacturing, unemployment 3.7%.",a:true,n:"Yes, in February 2020, though the trigger was a pandemic no indicator predicted."},
 {d:"Autumn 2022",ctx:"The curve is the most inverted since the early 1980s, inflation near 8%, the Fed hiking 75 bp at a time. Unemployment 3.7%.",a:false,n:"No. The most widely predicted recession that never came."},
 {d:"Summer 2011",ctx:"US credit rating downgraded, euro-area debt crisis, stocks down nearly 20%. The curve is steep, not inverted.",a:false,n:"No. Growth stayed slow but positive."}];
tool("recession-call","Recession call","Simulators","Strategy games","Given what forecasters saw, would a recession start within about a year?",()=>`<div class="game"><div class="stats" id="rcS2"></div><span class="tag" id="rcD"></span><p id="rcQ" style="font:500 21px/1.4 var(--ser);margin:12px 0"></p><div class="choices" id="rcA"><button data-v="1">Recession within a year</button><button data-v="0">No recession</button></div><p id="rcR"></p><button class="pri" id="rcN" hidden>Next</button>
 <div class="card" style="margin-top:20px"><h3>And now, ${ASOF_SHORT}?</h3><p class="mute" style="margin:0">${RW.map(r=>esc(r[0])+": "+esc(r[1])).join(" · ")}. The record will tell. See <a href="#recession-watch">Recession watch</a>.</p></div></div>`,
 ()=>{let k=0,s=0,n=0;const ask=()=>{const q=RECQ[k%RECQ.length];$("#rcD").textContent=q.d;$("#rcQ").textContent=q.ctx;$("#rcR").textContent="";$("#rcN").hidden=true;$$("#rcA button").forEach(b=>{b.disabled=false;b.className=""})};
  $$("#rcA button").forEach(b=>b.onclick=()=>{const q=RECQ[k%RECQ.length],ok=(b.dataset.v==="1")===q.a;n++;if(ok)s++;$$("#rcA button").forEach(x=>{x.disabled=true;if((x.dataset.v==="1")===q.a)x.classList.add("right");else x.classList.add("wrong")});$("#rcR").textContent=(ok?"Right. ":"Not this time. ")+q.n;$("#rcN").hidden=false;$("#rcS2").innerHTML=stat("Score",s+" / "+n)});
  $("#rcN").onclick=()=>{k++;ask()};$("#rcS2").innerHTML=stat("Score","0 / 0");ask()});

/* 19 Higher or lower */
tool("higher-or-lower","Higher or lower","Simulators","Strategy games","Was the S&P 500's next year better or worse? Keep the streak alive.",()=>`<div class="game" style="text-align:center"><div class="stats" id="hlS" style="text-align:left"></div><p class="mute" id="hlY"></p><div class="big" id="hlV"></div><p style="font:500 20px var(--ser);margin:16px 0" id="hlQ"></p><div style="display:flex;gap:12px;justify-content:center"><button class="acc" id="hlH">Higher</button><button id="hlL" style="border-color:var(--dn);color:var(--dn)">Lower</button></div><p id="hlR" style="margin-top:14px"></p><p class="small mute">S&amp;P 500 total returns, 2008–2024.</p></div>`,
 ()=>{const Y=Object.keys(SPX_TR).map(Number);let i,streak=0,best=store.get("hl",0);const nw=()=>{i=Math.floor(Math.random()*(Y.length-1));show()};
  const show=()=>{$("#hlY").textContent=Y[i];$("#hlV").textContent=sg(SPX_TR[Y[i]],1);$("#hlV").className="big "+cl(SPX_TR[Y[i]]);$("#hlQ").textContent=`Was ${Y[i]+1} higher or lower?`;$("#hlS").innerHTML=stat("Streak",streak)+stat("Best",best)};
  const g=up=>{const a=SPX_TR[Y[i]],b=SPX_TR[Y[i]+1],ok=up?b>a:b<a;$("#hlR").innerHTML=`${Y[i]+1}: <b class="${cl(b)}">${sg(b,1)}</b>. ${ok?"Right.":"Streak over."}`;
   if(ok){streak++;best=Math.max(best,streak);store.set("hl",best);if(i+1<Y.length-1)i++;else i=0;show()}else{streak=0;nw()}};
  $("#hlH").onclick=()=>g(true);$("#hlL").onclick=()=>g(false);nw()});

/* 20 Lump sum or drip */
tool("lump-sum-or-drip","Lump sum or drip","Simulators","Strategy games","Invest it all now, or a slice each month? Run it a thousand times.",()=>`<div class="tool"><div class="inputs">${F("lsA","Amount ($)",12000)}${F("lsM","Months to drip in",12)}${F("lsR","Expected return a year (%)",7)}${F("lsV","Volatility a year (%)",16)}${F("lsC","Cash rate while waiting (%)",4)}<button class="pri" id="lsGo" style="width:100%">Run 1,000 times</button></div>
 <div class="result"><small class="mute">Lump sum wins</small><div class="big" id="lsO"></div><div class="stats" id="lsS"></div><h3>Lump sum minus drip, after the drip period</h3><div class="chart" id="lsC2" style="min-height:260px"></div></div></div>`,
 ()=>{const run=()=>{const A=V("lsA"),M=Math.max(1,Math.round(V("lsM"))),mu=V("lsR")/100/12,s=V("lsV")/100/Math.sqrt(12),c=V("lsC")/100/12,r=rng(9),d=[];
  for(let k=0;k<1000;k++){let L=A,D=0,cash=A;for(let m=0;m<M;m++){const g=Math.exp(mu-s*s/2+s*gauss(r))-1;const add=A/M;cash-=add;D=(D+add)*(1+g);cash*=1+c;L*=1+g}d.push(L-(D+cash))}
  const win=d.filter(x=>x>0).length/10,srt=[...d].sort((a,b)=>a-b);$("#lsO").textContent=nf(win,0)+"% of the time";
  $("#lsS").innerHTML=stat("Median gain from lump sum",money(srt[500],0))+stat("Worst 10% of cases",money(srt[100],0))+stat("Best 10% of cases",money(srt[900],0));
  const lo=srt[20],hi=srt[980],B=16,bins=Array(B).fill(0),lab=[];for(const x of d){const b=Math.min(B-1,Math.max(0,Math.floor((x-lo)/(hi-lo)*B)));bins[b]++}for(let b=0;b<B;b++)lab.push("$"+nf((lo+(b+.5)*(hi-lo)/B)/1000,1)+"k");
  chart($("#lsC2"),{kind:"bar",x:lab,series:[{data:bins,colorFn:(v,i)=>lo+(i+.5)*(hi-lo)/B>=0?"var(--up)":"var(--dn)"}],yf:v=>nf(v,0)})};$("#lsGo").onclick=run;run()});

/* ===== Tools hub, Lab, Simulators ===== */
const toolCard=t=>`<a href="#t-${t.slug}"><div class="card"><span class="tag">${t.cat}</span><h3>${esc(t.name)}</h3><p class="small mute" style="margin:0">${esc(t.desc)}</p></div></a>`;
route("tools",{title:"Tools",html:()=>head({t:"Tools",d:"Twenty tools that run in your browser: eleven calculators and nine simulators."})+`<div class="band"><div class="wrap" id="hm"></div><div class="wrap" style="margin-top:28px"><h2 id="lab-list">Lab</h2><div class="toolgrid">${TOOLS.filter(t=>t.group==="Lab").map(toolCard).join("")}</div><h2 style="margin-top:36px">Simulators</h2><div class="toolgrid">${TOOLS.filter(t=>t.group==="Simulators").map(toolCard).join("")}</div></div></div>`,
 init(){const cats=[...new Set(TOOLS.map(t=>t.cat))];hubMap($("#hm"),"tools",{t:"Tools",href:"tools",d:"Lab: options, bonds, risk, valuation. Simulators: replays and strategy games."},cats.map(c=>({t:c,href:TOOLS.find(t=>t.cat===c).group==="Lab"?"lab":"simulators",links:TOOLS.filter(t=>t.cat===c).map(t=>[t.name,"t-"+t.slug])})))}});
route("lab",{title:"Lab",top:"tools",html:()=>head({t:"Lab",hub:["Tools","tools"],d:"Eleven calculators for options, bonds, risk and portfolio, and valuation and growth."})+`<div class="band"><div class="wrap"><div class="toolgrid">${TOOLS.filter(t=>t.group==="Lab").map(toolCard).join("")}</div></div></div>`});
route("simulators",{title:"Simulators",top:"tools",html:()=>head({t:"Simulators",hub:["Tools","tools"],d:"Nine market replays and strategy games."})+`<div class="band"><div class="wrap"><div class="toolgrid">${TOOLS.filter(t=>t.group==="Simulators").map(toolCard).join("")}</div></div></div>`});
