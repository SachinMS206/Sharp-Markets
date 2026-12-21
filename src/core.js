/* ===== helpers ===== */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nf=(v,d=2)=>v==null||!isFinite(v)?"—":Number(v).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const sg=(v,d=2,suf="%")=>v==null||!isFinite(v)?"—":(v>0?"+":v<0?"−":"")+nf(Math.abs(v),d)+suf;
const cl=v=>v==null?"":v>0?"up":v<0?"dn":"";
const store={get(k,d){try{const v=localStorage.getItem("daybook:"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem("daybook:"+k,JSON.stringify(v))}catch(e){}}};
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gauss(r){let u=0;while(!u)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*r())}
/* Brownian bridge (in logs) through recorded anchors */
function bridge(p){const n=p.x.length,r=rng(p.seed),out=new Array(n);
 for(let k=0;k<p.anch.length-1;k++){const[i0,v0]=p.anch[k],[i1,v1]=p.anch[k+1],m=i1-i0,w=[0];
  for(let j=1;j<=m;j++)w.push(w[j-1]+gauss(r)*p.vol);
  for(let j=0;j<=m;j++){const t=j/m;out[i0+j]=Math.exp(Math.log(v0)*(1-t)+Math.log(v1)*t+(w[j]-t*w[m]))}}
 return out}
const SERIES={};for(const k in PATHS)SERIES[k]=bridge(PATHS[k]);
const instById=id=>INST.find(i=>i.id===id);
function fmtInst(i,v=i.last){if(v==null)return"—";const s=nf(v,i.dp);return i.unit==="%"?s+"%":i.unit==="$"?"$"+s:s}
function srcLink(k){const s=SOURCES[k];return s?`<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`:""}

/* ===== charts ===== */
const OBS=[];
function observe(el,fn){const ro=new ResizeObserver(()=>fn());ro.observe(el);OBS.push(ro);fn()}
function nice(lo,hi,n=5){const sp=(hi-lo)/n,p=Math.pow(10,Math.floor(Math.log10(sp))),m=sp/p,st=(m<1.5?1:m<3?2:m<7?5:10)*p,out=[];
 for(let v=Math.ceil(lo/st)*st;v<=hi+1e-9;v+=st)out.push(+v.toFixed(10));return out}
/* line / bar chart. o={x,series:[{name,data,color,dash,fill}],yf,hatch,marks,zero,kind,minY,maxY,ref} */
function chart(el,o){el.classList.add("chart");el.innerHTML='<svg role="img"></svg><div class="tip"></div>';el.firstChild.setAttribute("aria-label",(o.label||(o.series||[]).map(q=>q.name).filter(Boolean).join(", ")||"Data")+" chart");const s=el.firstChild,tip=el.lastChild;
 if(o.label)s.setAttribute("aria-label",o.label);
 const yf=o.yf||(v=>nf(v,2));let geo=null;
 const draw=()=>{const W=el.clientWidth,H=el.clientHeight;if(!W||!H)return;const sm=W<520,n=o.x.length;
  const P={l:sm?44:62,r:sm?8:16,t:12,b:sm?26:32};
  const all=o.series.flatMap(q=>q.data).filter(v=>v!=null&&isFinite(v));
  let lo=o.minY??Math.min(...all),hi=o.maxY??Math.max(...all);if(o.zero||o.kind==="bar"){lo=Math.min(lo,0);hi=Math.max(hi,0)}
  if(o.ref!=null){lo=Math.min(lo,o.ref);hi=Math.max(hi,o.ref)}
  const pad=(hi-lo)*.08||Math.abs(hi)*.05||1;if(o.minY==null)lo-=pad;if(o.maxY==null)hi+=pad;
  const bw=o.kind==="bar"?(W-P.l-P.r)/n:0;
  const X=i=>o.kind==="bar"?P.l+bw*(i+.5):P.l+(n<2?0:i*(W-P.l-P.r)/(n-1)),Y=v=>P.t+(hi-v)*(H-P.t-P.b)/(hi-lo);
  let h="";
  if(o.hatch)h+=`<defs><pattern id="ht${o.hatch}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" stroke-width="1.1" opacity=".55"/></pattern></defs>`;
  for(const t of nice(lo,hi,sm?3:5)){const y=Y(t);h+=`<line x1="${P.l}" x2="${W-P.r}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${P.l-8}" y="${y+4}" text-anchor="end">${esc(yf(t))}</text>`}
  if(o.ref!=null)h+=`<line x1="${P.l}" x2="${W-P.r}" y1="${Y(o.ref)}" y2="${Y(o.ref)}" stroke="var(--ink)" stroke-dasharray="3 3"/>`;
  const step=Math.max(1,Math.ceil(n/(sm?3:6)));
  for(let i=0;i<n;i+=step)h+=`<text x="${X(i)}" y="${H-8}" text-anchor="${i===0&&o.kind!=="bar"?"start":"middle"}">${esc(o.x[i])}</text>`;
  o.series.forEach((q,si)=>{const c=q.color||"var(--ink)";
   if(o.kind==="bar"){q.data.forEach((v,i)=>{if(v==null)return;const y0=Y(0),y=Y(v);h+=`<rect x="${X(i)-bw*.36}" width="${bw*.72}" y="${Math.min(y,y0)}" height="${Math.max(1,Math.abs(y0-y))}" fill="${q.colorFn?q.colorFn(v,i):c}" rx="2"/>`});return}
   let d="";q.data.forEach((v,i)=>{if(v==null)return;d+=(d?"L":"M")+X(i).toFixed(1)+" "+Y(v).toFixed(1)});
   if(o.hatch&&si===0){const fi=q.data.findIndex(v=>v!=null);h+=`<path d="${d}L${X(n-1)} ${H-P.b}L${X(fi)} ${H-P.b}Z" fill="url(#ht${o.hatch})" style="color:${c}"/>`}
   h+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="${o.hatch&&si===0?2.6:2}" ${q.dash?'stroke-dasharray="5 4"':""} stroke-linejoin="round"/>`;
   if(o.marks&&si===0)for(const i of o.marks){if(q.data[i]==null)continue;h+=`<circle cx="${X(i)}" cy="${Y(q.data[i])}" r="4.2" fill="var(--bg)" stroke="${c}" stroke-width="2"/>`}
   if(o.endLabel&&si===0){const i=n-1;h+=`<circle cx="${X(i)}" cy="${Y(q.data[i])}" r="4.5" fill="${c}"/>`}
  });
  h+=`<line class="hv" y1="${P.t}" y2="${H-P.b}" stroke="var(--mute)" stroke-dasharray="2 3" visibility="hidden"/>`;
  s.innerHTML=h;geo={X,n,P,W}};
 observe(el,draw);
 el.onpointermove=e=>{if(!geo)return;const r=el.getBoundingClientRect(),x=e.clientX-r.left;let i;
  if(o.kind==="bar")i=Math.floor((x-geo.P.l)/((geo.W-geo.P.l-geo.P.r)/geo.n));else i=Math.round((x-geo.P.l)/((geo.W-geo.P.l-geo.P.r)/Math.max(1,geo.n-1)));
  if(i<0||i>=geo.n){el.onpointerleave();return}
  const ln=s.querySelector(".hv");ln.setAttribute("x1",geo.X(i));ln.setAttribute("x2",geo.X(i));ln.setAttribute("visibility","visible");
  tip.style.display="block";tip.style.left=Math.min(Math.max(geo.X(i),70),geo.W-70)+"px";tip.style.top=(e.clientY-r.top)+"px";
  tip.textContent=o.x[i]+"  "+o.series.map(q=>(o.series.length>1?q.name+" ":"")+(q.data[i]==null?"—":yf(q.data[i]))).join("  ·  ")+(o.marks&&o.marks.includes(i)?"  (recorded)":"")};
 el.onpointerleave=()=>{tip.style.display="none";const ln=s.querySelector(".hv");if(ln)ln.setAttribute("visibility","hidden")};
}
/* xy chart: o={series:[{pts,color,dots,name,w}],xf,yf,xl,yl,points:[{x,y,label,color}]} */
function xy(el,o){el.classList.add("chart");el.innerHTML="<svg></svg>";const s=el.firstChild;
 const draw=()=>{const W=el.clientWidth,H=el.clientHeight;if(!W||!H)return;const sm=W<520,P={l:sm?46:62,r:14,t:12,b:sm?40:44};
  const xs=o.series.flatMap(q=>q.pts.map(p=>p[0])).concat((o.points||[]).map(p=>p.x)),ys=o.series.flatMap(q=>q.pts.map(p=>p[1])).concat((o.points||[]).map(p=>p.y));
  let x0=o.x0??Math.min(...xs),x1=Math.max(...xs),y0=o.y0??Math.min(...ys),y1=Math.max(...ys);const px=(x1-x0)*.06||1,py=(y1-y0)*.08||1;if(o.x0==null)x0-=px;x1+=px;if(o.y0==null)y0-=py;y1+=py;
  const X=v=>P.l+(v-x0)*(W-P.l-P.r)/(x1-x0),Y=v=>P.t+(y1-v)*(H-P.t-P.b)/(y1-y0);let h="";
  for(const t of nice(y0,y1,sm?3:5))h+=`<line x1="${P.l}" x2="${W-P.r}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--line)"/><text x="${P.l-8}" y="${Y(t)+4}" text-anchor="end">${esc((o.yf||nf)(t))}</text>`;
  for(const t of nice(x0,x1,sm?3:6))h+=`<text x="${X(t)}" y="${H-P.b+18}" text-anchor="middle">${esc((o.xf||nf)(t))}</text>`;
  if(o.xl)h+=`<text x="${(W+P.l)/2}" y="${H-4}" text-anchor="middle">${esc(o.xl)}</text>`;
  if(o.zeroY&&y0<0&&y1>0)h+=`<line x1="${P.l}" x2="${W-P.r}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--ink)"/>`;
  for(const q of o.series){if(q.dots){for(const p of q.pts)h+=`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${q.r||2.6}" fill="${q.color}" opacity="${q.op||.6}"/>`}
   else h+=`<path d="${q.pts.map((p,i)=>(i?"L":"M")+X(p[0]).toFixed(1)+" "+Y(p[1]).toFixed(1)).join("")}" fill="none" stroke="${q.color}" stroke-width="${q.w||2.2}" ${q.dash?'stroke-dasharray="5 4"':""}/>`}
  for(const p of o.points||[])h+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="6" fill="${p.color||"var(--acc)"}" stroke="var(--bg)" stroke-width="2"/><text x="${X(p.x)+(X(p.x)>W-140?-10:10)}" y="${Y(p.y)-10}" text-anchor="${X(p.x)>W-140?"end":"start"}" style="fill:var(--ink);font-weight:600">${esc(p.label)}</text>`;
  s.innerHTML=h};observe(el,draw)}
function spark(data,color="currentColor",w=120,h=32){const lo=Math.min(...data),hi=Math.max(...data),n=data.length;
 return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${data.map((v,i)=>(i?"L":"M")+(i*w/(n-1)).toFixed(1)+" "+(h-2-(v-lo)/(hi-lo||1)*(h-4)).toFixed(1)).join("")}" fill="none" stroke="${color}" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`}
const heatC=(v,scale=3)=>{if(v==null)return"#77777a";const t=Math.min(1,Math.abs(v)/scale);return v>=0?`rgb(${Math.round(36-18*t)},${Math.round(116-4*t)},${Math.round(70-12*t)})`:`rgb(${Math.round(150+60*t)},${Math.round(60-25*t)},${Math.round(64-20*t)})`};

/* ===== dot-matrix Earth ===== */
let LANDPATH=null;
function landPath(){if(LANDPATH)return LANDPATH;const bin=atob(LAND.b64);let d="",k=0;
 for(let r=0;r<LAND.rows;r++)for(let c=0;c<LAND.cols;c++,k++){if(bin.charCodeAt(k>>3)>>(7-(k&7))&1)d+=`M${c*2+1} ${r*2+1}h0`}
 return LANDPATH=d}
const geoX=lon=>(lon+180),geoY=lat=>(83-lat)+1;
/* markers: [{lat,lon,label,color,size,id}] */
function earth(markers=[],opts={}){const H=(LAND.rows*2+2);
 return `<svg class="earth" viewBox="0 0 360 ${H}" width="100%" role="img" aria-label="${esc(opts.label||"Map of the world")}" style="display:block">
 <path d="${landPath()}" stroke="var(--mute)" stroke-opacity=".45" stroke-width="1.15" stroke-linecap="round"/>
 ${markers.map(m=>`<g ${m.id?`data-id="${esc(m.id)}" style="cursor:pointer"`:""}><circle cx="${geoX(m.lon)}" cy="${geoY(m.lat)}" r="${m.size||2.6}" fill="${m.color||"var(--acc)"}" stroke="var(--bg)" stroke-width=".7"><title>${esc(m.label)}</title></circle>${m.text?`<text x="${geoX(m.lon)+(m.left?-4:4)}" y="${geoY(m.lat)+1.6}" text-anchor="${m.left?"end":"start"}" style="font:600 4.4px var(--sans);fill:var(--ink);paint-order:stroke;stroke:var(--bg);stroke-width:1.2">${esc(m.text)}</text>`:""}</g>`).join("")}</svg>`}

/* ===== hub index: each section as a card with its contents ===== */
function hubMap(el,key,root,nodes){el.innerHTML=`<div class="desk">${nodes.map((nd,i)=>`<div class="card deskc"><span class="num">${String(i+1).padStart(2,"0")}</span><h3><a href="#${nd.href}">${esc(nd.t)}</a></h3>${nd.d?`<p class="small mute">${esc(nd.d)}</p>`:""}<ul>${nd.links.map(l=>`<li><a href="#${l[1]}">${esc(l[0])}</a></li>`).join("")}</ul></div>`).join("")}</div>`}

/* ===== page scaffolding ===== */
const ROUTES={},SECMAP={};
function route(name,o){ROUTES[name]=o;(o.secs||[]).forEach(s=>SECMAP[s]=name)}
function head(o){return `<div class="band phead"><div class="wrap"><div class="crumbs"><a href="#home">${SITE.name}</a>${o.hub?` / <a href="#${o.hub[1]}">${esc(o.hub[0])}</a>`:""}</div><h1>${esc(o.t)}</h1>${o.d?`<p class="lede">${esc(o.d)}</p>`:""}${o.nav?`<nav class="secnav" aria-label="On this page">${o.nav.map(n=>`<a href="#${n[1]}">${esc(n[0])}</a>`).join("")}</nav>`:""}</div></div>`}
const asofLine=(extra="")=>`<p class="note">Last recorded close: ${ASOF_NOW}.${extra?" "+extra:""}</p>`;
let MODELLED="Circles are recorded closes; the path between them is modelled.";

const NAV=[["Markets","markets"],["Credit","credit"],["Research","research"],["Trade ideas","ideas"],["Signals","signals"],["Tools","tools"],["Crypto","crypto"]];
const LOGO=`<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="var(--ink)"/><path d="M7 24 L13 9 L16 16 L19 12 L25 24" fill="none" stroke="var(--bg)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M7 27.5h18" stroke="var(--bg)" stroke-width="1.2" opacity=".6"/></svg>`;
function shell(){
 const tape=INST.filter(i=>i.last!=null).map(i=>`<span><b>${esc(i.name.replace(/ \(.+\)/,""))}</b><span data-q="${i.id}" data-f="last">${fmtInst(i)}</span><em class="${cl(i.day??i.mon)}" style="font-style:normal">${i.day!=null?sg(i.day):i.mon!=null?sg(i.mon)+" "+MONTH_LABEL:""}</em></span>`).join("");
 document.body.insertAdjacentHTML("afterbegin",`<a class="skip" href="#main" id="skiplink">Skip to content</a>
 <header class="top"><div class="mast" style="position:relative"><a class="logo" href="#home">${LOGO}${SITE.name}</a>
 <button class="menu sm" aria-expanded="false" aria-controls="mainnav">Menu</button>
 <nav class="main" id="mainnav" aria-label="Main">${NAV.map(n=>`<a href="#${n[1]}">${n[0]}</a>`).join("")}<a class="cta" href="#contact">Contact us</a></nav></div>
 <div class="tape" aria-label="Closing levels"><div class="run">${tape}${tape}</div></div></header><main id="main" tabindex="-1"></main>
 <footer class="foot band"><div class="wrap"><div class="fcols">
 <div><a class="logo" href="#home">${LOGO}${SITE.name}</a><p class="mute small" style="margin-top:10px">Live markets, real hedge-fund signals and plain-English research, built for people who want to understand the market.</p><a class="btn" href="#contact">Contact us</a></div>
 <div><h2 class="fh">Markets</h2><a href="#markets">All markets</a><a href="#live-markets">Live Markets</a><a href="#fed-rates">Fed &amp; Rates</a><a href="#curve-lab">Curve lab</a><a href="#credit">Credit</a><a href="#cds-monitor">Credit monitor</a><a href="#term-premium">Term premium</a><a href="#vix-curve">Volatility curve</a><a href="#auctions">Treasury auctions</a><a href="#calendar">Calendar</a><h2 class="fh" style="margin-top:14px">Research</h2><a href="#research">All research</a><a href="#daily-note">Daily note</a><a href="#morning-call">Morning call</a><a href="#backtests">Backtests</a><a href="#stock-bond">Stock–bond correlation</a><a href="#events">Event study</a><a href="#paper">Working paper</a></div>
 <div><h2 class="fh">Signals</h2><a href="#signals">All nine signals</a><a href="#sig-positioning">Positioning</a><a href="#sig-predictions">Prediction markets</a><h2 class="fh" style="margin-top:14px">Tools</h2><a href="#tools">All tools</a><a href="#lab">Lab</a><a href="#simulators">Simulators</a><a href="#t-market-maker">Market maker</a><a href="#t-mental-maths">Mental maths</a></div>
 <div><h2 class="fh">Crypto</h2><a href="#crypto-exchanges">Where it trades</a><a href="#crypto-prices">Prices</a><a href="#crypto-bitcoin">Bitcoin</a><a href="#crypto-derivatives">Derivatives</a><a href="#vol-surface">Options surface</a><a href="#crypto-network">Network</a><a href="#crypto-stablecoins">Stablecoins &amp; DeFi</a></div>
 <div><h2 class="fh">Trade ideas</h2><a href="#ideas">All ideas</a><a href="#iv-record">Track record</a><a href="#book-risk">Book risk</a><a href="#deep-dives">Deep dives</a><h2 class="fh" style="margin-top:14px">${SITE.name}</h2><a href="#methodology">Methodology</a><a href="#data">Data pipeline</a><a href="#sources">Data sources</a><a href="#legal">Legal notice</a><a href="#privacy">Privacy and cookies</a></div></div>
 <div class="legalline"><span>© 2026 ${SITE.name}</span><span><a href="#legal">For information only. Not investment advice.</a></span></div></div></footer>`);
 const mb=$(".menu"),nv=$("#mainnav");mb.onclick=()=>{const o=nv.classList.toggle("open");mb.setAttribute("aria-expanded",o)};
 $("#skiplink").onclick=e=>{e.preventDefault();$("#main").focus()};
}
let CUR="";
/* Keep the heading outline valid for screen readers without changing the look: a heading that skips a level is announced one level below the previous one. */
function fixHeadings(m){let prev=1;for(const h of m.querySelectorAll("h1,h2,h3,h4")){const l=+h.tagName[1];if(l>prev+1){h.setAttribute("aria-level",prev+1);prev=prev+1}else{h.removeAttribute("aria-level");prev=l}}}
function go(){const pre=document.getElementById("pre");if(pre)pre.remove();const h=(location.hash||"#home").slice(1)||"home";let name=ROUTES[h]?h:SECMAP[h];if(!name){name="home"}
 $("#mainnav").classList.remove("open");
 if(name!==CUR){OBS.splice(0).forEach(o=>o.disconnect());if(window.__cleanup){window.__cleanup();window.__cleanup=null}
  const r=ROUTES[name],m=$("#main");m.innerHTML=r.html();document.title=name==="home"?SITE.name:(r.title+": "+SITE.name);
  $$("#mainnav a").forEach(a=>a.toggleAttribute("aria-current",a.getAttribute("href")==="#"+(r.top||name)));
  try{r.init&&r.init(m)}catch(e){console.error(e)}CUR=name;fixHeadings(m);setTimeout(()=>fixHeadings(m),1500)}
 if(h!==name){const t=document.getElementById(h);if(t)setTimeout(()=>t.scrollIntoView({behavior:"smooth",block:"start"}),30)}else window.scrollTo(0,0)}
