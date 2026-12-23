const LAND={rows:71,cols:180,lat0:83,lon0:-179,step:2,b64:"AAAAAAAAHwAfvAAAAAAAAAAAAAAAAAAAAAAAAx37///+AAAAAGoABAAAAAAAAAAAAAIe8P///wAA8AAAAAA0AAAAAAAAAAAwADw////4AAIAAAAAAHAAAAAAAAAAALivwAf//wAAAAADAAP/wAHIAAAAAADsj38AH/+gAAAAAEAH///OAAAAgBgAAfw3/gB/+gAAAgAMHe///+/9gBAP/7/nbdrwD/+AAAH/Ag7H////////8H//////g8H/gAAAf/6//f////////Mf/////9H4D4A+AA+ev///////////AP/////4A0B4AAAD5/////////////Af1////gHgA4AAAP5///////////LwAHgD///gH0AAAAAG4/////////+AMAABAC///4D+AAAAGCx/////////4A4AAAAB////n/gAAAOCR/////////4A4AAAAAf///3/wAAAbH//////////9AgAAAAAP/////gAAADf//////////9AAAAAAAF////0YAAAB///////////8AAAAAAAD////8EAAAB///v///////5AAAAAAAD////+AAAAB/f5f///////wAAAAAAAD////gAAAAfxnwP///////jgAAAAAAD///+AAAAAPCb3///////+AAAAAAAAD///8AAAAAfCJf//////+ECAAAAAAAB///8AAAAAGDRf///////mMAAAAAAAA///8AAAAAH+Ai///////E8AAAAAAAAf//wAAAAAP/AA///////BgAAAAAAAAP//gAAAAAf/73///////gAAAAAAAAAD/AQAAAAAf//9/f/////gAAAAAAAAAF+AQAAAAB///+/n/////AAAAAAAAAAC+AAAAAAB///+fwH///+AAAAAAAAAAAeAwAAAAD////f/D///8gAAAAAAAAAAeGEAAAAD////v+B/j/AAAAAAAAAAAAPMAwAAAD////n+AfB+gAAAAAAAAAAAD8AAAAAD////34AeBfAgAAAAAAAAAAAPAAAAAH////3gAcAfAgAAAAAAAAAAADAAAAAD////6AAcAfgwAAAAAAAAAAABBwAAAD////8wAMATAIAAAAAAAAAAAAr/AAAB/////gAIASAAAAAAAAAAAAAAH/gAAA/////gACAAAIAAAAAAAAAAAAH/8AAAYH///AAAAsGAAAAAAAAAAAAAH/+AAAAB//+AAAAUOAAAAAAAAAAAAAP/+AAAAB//8AAAAc+gAAAAAAAAAAAAP//gAAAD//4AAAAMeBgAAAAAAAAAAAP//8AAAB//wAAAAGdCuAAAAAAAAAAAf///AAAA//wAAAACAAHgAAAAAAAAAAP///gAAA//wAAAAB4AHggAAAAAAAAAH///AAAAf/wAAAAACIDQIAAAAAAAAAH//+AAAAf/wAAAAAAAAAAAAAAAAAAAD//+AAAA//wgAAAAABxAAAAAAAAAAAD//8AAAA//wgAAAAAHxgBAAAAAAAAAA//8AAAA//zgAAAAAf/gAAAAAAAAAAAf/8AAAA//DgAAAAAf/gAAAAAAAAAAAf/8AAAAf/DAAAAAD//4CAAAAAAAAAAf/wAAAAf/DAAAAAH//4AAAAAAAAAAAf/AAAAAf+DAAAAAH//8AAAAAAAAAAAf/AAAAAP8AAAAAAH//+AAAAAAAAAAA/+AAAAAP8AAAAAAH//+AAAAAAAAAAA/8AAAAAH4AAAAAAD//+AAAAAAAAAAA/8AAAAAHwAAAAAADwf8AAAAAAAAAAA/gAAAAAAAAAAAAACAP4AAAAAAAAAAB/wAAAAAAAAAAAAAAAD4AEAAAAAAAAB+AAAAAAAAAAAAAAAAAAAGAAAAAAAAB6AAAAAAAAAAAAAAAAAwAMAAAAAAAAA8AAAAAAAAAAAAAAAAAQAYAAAAAAAAB4AAAAAAAAAAAAAAAAAAAwAAAAAAAAB4AAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAACAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="};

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

/* ===== Quant library: pure functions behind the Lab tools. No DOM; unit-tested in tests/quant.test.js. ===== */

/* Standard normal CDF to double precision (Hart 1968, as given by West 2005) and density */
const ncdf=x=>{const z=Math.abs(x);let c=0;if(z<=37){const e=Math.exp(-z*z/2);if(z<7.07106781186547){let n=3.52624965998911e-02*z+0.700383064443688;n=n*z+6.37396220353165;n=n*z+33.912866078383;n=n*z+112.079291497871;n=n*z+221.213596169931;n=n*z+220.206867912376;
 let d=8.83883476483184e-02*z+1.75566716318264;d=d*z+16.064177579207;d=d*z+86.7807322029461;d=d*z+296.564248779674;d=d*z+637.333633378831;d=d*z+793.826512519948;d=d*z+440.413735824752;c=e*n/d}
 else{let b=z+0.65;b=z+4/b;b=z+3/b;b=z+2/b;b=z+1/b;c=e/b/2.506628274631}}return x>0?1-c:c};
const npdf=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);

/* Black–Scholes–Merton with continuous dividend yield q. Returns call/put prices and Greeks.
   Vega and rho are per 1 percentage point; theta is per calendar day. */
function bs(S,K,T,r,s,q){const d1=(Math.log(S/K)+(r-q+s*s/2)*T)/(s*Math.sqrt(T)),d2=d1-s*Math.sqrt(T),dq=Math.exp(-q*T),dr=Math.exp(-r*T);
 return{c:S*dq*ncdf(d1)-K*dr*ncdf(d2),p:K*dr*ncdf(-d2)-S*dq*ncdf(-d1),dc:dq*ncdf(d1),dp:dq*(ncdf(d1)-1),g:dq*npdf(d1)/(S*s*Math.sqrt(T)),v:S*dq*npdf(d1)*Math.sqrt(T)/100,
  tc:(-S*dq*npdf(d1)*s/(2*Math.sqrt(T))-r*K*dr*ncdf(d2)+q*S*dq*ncdf(d1))/365,tp:(-S*dq*npdf(d1)*s/(2*Math.sqrt(T))+r*K*dr*ncdf(-d2)-q*S*dq*ncdf(-d1))/365,rc:K*T*dr*ncdf(d2)/100,rp:-K*T*dr*ncdf(-d2)/100}}

/* Fixed-coupon bond: price, Macaulay and modified duration, convexity. c and y are annual decimals, n years, f coupons a year. */
function bond(F0,c,y,n,f){const N=Math.max(1,Math.round(n*f)),cp=F0*c/f,yy=y/f;let P=0,D=0,C=0;for(let k=1;k<=N;k++){const cf=cp+(k===N?F0:0),df=Math.pow(1+yy,-k);P+=cf*df;D+=k/f*cf*df;C+=cf*df*k*(k+1)/(f*f)}
 const mac=D/P;return{P,mac,mod:mac/(1+yy),conv:C/(P*Math.pow(1+yy,2))}}

/* Yield to maturity by bisection on the price function (monotonic in yield). */
function ytm(P,F0,c,n,f){let lo=-.05,hi=1;for(let i=0;i<200;i++){const m=(lo+hi)/2;bond(F0,c,m,n,f).P>P?lo=m:hi=m}return (lo+hi)/2}

/* Two-stage discounted cash flow with Gordon-growth terminal value. Returns enterprise value, PV of explicit flows, PV of terminal value, and the yearly [FCF, PV] pairs. */
function dcf(F0,g1,g2,w,g){let f=F0,pv=0;const cf=[];for(let y=1;y<=10;y++){f*=1+(y<=5?g1:g2);const d=f/Math.pow(1+w,y);pv+=d;cf.push([f,d])}const tv=f*(1+g)/(w-g),ptv=tv/Math.pow(1+w,10);return{ev:pv+ptv,pv,ptv,cf}}

/* Mean–variance portfolio statistics: expected return, volatility and each asset's share of total variance (risk contribution). */
function pstats(w,mu,sd,C){let m=0,v=0;const n=w.length,mc=[];for(let i=0;i<n;i++){m+=w[i]*mu[i];let s=0;for(let j=0;j<n;j++)s+=C[i][j]*sd[i]*sd[j]*w[j];mc.push(s);v+=w[i]*s}return{m,v:Math.sqrt(v),rc:mc.map((s,i)=>v?w[i]*s/v:0)}}

/* Weight in asset A of the two-asset minimum-variance portfolio. */
const minVarWeight=(s1,s2,r)=>Math.min(1,Math.max(0,(s2*s2-r*s1*s2)/(s1*s1+s2*s2-2*r*s1*s2)));

/* Parametric (normal) value at risk and expected shortfall for a position of value pv, with horizon volatility s and z-score z. */
const varES=(pv,s,z)=>({VaR:z*s*pv,ES:npdf(z)/(1-ncdf(z))*s*pv});

if(typeof module!=="undefined")module.exports={ncdf,npdf,bs,bond,ytm,dcf,pstats,minVarWeight,varES};

/* ===== Home ===== */
const HUBS=[
 ["Markets","markets","Prices, rates and what is coming.","Live markets, dashboards, the Fed, the calendar, the world's exchanges, currencies and companies."],
 ["Research","research","What happened and why, after every close.","The daily note, the library, the chart of the day, central banks, recession watch and market history."],
  ["Trade ideas","ideas","What I think is mispriced, and why.","Five live trade pitches with entry, target, stop, catalysts and what would prove them wrong, tracked against the market."],
 ["Signals","signals","What the smart money is doing, live.","Nine real feeds: positioning, prediction markets, leverage, options, attention, sentiment, the Treasury, bitcoin's network and stablecoins."],
 ["Tools","tools","Twenty tools that run in your browser.","Eleven calculators for options, bonds, risk and valuation; nine market simulators."],
 ["Crypto","crypto","Where the coins trade, what they are worth and how their networks run.","Venues around the Earth, prices, bitcoin, derivatives, networks, stablecoins."],
];
route("home",{title:SITE.name,html:()=>{const k=["spx","us10y","dxy","btc"].map(instById);
 return `<div class="band"><div class="wrap hero"><div><h1>${esc(SITE.tagline)}</h1><p class="lede">What moved, and why. Every trading day, after the New York close.</p>
 <p style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px"><a class="btn pri" href="#live-markets">Live Markets</a><a class="btn" href="#daily-note">Read today's note</a></p>
 <p class="small mute" style="margin-top:18px">${esc(ASOF_NOW)}</p></div>
 <figure style="margin:0"><div class="fig" id="heroC"></div><figcaption class="small mute">S&amp;P 500 through November: −3.1% on the month, +0.65% on its last day to 7,344.73. ${MODELLED}</figcaption></figure></div></div>
 <div class="band" style="padding-top:0"><div class="wrap"><div class="kpis">${k.map(i=>`<div><small>${esc(i.name)}</small><b>${fmtInst(i)}</b><small class="${cl(i.day??i.mon)}">${i.day!=null?sg(i.day)+" today":""}${i.mon!=null?(i.day!=null?" · ":"")+(i.bp?sg(i.mon*100,1," bp"):sg(i.mon))+" in "+MONTH_LABEL:""}</small></div>`).join("")}</div>
 <div class="grid g3" style="margin-top:28px">
 <div><h3>Stocks snapped back, the month did not</h3><p class="mute">The Nasdaq rose 1.45% on Monday but lost 3.8% in November, its second monthly fall in a row. All three benchmarks were in a correction at one point.</p></div>
 <div><h3>A hike is priced for 9 December</h3><p class="mute">Futures give a quarter-point Fed increase roughly 85–89% odds. The 10-year sits near 4.94%, back where it started the month.</p></div>
 <div><h3>Dollar up, bitcoin down</h3><p class="mute">The dollar index gained 2.1% to a 22-month high. Bitcoin fell about 23% in November, its worst month of 2026.</p></div></div>
 <p><a href="#daily-note">The full note →</a></p></div></div>
 <div class="band" style="background:var(--soft)"><div class="wrap"><h2>Six desks, one record</h2><div class="hubs">${HUBS.map((h,i)=>`<a href="#${h[1]}"><span class="num">${i+1}</span><h3>${h[0]}</h3><p class="mute" style="margin:0">${h[2]}</p><p class="small mute" style="margin:6px 0 0">${h[3]}</p></a>`).join("")}</div></div></div>
 <div class="band"><div class="wrap" style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap"><h2 style="margin:0">On the record, every trading day.</h2><a class="btn pri" href="#contact">Contact us</a></div></div>`},
 init(){const d=SERIES.spx;chart($("#heroC"),{x:PATHS.spx.x,series:[{name:"S&P 500",data:d,color:"var(--ink)"}],hatch:"h",marks:[0,19,20],yf:v=>nf(v,0),label:"S&P 500 in November 2026"})}});

/* ===== Markets hub ===== */
route("markets",{title:"Markets",html:()=>head({t:"Markets",d:"Prices, rates and what is coming."})+`<div class="band"><div class="wrap" id="hm"></div></div>`,
 init(){hubMap($("#hm"),"markets",{t:"Markets",href:"live-markets",d:"Thirty-six markets, sixteen exchanges, eleven central banks and a tested data pipeline, on one map."},[
  {t:"Live Markets",href:"live-markets",links:[["Chart","lm-chart"],["Market overview","lm-overview"],["Movers","lm-movers"],["Heatmap","lm-heatmap"],["World economy","lm-world"],["Currencies","lm-fx"],["Screener","lm-screener"]]},
  {t:"Dashboards",href:"dashboards",links:[["Rates","db-rates"],["Macro","db-macro"],["Equities","db-equities"],["Cross-asset","db-cross"]]},
  {t:"Fed & Rates",href:"fed-rates",links:[["Policy rate","fr-policy"],["What markets price","fr-pricing"],["Yield curve","fr-curve"],["Real rates","fr-real"]]},
  {t:"Calendar",href:"calendar",links:[["This week","cal-week"],["Central banks","cal-cb"],["Earnings","cal-earn"]]},
  {t:"World",href:"world",links:[["The Earth","w-earth"],["Each market","w-markets"],["Every figure","w-figures"]]},
  {t:"Credit",href:"credit",links:[["Rating ladder","cr-ladder"],["Credit cycle","cr-cycle"],["Credit monitor","cds-monitor"],["Ideas and mispricings","cds-ideas"]]},
  {t:"Volatility curve",href:"vix-curve",links:[["Now","vx-now"],["History","vx-hist"],["Inversions","vx-ep"]]},
  {t:"Treasury auctions",href:"auctions",links:[["Latest by maturity","au-latest"],["Recent auctions","au-recent"]]},
  {t:"FX",href:"fx",links:[["Every pair","fx-pairs"],["Charts","fx-charts"]]},
  {t:"Companies",href:"companies",links:[["Technology","co-technology"],["Financials","co-financials"],["Health care","co-health-care"],["Energy","co-energy"]]},
  {t:"Curve lab",href:"curve-lab",links:[["The fit","cl-fit"],["Rich and cheap","cl-rich"],["What moves the curve","cl-pca"],["My steepener","cl-steep"]]},
  {t:"Data pipeline",href:"data",links:[["Every series","dp-series"],["How it works","dp-how"],["Checks","dp-checks"]]}])}});

/* Live Markets */
const CHARTABLE=[["spx","S&P 500"],["ccmp","Nasdaq Composite"],["indu","Dow Jones"],["us10y","US 10-year yield"],["dxy","Dollar index"],["eurusd","EUR/USD"],["usdjpy","USD/JPY"],["gold","Gold"],["btc","Bitcoin"],["eth","Ether"]];
function overviewTable(rows){return `<div class="scroll"><table class="stack"><thead><tr><th>Market</th><th class="n">Last</th><th class="n">Day</th><th class="n">${MONTH_LABEL} to date</th><th>Source</th></tr></thead><tbody>${rows.map(i=>`<tr class="click" data-open="${i.id}" tabindex="0"><td>${esc(i.name)}${i.note?`<br><span class="small mute">${esc(i.note)}</span>`:""}</td><td class="n" data-q="${i.id}" data-f="last">${fmtInst(i)}</td><td class="n ${cl(i.day)}" data-q="${i.id}" data-f="day">${sg(i.day)}</td><td class="n ${cl(i.mon)}">${i.bp?sg(i.mon*100,1," bp"):sg(i.mon)}</td><td class="small mute">${srcLink(i.src)}</td></tr>`).join("")}</tbody></table></div>`}
route("live-markets",{title:"Live Markets",top:"markets",secs:["lm-chart","lm-overview","lm-movers","lm-heatmap","lm-world","lm-fx","lm-screener","lm-live"],
 html:()=>head({t:"Live Markets",hub:["Markets","markets"],d:"Indices, shares, currencies, commodities, bonds and crypto, as they closed.",nav:[["Chart","lm-chart"],["Overview","lm-overview"],["Movers","lm-movers"],["Heatmap","lm-heatmap"],["World economy","lm-world"],["Currencies","lm-fx"],["Screener","lm-screener"],["Live feed","lm-live"]]})+
 `<div class="band"><div class="wrap">
 <section class="part" id="lm-chart"><h2>Chart</h2><div class="grid g2" style="max-width:640px"><div class="field"><label for="c1">Market</label><select id="c1">${CHARTABLE.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join("")}</select></div><div class="field"><label for="c2">Compare with</label><select id="c2"><option value="">Nothing</option>${CHARTABLE.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join("")}</select></div></div>
 <div id="cTitle" class="big" style="font-size:clamp(28px,4vw,42px)"></div><div id="cSub" class="mute" style="margin:6px 0 10px"></div><div class="chart" id="cMain" style="min-height:360px"></div><div class="legend" id="cLeg"></div><p class="note">${MODELLED} Compared markets are rebased to 100 at the start of the chart window.</p></section>
 <section class="part" id="lm-overview"><h2>Market overview</h2><div class="chips" id="ovChips"></div><div id="ovT"></div>${asofLine()}</section>
 <section class="part" id="lm-movers"><h2>Movers</h2><p class="mute">Ranked by recorded change. Choose the day or the month.</p><div class="chips" id="mvChips"><button aria-pressed="true" data-k="day">Today</button><button aria-pressed="false" data-k="mon">${MONTH_LABEL} to date</button></div><div class="grid g2"><div><h3 class="up">Up most</h3><div class="bars" id="mvUp"></div></div><div><h3 class="dn">Down most</h3><div class="bars" id="mvDn"></div></div></div></section>
 <section class="part" id="lm-heatmap"><h2>Heatmap</h2><p class="mute">Every market with a recorded month-to-date change, coloured by size of move. Select one to chart it.</p><div class="heat" id="heat"></div></section>
 <section class="part" id="lm-world"><h2>World economy</h2>${worldEconomy()}</section>
 <section class="part" id="lm-fx"><h2>Currencies</h2><p class="mute">Each row currency priced in each column currency, from the recorded pairs.</p>${fxMatrix()}</section>
 <section class="part" id="lm-screener"><h2>Screener</h2><div class="grid g3" style="max-width:820px"><div class="field"><label for="scQ">Search</label><input id="scQ" placeholder="e.g. yield, gold, Nasdaq"></div><div class="field"><label for="scC">Asset class</label><select id="scC"><option value="">All</option>${[...new Set(INST.map(i=>i.cls))].map(c=>`<option>${c}</option>`).join("")}</select></div><div class="field"><label for="scM">${MONTH_LABEL} change at least (%)</label><input id="scM" type="number" step="0.5" placeholder="any"></div></div><div class="scroll"><table id="scT"></table></div></section>
 <section class="part" id="lm-live"><h2>Live feed</h2><p class="mute">On your own domain this panel draws TradingView's live chart. Where outside scripts are blocked it shows the last recorded close above.</p><div id="tv" style="height:480px;border:1px solid var(--line);border-radius:12px;display:grid;place-items:center" class="mute small">Connecting to TradingView…</div><p class="small" style="margin-top:8px"><a href="https://www.tradingview.com/markets/" target="_blank" rel="noopener">Track all markets on TradingView</a></p></section>
 </div></div>`,
 init(){const draw=()=>{const a=$("#c1").value,b=$("#c2").value,ia=instById(a),A=SERIES[a];
   $("#cTitle").textContent=(CHARTABLE.find(c=>c[0]===a)[1])+"  "+fmtInst(ia,A[A.length-1]);
   const ch=(A[A.length-1]/A[0]-1)*100;$("#cSub").innerHTML=`<span class="${cl(ch)}">${a==="us10y"?sg((A[A.length-1]-A[0])*100,1," bp"):sg(ch)}</span> since ${PATHS[a].x[0]}`;
   if(b&&b!==a&&PATHS[a].x.length===PATHS[b].x.length){const B=SERIES[b],r=s=>s.map(v=>v/s[0]*100);chart($("#cMain"),{x:PATHS[a].x,series:[{name:CHARTABLE.find(c=>c[0]===a)[1],data:r(A),color:"var(--ink)"},{name:CHARTABLE.find(c=>c[0]===b)[1],data:r(B),color:"var(--acc)"}],ref:100,yf:v=>nf(v,1)});
    $("#cLeg").innerHTML=`<span><i style="background:var(--ink)"></i>${esc(CHARTABLE.find(c=>c[0]===a)[1])}</span><span><i style="background:var(--acc)"></i>${esc(CHARTABLE.find(c=>c[0]===b)[1])}</span>`}
   else{chart($("#cMain"),{x:PATHS[a].x,series:[{name:a,data:A,color:"var(--ink)"}],hatch:"lm",marks:PATHS[a].anch.map(x=>x[0]),yf:v=>a==="us10y"?nf(v,2)+"%":nf(v,v<10?3:v<1000?1:0)});$("#cLeg").innerHTML=b&&b!==a?`<span class="mute">These two are on different calendars (crypto trades at weekends), so they are shown one at a time.</span>`:""}};
  $("#c1").onchange=draw;$("#c2").onchange=draw;draw();
  const classes=["All",...new Set(INST.map(i=>i.cls))];let ov="All";
  const ovR=()=>{$("#ovChips").innerHTML=classes.map(c=>`<button aria-pressed="${c===ov}" data-c="${c}">${c}</button>`).join("");$("#ovT").innerHTML=overviewTable(INST.filter(i=>ov==="All"||i.cls===ov));$$("#ovChips button").forEach(b=>b.onclick=()=>{ov=b.dataset.c;ovR()})};ovR();
  const mv=k=>{const L=INST.filter(i=>i[k]!=null&&!i.bp).sort((a,b)=>b[k]-a[k]),mx=Math.max(...L.map(i=>Math.abs(i[k])));
   const row=i=>`<div class="row"><span>${esc(i.name.replace(/ \(.+\)/,""))}</span><span class="trk"><i style="left:0;width:${Math.abs(i[k])/mx*100}%;background:${i[k]>=0?"var(--up)":"var(--dn)"}"></i></span><span class="n ${cl(i[k])}" style="text-align:right">${sg(i[k])}</span></div>`;
   $("#mvUp").innerHTML=L.filter(i=>i[k]>0).slice(0,6).map(row).join("")||'<p class="mute">None recorded.</p>';$("#mvDn").innerHTML=L.filter(i=>i[k]<0).reverse().slice(0,6).map(row).join("")||'<p class="mute">None recorded.</p>'};
  $$("#mvChips button").forEach(b=>b.onclick=()=>{$$("#mvChips button").forEach(x=>x.setAttribute("aria-pressed",x===b));mv(b.dataset.k)});mv("day");
  $("#heat").innerHTML=INST.filter(i=>i.mon!=null&&!i.bp).sort((a,b)=>a.mon-b.mon).map(i=>`<div style="background:${heatC(i.mon,12)};cursor:${PATHS[i.id]?"pointer":"default"}" data-id="${i.id}"><b>${esc(i.name.replace(/ \(.+\)/,""))}</b>${sg(i.mon)}</div>`).join("");
  $$("#heat div").forEach(d=>d.onclick=()=>{if(PATHS[d.dataset.id]){$("#c1").value=d.dataset.id;draw();$("#lm-chart").scrollIntoView({behavior:"smooth"})}});
  const sc={k:"mon",dir:-1};const scR=()=>{const q=$("#scQ").value.toLowerCase(),c=$("#scC").value,m=parseFloat($("#scM").value);
   const L=INST.filter(i=>(!q||(i.name+i.cls).toLowerCase().includes(q))&&(!c||i.cls===c)&&(isNaN(m)||(i.mon!=null&&i.mon>=m))).sort((a,b)=>{const x=a[sc.k],y=b[sc.k];if(typeof x==="string")return x.localeCompare(y)*sc.dir;return((x??-1e9)-(y??-1e9))*sc.dir});
   const H=[["name","Market"],["cls","Class"],["last","Last"],["day","Day"],["mon",MONTH_LABEL+" to date"]];
   $("#scT").innerHTML=`<thead><tr>${H.map(h=>`<th class="${h[0]==="name"||h[0]==="cls"?"":"n"}"><button class="sm" data-k="${h[0]}" style="border:0;background:none;padding:0;min-height:30px;color:inherit">${h[1]}${sc.k===h[0]?(sc.dir>0?" ↑":" ↓"):""}</button></th>`).join("")}</tr></thead><tbody>${L.map(i=>`<tr><td>${esc(i.name)}</td><td>${esc(i.cls)}</td><td class="n">${fmtInst(i)}</td><td class="n ${cl(i.day)}">${sg(i.day)}</td><td class="n ${cl(i.mon)}">${i.bp?sg(i.mon*100,1," bp"):sg(i.mon)}</td></tr>`).join("")||'<tr><td colspan="5" class="mute">No market matches.</td></tr>'}</tbody>`;
   $$("#scT th button").forEach(b=>b.onclick=()=>{sc.dir=sc.k===b.dataset.k?-sc.dir:-1;sc.k=b.dataset.k;scR()})};
  ["scQ","scC","scM"].forEach(id=>$("#"+id).oninput=scR);scR();
  tradingView($("#tv"))}});
function tradingView(box){try{const w=document.createElement("div");w.className="tradingview-widget-container";w.style.cssText="height:100%;width:100%";w.innerHTML='<div class="tradingview-widget-container__widget" style="height:100%;width:100%"></div>';
 const s=document.createElement("script");s.src="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";s.async=true;
 s.textContent=JSON.stringify({autosize:true,symbol:"FOREXCOM:SPXUSD",interval:"D",timezone:"America/New_York",theme:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light",style:"1",locale:"en",allow_symbol_change:true,compareSymbols:[],studies:[]});
 s.onerror=()=>{box.textContent="TradingView could not load here (outside scripts are blocked in this preview). On your own domain the live chart appears in this panel."};
 w.appendChild(s);box.textContent="";box.style.display="block";box.appendChild(w);
 setTimeout(()=>{if(!box.querySelector("iframe")){box.style.display="grid";box.textContent="TradingView could not load here (outside scripts are blocked in this preview). On your own domain the live chart appears in this panel."}},6000)}catch(e){}}
function worldEconomy(){const R=WORLD_ECON;
 return `<div class="scroll"><table class="stack"><thead><tr><th>Economy</th><th>Policy rate</th><th>Inflation</th><th>Unemployment</th></tr></thead><tbody>${R.map(r=>`<tr>${r.map((c,i)=>`<td>${i===0?`<b>${c}</b>`:esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="note">Only latest recorded figures are shown; a dash means none was recorded for this snapshot. Sources: ${WORLD_ECON_SRC.map(srcLink).join("; ")}.</p>`}
function fxRates(){const v=k=>instById(k).last;return{USD:1,EUR:1/v("eurusd"),GBP:1/v("gbpusd"),JPY:v("usdjpy"),INR:v("usdinr")}} // units per USD, from the recorded levels
function fxMatrix(){const r=fxRates(),C=Object.keys(r);return `<div class="scroll"><table><thead><tr><th><span class="vh">One unit of</span></th>${C.map(c=>`<th class="n">${c}</th>`).join("")}</tr></thead><tbody>${C.map(a=>`<tr><th>1 ${a}</th>${C.map(b=>{const v=r[b]/r[a];return `<td class="n">${a===b?"—":nf(v,v>=100?2:v>=1?4:6)}</td>`}).join("")}</tr>`).join("")}</tbody></table></div><p class="note">Direct pairs are the latest recorded levels (see each pair's date on the <a href="#world">Every figure</a> table); crosses are derived from them.</p>`}

/* Dashboards */
function kpiCard(i,extra=""){return `<div class="card click" data-open="${i.id}" style="cursor:pointer"><small class="mute">${esc(i.name)}</small><div style="font:600 28px var(--ser);margin:4px 0" data-q="${i.id}" data-f="last">${fmtInst(i)}</div><div class="small"><span class="${cl(i.day)}" data-q="${i.id}" data-f="day">${i.day!=null?sg(i.day):""}</span> <span class="${cl(i.mon)}">${i.mon!=null?(i.bp?sg(i.mon*100,1," bp"):sg(i.mon))+" "+MONTH_LABEL:""}</span></div>${PATHS[i.id]?`<div style="color:var(--acc);margin-top:8px">${spark(SERIES[i.id],"currentColor")}</div>`:""}${extra}</div>`}
route("dashboards",{title:"Dashboards",top:"markets",secs:["db-rates","db-macro","db-equities","db-cross"],
 html:()=>head({t:"Dashboards",hub:["Markets","markets"],d:"Six screens: US rates, macro and equities, global equities, credit and commodities, and everything at once.",nav:[["Rates","db-rates"],["Macro","db-macro"],["Equities","db-equities"],["Cross-asset","db-cross"]]})+`<div class="band"><div class="wrap">
 <section class="part" id="db-rates"><h2>Rates</h2><div class="grid g4">${["us2y","us10y","us30y","tips10"].map(k=>kpiCard(instById(k))).join("")}</div><div class="grid g2" style="margin-top:16px"><div class="card"><h3>10-year yield, last three months</h3><div class="chart" id="dbY" style="min-height:220px"></div></div><div class="card"><h3>Spreads that matter</h3><div class="stats">${SPREADS.map(s=>`<div><small>${s[0]}</small><b>${s[1]}</b></div>`).join("")}</div><p class="small mute">Breakeven inflation is nominal minus real yield. ${CURVE_DATE?"US Treasury yields via FRED, "+dLab(CURVE_DATE)+" (data pipeline).":srcLink("street")}</p></div></div></section>
 <section class="part" id="db-macro"><h2>Macro</h2><div class="scroll"><table class="stack"><thead><tr><th>Figure</th><th class="n">Latest</th><th>Context</th></tr></thead><tbody>${MACRO.map(m=>`<tr><td>${esc(m[0])}</td><td class="n"><b>${esc(m[1])}</b></td><td class="mute">${esc(m[2])} · ${srcLink(m[3])}</td></tr>`).join("")}</tbody></table></div></section>
 <section class="part" id="db-equities"><h2>Equities</h2><div class="grid g4">${["spx","ccmp","indu","vix"].map(k=>kpiCard(instById(k))).join("")}</div><div class="card" style="margin-top:16px"><h3>Three US benchmarks, rebased</h3><div class="chart" id="dbE" style="min-height:260px"></div><div class="legend"><span><i style="background:var(--ink)"></i>S&amp;P 500</span><span><i style="background:var(--acc)"></i>Nasdaq</span><span><i style="background:var(--mute)"></i>Dow</span></div></div></section>
 <section class="part" id="db-cross"><h2>Cross-asset</h2><div class="grid g4">${["dxy","eurusd","gold","silver","brent","btc","eth","usdjpy"].map(k=>kpiCard(instById(k))).join("")}</div>${asofLine(MODELLED)}</section></div></div>`,
 init(){chart($("#dbY"),{x:PATHS.us10y.x,series:[{data:SERIES.us10y,color:"var(--acc)"}],marks:PATHS.us10y.anch.map(a=>a[0]),yf:v=>nf(v,2)+"%"});
  const r=s=>s.map(v=>v/s[0]*100);chart($("#dbE"),{x:PATHS.spx.x,series:[{name:"S&P",data:r(SERIES.spx),color:"var(--ink)"},{name:"Nasdaq",data:r(SERIES.ccmp),color:"var(--acc)"},{name:"Dow",data:r(SERIES.indu),color:"var(--mute)"}],ref:100,yf:v=>nf(v,1)})}});

/* Fed & Rates */
route("fed-rates",{title:"Fed & Rates",top:"markets",secs:["fr-policy","fr-pricing","fr-curve","fr-real"],
 html:()=>head({t:"Fed & Rates",hub:["Markets","markets"],d:"The policy rate, what markets price for 9 December, the curve and real yields.",nav:[["Policy rate","fr-policy"],["What markets price","fr-pricing"],["Yield curve","fr-curve"],["Real rates","fr-real"]]})+`<div class="band"><div class="wrap">
 <section class="part" id="fr-policy"><div class="grid g2" style="align-items:center"><div><h2>Policy rate</h2><div class="big">3.75–4.00%</div><p class="mute" style="margin-top:10px">Federal funds target range. The Fed hiked in September and held on 28 October with two dissents in favour of another increase. Effective rate about 3.88%.</p></div>
 <div class="card"><h3>Next decision</h3><p style="font:600 24px var(--ser);margin:0">Wednesday 9 December, 14:00 ET</p><p class="mute">Meeting 8–9 December. New projections with the statement; Chair Kevin Warsh speaks at 14:30.</p><div id="cd" class="stats"></div></div></div></section>
 <section class="part" id="fr-pricing"><h2>What markets price</h2><p class="mute">Futures-implied odds for the December meeting, from the most recent readings.</p><div class="bars" style="max-width:720px">${[["Hold at 3.75–4.00%",0],["+25 bp to 4.00–4.25%",87],["+50 bp to 4.25–4.50%",13]].map(r=>`<div class="row"><span>${r[0]}</span><span class="trk"><i style="width:${r[1]}%;background:var(--acc)"></i></span><span class="n" style="text-align:right">${r[1]}%</span></div>`).join("")}</div><p class="note">Midpoint of reported ranges (25 bp: 85–89%; 50 bp: 11–15%). Prediction markets show about 96% for a 25 bp increase (see <a href="#hf-predictions">Predictions</a>). ${srcLink("fed")}</p></section>
 <section class="part" id="fr-curve"><h2>Yield curve</h2><div class="grid g2"><div class="chart" id="frC" style="min-height:320px"></div><div><table><thead><tr><th>Maturity</th><th class="n">Yield</th></tr></thead><tbody>${CURVE.filter(c=>c[1]!=null).map(c=>`<tr><td>${c[0]}</td><td class="n">${nf(c[1])}%</td></tr>`).join("")}</tbody></table><p class="note">27 November. Upward sloping beyond two years; 3-month implied from the +67 bp 10Y–3M spread. ${srcLink("street")}</p></div></div></section>
 <section class="part" id="fr-real"><h2>Real rates</h2><div class="grid g3"><div class="card"><small class="mute">10-year nominal</small><div class="big" style="font-size:34px">4.94%</div></div><div class="card"><small class="mute">10-year real (TIPS)</small><div class="big" style="font-size:34px">2.78%</div><small class="dn">+11.8 bp in November</small></div><div class="card"><small class="mute">Implied 10-year inflation</small><div class="big" style="font-size:34px">${nf(4.94-2.78)}%</div></div></div><p class="mute" style="margin-top:14px">Real yields rose while nominal yields round-tripped, so the month's tightening came through inflation expectations falling, not nominal rates rising. That is what pressed on gold (−6% in November). ${srcLink("miyano")}</p></section></div></div>`,
 init(){const C=CURVE.filter(c=>c[1]!=null);chart($("#frC"),{x:C.map(c=>c[0]),series:[{data:C.map(c=>c[1]),color:"var(--acc)"}],marks:C.map((_,i)=>i),yf:v=>nf(v,2)+"%"});
  const t=Date.parse("2026-12-09T19:00:00Z");const tick=()=>{const ms=t-Date.now(),el=$("#cd");if(!el)return;if(ms<=0){el.innerHTML="<div><small>Status</small><b>Decided</b></div>";return}
   const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);el.innerHTML=`<div><small>Days</small><b>${d}</b></div><div><small>Hours</small><b>${h}</b></div><div><small>Minutes</small><b>${m}</b></div>`};tick();const iv=setInterval(tick,30000);window.__cleanup=()=>clearInterval(iv)}});

/* Calendar */
route("calendar",{title:"Calendar",top:"markets",secs:["cal-week","cal-cb","cal-earn"],
 html:()=>head({t:"Calendar",hub:["Markets","markets"],d:"What is coming, in the order it arrives.",nav:[["This week","cal-week"],["Central banks","cal-cb"],["Earnings","cal-earn"]]})+`<div class="band"><div class="wrap">
 <section class="part" id="cal-week"><h2>${esc(COPY.calHead)}</h2><div class="chips" id="calF"><button aria-pressed="true" data-t="">All</button><button aria-pressed="false" data-t="Macro">Macro</button><button aria-pressed="false" data-t="Central bank">Central banks</button></div><div id="calL"></div><p class="note">Times are local to the release. Consensus where recorded; ${(COPY.calSrc||["fed","cbcal"]).map(srcLink).join(", ")}.</p></section>
 <section class="part" id="cal-cb"><h2>${esc(COPY.cbHead)}</h2><p class="mute">${esc(COPY.cbDek)}</p>${cbTable()}</section>
 <section class="part" id="cal-earn"><h2>Earnings</h2><p class="mute">${esc(EARNINGS_TEXT)}</p></section></div></div>`,
 init(){const r=t=>{$("#calL").innerHTML=`<table class="stack"><thead><tr><th>Date</th><th>Time</th><th>Event</th><th>Previous</th><th>Expected</th></tr></thead><tbody>${CALENDAR.filter(e=>!t||e.tag===t).map(e=>`<tr><td style="white-space:nowrap"><b>${e.d}</b></td><td class="mute" style="white-space:nowrap">${e.t||""}</td><td>${esc(e.what)} <span class="tag">${e.tag}</span></td><td>${esc(e.prev)}</td><td>${esc(e.cons)}</td></tr>`).join("")}</tbody></table>`};
  $$("#calF button").forEach(b=>b.onclick=()=>{$$("#calF button").forEach(x=>x.setAttribute("aria-pressed",x===b));r(b.dataset.t)});r("")}});
function cbTable(){return `<div class="scroll"><table class="stack"><thead><tr><th>Central bank</th><th>Rate</th><th>Last decision</th><th>Next</th><th>Market lean</th></tr></thead><tbody>${CENTRAL_BANKS.map(c=>`<tr><td><b>${c.cb}</b> <span class="tag">${c.ccy}</span></td><td style="white-space:nowrap">${c.rate}</td><td>${esc(c.last)}</td><td style="white-space:nowrap">${c.next}</td><td class="mute">${esc(c.lean)} · ${srcLink(c.src)}</td></tr>`).join("")}</tbody></table></div>`}

/* World */
function sessionState(x){try{const now=new Date(),f=new Intl.DateTimeFormat("en-GB",{timeZone:x.tz,hour:"2-digit",minute:"2-digit",weekday:"short",hour12:false}).formatToParts(now),g=t=>f.find(p=>p.type===t).value;
 const hm=+g("hour")%24*60+ +g("minute"),wd=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(g("weekday")),days=x.days||[1,2,3,4,5],[oh,om]=x.o.split(":").map(Number),[ch,cm]=x.c.split(":").map(Number);
 const open=days.includes(wd)&&hm>=oh*60+om&&hm<ch*60+cm;return{open,local:g("hour")+":"+g("minute")+" "+g("weekday")}}catch(e){return{open:false,local:"—"}}}
route("world",{title:"World",top:"markets",secs:["w-earth","w-markets","w-figures"],
 html:()=>head({t:"World",hub:["Markets","markets"],d:"Sixteen exchanges around the Earth, which are open now, and the latest recorded figures.",nav:[["The Earth","w-earth"],["Each market","w-markets"],["Every figure","w-figures"]]})+`<div class="band"><div class="wrap">
 <section class="part" id="w-earth"><h2>The Earth, now</h2><div id="wE"></div><div class="legend"><span><i style="background:var(--up);height:10px;width:10px;border-radius:9px"></i>Open now</span><span><i style="background:var(--mute);height:10px;width:10px;border-radius:9px"></i>Closed</span></div></section>
 <section class="part" id="w-markets"><h2>Each market</h2><div id="wT"></div><p class="note">Regular sessions in local time; lunch breaks and holidays are not shown.</p></section>
 <section class="part" id="w-figures"><h2>Every figure</h2>${overviewTable(INST.filter(i=>i.cls!=="Crypto"))}</section></div></div>`,
 init(){const r=()=>{const S=EXCH.map(x=>({...x,...sessionState(x)}));
  $("#wE").innerHTML=earth(S.map((x,i)=>({lat:x.lat,lon:x.lon,label:x.n+(x.open?" (open)":" (closed)"),color:x.open?"var(--up)":"var(--mute)",size:x.open?3.4:2.4,text:["Toronto","Paris","Zurich"].some(z=>x.n.startsWith(z))?"":x.n.split(" (")[0],left:x.n.startsWith("London")||x.n.startsWith("Seoul")})),{label:"World exchanges"});
  $("#wT").innerHTML=`<table class="stack"><thead><tr><th>Exchange</th><th>Local time</th><th>Session</th><th>Now</th><th>Last close</th></tr></thead><tbody>${S.map(x=>`<tr><td><b>${esc(x.n)}</b></td><td style="white-space:nowrap">${x.local}</td><td style="white-space:nowrap">${x.o}–${x.c}</td><td class="${x.open?"up":"mute"}">${x.open?"Open":"Closed"}</td><td class="mute">${x.idx&&instById(x.idx)?esc(instById(x.idx).name.replace(/ \(.+\)/,""))+" "+fmtInst(instById(x.idx))+" ("+sg(instById(x.idx).day)+")":"—"}</td></tr>`).join("")}</tbody></table>`};
  r();const iv=setInterval(r,60000);window.__cleanup=()=>clearInterval(iv)}});

/* FX */
route("fx",{title:"FX",top:"markets",secs:["fx-pairs","fx-charts"],
 html:()=>head({t:"FX",hub:["Markets","markets"],d:FX_DEK,nav:[["Every pair","fx-pairs"],["Charts","fx-charts"]]})+`<div class="band"><div class="wrap">
 <div class="grid g3">${["dxy","eurusd","usdjpy"].map(k=>kpiCard(instById(k))).join("")}</div>
 <section class="part" id="fx-pairs"><h2>Every pair</h2>${fxMatrix()}<div class="grid g2" style="margin-top:16px;max-width:640px"><div class="field"><label for="fxA">Amount</label><input id="fxA" type="number" value="1000"></div><div class="field"><label for="fxF">From → to</label><select id="fxF">${["USD","EUR","JPY","INR"].flatMap(a=>["USD","EUR","JPY","INR"].filter(b=>b!==a).map(b=>`<option value="${a}-${b}">${a} → ${b}</option>`)).join("")}</select></div></div><div class="big" id="fxO" style="font-size:36px"></div><p id="fxLive" class="note"></p></section>
 <section class="part" id="fx-charts"><h2>Charts</h2><div class="grid g3"><div><h3>Dollar index</h3><div class="chart" id="fx1" style="min-height:220px"></div></div><div><h3>EUR/USD</h3><div class="chart" id="fx2" style="min-height:220px"></div></div><div><h3>USD/JPY</h3><div class="chart" id="fx3" style="min-height:220px"></div></div></div>${asofLine(MODELLED)}</section></div></div>`,
 init(){let R=fxRates();const cv=()=>{const[a,b]=$("#fxF").value.split("-"),v=(+$("#fxA").value||0)*R[b]/R[a];$("#fxO").textContent=nf(v,2)+" "+b};$("#fxA").oninput=cv;$("#fxF").onchange=cv;cv();
  [["fx1","dxy",2],["fx2","eurusd",4],["fx3","usdjpy",2]].forEach(([e,k,d])=>chart($("#"+e),{x:PATHS[k].x,series:[{data:SERIES[k],color:"var(--acc)"}],marks:PATHS[k].anch.map(a=>a[0]),yf:v=>nf(v,d)}));
  $("#fxLive").textContent="Converter uses the recorded rates until live ECB rates load.";}});

/* Companies */
route("companies",{title:"Companies",top:"markets",secs:["co-technology","co-financials","co-health-care","co-energy"],
 html:()=>head({t:"Companies",hub:["Markets","markets"],d:"The companies that move the indices, by sector. Each opens its live page on TradingView.",nav:Object.keys(COMPANIES).map(s=>[s,"co-"+s.toLowerCase().replace(/ /g,"-")])})+`<div class="band"><div class="wrap"><div class="field" style="max-width:420px"><label for="coQ">Find a company</label><input id="coQ" placeholder="Name or ticker"></div>
 ${Object.entries(COMPANIES).map(([s,L])=>`<section class="part" id="co-${s.toLowerCase().replace(/ /g,"-")}"><h2>${s}</h2><div class="toolgrid">${L.map(c=>`<a class="co" data-q="${esc((c[0]+" "+c[1]).toLowerCase())}" href="https://www.tradingview.com/symbols/${encodeURIComponent(c[0].replace(".","-"))}/" target="_blank" rel="noopener"><div class="card"><span class="tag">${c[0]}</span><h3>${esc(c[1])}</h3><p class="small mute" style="margin:0">${esc(c[2])}</p></div></a>`).join("")}</div></section>`).join("")}
 <p class="note">${SITE.name} does not republish share prices; the reference list is a starting point for the Screener and the daily note.</p></div></div>`,
 init(){$("#coQ").oninput=e=>{const q=e.target.value.toLowerCase();$$(".co").forEach(a=>a.style.display=a.dataset.q.includes(q)?"":"none")}}});

/* ===== Research ===== */
route("research",{title:"Research",html:()=>head({t:"Research",d:"What happened, why it happened, and what to watch next."})+`<div class="band"><div class="wrap" id="hm"></div></div>`,
 init(){hubMap($("#hm"),"research",{t:"Research",href:"daily-note",d:"Six desks: the note, the library, the chart, central banks, recession watch and history."},[
  {t:"Daily note",href:"daily-note",links:[["Latest note","daily-note"],["Every note","dn-archive"]]},
  {t:"Deep dives",href:"deep-dives",links:DEEP.map(d=>[d.t,"dd-"+d.id])},
  {t:"Trade ideas",href:"ideas",links:[["Track record","iv-record"],["Book risk","book-risk"],...IDEAS.map(x=>[x.title,"idea-"+x.id])]},
  {t:"Research Library",href:"library",links:[["Equities","lib-equities"],["Rates","lib-rates"],["FX","lib-fx"],["Macro","lib-macro"],["Credit","lib-credit"]]},
  {t:"Chart of the day",href:"chart-of-the-day",links:[["Today's chart","chart-of-the-day"],["Every chart","cotd-every"]]},
  {t:"Central banks",href:"central-banks",links:[["Policy rates now","cb-now"],["Every rate","cb-rates"],["Every central bank","cb-world"]]},
  {t:"Recession watch",href:"recession-watch",links:[["Treasury curve","rw-curve"],["Sahm rule","rw-sahm"],["Jobless claims","rw-claims"],["Credit and conditions","rw-credit"]]},
  {t:"Market history",href:"market-history",links:[["Every bear market","mh-over"],["Every episode","mh-tl"]]},
  {t:"Backtests",href:"backtests",links:[["The verdict","bt-verdict"],["Each strategy","bt-strats"],["Method","bt-method"]]},
  {t:"Event study",href:"events",links:[["How big","ev-size"],["Which way","ev-sign"],["Largest reactions","ev-largest"]]},
  {t:"Morning call",href:"morning-call",links:[["Today's call","morning-call"]]},
  {t:"Stock–bond correlation",href:"stock-bond",links:[["Now","sb-now"],["Since 1990","sb-hist"],["Regimes","sb-reg"]]},
  {t:"Term premium",href:"term-premium",links:[["Now","tp-now"],["Since 1990","tp-hist"],["Across maturities","tp-curve"]]},
  {t:"Credit research",href:"cds-ideas",links:[["Spread vs rating","ci-screen"],["Research ideas","ci-ideas"],["Credit monitor","cds-monitor"],["Credit overview","credit"]]},
  {t:"Working paper",href:"paper",links:[["Summary","p-sum"],["Results","p-res"],["Is it robust?","p-rob"],["What it means for trading","p-trade"]]}])}});

route("daily-note",{title:"Daily note",top:"research",secs:["dn-archive"],html:()=>head({t:"Stocks end a bruising November higher",hub:["Research","research"]})+`<div class="band"><div class="wrap"><article class="note-body">
 <div class="dateline">Daily note · ${ASOF} · 5 minute read</div>
 <p><b>The close.</b> The S&amp;P 500 rose 0.65% to 7,344.73 and the Nasdaq Composite 1.45% to 24,479.21; the Dow added 0.1% to 50,823.73. It was a good end to a bad month: the Nasdaq lost 3.8% in November, the S&amp;P 500 3.1% and the Dow 1.8%, and all three were at one point more than 10% below their records.</p>
 <div class="chart" id="dnC" style="min-height:260px;margin:20px 0 6px"></div><p class="small mute">S&amp;P 500 and Nasdaq, rebased to 100 on 30 October. ${MODELLED}</p>
 <h3>Why it moved</h3><p>Two stories ran the month. The ouster and return of Nvidia's chief executive put a governance discount on the market's most important stock, and Anthropic's record-setting listing pulled money and attention across the AI complex. The Thanksgiving-week rebound was led by chips: the Philadelphia semiconductor index rose 4.7% on Friday alone.</p>
 <h3>Rates and the Fed</h3><p>The Fed meets on 8–9 December and futures give a quarter-point increase roughly 85–89% odds. Short bills rose about 15 bp over the month as that hike was priced, yet the 10-year finished almost exactly where it began, near 4.94%, after touching 5.12% in mid-month. Core PCE inflation ran at 3.3% in October; weekly jobless claims fell to 189,000.</p>
 <h3>Dollar, metals, crypto</h3><p>The dollar index rose 2.1% in November to 104.0, a 22-month high, and the euro slipped below 1.10. Gold fell about 6% as real yields rose, silver 10.6% and copper 14.6%. Bitcoin is near $59,400, down roughly 23% on the month after eight straight weekly losses; ether is near $1,656.</p>
 <h3>What to watch</h3><p>Friday's November payrolls (consensus about +90,000, unemployment 4.1%), then the Fed on 9 December, the ECB and Bank of England on 17 December and the Bank of Japan on 18 December.</p>
 <p class="small mute">Sources: ${srcLink("cnbc")}; ${srcLink("fox")}; ${srcLink("recap")}; ${srcLink("fed")}; ${srcLink("miyano")}; ${srcLink("pillows")}.</p></article>
 <section class="part" id="dn-archive"><h2>Every note</h2><p class="mute">One note every trading day, after the New York close. This edition carries the 30 November note; earlier notes will build up here, one per trading day.</p><table><tbody><tr class="click" onclick="location.hash='daily-note';scrollTo(0,0)"><td style="white-space:nowrap"><b>30 Nov 2026</b></td><td>Stocks end a bruising November higher</td></tr></tbody></table></section></div></div>`,
 init(){const r=s=>s.map(v=>v/s[0]*100);chart($("#dnC"),{x:PATHS.spx.x,series:[{name:"S&P 500",data:r(SERIES.spx),color:"var(--ink)"},{name:"Nasdaq",data:r(SERIES.ccmp),color:"var(--acc)"}],ref:100,yf:v=>nf(v,1)})}});

route("library",{title:"Research Library",top:"research",secs:LIBRARY.map(l=>"lib-"+l.sec.toLowerCase()),html:()=>head({t:"Research Library",hub:["Research","research"],d:"Short, dated pieces on what the month meant.",nav:LIBRARY.map(l=>[l.sec,"lib-"+l.sec.toLowerCase()])})+`<div class="band"><div class="wrap">${LIBRARY.map(l=>`<section class="part" id="lib-${l.sec.toLowerCase()}"><span class="tag">${l.sec}</span> <span class="small mute">${l.d}</span><h2 style="margin-top:8px">${esc(l.t)}</h2><article class="note-body">${l.b.map(p=>`<p>${esc(p)}</p>`).join("")}</article></section>`).join("")}</div></div>`});

route("chart-of-the-day",{title:"Chart of the day",top:"research",secs:["cotd-every"],html:()=>head({t:"The front end priced the hike; the long end shrugged",hub:["Research","research"],d:"Chart of the day, 30 November 2026"})+`<div class="band"><div class="wrap">
 <div class="chart" id="cotd" style="min-height:380px"></div><div class="legend"><span><i style="background:var(--acc)"></i>Change over November (bp)</span></div>
 <p style="margin-top:16px">Bills out to one year rose about 15 bp as markets priced a December hike. The 2-year barely moved and the 10-year finished up half a basis point. A Fed that is tightening into sticky inflation is flattening the curve from the front, while long bonds are bought as insurance.</p><p class="note">Changes 30 Oct to 27 Nov. ${srcLink("miyano")}</p>
 <section class="part" id="cotd-every"><h2>Every chart</h2><p class="mute">Earlier charts of the day will be kept here.</p></section></div></div>`,
 init(){chart($("#cotd"),{kind:"bar",x:["3M","6M","1Y","2Y","5Y","7Y","10Y"],series:[{data:[16.4,16.7,14.5,1.2,null,null,0.5],color:"var(--acc)"}],yf:v=>nf(v,0)+" bp"})}});

route("central-banks",{title:"Central banks",top:"research",secs:["cb-now","cb-rates","cb-world"],html:()=>head({t:"Central banks",hub:["Research","research"],d:"The world is tightening again, at different speeds.",nav:[["Policy rates now","cb-now"],["Every rate","cb-rates"],["Every central bank","cb-world"]]})+`<div class="band"><div class="wrap">
 <section class="part" id="cb-now"><h2>Policy rates now</h2>${cbTable()}</section>
 <section class="part" id="cb-rates"><h2>The four rates</h2><div class="bars" style="max-width:760px">${CENTRAL_BANKS.map(c=>`<div class="row"><span>${c.cb.replace("European Central Bank","ECB")}</span><span class="trk"><i style="width:${c.mid/5*100}%;background:var(--acc)"></i></span><span class="n" style="text-align:right">${nf(c.mid,2)}%</span></div>`).join("")}</div><p class="note">Fed shown at the midpoint of its range. Scale 0–5%.</p></section>
 <section class="part" id="cb-world"><h2>Every central bank</h2><p class="mute">The four above set the price of money for the world's main currencies. This year the ECB hiked twice (June and September), the Bank of Japan in September, the Fed in September and the Bank of England in November. ${srcLink("cbcal")}; ${srcLink("kpmg")}.</p></section></div></div>`});

route("recession-watch",{title:"Recession watch",top:"research",secs:["rw-curve","rw-sahm","rw-claims","rw-credit"],html:()=>head({t:"Recession watch",hub:["Research","research"],d:"Five signals that have warned before recessions, and where each stands.",nav:[["Treasury curve","rw-curve"],["Sahm rule","rw-sahm"],["Jobless claims","rw-claims"],["Credit and conditions","rw-credit"]]})+`<div class="band"><div class="wrap">
 <div class="grid g4">${[["Curve 10Y−3M","+67 bp","Positive: no inversion","up"],["Sahm rule","~0.0–0.1 pp","Trigger is 0.5 pp","up"],["Initial claims","189k","Lowest since mid-Oct","up"],["Credit spreads","Not recorded","See below","mute"]].map(s=>`<div class="card"><small class="mute">${s[0]}</small><div style="font:600 26px var(--ser)">${s[1]}</div><small class="${s[3]}">${s[2]}</small></div>`).join("")}</div>
 <section class="part" id="rw-curve"><h2>Treasury curve</h2><p>${esc(RW_TEXT.curve)} ${srcLink(RW_TEXT.curveSrc)}</p></section>
 <section class="part" id="rw-sahm"><h2>Sahm rule</h2><p>${esc(RW_TEXT.sahm)} ${srcLink(RW_TEXT.sahmSrc)}</p><div class="bars" style="max-width:600px"><div class="row"><span>Now (approx.)</span><span class="trk"><i style="width:${Math.min(100,Math.max(0,RW_TEXT.sahmVal/0.5*100))}%;background:${RW_TEXT.sahmVal>=0.5?"var(--dn)":"var(--up)"}"></i></span><span class="n" style="text-align:right">${nf(RW_TEXT.sahmVal,2)}</span></div><div class="row"><span>Trigger</span><span class="trk"><i style="width:100%;background:var(--dn)"></i></span><span class="n" style="text-align:right">0.50</span></div></div></section>
 <section class="part" id="rw-claims"><h2>Jobless claims</h2><p>${esc(RW_TEXT.claims)} ${srcLink(RW_TEXT.claimsSrc)}</p></section>
 <section class="part" id="rw-credit"><h2>Credit spread and financial conditions</h2><p>${esc(RW_TEXT.credit)}</p><p><a href="#cr-cycle">The credit cycle in detail</a> · <a href="#cds-monitor">Single-name credit monitor</a> · <a href="#vix-curve">Volatility curve</a></p></section></div></div>`});

route("market-history",{title:"Market history",top:"research",secs:["mh-over","mh-tl"],html:()=>head({t:"Market history",hub:["Research","research"],d:COPY.mhDek,nav:[["Every bear market","mh-over"],["Every episode","mh-tl"]]})+`<div class="band"><div class="wrap">
 <section class="part" id="mh-over"><h2>Peak to trough</h2><div class="chart" id="mhC" style="min-height:360px"></div><p class="note">Price declines in the S&amp;P 500 (and its predecessor index), rounded. ${esc(COPY.mhNote)}</p></section>
 <section class="part" id="mh-tl"><h2>Every episode</h2><div class="scroll"><table class="stack"><thead><tr><th>Episode</th><th>Peak</th><th>Trough</th><th class="n">Decline</th><th class="n">Months</th><th>Cause</th></tr></thead><tbody>${BEARS.map(b=>`<tr><td><b>${b.n}</b></td><td>${b.peak}</td><td>${b.trough}</td><td class="n dn">${b.dd}%</td><td class="n">${b.months}</td><td class="mute">${esc(b.cause)}</td></tr>`).join("")}</tbody></table></div>
 <h3 style="margin-top:28px">S&amp;P 500 total return by year</h3><div class="chart" id="mhY" style="min-height:260px"></div></section></div></div>`,
 init(){chart($("#mhC"),{kind:"bar",x:BEARS.map(b=>b.peak.slice(-4)),series:[{data:BEARS.map(b=>b.dd),color:"var(--dn)"}],yf:v=>nf(v,0)+"%"});
  const Y=Object.keys(SPX_TR);chart($("#mhY"),{kind:"bar",x:Y,series:[{data:Y.map(y=>SPX_TR[y]),colorFn:v=>v>=0?"var(--up)":"var(--dn)"}],yf:v=>nf(v,0)+"%"})}});

/* ===== Crypto ===== */
const CRYPTO_SECS=[["Where it trades","crypto-exchanges"],["Prices","crypto-prices"],["Bitcoin","crypto-bitcoin"],["Derivatives","crypto-derivatives"],["Network","crypto-network"],["Stablecoins & DeFi","crypto-stablecoins"]];
route("crypto",{title:"Crypto",html:()=>head({t:"Crypto",d:"Where the coins trade, what they are worth and how their networks run."})+`<div class="band"><div class="wrap">
 <div id="crE"></div><p class="small mute">Venues by home jurisdiction. On-chain venues have no address; they run wherever their validators do.</p>
 <div class="hubs" style="margin-top:24px">${CRYPTO_SECS.map((s,i)=>`<a href="#${s[1]}"><span class="num">${i+1}</span><h3>${s[0]}</h3></a>`).join("")}</div>
 <div class="grid g4" style="margin-top:28px">${["btc","eth","sol","xrp"].map(k=>kpiCard(instById(k))).join("")}</div></div></div>`,
 init(){$("#crE").innerHTML=earth(VENUES.filter(v=>v.lat||v.lon).map((v,i)=>({lat:v.lat+(i%3)*.8,lon:v.lon,label:v.n+" · "+v.where,text:v.n,size:2.6,left:["Bybit","Deribit","Kraken"].includes(v.n)})),{label:"Crypto venues"})}});
route("crypto-exchanges",{title:"Where it trades",top:"crypto",html:()=>head({t:"Where it trades",hub:["Crypto","crypto"],d:"Centralised exchanges, regulated futures and on-chain venues."})+`<div class="band"><div class="wrap">${earth(VENUES.filter(v=>v.lat||v.lon).map(v=>({lat:v.lat,lon:v.lon,label:v.n,size:2.6})))}<div class="scroll" style="margin-top:20px"><table class="stack"><thead><tr><th>Venue</th><th>Type</th><th>Home</th><th>What it is</th></tr></thead><tbody>${VENUES.map(v=>`<tr><td><b>${v.n}</b></td><td>${v.type}</td><td>${v.where}</td><td class="mute">${v.note}</td></tr>`).join("")}</tbody></table></div></div></div>`});
route("crypto-prices",{title:"Crypto prices",top:"crypto",html:()=>head({t:"Prices",hub:["Crypto","crypto"],d:"Bitcoin, ether and the large coins, as they last traded."})+`<div class="band"><div class="wrap"><div id="cpT">${overviewTable(INST.filter(i=>i.cls==="Crypto"))}</div><p id="cgLive" class="note"></p><div class="grid g2" style="margin-top:20px"><div><h3>Bitcoin, last three months</h3><div class="chart" id="cp1" style="min-height:260px"></div></div><div><h3>Ether, last three months</h3><div class="chart" id="cp2" style="min-height:260px"></div></div></div>${asofLine(MODELLED)}</div></div>`,
 init(){chart($("#cp1"),{x:PATHS.btc.x,series:[{data:SERIES.btc,color:"#e08a1e"}],marks:PATHS.btc.anch.map(a=>a[0]),yf:v=>"$"+nf(v/1000,0)+"k"});chart($("#cp2"),{x:PATHS.eth.x,series:[{data:SERIES.eth,color:"var(--acc)"}],marks:PATHS.eth.anch.map(a=>a[0]),yf:v=>"$"+nf(v,0)});
  fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,ripple,binancecoin&vs_currencies=usd&include_24hr_change=true").then(r=>r.json()).then(j=>{const m={btc:"bitcoin",eth:"ethereum",sol:"solana",xrp:"ripple",bnb:"binancecoin"};let n=0;for(const k in m)if(j[m[k]]){const i=instById(k);i.last=j[m[k]].usd;i.day=j[m[k]].usd_24h_change;i.name=i.name.replace(/ \(.+\)/,"");n++}
   if(n){$("#cpT").innerHTML=overviewTable(INST.filter(i=>i.cls==="Crypto"));$("#cgLive").textContent="Prices now live from CoinGecko."}}).catch(()=>{$("#cgLive").textContent="Recorded prices. Live prices from CoinGecko load when the site is on its own domain."})}});
route("crypto-bitcoin",{title:"Bitcoin",top:"crypto",html:()=>head({t:"Bitcoin",hub:["Crypto","crypto"],d:"Eight straight weekly losses, one short of the 2022 record."})+`<div class="band"><div class="wrap"><div class="grid g2"><div><div class="big">${fmtInst(instById("btc"))}</div><p class="${cl(instById("btc").mon)}">${sg(instById("btc").mon)} ${MONTH_LABEL} to date</p><div class="stats"><div><small>Supply cap</small><b>21m BTC</b></div><div><small>Block reward</small><b>3.125 BTC</b></div><div><small>Target block time</small><b>10 min</b></div><div><small>Next halving</small><b>~2028</b></div></div><p class="mute">The reward halves every 210,000 blocks, roughly every four years; the last halving was in April 2024. ${srcLink("pillows")}</p></div><div class="chart" id="bt" style="min-height:340px"></div></div>
 <h3 style="margin-top:24px">Key dates</h3><table><tbody>${BTC_LOG.map(r=>`<tr><td style="white-space:nowrap"><b>${r[0]}</b></td><td class="n">${r[1]}</td><td class="mute">${r[2]}</td></tr>`).join("")}</tbody></table></div></div>`,
 init(){chart($("#bt"),{x:PATHS.btc.x,series:[{data:SERIES.btc,color:"#e08a1e"}],hatch:"bt",marks:PATHS.btc.anch.map(a=>a[0]),yf:v=>"$"+nf(v/1000,0)+"k"})}});
route("crypto-derivatives",{title:"Crypto derivatives",top:"crypto",html:()=>head({t:"Derivatives",hub:["Crypto","crypto"],d:"Perpetuals, futures and options: where most crypto volume really trades."})+`<div class="band"><div class="wrap"><div class="grid g3"><div class="card"><h3>Perpetual futures</h3><p class="mute">Futures with no expiry. A funding payment between longs and shorts every few hours keeps the price near spot: positive funding means longs pay.</p></div><div class="card"><h3>Dated futures and basis</h3><p class="mute">CME and exchange futures trade at a premium (basis) to spot. Annualised basis is the carry a cash-and-carry trader earns.</p></div><div class="card"><h3>Options</h3><p class="mute">Most open interest sits on Deribit and CME. Large monthly expiries, often several billion dollars, can pin prices near big strikes.</p></div></div>
 <section class="part"><h2>Funding cost calculator</h2><div class="tool"><div class="inputs"><div class="field"><label for="fp">Position size ($)</label><input id="fp" type="number" value="10000"></div><div class="field"><label for="fr">Funding rate per 8 hours (%)</label><input id="fr" type="number" step="0.001" value="0.01"></div><div class="field"><label for="fd">Days held</label><input id="fd" type="number" value="30"></div></div><div class="result"><small class="mute">Funding paid by a long</small><div class="big" id="fo"></div><div class="stats" id="fs"></div></div></div></section></div></div>`,
 init(){const r=()=>{const p=+$("#fp").value,f=+$("#fr").value/100,d=+$("#fd").value,c=p*f*3*d;$("#fo").textContent="$"+nf(c,2);$("#fs").innerHTML=`<div><small>Annualised</small><b>${nf(f*3*365*100,1)}%</b></div><div><small>Per day</small><b>$${nf(p*f*3,2)}</b></div>`};["fp","fr","fd"].forEach(i=>$("#"+i).oninput=r);r()}});
route("crypto-network",{title:"Network",top:"crypto",html:()=>head({t:"Network",hub:["Crypto","crypto"],d:"How the chains run: miners, validators, fees and blocks."})+`<div class="band"><div class="wrap"><div class="grid g2"><div class="card"><h3>Bitcoin: proof of work</h3><p class="mute">Miners compete to find a block every ten minutes on average; difficulty adjusts every 2,016 blocks (about two weeks) to hold that pace. Miner revenue is the block reward plus fees, so a falling price squeezes the least efficient miners first.</p></div><div class="card"><h3>Ethereum: proof of stake</h3><p class="mute">Validators stake 32 ETH to propose and attest blocks every 12 seconds. Part of each fee is burned, so supply can shrink when activity is high.</p></div><div class="card"><h3>Solana</h3><p class="mute">A high-throughput proof-of-stake chain with sub-second slots, popular for trading and payments.</p></div><div class="card"><h3>What to watch</h3><p class="mute">Hash rate and difficulty (miner health), fees (demand for block space), active addresses, and exchange inflows ahead of selling.</p></div></div></div></div>`});
route("crypto-stablecoins",{title:"Stablecoins & DeFi",top:"crypto",html:()=>head({t:"Stablecoins & DeFi",hub:["Crypto","crypto"],d:"Dollars on a blockchain, and the markets built on them."})+`<div class="band"><div class="wrap"><div class="grid g2"><div class="card"><h3>Stablecoins</h3><p class="mute">Tokens pegged to a currency, mostly the dollar, and backed largely by Treasury bills. Tether (USDT) and USD Coin (USDC) dominate. Their reserves make stablecoin issuers sizeable buyers of short-dated Treasuries.</p></div><div class="card"><h3>Lending</h3><p class="mute">Protocols such as Aave let users borrow against crypto collateral at rates set by supply and demand; positions are liquidated automatically when collateral falls.</p></div><div class="card"><h3>Exchanges</h3><p class="mute">Automated market makers such as Uniswap price trades from pooled liquidity rather than an order book; on-chain perpetual venues such as Hyperliquid run order books on their own chains.</p></div><div class="card"><h3>Risks</h3><p class="mute">Smart-contract bugs, bridge hacks, oracle failures and runs on pegs. November's halt of swaps on THORChain is a reminder.</p></div></div></div></div>`});

/* ===== Contact and site pages ===== */
route("contact",{title:"Contact us",html:()=>head({t:"Contact us",d:"Questions, corrections, data requests or partnerships."})+`<div class="band"><div class="wrap"><div class="grid g2"><form id="cf" class="card" novalidate><div class="field"><label for="cn">Name</label><input id="cn" required autocomplete="name"></div><div class="field"><label for="ce">Email</label><input id="ce" type="email" required autocomplete="email"></div><div class="field"><label for="ct">Topic</label><select id="ct"><option>General</option><option>Correction</option><option>Data and methodology</option><option>Trade ideas</option><option>Partnerships</option></select></div><div class="field"><label for="cm">Message</label><textarea id="cm" required></textarea></div><button class="pri" type="submit">Prepare message</button><p id="cs" class="small" role="status" style="margin-top:12px"></p></form>
 <div><h3>Write to us</h3><p class="mute">${esc(SITE.email)}</p><p class="mute">Corrections are logged with the note they correct. We reply within two working days.</p></div></div></div></div>`,
 init(){$("#cf").onsubmit=e=>{e.preventDefault();const n=$("#cn").value.trim(),em=$("#ce").value.trim(),m=$("#cm").value.trim(),st=$("#cs");
  if(!n||!/^\S+@\S+\.\S+$/.test(em)||!m){st.className="small dn";st.textContent="Please add your name, a valid email and a message.";return}
  const href="mailto:"+SITE.email+"?subject="+encodeURIComponent("["+$("#ct").value+"] from "+n)+"&body="+encodeURIComponent(m+"\n\n"+n+" <"+em+">");
  st.className="small";st.innerHTML=`Ready. <a href="${esc(href)}">Open it in your email app</a>, or copy it to ${esc(SITE.email)}. Nothing has been sent yet.`}}});
const simplePage=(n,t,d,body)=>route(n,{title:t,html:()=>head({t,d})+`<div class="band"><div class="wrap"><article class="note-body">${body}</article></div></div>`});
simplePage("methodology","Methodology","How every figure is sourced, dated and checked.",`<h3>Recorded, then dated</h3><p>Every published figure carries the date of its close and a named source. Where a figure is from an earlier session (a Friday yield read on a Monday), the date is shown beside it.</p><h3>Modelled paths</h3><p>Charts mark recorded closes with circles. Between them, paths are drawn by a seeded random bridge so the shape is plausible; they are never presented as data.</p><h3>Derived figures</h3><p>Currency crosses, breakevens and spreads are computed from recorded inputs and labelled as derived.</p><h3>Tools</h3><p>The calculators use standard formulas (Black–Scholes, discounted cash flow, Macaulay and modified duration, mean–variance). Simulators use stated assumptions and random draws; results are illustrations, not forecasts.</p>`);
simplePage("sources","Data sources","Where the numbers on this page come from.",`<ul>${Object.values(SOURCES).map(s=>`<li style="margin-bottom:8px"><a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join("")}</ul><p>Live panels: TradingView (charts), CoinGecko (crypto prices) and Frankfurter (ECB reference rates), when the site runs on its own domain.</p>`);
simplePage("legal","Legal notice","For information only. Not investment advice.",`<p>${SITE.name} publishes research and tools for education and information. Nothing here is a recommendation to buy or sell any security or a personal recommendation. Past performance is not a guide to the future. Markets data may be delayed or contain errors; check prices with your broker before acting.</p><p>© 2026 ${SITE.name}. Third-party marks belong to their owners.</p>`);
simplePage("privacy","Privacy and cookies","What we keep, and where.",`<p>This site sets no tracking cookies. Your map layouts, application tracker and drills are saved only in your own browser's local storage and never leave your device. Clear your browser data to remove them.</p><p>Third-party panels (TradingView, CoinGecko, Frankfurter) load from their providers when available and follow those providers' terms and privacy policies.</p>`);

/* ===== Tools: 11 lab calculators + 9 simulators ===== */
const TOOLS=[];
const F=(id,label,val,a="")=>`<div class="field"><label for="${id}">${label}</label><input id="${id}" type="number" value="${val}" step="any" ${a}></div>`;
const V=id=>{const v=parseFloat($("#"+id).value);return isFinite(v)?v:0};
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
  const draw=()=>{$("#opL").innerHTML=legs.map((l,i)=>`<div class="grid" style="grid-template-columns:1.2fr .8fr 1fr 1fr auto;gap:6px;margin-bottom:8px;align-items:end"><div><label>Type</label><select data-i="${i}" data-f="0" aria-label="Leg ${i+1} type"><option ${l[0]==="call"?"selected":""}>call</option><option ${l[0]==="put"?"selected":""}>put</option><option ${l[0]==="stock"?"selected":""}>stock</option></select></div><div><label>Qty</label><input data-i="${i}" data-f="1" aria-label="Leg ${i+1} quantity" type="number" value="${l[1]}"></div><div><label>Strike</label><input data-i="${i}" data-f="2" aria-label="Leg ${i+1} strike" type="number" value="${l[2]}"></div><div><label>Premium</label><input data-i="${i}" data-f="3" aria-label="Leg ${i+1} premium" type="number" step="0.1" value="${l[3]}"></div><button class="sm" data-del="${i}" aria-label="Remove leg">✕</button></div>`).join("");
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
tool("black-scholes","Black–Scholes pricer","Lab","Options","Price European calls and puts and read every Greek.",()=>`<div class="tool"><div class="inputs">${F("bS","Spot price",100)}${F("bK","Strike",100)}${F("bT","Time to expiry (years)",1)}${F("bR","Risk-free rate (%)",4.6)}${F("bV","Volatility (%)",24)}${F("bQ","Dividend yield (%)",0)}</div>
 <div class="result"><div class="grid g2"><div><small class="mute">Call</small><div class="big" id="bC"></div></div><div><small class="mute">Put</small><div class="big" id="bP"></div></div></div><div class="scroll"><table style="margin-top:16px"><thead><tr><th>Greek</th><th class="n">Call</th><th class="n">Put</th><th>Means</th></tr></thead><tbody id="bG"></tbody></table></div><h3 style="margin-top:20px">Value against spot today</h3><div class="chart" id="bCh" style="min-height:260px"></div><div class="legend"><span><i style="background:var(--acc)"></i>Call</span><span><i style="background:var(--dn)"></i>Put</span></div></div></div>`,
 ()=>bind(["bS","bK","bT","bR","bV","bQ"],()=>{const S=V("bS"),K=V("bK"),T=Math.max(V("bT"),1e-4),r=V("bR")/100,s=Math.max(V("bV"),.01)/100,q=V("bQ")/100,o=bs(S,K,T,r,s,q);
  $("#bC").textContent=nf(o.c,2);$("#bP").textContent=nf(o.p,2);
  $("#bG").innerHTML=[["Delta",o.dc,o.dp,"Change in value per 1 move in spot"],["Gamma",o.g,o.g,"Change in delta per 1 move in spot"],["Vega",o.v,o.v,"Per 1 point of volatility"],["Theta",o.tc,o.tp,"Per calendar day"],["Rho",o.rc,o.rp,"Per 1 point of rates"]].map(g=>`<tr><td>${g[0]}</td><td class="n">${nf(g[1],4)}</td><td class="n">${nf(g[2],4)}</td><td class="mute small">${g[3]}</td></tr>`).join("");
  const xs=[],c=[],p=[];for(let i=0;i<=60;i++){const x=K*(.5+i/60);xs.push(x);const b=bs(x,K,T,r,s,q);c.push([x,b.c]);p.push([x,b.p])}
  xy($("#bCh"),{series:[{pts:c,color:"var(--acc)"},{pts:p,color:"var(--dn)"}],points:[{x:S,y:o.c,label:"Call "+nf(o.c,2)}],xf:v=>nf(v,0),yf:v=>nf(v,0),xl:"Spot"})}));

/* 3 Bond price and duration */
tool("bond-calculator","Bond price and duration","Lab","Bonds","Price a bond from its yield and see how much it moves when rates do.",()=>`<div class="tool"><div class="inputs">${F("dF","Face value",100)}${F("dC","Coupon (% a year)",4.5)}${F("dY","Yield to maturity (%)",4.94)}${F("dN","Years to maturity",10)}<div class="field"><label for="dQ">Coupons a year</label><select id="dQ"><option value="2">2</option><option value="1">1</option><option value="4">4</option></select></div></div>
 <div class="result"><small class="mute">Price</small><div class="big" id="dP"></div><div class="stats" id="dS"></div><h3>Price against yield</h3><div class="chart" id="dCh" style="min-height:260px"></div><p class="small mute">Dashed line: the duration estimate. The gap between the two is convexity.</p></div></div>`,
 ()=>{$("#dQ").onchange=()=>calc();const calc=()=>{const Fv=V("dF"),c=V("dC")/100,y=V("dY")/100,n=V("dN"),f=+$("#dQ").value,b=bond(Fv,c,y,n,f);
  $("#dP").textContent=nf(b.P,3);$("#dS").innerHTML=stat("Macaulay duration",nf(b.mac,2)+" yrs")+stat("Modified duration",nf(b.mod,2))+stat("Convexity",nf(b.conv,1))+stat("DV01",nf(b.P*b.mod/1e4,4))+stat("Price if +1%",nf(bond(Fv,c,y+.01,n,f).P,2));
  const a=[],t=[];for(let i=0;i<=50;i++){const yy=Math.max(.0001,y-.04+i*.0016);a.push([yy*100,bond(Fv,c,yy,n,f).P]);t.push([yy*100,b.P*(1-b.mod*(yy-y))])}
  xy($("#dCh"),{series:[{pts:a,color:"var(--acc)"},{pts:t,color:"var(--mute)",dash:1}],points:[{x:y*100,y:b.P,label:nf(b.P,2)}],xf:v=>nf(v,1)+"%",yf:v=>nf(v,0),xl:"Yield"})};bind(["dF","dC","dY","dN"],calc)});

/* 4 Yield to maturity */
tool("yield-to-maturity","Yield to maturity","Lab","Bonds","Find the yield implied by a bond's price.",()=>`<div class="tool"><div class="inputs">${F("yP","Price",96.5)}${F("yF","Face value",100)}${F("yC","Coupon (% a year)",4.25)}${F("yN","Years to maturity",7)}<div class="field"><label for="yQ">Coupons a year</label><select id="yQ"><option value="2">2</option><option value="1">1</option><option value="4">4</option></select></div></div>
 <div class="result"><small class="mute">Yield to maturity</small><div class="big" id="yY"></div><div class="stats" id="yS"></div><div class="chart" id="yCh" style="min-height:260px"></div></div></div>`,
 ()=>{const calc=()=>{const P=V("yP"),Fv=V("yF"),c=V("yC")/100,n=V("yN"),f=+$("#yQ").value;const y=ytm(P,Fv,c,n,f);
  $("#yY").textContent=nf(y*100,3)+"%";$("#yS").innerHTML=stat("Current yield",nf(c*Fv/P*100,3)+"%")+stat(P<Fv?"Discount":"Premium",nf(Math.abs(Fv-P),2))+stat("Modified duration",nf(bond(Fv,c,y,n,f).mod,2));
  const a=[];for(let i=0;i<=50;i++){const yy=Math.max(.0001,y-.04+i*.0016);a.push([yy*100,bond(Fv,c,yy,n,f).P])}xy($("#yCh"),{series:[{pts:a,color:"var(--acc)"}],points:[{x:y*100,y:P,label:"Price "+nf(P,2)}],xf:v=>nf(v,1)+"%",yf:v=>nf(v,0),xl:"Yield"})};$("#yQ").onchange=calc;bind(["yP","yF","yC","yN"],calc)});

/* 5 Portfolio analyser */
const ASSETS=[["US equities",7,16],["International equities",7.5,18],["Government bonds",4.6,6.5],["Corporate bonds",5.5,8],["Gold",4,15],["Cash",4,.5]];
const CORR=[[1,.85,-.1,.35,.05,0],[.85,1,-.05,.4,.15,0],[-.1,-.05,1,.75,.3,.1],[.35,.4,.75,1,.2,.05],[.05,.15,.3,.2,1,0],[0,0,.1,.05,0,1]];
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
  const wmv=minVarWeight(s1,s2,r);let best=0,bw=0;for(let i=0;i<=1000;i++){const p=P(i/1000),sh=(p.m-rf)/p.s;if(sh>best||i===0){best=sh;bw=i/1000}}
  const mv=P(wmv),tg=P(bw);xy($("#eC"),{x0:0,series:[{pts,color:"var(--acc)",w:2.8},{pts:[[0,rf],[tg.s*1.6,rf+best*tg.s*1.6]],color:"var(--mute)",dash:1}],points:[{x:mv.s,y:mv.m,label:"Minimum risk",color:"var(--ink)"},{x:tg.s,y:tg.m,label:"Best Sharpe",color:"var(--up)"}],xf:v=>nf(v,0)+"%",yf:v=>nf(v,1)+"%",xl:"Volatility"});
  $("#eS").innerHTML=stat("Min-risk weight in A",nf(wmv*100,0)+"%")+stat("Its volatility",nf(mv.s,2)+"%")+stat("Best-Sharpe weight in A",nf(bw*100,0)+"%")+stat("Its Sharpe",nf(best,2))}));

/* 8 Position size and VaR */
tool("position-sizing","Position size and value at risk","Lab","Risk & portfolio","Size a trade from your stop, then see what a bad day could cost.",()=>`<div class="tool"><div class="inputs"><h3>Size the trade</h3>${F("zA","Account ($)",25000)}${F("zR","Risk per trade (%)",1)}${F("zE","Entry price",100)}${F("zS","Stop price",94)}<h3 style="margin-top:18px">Value at risk</h3>${F("zV","Annual volatility (%)",28)}${F("zH","Horizon (days)",1)}<div class="field"><label for="zC">Confidence</label><select id="zC"><option value="1.645">95%</option><option value="2.326">99%</option></select></div></div>
 <div class="result"><small class="mute">Buy</small><div class="big" id="zN"></div><div class="stats" id="zO"></div><div class="stats" id="zVo"></div><p class="small mute">Parametric VaR assumes normal returns; real markets have fatter tails, so treat it as a floor on bad days, not a ceiling.</p></div></div>`,
 ()=>{const calc=()=>{const A=V("zA"),r=V("zR")/100,E=V("zE"),S=V("zS"),risk=Math.abs(E-S)||1e-9,n=Math.floor(A*r/risk),pv=n*E,z=+$("#zC").value,s=V("zV")/100*Math.sqrt(V("zH")/252);
  $("#zN").textContent=nf(n,0)+" shares";$("#zO").innerHTML=stat("Position value",money(pv,0))+stat("Share of account",nf(pv/A*100,1)+"%")+stat("Loss at stop",money(n*risk,0))+stat("Stop distance",nf(risk/E*100,2)+"%");
  const vr=varES(pv,s,z);$("#zVo").innerHTML=stat("Value at risk",money(vr.VaR,0))+stat("Expected shortfall",money(vr.ES,0))+stat("1σ move",money(s*pv,0))};$("#zC").onchange=calc;bind(["zA","zR","zE","zS","zV","zH"],calc)});

/* 9 DCF */
tool("dcf","Discounted cash flow","Lab","Valuation & growth","Value a company from its free cash flow, then test the assumptions that matter.",()=>`<div class="tool"><div class="inputs">${F("vF","Free cash flow this year ($m)",1000)}${F("vG1","Growth, years 1–5 (%)",10)}${F("vG2","Growth, years 6–10 (%)",5)}${F("vW","WACC (%)",9)}${F("vT","Terminal growth (%)",2.5)}${F("vD","Net debt ($m)",2000)}${F("vS","Shares (m)",500)}</div>
 <div class="result"><small class="mute">Value per share</small><div class="big" id="vO"></div><div class="stats" id="vSt"></div><div class="chart" id="vC" style="min-height:220px"></div><h3 style="margin-top:16px">Per share, by WACC and terminal growth</h3><div class="scroll"><table id="vX"></table></div></div></div>`,
 ()=>{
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
tool("trading-simulator","Trading Simulator","Simulators","Market replays","Trade an unnamed market day by day. You see only the past; the future arrives one bar at a time.",()=>`<div class="game"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px"><button class="pri" id="tsPlay">Play</button><button id="tsStep">Next day</button><select id="tsSp" style="width:auto" aria-label="Replay speed"><option value="400">Slow</option><option value="160" selected>Normal</option><option value="50">Fast</option></select><button id="tsNew">New market</button><span class="mute small" id="tsDay"></span></div>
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
 <div class="card" style="margin-top:20px"><h3>And now, ${ASOF_NOW_SHORT}?</h3><p class="mute" style="margin:0">${RW.map(r=>esc(r[0])+": "+esc(r[1])).join(" · ")}. The record will tell. See <a href="#recession-watch">Recession watch</a>.</p></div></div>`,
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
route("tools",{title:"Tools",html:()=>head({t:"Tools",d:`${TOOLS.length} tools that run in your browser: ${TOOLS.filter(t=>t.group==="Lab").length} calculators and ${TOOLS.filter(t=>t.group==="Simulators").length} simulators and trading-firm practice games.`})+`<div class="band"><div class="wrap" id="hm"></div><div class="wrap" style="margin-top:28px"><h2 id="lab-list">Lab</h2><div class="toolgrid">${TOOLS.filter(t=>t.group==="Lab").map(toolCard).join("")}</div><h2 style="margin-top:36px">Simulators</h2><div class="toolgrid">${TOOLS.filter(t=>t.group==="Simulators").map(toolCard).join("")}</div></div></div>`,
 init(){const cats=[...new Set(TOOLS.map(t=>t.cat))];hubMap($("#hm"),"tools",{t:"Tools",href:"tools",d:"Lab: options, bonds, risk, valuation. Simulators: replays and strategy games."},cats.map(c=>({t:c,href:TOOLS.find(t=>t.cat===c).group==="Lab"?"lab":"simulators",links:TOOLS.filter(t=>t.cat===c).map(t=>[t.name,"t-"+t.slug])})))}});
route("lab",{title:"Lab",top:"tools",html:()=>head({t:"Lab",hub:["Tools","tools"],d:"Eleven calculators for options, bonds, risk and portfolio, and valuation and growth."})+`<div class="band"><div class="wrap"><div class="toolgrid">${TOOLS.filter(t=>t.group==="Lab").map(toolCard).join("")}</div></div></div>`});
route("simulators",{title:"Simulators",top:"tools",html:()=>head({t:"Simulators",hub:["Tools","tools"],d:`${TOOLS.filter(t=>t.group==="Simulators").length} market replays, strategy games and trading-firm practice.`})+`<div class="band"><div class="wrap"><div class="toolgrid">${TOOLS.filter(t=>t.group==="Simulators").map(toolCard).join("")}</div></div></div>`});

/* ===== Data-driven routes (everything a daily refresh touches lives in data.js) ===== */
const lastNote=()=>NOTES[0];
const recMarks=k=>PATHS[k].anch.map(a=>a[0]);
route("home",{title:SITE.name,html:()=>{const k=["spx","us10y","dxy","btc"].map(instById),N=lastNote(),sp=instById("spx");
 return `<div class="band"><div class="wrap hero"><div><h1>${esc(SITE.tagline)}</h1><p class="lede">Live prices, real hedge-fund signals and plain-English research.</p>
 <p style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px"><a class="btn pri" href="#live-markets">Live Markets</a><a class="btn" href="#daily-note">Read today's note</a></p>
 <p class="small mute" style="margin-top:18px">${esc(ASOF_NOW)}</p></div>
 <figure style="margin:0"><div class="fig" id="heroC"></div><figcaption class="small mute">S&amp;P 500 since ${esc(PATHS.spx.x[0])}: last close ${fmtInst(sp)} (${sg(sp.day)} on the day). ${MODELLED}</figcaption></figure></div></div>
 <div class="band" style="padding-top:0"><div class="wrap"><div class="kpis">${k.map(i=>`<div><small>${esc(i.name)}</small><b>${fmtInst(i)}</b><small class="${cl(i.day??i.mon)}">${i.day!=null?sg(i.day)+" today":""}${i.mon!=null?(i.day!=null?" · ":"")+(i.bp?sg(i.mon*100,1," bp"):sg(i.mon))+" in "+MONTH_LABEL:""}</small></div>`).join("")}</div>
 <div class="grid g3" style="margin-top:28px">${N.points.map(p=>`<div><h3>${esc(p[0])}</h3><p class="mute">${esc(p[1])}</p></div>`).join("")}</div>
 <p><a href="#daily-note">The full note →</a></p></div></div>
 <div class="band" style="background:var(--soft)"><div class="wrap"><h2>Six desks, one record</h2><div class="hubs">${HUBS.map((h,i)=>`<a href="#${h[1]}"><span class="num">${i+1}</span><h3>${h[0]}</h3><p class="mute" style="margin:0">${h[2]}</p><p class="small mute" style="margin:6px 0 0">${h[3]}</p></a>`).join("")}</div></div></div>
 <div class="band"><div class="wrap" style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap"><h2 style="margin:0">Questions, corrections or ideas?</h2><a class="btn pri" href="#contact">Contact us</a></div></div>`},
 init(){chart($("#heroC"),{x:PATHS.spx.x,series:[{name:"S&P 500",data:SERIES.spx,color:"var(--ink)"}],hatch:"h",marks:recMarks("spx"),yf:v=>nf(v,0),label:"S&P 500"})}});

let noteIx=0;
route("daily-note",{title:"Daily note",top:"research",secs:["dn-archive"],html:()=>{const N=NOTES[noteIx]||NOTES[0];
 return head({t:N.title,hub:["Research","research"]})+`<div class="band"><div class="wrap"><article class="note-body">
 <div class="dateline">Daily note · ${esc(N.asof)}, after the New York close</div>
 ${N.body.map((b,i)=>`${i?`<h3>${esc(b[0])}</h3><p>`:`<p><b>${esc(b[0])}.</b> `}${esc(b[1])}</p>${i===0&&noteIx===0?`<div class="chart" id="dnC" style="min-height:260px;margin:20px 0 6px"></div><p class="small mute">S&amp;P 500 and Nasdaq, rebased to 100 on ${esc(PATHS.spx.x[0])}. ${MODELLED}</p>`:""}`).join("")}
 <p class="small mute">Sources: ${(N.sources||[]).map(srcLink).join("; ")}.</p></article>
 <section class="part" id="dn-archive"><h2>Every note</h2><p class="mute">One note every trading day, after the New York close.</p><table><tbody>${NOTES.map((n,i)=>`<tr class="click" data-i="${i}"><td style="white-space:nowrap"><b>${esc(n.date)}</b></td><td>${esc(n.title)}${i===noteIx?' <span class="tag">Reading</span>':""}</td></tr>`).join("")}</tbody></table></section></div></div>`},
 init(){if($("#dnC")){const r=s=>s.map(v=>v/s[0]*100);chart($("#dnC"),{x:PATHS.spx.x,series:[{name:"S&P 500",data:r(SERIES.spx),color:"var(--ink)"},{name:"Nasdaq",data:r(SERIES.ccmp),color:"var(--acc)"}],ref:100,yf:v=>nf(v,1)})}
  $$("tr[data-i]").forEach(t=>t.onclick=()=>{noteIx=+t.dataset.i;CUR="";go();scrollTo(0,0)})}});

route("chart-of-the-day",{title:"Chart of the day",top:"research",secs:["cotd-every"],html:()=>head({t:COTD.title,hub:["Research","research"],d:"Chart of the day, "+COTD.date})+`<div class="band"><div class="wrap">
 <div class="chart" id="cotd" style="min-height:380px"></div><div class="legend"><span><i style="background:var(--acc)"></i>${esc(COTD.legend)}</span></div>
 <p style="margin-top:16px">${esc(COTD.text)}</p><p class="note">${esc(COTD.note)} ${srcLink(COTD.src)}</p>
 <section class="part" id="cotd-every"><h2>Every chart</h2><p class="mute">Earlier charts of the day will be kept here.</p></section></div></div>`,
 init(){chart($("#cotd"),{kind:COTD.kind,x:COTD.x,series:[{data:COTD.data,color:"var(--acc)"}],yf:v=>nf(v,COTD.dp??0)+COTD.unit})}});

route("fed-rates",{title:"Fed & Rates",top:"markets",secs:["fr-policy","fr-pricing","fr-curve","fr-real"],
 html:()=>{const t10=instById("us10y"),tr=instById("tips10");return head({t:"Fed & Rates",hub:["Markets","markets"],d:"The policy rate, what markets price for the next meeting, the curve and real yields.",nav:[["Policy rate","fr-policy"],["What markets price","fr-pricing"],["Yield curve","fr-curve"],["Real rates","fr-real"]]})+`<div class="band"><div class="wrap">
 <section class="part" id="fr-policy"><div class="grid g2" style="align-items:center"><div><h2>Policy rate</h2><div class="big">${esc(FED.range)}</div><p class="mute" style="margin-top:10px">${esc(FED.text)}</p></div>
 <div class="card"><h3>Next decision</h3><p style="font:600 24px var(--ser);margin:0">${esc(FED.next)}</p><p class="mute">${esc(FED.nextNote)}</p><div id="cd" class="stats"></div></div></div></section>
 <section class="part" id="fr-pricing"><h2>What markets price</h2><div class="bars" style="max-width:720px">${FED.odds.map(r=>`<div class="row"><span>${esc(r[0])}</span><span class="trk"><i style="width:${r[1]}%;background:var(--acc)"></i></span><span class="n" style="text-align:right">${r[1]}%</span></div>`).join("")}</div><p class="note">${esc(FED.oddsNote)} ${srcLink(FED.src)}</p></section>
 <section class="part" id="fr-curve"><h2>Yield curve</h2><div class="grid g2"><div class="chart" id="frC" style="min-height:320px"></div><div><table><thead><tr><th>Maturity</th><th class="n">Yield</th></tr></thead><tbody>${CURVE.filter(c=>c[1]!=null).map(c=>`<tr><td>${c[0]}</td><td class="n">${nf(c[1])}%</td></tr>`).join("")}</tbody></table><p class="note">${CURVE_DATE?"US Treasury constant-maturity yields via FRED, "+dLab(CURVE_DATE)+", collected by the data pipeline.":srcLink("street")}</p></div></div></section>
 <section class="part" id="fr-real"><h2>Real rates</h2><div class="grid g3"><div class="card"><small class="mute">10-year nominal</small><div class="big" style="font-size:34px">${fmtInst(t10)}</div></div><div class="card"><small class="mute">10-year real (TIPS)</small><div class="big" style="font-size:34px">${fmtInst(tr)}</div></div><div class="card"><small class="mute">Implied 10-year inflation</small><div class="big" style="font-size:34px">${nf(t10.last-tr.last)}%</div></div></div><p class="note">Implied inflation is the nominal yield minus the real yield.</p></section></div></div>`},
 init(){const C=CURVE.filter(c=>c[1]!=null);chart($("#frC"),{x:C.map(c=>c[0]),series:[{data:C.map(c=>c[1]),color:"var(--acc)"}],marks:C.map((_,i)=>i),yf:v=>nf(v,2)+"%"});
  const t=Date.parse(FED.nextISO);const tick=()=>{const ms=t-Date.now(),el=$("#cd");if(!el)return;if(!(ms>0)){el.innerHTML="<div><small>Status</small><b>Decided</b></div>";return}
   const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);el.innerHTML=`<div><small>Days</small><b>${d}</b></div><div><small>Hours</small><b>${h}</b></div><div><small>Minutes</small><b>${m}</b></div>`};tick();const iv=setInterval(tick,30000);window.__cleanup=()=>clearInterval(iv)}});

{const old=ROUTES["recession-watch"],h=old.html;old.html=()=>h().replace(/<div class="grid g4">[\s\S]*?<\/div>\s*<section class="part" id="rw-curve"/,()=>`<div class="grid g4">${RW.map(s=>`<div class="card"><small class="mute">${esc(s[0])}</small><div style="font:600 26px var(--ser)">${esc(s[1])}</div><small class="${s[3]}">${esc(s[2])}</small></div>`).join("")}</div>\n <section class="part" id="rw-curve"`)}

/* ===== Real-time layer: streams prices in the visitor's browser. Nothing here runs on a server. =====
   - Crypto and gold (PAX Gold): Coinbase public WebSocket (tick by tick), plus CoinGecko every 60 s.
   - Indices, yields, FX and commodities: the intraday feed in marketslive.js, every minute.
   - Indices, yields, FX, commodities, heatmaps, news, calendar: TradingView's free embeddable widgets.
   Where a feed cannot load (blocked network, preview frames), the page keeps the dated record from data.js. */
const TV_SYM={spx:"FOREXCOM:SPXUSD",nikkei:"INDEX:NKY",dax:"INDEX:DEU40",gbpusd:"FX:GBPUSD",indu:"FOREXCOM:DJI",ndx:"FOREXCOM:NSXUSD",vix:"CAPITALCOM:VIX",sensex:"BSE:SENSEX",
 us2y:"FRED:DGS2",us10y:"FRED:DGS10",us30y:"FRED:DGS30",dxy:"CAPITALCOM:DXY",eurusd:"FX:EURUSD",usdjpy:"FX:USDJPY",usdinr:"FX_IDC:USDINR",gold:"OANDA:XAUUSD",silver:"OANDA:XAGUSD",copper:"CAPITALCOM:COPPER",
 brent:"TVC:UKOIL",wti:"TVC:USOIL",btc:"BITSTAMP:BTCUSD",eth:"BITSTAMP:ETHUSD",sol:"BINANCE:SOLUSDT",xrp:"BITSTAMP:XRPUSD",bnb:"BINANCE:BNBUSDT"}; /* every symbol checked to load in TradingView's free widgets; yields are FRED daily series */
const LIVE={on:false,src:"",t:null,hist:{}};
const tvTheme=()=>{const t=document.documentElement.dataset.theme;return t==="dark"||t==="light"?t:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")};

/* Mount a TradingView widget; if it has not drawn within 8 s, run the fallback instead. */
function tv(box,type,cfg,fallback){if(!box)return;box.classList.add("tvbox");
 const w=document.createElement("div");w.className="tradingview-widget-container";w.style.cssText="height:100%;width:100%";w.innerHTML='<div class="tradingview-widget-container__widget" style="height:100%;width:100%"></div>';
 const s=document.createElement("script");s.src=`https://s3.tradingview.com/external-embedding/embed-widget-${type}.js`;s.async=true;
 s.textContent=JSON.stringify(Object.assign({colorTheme:tvTheme(),theme:tvTheme(),isTransparent:true,locale:"en",width:"100%",height:"100%"},cfg));
 const fb=()=>{if(!box.isConnected||box.querySelector("iframe"))return;box.classList.remove("tvbox");box.classList.add("tvfb");if(fallback){box.innerHTML=fallback.html();fallback.init&&fallback.init(box)}else box.remove()};
 s.onerror=fb;w.appendChild(s);box.innerHTML="";box.appendChild(w);const tm=setTimeout(fb,8000);
 const mo=new MutationObserver(()=>{if(box.querySelector("iframe")){clearTimeout(tm);mo.disconnect();setLive("TradingView")}});mo.observe(box,{childList:true,subtree:true})}

/* Live status pill */
function setLive(src){LIVE.on=true;LIVE.t=new Date();if(src&&!LIVE.src.includes(src))LIVE.src=LIVE.src?LIVE.src+" + "+src:src;pill()}
function pill(){const p=$("#livePill");if(!p)return;if(LIVE.on){p.className="pill on";p.innerHTML=`<i></i>Live · ${LIVE.t.toLocaleTimeString("en-GB")}`;p.title="Streaming from "+LIVE.src}else{p.className="pill";p.innerHTML=`Close · ${esc(ASOF_NOW_SHORT)}`;p.title=ASOF_NOW}}

/* Write live values into every bound element: data-q = instrument id, data-f = last | day */
let renderQueued=false;
function liveRender(){if(renderQueued)return;renderQueued=true;requestAnimationFrame(()=>{renderQueued=false;
 for(const el of $$("[data-q][data-f]")){const i=instById(el.dataset.q);if(!i)continue;const f=el.dataset.f,v=f==="last"?fmtInst(i):sg(i.day);
  if(el.textContent!==v){const up=f==="last"?(+el.dataset.v<i.last):i.day>=0;el.textContent=v;el.dataset.v=i.last;if(f==="day")el.className=el.className.replace(/\b(up|dn)\b/g,"")+" "+cl(i.day);
   if(el.dataset.v0){el.classList.remove("fl-up","fl-dn");void el.offsetWidth;el.classList.add(up?"fl-up":"fl-dn")}el.dataset.v0=1}}
 pill()})}
function applyQuote(id,last,day,src){const i=instById(id);if(!i||!isFinite(last))return;i.last=last;if(isFinite(day))i.day=day;i.name=i.name.replace(/ \(.+\)/,"");i.live=src;
 (LIVE.hist[id]=LIVE.hist[id]||[]).push(last);if(LIVE.hist[id].length>240)LIVE.hist[id].shift();setLive(src);liveRender()}

/* Crypto: Coinbase WebSocket (tick by tick), CoinGecko every 60 s for the rest and as a fallback */
function cryptoFeed(){const P={btc:"BTC-USD",eth:"ETH-USD",sol:"SOL-USD",xrp:"XRP-USD",gold:"PAXG-USD"};let alive=false;
 const gecko=()=>fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,ripple,binancecoin&vs_currencies=usd&include_24hr_change=true").then(r=>r.json()).then(j=>{
  const m={btc:"bitcoin",eth:"ethereum",sol:"solana",xrp:"ripple",bnb:"binancecoin"};for(const k in m)if(j[m[k]]&&(k==="bnb"||!alive))applyQuote(k,j[m[k]].usd,j[m[k]].usd_24h_change,"CoinGecko")}).catch(()=>{});
 gecko();setInterval(gecko,60000);
 const open=()=>{try{const ws=new WebSocket("wss://ws-feed.exchange.coinbase.com");
  ws.onopen=()=>ws.send(JSON.stringify({type:"subscribe",product_ids:Object.values(P),channels:["ticker"]}));
  ws.onmessage=e=>{try{const d=JSON.parse(e.data);if(d.type!=="ticker")return;alive=true;const id=Object.keys(P).find(k=>P[k]===d.product_id);if(id)applyQuote(id,+d.price,(+d.price/+d.open_24h-1)*100,"Coinbase")}catch(x){}};
  ws.onclose=()=>{alive=false;setTimeout(open,15000)}}catch(e){}};open()}

/* Detail panel for any market */
function openQuote(id){const i=instById(id);if(!i)return;let m=$("#qm");if(!m){document.body.insertAdjacentHTML("beforeend",`<div class="modal" id="qm" role="dialog" aria-modal="true" aria-labelledby="qmT"><div class="card" style="max-width:860px"><div id="qmB"></div><p style="margin-top:14px"><button id="qmX">Close</button></p></div></div>`);m=$("#qm");
  $("#qmX").onclick=()=>m.classList.remove("open");m.onclick=e=>{if(e.target===m)m.classList.remove("open")};addEventListener("keydown",e=>{if(e.key==="Escape")m.classList.remove("open")})}
 const sym=TV_SYM[id];
 $("#qmB").innerHTML=`<span class="tag">${esc(i.cls)}</span><h2 id="qmT" style="margin:8px 0 4px">${esc(i.name)}</h2>
 <div style="display:flex;gap:18px;align-items:baseline;flex-wrap:wrap"><span class="big" data-q="${id}" data-f="last">${fmtInst(i)}</span><b data-q="${id}" data-f="day" class="${cl(i.day)}">${sg(i.day)}</b>${i.live?`<span class="pill on"><i></i>Live via ${esc(i.live)}</span>`:""}</div>
 <div class="stats">${stat("Day",sg(i.day))}${stat(MONTH_LABEL+" to date",i.bp?sg(i.mon*100,1," bp"):sg(i.mon))}${stat("Asset class",esc(i.cls))}${stat("Recorded close",esc(i.piped?dLab(i.piped):ASOF_SHORT))}</div>
 ${i.note?`<p>${esc(i.note)}</p>`:""}${typeof INFO!=="undefined"&&INFO[id]?explainHTML(INFO[id]):""}<div id="qmTV" style="height:340px"></div>${PATHS[id]?`<div class="chart" id="qmC" style="min-height:240px"></div>`:""}
 <p class="small mute">Record: ${srcLink(i.src)}${sym?` · <a href="https://www.tradingview.com/symbols/${encodeURIComponent(sym.replace(":","-"))}/" target="_blank" rel="noopener">Full chart on TradingView</a>`:""}</p>`;
 m.classList.add("open");$("#qmX").focus();
 if(sym)tv($("#qmTV"),"symbol-overview",{symbols:[[i.name.replace(/ \(.+\)/,""),sym+"|1D"]],chartOnly:false,autosize:true,showVolume:false,chartType:"area",lineWidth:2,dateRanges:["1d|1","1m|30","3m|60","12m|1D","60m|1W","all|1M"]},PATHS[id]?null:{html:()=>""});else $("#qmTV").remove();
 if(PATHS[id])chart($("#qmC"),{x:PATHS[id].x,series:[{data:SERIES[id],color:"var(--acc)"}],marks:PATHS[id].anch.map(a=>a[0]),yf:v=>nf(v,v<10?3:v<1000?1:0)})}
document.addEventListener("click",e=>{const t=e.target.closest("[data-open]");if(t){e.preventDefault();openQuote(t.dataset.open)}});

/* Our own live board (used on the home page and as a fallback for TradingView's) */
function board(ids){return `<table class="board"><tbody>${ids.map(id=>{const i=instById(id);return `<tr data-open="${id}" tabindex="0"><td><b>${esc(i.name.replace(/ \(.+\)/,""))}</b><br><small class="mute">${esc(i.cls)}</small></td><td class="n"><span data-q="${id}" data-f="last">${fmtInst(i)}</span></td><td class="n"><span data-q="${id}" data-f="day" class="chg ${cl(i.day)}">${sg(i.day)}</span></td></tr>`}).join("")}</tbody></table>`}

/* ===== The front page ===== */
route("home",{title:SITE.name,html:()=>{const N=NOTES[0];return `
 <div class="band fp"><div class="wrap">
  <div class="fp-hero"><div><h1>${esc(SITE.tagline)}</h1><p class="lede">Live prices, real hedge-fund signals and plain-English research, all in one place.</p>
   <p class="small mute" style="margin:14px 0 0">New here? The narrated video shows where everything is in under two minutes.</p>
   <div class="fp-meta" style="margin-top:16px"><a class="btn pri" href="#live-markets">Live Markets</a><a class="btn" href="#morning-call">Morning call</a><a class="btn" href="#ideas">Trade ideas</a></div><p id="livePill2" class="small mute" style="margin-top:12px">${esc(ASOF_NOW)}</p></div>
   <figure class="tour"><video id="tourV" src="media/tour.mp4" poster="media/tour-poster.jpg" muted loop playsinline preload="metadata" controls aria-label="A quick video tour of Sharp Markets: the home page, morning call, trade ideas, an execution ticket, book risk, the curve lab, backtests, research, the data pipeline and the tools"></video>
   <button class="tour-sound" id="tourS" type="button" aria-label="Play the tour from the start with sound">🔊 Play with sound</button>
   <figcaption class="small mute">A narrated tour of the site, 1 min 40 s.</figcaption></figure></div>
  ${typeof MORNING!=="undefined"&&MORNING?`<a class="mcbar" href="#morning-call"><span class="tag">Morning call · ${esc(MORNING.date.split(" ").slice(0,3).join(" "))}</span> <b>${esc(MORNING.headline)}</b> <span aria-hidden="true">→</span></a>`:""}<div class="fp-grid">
   <article class="fp-lead"><span class="tag">Daily note · ${esc(N.date)}</span><h2><a href="#daily-note" style="text-decoration:none">${esc(N.title)}</a></h2>
    ${N.points.map(p=>`<h3>${esc(p[0])}</h3><p class="mute">${esc(p[1])}</p>`).join("")}<p><a href="#daily-note">Read the note →</a></p></article>
   <div class="fp-chart"><div class="fp-h"><b>S&amp;P 500</b><span data-q="spx" data-f="last">${fmtInst(instById("spx"))}</span><span data-q="spx" data-f="day" class="${cl(instById("spx").day)}">${sg(instById("spx").day)}</span></div><div id="fpTV" style="height:420px"></div></div>
   <aside class="fp-board"><div class="fp-h"><b>Markets now</b><a class="small" href="#lm-overview">All</a></div>${board(["spx","ccmp","indu","vix","us10y","dxy","eurusd","gold","brent","btc","eth"])}<p class="small mute" style="margin:8px 0 0">Select a market for detail. Crypto streams live; the rest shows the last close until the live panels load.</p></aside>
  </div></div></div>
 <div class="band" style="padding-top:0"><div class="wrap"><div class="fp-h"><h2 style="margin:0">Signals, live</h2><a class="small" href="#signals">All nine</a></div><div class="sigs" id="fpSig">${["predictions","positioning","leverage","options"].map(k=>sigTile(SIGNALS.find(s=>s.id===k))).join("")}</div></div></div>
 <div class="band" style="padding-top:0"><div class="wrap"><div class="fp-h"><h2 style="margin:0">Every market, live</h2></div><div id="fpOV" style="height:520px"></div></div></div>
 <div class="band" style="background:var(--soft)"><div class="wrap"><div class="fp-h"><h2 style="margin:0">S&amp;P 500 heatmap</h2><span class="small mute">Size by market value, colour by today's move</span></div><div id="fpHM" style="height:560px"></div></div></div>
 <div class="band"><div class="wrap grid g2" style="align-items:start">
  <div><div class="fp-h"><h2 style="margin:0">Newswire</h2></div><div id="fpNW" style="height:560px"></div></div>
  <div><div class="fp-h"><h2 style="margin:0">Economic calendar</h2><a class="small" href="#calendar">All</a></div><div id="fpEC" style="height:560px"></div></div></div></div>
 <div class="band" style="padding-top:0"><div class="wrap grid g2" style="align-items:start">
  <div class="card"><div class="fp-h"><h3 style="margin:0">Crypto, tick by tick</h3><a class="small" href="#crypto-prices">Prices</a></div>${board(["btc","eth","sol","xrp","bnb"])}<div class="chart" id="fpBT" style="min-height:160px;margin-top:10px"></div></div>
  <div class="card"><div class="fp-h"><h3 style="margin:0">The Fed, next</h3><a class="small" href="#fed-rates">Fed &amp; Rates</a></div><div class="big" style="font-size:34px">${esc(FED.range)}</div><p class="mute small">${esc(FED.next)}</p>
   <div class="bars">${FED.odds.map(r=>`<div class="row"><span>${esc(r[0])}</span><span class="trk"><i style="width:${r[1]}%;background:var(--acc)"></i></span><span style="text-align:right">${r[1]}%</span></div>`).join("")}</div><div id="fpCD" class="stats"></div></div></div></div>
 <div class="band" style="padding-top:0"><div class="wrap"><div class="fp-h"><h2 style="margin:0">Which markets are open</h2><a class="small" href="#world">World</a></div><div id="fpW"></div></div></div>
 <div class="band" style="background:var(--soft)"><div class="wrap"><h2>Six desks</h2><div class="hubs">${HUBS.map((h,i)=>`<a href="#${h[1]}"><span class="num">${i+1}</span><h3>${h[0]}</h3><p class="mute" style="margin:0">${h[2]}</p><p class="small mute" style="margin:6px 0 0">${h[3]}</p></a>`).join("")}</div></div></div>`},
 init(){{const v=$("#tourV"),b=$("#tourS");if(v){if(matchMedia("(min-width:760px)").matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches)v.play().catch(()=>{});
  const hide=()=>{if(!v.muted&&b)b.hidden=true};v.addEventListener("volumechange",hide);if(b)b.onclick=()=>{v.muted=false;v.loop=false;v.currentTime=0;v.play().catch(()=>{});hide()}}}
  ["predictions","positioning","leverage","options"].forEach(k=>fillTile(SIGNALS.find(s=>s.id===k)));
  tv($("#fpTV"),"advanced-chart",{autosize:true,symbol:TV_SYM.spx,interval:"5",timezone:"America/New_York",style:"3",hide_top_toolbar:false,hide_legend:false,allow_symbol_change:true,save_image:false,calendar:false,support_host:"https://www.tradingview.com"},
   {html:()=>`<div class="chart" id="fpFb" style="height:100%"></div>`,init:()=>chart($("#fpFb"),{x:PATHS.spx.x,series:[{data:SERIES.spx,color:"var(--ink)"}],hatch:"fp",marks:PATHS.spx.anch.map(a=>a[0]),yf:v=>nf(v,0)})});
  tv($("#fpOV"),"market-overview",{dateRange:"1D",showChart:true,showSymbolLogo:true,showFloatingTooltip:true,tabs:[
   {title:"Indices",symbols:[["spx","S&P 500"],["ndx","Nasdaq 100"],["indu","Dow"],["vix","VIX"],["sensex","Sensex"]].map(s=>({s:TV_SYM[s[0]],d:s[1]})).concat([{s:"CAPITALCOM:UK100",d:"FTSE 100"},{s:"INDEX:DEU40",d:"DAX"},{s:"INDEX:NKY",d:"Nikkei 225"}])},
   {title:"US yields (daily)",symbols:[["us2y","US 2Y"],["us10y","US 10Y"],["us30y","US 30Y"]].map(s=>({s:TV_SYM[s[0]],d:s[1]}))},
   {title:"FX",symbols:[["dxy","Dollar index"],["eurusd","EUR/USD"],["usdjpy","USD/JPY"],["usdinr","USD/INR"]].map(s=>({s:TV_SYM[s[0]],d:s[1]})).concat([{s:"FX:GBPUSD",d:"GBP/USD"},{s:"FX:USDCHF",d:"USD/CHF"}])},
   {title:"Commodities",symbols:[["gold","Gold"],["silver","Silver"],["brent","Brent"],["wti","WTI"]].map(s=>({s:TV_SYM[s[0]],d:s[1]})).concat([{s:"CAPITALCOM:NATURALGAS",d:"Natural gas"},{s:TV_SYM.copper,d:"Copper"}])},
   {title:"Crypto",symbols:["btc","eth","sol","xrp","bnb"].map(k=>({s:TV_SYM[k],d:instById(k).name.replace(/ \(.+\)/,"")}))}]},
   {html:()=>overviewTable(INST),init:()=>{}});
  tv($("#fpHM"),"stock-heatmap",{dataSource:"SPX500",grouping:"sector",blockSize:"market_cap_basic",blockColor:"change",exchanges:[],hasTopBar:false,isDataSetEnabled:false,isZoomEnabled:true,hasSymbolTooltip:true,isMonoSize:false},
   {html:()=>`<p class="mute small">The live S&amp;P 500 heatmap loads on the published site. Recorded month-to-date moves:</p><div class="heat">${INST.filter(i=>i.mon!=null&&!i.bp).sort((a,b)=>a.mon-b.mon).map(i=>`<div data-open="${i.id}" style="background:${heatC(i.mon,12)};cursor:pointer"><b>${esc(i.name.replace(/ \(.+\)/,""))}</b>${sg(i.mon)}</div>`).join("")}</div>`});
  tv($("#fpNW"),"timeline",{feedMode:"market",market:"stock",displayMode:"regular"},
   {html:()=>`<div class="scroll">${NOTES.slice(0,5).map(n=>`<p><span class="small mute">${esc(n.date)}</span><br><a href="#daily-note"><b>${esc(n.title)}</b></a></p>`).join("")}${LIBRARY.map(l=>`<p><span class="small mute">${esc(l.sec)} · ${esc(l.d)}</span><br><a href="#lib-${l.sec.toLowerCase()}"><b>${esc(l.t)}</b></a></p>`).join("")}</div>`});
  tv($("#fpEC"),"events",{importanceFilter:"0,1",countryFilter:"us,eu,gb,jp,cn,in"},
   {html:()=>`<table class="stack"><thead><tr><th>Date</th><th>Event</th><th>Expected</th></tr></thead><tbody>${CALENDAR.map(e=>`<tr><td style="white-space:nowrap"><b>${esc(e.d)}</b><br><small class="mute">${esc(e.t)}</small></td><td>${esc(e.what)}</td><td>${esc(e.cons)}</td></tr>`).join("")}</tbody></table>`});
  const S=EXCH.map(x=>({...x,...sessionState(x)}));$("#fpW").innerHTML=earth(S.map(x=>({lat:x.lat,lon:x.lon,label:x.n+(x.open?" (open)":" (closed)"),color:x.open?"var(--up)":"var(--mute)",size:x.open?3.4:2.4,text:x.open?x.n.split(" (")[0]:""})),{label:"Exchanges open now"});
  const bt=()=>{const h=LIVE.hist.btc;if(h&&h.length>2)chart($("#fpBT"),{x:h.map((_,i)=>i===h.length-1?"now":""),series:[{data:h,color:"#e08a1e"}],yf:v=>"$"+nf(v,0),endLabel:1});else chart($("#fpBT"),{x:PATHS.btc.x,series:[{data:SERIES.btc,color:"#e08a1e"}],yf:v=>"$"+nf(v/1000,0)+"k"})};bt();
  const t=Date.parse(FED.nextISO),tick=()=>{const ms=t-Date.now(),el=$("#fpCD");if(!el)return;if(!(ms>0)){el.innerHTML="";return}el.innerHTML=stat("Days",Math.floor(ms/864e5))+stat("Hours",Math.floor(ms%864e5/36e5))+stat("Minutes",Math.floor(ms%36e5/6e4))};tick();
  const iv=setInterval(()=>{tick();bt()},5000);window.__cleanup=()=>clearInterval(iv);liveRender()}});

/* Live widgets on the inner pages, added after each page draws */
const TV_EXTRA={
 "live-markets":()=>{const h=$("#lm-heatmap");if(h){h.insertAdjacentHTML("beforeend",'<h3 style="margin-top:24px">S&amp;P 500, live</h3><div id="xHM" style="height:520px"></div>');tv($("#xHM"),"stock-heatmap",{dataSource:"SPX500",grouping:"sector",blockSize:"market_cap_basic",blockColor:"change",hasTopBar:false,isZoomEnabled:true,hasSymbolTooltip:true})}
  const s=$("#lm-screener");if(s){s.insertAdjacentHTML("beforeend",'<h3 style="margin-top:24px">Every US share, live</h3><div id="xSC" style="height:560px"></div>');tv($("#xSC"),"screener",{defaultColumn:"overview",defaultScreen:"most_capitalized",market:"america",showToolbar:true})}
  const f=$("#lm-fx");if(f){f.insertAdjacentHTML("beforeend",'<h3 style="margin-top:24px">Cross rates, live</h3><div id="xFX" style="height:420px"></div>');tv($("#xFX"),"forex-cross-rates",{currencies:["EUR","USD","JPY","GBP","CHF","AUD","CAD","CNY","INR"]})}},
 "calendar":()=>{const c=$("#cal-week");if(c){c.insertAdjacentHTML("afterbegin",'<div id="xEC" style="height:560px;margin-bottom:20px"></div>');tv($("#xEC"),"events",{importanceFilter:"-1,0,1",countryFilter:"us,eu,gb,jp,cn,in,ch,ca,au"})}},
 "fx":()=>{const p=$("#fx-pairs");if(p){p.insertAdjacentHTML("beforeend",'<div id="xFX2" style="height:420px;margin-top:20px"></div>');tv($("#xFX2"),"forex-cross-rates",{currencies:["EUR","USD","JPY","GBP","CHF","AUD","CAD","INR"]})}},
 "crypto-prices":()=>{const w=$("#cpT");if(w){w.insertAdjacentHTML("afterend",'<h3 style="margin-top:24px">The whole market, live</h3><div id="xCH" style="height:520px"></div>');tv($("#xCH"),"crypto-coins-heatmap",{dataSource:"Crypto",blockSize:"market_cap_calc",blockColor:"change",hasTopBar:false,isZoomEnabled:true,hasSymbolTooltip:true})}},
 "companies":()=>{const w=$("#coQ")&&$("#coQ").closest(".wrap");if(w)w.insertAdjacentHTML("afterbegin",'<div id="xCO" style="height:520px;margin-bottom:24px"></div>');tv($("#xCO"),"stock-heatmap",{dataSource:"SPX500",grouping:"sector",blockSize:"market_cap_basic",blockColor:"change",hasTopBar:false,isZoomEnabled:true,hasSymbolTooltip:true})}
};
{const g=go;go=function(){const before=CUR;g();if(CUR!==before&&TV_EXTRA[CUR])try{TV_EXTRA[CUR]()}catch(e){}liveRender()}}

/* Header: live pill, and TradingView's streaming tape over ours when it loads */
function liveHeader(){const m=$(".mast");if(m&&!$("#livePill"))$(".logo",m).insertAdjacentHTML("afterend",'<span id="livePill" class="pill"></span>');pill();
 const tape=$(".tape");if(tape){const box=document.createElement("div");box.style.cssText="height:0;overflow:hidden";tape.after(box);
  tv(box,"ticker-tape",{symbols:[["spx","S&P 500"],["ndx","Nasdaq 100"],["indu","Dow"],["vix","VIX"],["dxy","Dollar index"],["eurusd","EUR/USD"],["usdjpy","USD/JPY"],["gold","Gold"],["brent","Brent"],["btc","Bitcoin"],["eth","Ether"]].map(([k,t])=>({proName:TV_SYM[k],title:t})),showSymbolLogo:false,displayMode:"adaptive"},{html:()=>""});
  new MutationObserver((_,o)=>{if(box.querySelector("iframe")){box.style.height="46px";tape.style.display="none";o.disconnect()}}).observe(box,{childList:true,subtree:true})}}

/* ===== Intraday markets feed: every index, yield, FX rate and commodity, through the day =====
   A GitHub Action (.github/workflows/markets-live.yml, pipeline/markets_live.py) fetches quotes every
   10 minutes on weekdays and pushes markets_live.json to the `live-markets` branch. This polls it every
   minute and writes each quote into the page through applyQuote (realtime.js), but only when the quote
   is at least as recent as the recorded close. Crypto and gold stream from Coinbase instead. */
const MARKETS_LIVE_URL="https://raw.githubusercontent.com/SachinMS206/Sharp-Markets/live-markets/markets_live.json";
const MKT={t:null,n:0};
function marketsFeed(){
 const pull=()=>fetch(MARKETS_LIVE_URL+"?t="+Math.floor(Date.now()/6e4),{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{
  if(!j||!j.quotes)return;let n=0;
  for(const id in j.quotes){const q=j.quotes[id],i=instById(id);if(!i||!q||!isFinite(q.last))continue;
   const qd=new Date(q.ts*1000).toISOString().slice(0,10),rec=i.piped||recISO(i);if(qd<rec)continue;
   applyQuote(id,+q.last,q.day!=null?+q.day:NaN,(q.src||"intraday feed")+", "+new Date(q.ts*1000).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}));n++}
  if(n){MKT.t=new Date(j.generated);MKT.n=n}}).catch(()=>{});
 pull();setInterval(pull,60000)}

/* ===== Signals: nine real, live alternative-data feeds, each explained. All fetched in the visitor's browser. ===== */
const CACHE={};
async function getJSON(url,opt={},ttl=55000){const k=url+(opt.body||"");const c=CACHE[k];if(c&&Date.now()-c.t<ttl)return c.v;
 const r=await fetch(url,opt);if(!r.ok)throw new Error(r.status);const v=url.includes("format=csvdata")?await r.text():await r.json();CACHE[k]={t:Date.now(),v};return v}
const ymd=d=>d.toISOString().slice(0,10).replace(/-/g,"");
const median=a=>{const s=[...a].sort((x,y)=>x-y);return s.length?s[Math.floor(s.length/2)]:NaN};
const pctRank=(a,v)=>a.length?a.filter(x=>x<=v).length/a.length*100:NaN;
const bn=v=>Math.abs(v)>=1e12?nf(v/1e12,2)+"tn":Math.abs(v)>=1e9?nf(v/1e9,1)+"bn":Math.abs(v)>=1e6?nf(v/1e6,1)+"m":nf(v,0);
const ord=n=>{n=Math.round(n);const s=["th","st","nd","rd"],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])};
const ago=t=>{const s=Math.round((Date.now()-t)/1000);return s<60?s+"s ago":s<3600?Math.round(s/60)+" min ago":Math.round(s/3600)+" h ago"};

/* Each signal: id, title, what (plain English), how (how funds use it), src [name,url], every (refresh ms), load() -> {fig, sub, read, body(html), after(el)} */
const CFTC=[["099741","Euro"],["097741","Japanese yen"],["096742","British pound"],["092741","Swiss franc"],["088691","Gold"],["067651","WTI crude"],["13874A","S&P 500 e-mini"],["043602","10-year Treasury note"],["133741","Bitcoin (CME)"]];
const WIKI=[["Nvidia","Nvidia"],["Bitcoin","Bitcoin"],["Recession","Recession"],["Inflation","Inflation"],["Federal_Reserve","Federal Reserve"],["Anthropic","Anthropic"],["Stock_market_crash","Stock market crash"],["Gold_as_an_investment","Gold as an investment"]];
const SIGNALS=[
 {id:"positioning",t:"Positioning",tag:"Futures",every:9e5,src:["CFTC Commitments of Traders (legacy, futures only)","https://publicreporting.cftc.gov/"],
  what:"Every Friday the US regulator publishes how speculators (hedge funds and other large non-commercial traders) are positioned in futures, as of the Tuesday before.",
  how:"When speculators are at an extreme of their range, the trade is crowded: there are few buyers left if they are long, and a squeeze risk if they are short. Funds watch the percentile, not the level.",
  async load(){const codes=CFTC.map(c=>`'${c[0]}'`).join(",");
   const rows=await getJSON(`https://publicreporting.cftc.gov/resource/6dca-aqww.json?$select=cftc_contract_market_code,report_date_as_yyyy_mm_dd,noncomm_positions_long_all,noncomm_positions_short_all,open_interest_all&$where=cftc_contract_market_code in(${codes})&$order=report_date_as_yyyy_mm_dd DESC&$limit=${CFTC.length*160}`,{},9e5);
   const by={};for(const r of rows){(by[r.cftc_contract_market_code]=by[r.cftc_contract_market_code]||[]).push({d:r.report_date_as_yyyy_mm_dd.slice(0,10),net:(+r.noncomm_positions_long_all)-(+r.noncomm_positions_short_all),oi:+r.open_interest_all})}
   const L=CFTC.filter(c=>by[c[0]]).map(([code,name])=>{const s=by[code].slice(0,156).reverse(),last=s[s.length-1],y=s.slice(-52).map(x=>x.net);return{code,name,s,last,pct:pctRank(y,last.net),chg:last.net-s[s.length-2].net,share:last.net/last.oi*100}});
   if(!L.length)throw new Error("no data");const ext=[...L].sort((a,b)=>Math.abs(b.pct-50)-Math.abs(a.pct-50))[0];
   return{fig:ord(ext.pct),sub:`percentile, ${ext.name} (52 weeks)`,read:`Most extreme: speculators in ${ext.name} are ${ext.last.net>=0?"net long":"net short"} at the ${ord(ext.pct)} percentile of the past year. Report dated ${L[0].last.d}.`,spark:ext.s.slice(-52).map(x=>x.net),
    body:`<div class="bars">${L.map(x=>`<div class="row" style="grid-template-columns:11em minmax(0,1fr) 9em"><span>${esc(x.name)}</span><span class="trk"><i style="left:0;width:${x.pct}%;background:${x.pct>=85||x.pct<=15?"var(--dn)":"var(--acc)"}"></i><i style="left:50%;width:1px;background:var(--ink)"></i></span><span style="text-align:right">${ord(x.pct)} · ${x.last.net>=0?"long":"short"}</span></div>`).join("")}</div>
     <p class="small mute">Bar = where today's net position sits in its 52-week range. Red = crowded (above 85th or below 15th percentile).</p>
     <div class="field" style="max-width:320px;margin-top:16px"><label for="cfS">Chart a market</label><select id="cfS">${L.map((x,i)=>`<option value="${i}" ${x===ext?"selected":""}>${esc(x.name)}</option>`).join("")}</select></div><div class="chart" id="cfC" style="min-height:280px"></div>
     <div class="scroll"><table style="margin-top:12px"><thead><tr><th>Market</th><th class="n">Net contracts</th><th class="n">Week change</th><th class="n">% of open interest</th><th class="n">52w percentile</th></tr></thead><tbody>${L.map(x=>`<tr><td>${esc(x.name)}</td><td class="n ${cl(x.last.net)}">${nf(x.last.net,0)}</td><td class="n ${cl(x.chg)}">${sg(x.chg,0,"")}</td><td class="n">${nf(x.share,1)}%</td><td class="n">${ord(x.pct)}</td></tr>`).join("")}</tbody></table></div>`,
    after(){const dr=()=>{const x=L[+$("#cfS").value];chart($("#cfC"),{x:x.s.map(r=>r.d.slice(2)),series:[{data:x.s.map(r=>r.net),color:"var(--acc)"}],zero:1,ref:0,yf:v=>bn(v)})};$("#cfS").onchange=dr;dr()}}}},
 {id:"predictions",t:"Prediction markets",tag:"Odds",every:6e4,src:["Polymarket (gamma API)","https://polymarket.com/"],
  what:"Markets where people bet real money on outcomes: central-bank decisions, elections, data releases, company events. Prices are probabilities.",
  how:"Compare the betting odds with what futures imply for the same event. When the two disagree, one of them is wrong, and that is a trade. Shifts in odds also move faster than analyst surveys.",
  async load(){const ev=await getJSON("https://gamma-api.polymarket.com/events?closed=false&order=volume24hr&ascending=false&limit=14");
   const L=ev.map(e=>{const ms=(e.markets||[]).filter(m=>!m.closed).map(m=>{let p=[];try{p=JSON.parse(m.outcomePrices||"[]").map(Number)}catch(x){}return{q:m.groupItemTitle||m.question,p:p[0],v:+m.volume24hr||0}}).filter(m=>isFinite(m.p)).sort((a,b)=>b.p-a.p);return{t:e.title,slug:e.slug,v:+e.volume24hr||0,ms}}).filter(e=>e.ms.length);
   const fed=L.find(e=>/fed/i.test(e.t)),top=fed||L[0];
   return{fig:nf(top.ms[0].p*100,0)+"%",sub:esc(top.ms[0].q),read:`${top.t}: the market's favourite is "${top.ms[0].q}" at ${nf(top.ms[0].p*100,0)}%.`,
    body:`<div class="grid g2">${L.slice(0,12).map(e=>`<div class="card"><h3 style="font-size:18px">${esc(e.t)}</h3><div class="bars">${e.ms.slice(0,4).map(m=>`<div class="row" style="grid-template-columns:minmax(0,1fr) 40% 3.5em"><span class="small">${esc(m.q)}</span><span class="trk"><i style="width:${m.p*100}%;background:var(--acc)"></i></span><span style="text-align:right">${nf(m.p*100,0)}%</span></div>`).join("")}</div><p class="small mute" style="margin:6px 0 0">$${bn(e.v)} traded in 24 h · <a href="https://polymarket.com/event/${encodeURIComponent(e.slug)}" target="_blank" rel="noopener">market</a></p></div>`).join("")}</div>`}}},
 {id:"leverage",t:"Crypto leverage",tag:"Funding",every:6e4,src:["Hyperliquid public API","https://hyperliquid.xyz/"],
  what:"Perpetual futures let traders bet on crypto with leverage. A funding payment every hour keeps them near the spot price: when longs pay shorts, the crowd is leaning long.",
  how:"High positive funding and rising open interest mean a crowded, leveraged long: fuel for a sharp drop if prices dip and positions are liquidated. Negative funding in a falling market can mark capitulation.",
  async load(){const [meta,ctx]=await getJSON("https://api.hyperliquid.xyz/info",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({type:"metaAndAssetCtxs"})});
   const L=meta.universe.map((u,i)=>({n:u.name,f:+ctx[i].funding,oi:+ctx[i].openInterest*+ctx[i].markPx,px:+ctx[i].markPx,prev:+ctx[i].prevDayPx,vol:+ctx[i].dayNtlVlm,del:u.isDelisted})).filter(x=>!x.del&&x.oi>0).sort((a,b)=>b.oi-a.oi).slice(0,15);
   const btc=L.find(x=>x.n==="BTC")||L[0],ann=f=>f*24*365*100,tot=L.reduce((a,x)=>a+x.oi,0);
   return{fig:sg(ann(btc.f),1),sub:"BTC funding, annualised",read:`Bitcoin longs ${btc.f>=0?"pay":"receive"} ${nf(Math.abs(ann(btc.f)),1)}% a year in funding. Open interest across the top 15 markets: $${bn(tot)}.`,
    body:`<div class="scroll"><table class="stack"><thead><tr><th>Market</th><th class="n">Price</th><th class="n">24h</th><th class="n">Funding (annualised)</th><th class="n">Open interest</th><th class="n">24h volume</th></tr></thead><tbody>${L.map(x=>`<tr><td><b>${esc(x.n)}</b></td><td class="n">$${nf(x.px,x.px<10?4:2)}</td><td class="n ${cl(x.px-x.prev)}">${sg((x.px/x.prev-1)*100)}</td><td class="n ${cl(x.f)}">${sg(ann(x.f),1)}</td><td class="n">$${bn(x.oi)}</td><td class="n">$${bn(x.vol)}</td></tr>`).join("")}</tbody></table></div>`}}},
 {id:"options",t:"Options and volatility",tag:"Implied vol",every:6e4,src:["Deribit public API","https://www.deribit.com/"],
  what:"DVOL is bitcoin's equivalent of the VIX: the 30-day volatility that option prices imply. The put/call ratio compares open interest in downside protection with upside bets.",
  how:"Rising implied volatility while prices fall signals fear and demand for protection; very low volatility often precedes a big move. A high put/call ratio shows hedging, which can cushion a sell-off.",
  async load(){const now=Date.now();const [dv,hist,bk,ek]=await Promise.all([getJSON("https://www.deribit.com/api/v2/public/get_index_price?index_name=btcdvol_usdc"),getJSON(`https://www.deribit.com/api/v2/public/get_volatility_index_data?currency=BTC&start_timestamp=${now-90*864e5}&end_timestamp=${now}&resolution=86400`,{},36e5),getJSON("https://www.deribit.com/api/v2/public/get_book_summary_by_currency?currency=BTC&kind=option"),getJSON("https://www.deribit.com/api/v2/public/get_book_summary_by_currency?currency=ETH&kind=option")]);
   const pcr=b=>{let c=0,p=0;for(const o of b.result){if(o.instrument_name.endsWith("-C"))c+=o.open_interest;else p+=o.open_interest}return{r:p/c,c,p}};const B=pcr(bk),E=pcr(ek),h=hist.result.data,dvol=dv.result.index_price;
   const lo=Math.min(...h.map(r=>r[4])),hi=Math.max(...h.map(r=>r[4]));
   return{fig:nf(dvol,1),sub:"BTC implied volatility (DVOL)",read:`Bitcoin options imply ${nf(dvol,1)}% annualised volatility (90-day range ${nf(lo,0)}–${nf(hi,0)}), roughly ${nf(dvol/Math.sqrt(365),1)}% a day. Put/call open-interest ratio: ${nf(B.r,2)}.`,spark:h.map(r=>r[4]),
    body:`<div class="stats">${stat("BTC DVOL",nf(dvol,1))}${stat("Implied daily move",nf(dvol/Math.sqrt(365),2)+"%")}${stat("BTC put/call (OI)",nf(B.r,2))}${stat("ETH put/call (OI)",nf(E.r,2))}${stat("BTC options OI",nf(B.c+B.p,0)+" BTC")}</div><div class="chart" id="opV" style="min-height:280px"></div>`,
    after(){chart($("#opV"),{x:h.map(r=>new Date(r[0]).toISOString().slice(5,10)),series:[{data:h.map(r=>r[4]),color:"var(--acc)"}],yf:v=>nf(v,0)})}}}},
 {id:"attention",t:"Attention",tag:"Readers",every:9e5,src:["Wikimedia pageviews API","https://wikimedia.org/api/rest_v1/"],
  what:"Daily readers of encyclopedia pages about companies, assets and fears. A spike in people reading about 'Recession' or a company is a real-time measure of public attention.",
  how:"Retail attention clusters near turning points: surges in reading about an asset often come late in a rally or at the height of a panic. Funds use it as a contrarian and a crowding gauge.",
  async load(){const e=new Date(Date.now()-864e5),s=new Date(Date.now()-91*864e5);
   const L=(await Promise.all(WIKI.map(([a,n])=>getJSON(`https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/${a}/daily/${ymd(s)}/${ymd(e)}`,{},9e5).then(j=>{const v=j.items.map(x=>x.views),last=v[v.length-1],base=median(v.slice(-61,-1));return{n,a,v,last,x:last/base}}).catch(()=>null)))).filter(Boolean).sort((a,b)=>b.x-a.x);
   const t=L[0];return{fig:nf(t.x,1)+"×",sub:`${t.n} readers vs normal`,read:`${t.n} is drawing ${nf(t.x,1)} times its usual daily readership (${nf(t.last,0)} readers yesterday against a 60-day median).`,spark:t.v,
    body:`<div class="grid g2">${L.map(x=>`<div class="card"><div class="fp-h"><b>${esc(x.n)}</b><span class="${x.x>=1.5?"dn":x.x<=.7?"mute":""}">${nf(x.x,1)}× normal</span></div><div style="color:var(--acc)">${spark(x.v,"currentColor",240,40)}</div><small class="mute">${nf(x.last,0)} readers yesterday · 90 days</small></div>`).join("")}</div>`}}},
 {id:"sentiment",t:"Crypto sentiment",tag:"Fear & greed",every:3e5,src:["Alternative.me Fear & Greed Index","https://alternative.me/crypto/fear-and-greed-index/"],
  what:"A daily 0–100 score combining crypto volatility, momentum, volume, social media and dominance. Low means fear, high means greed.",
  how:"Used as a contrarian gauge: extreme fear has often coincided with local lows, extreme greed with tops. It is a description of mood, not a timing signal on its own.",
  async load(){const j=await getJSON("https://api.alternative.me/fng/?limit=120");const d=j.data.slice().reverse(),now=+j.data[0].value;
   return{fig:now,sub:j.data[0].value_classification,read:`Crypto sentiment reads ${now}/100, "${j.data[0].value_classification}". A week ago it was ${j.data[7]?j.data[7].value:"—"}; a month ago ${j.data[30]?j.data[30].value:"—"}.`,spark:d.map(x=>+x.value),
    body:`<div class="bars" style="max-width:640px"><div class="row"><span>Now</span><span class="trk" style="background:linear-gradient(90deg,var(--dn),#d9a33a,var(--up))"><i style="left:calc(${now}% - 2px);width:4px;background:var(--ink)"></i></span><span style="text-align:right">${now}</span></div></div><div class="chart" id="fgC" style="min-height:260px;margin-top:12px"></div>`,
    after(){chart($("#fgC"),{x:d.map(x=>new Date(+x.timestamp*1000).toISOString().slice(5,10)),series:[{data:d.map(x=>+x.value),color:"var(--acc)"}],minY:0,maxY:100,ref:50,yf:v=>nf(v,0)})}}}},
 {id:"treasury",t:"US Treasury",tag:"Fiscal",every:9e5,src:["US Treasury Fiscal Data API","https://fiscaldata.treasury.gov/"],
  what:"The US government's debt, its cash account at the Fed (the TGA) and the average interest rate it pays, published daily and monthly by the Treasury itself.",
  how:"Debt growth sets how many bonds markets must absorb. When the Treasury rebuilds its cash account it drains liquidity from banks; when it spends it down, liquidity rises. Rising average rates mean a growing interest bill.",
  async load(){const B="https://api.fiscaldata.treasury.gov/services/api/fiscal_service/";const [debt,rates,tga]=await Promise.all([getJSON(B+"v2/accounting/od/debt_to_penny?sort=-record_date&page[size]=260",{},9e5),getJSON(B+"v2/accounting/od/avg_interest_rates?sort=-record_date&page[size]=40",{},9e5),getJSON(B+"v1/accounting/dts/operating_cash_balance?sort=-record_date&page[size]=200",{},9e5)]);
   const D=debt.data.slice().reverse(),last=D[D.length-1],tot=+last.tot_pub_debt_out_amt,yr=D.find(x=>x.record_date>=String(+last.record_date.slice(0,4)-1)+last.record_date.slice(4)),chgY=yr?tot-+yr.tot_pub_debt_out_amt:null;
   const R=rates.data.filter(x=>x.record_date===rates.data[0].record_date),T=tga.data.filter(x=>/Opening Balance/.test(x.account_type)).slice(0,60).reverse();
   return{fig:"$"+bn(tot),sub:"total public debt",read:`US public debt is $${bn(tot)} as of ${last.record_date}${chgY?`, up $${bn(chgY)} in roughly a year`:""}.`,spark:D.map(x=>+x.tot_pub_debt_out_amt),
    body:`<div class="stats">${stat("Total public debt","$"+bn(tot))}${stat("Held by the public","$"+bn(+last.debt_held_public_amt))}${chgY?stat("Change, about a year","+$"+bn(chgY)):""}${T.length?stat("Cash account (TGA)","$"+bn(+T[T.length-1].open_today_bal*1e6)):""}</div>
     <div class="grid g2"><div><h3>Debt, past year</h3><div class="chart" id="trD" style="min-height:240px"></div></div><div><h3>Average interest rate paid (${esc(rates.data[0].record_date)})</h3><div class="bars">${R.slice(0,8).map(x=>`<div class="row"><span>${esc(x.security_desc)}</span><span class="trk"><i style="width:${Math.min(100,+x.avg_interest_rate_amt*15)}%;background:var(--acc)"></i></span><span style="text-align:right">${nf(+x.avg_interest_rate_amt,2)}%</span></div>`).join("")}</div></div></div>
     ${T.length?`<h3 style="margin-top:20px">Treasury cash account (opening balance, $bn)</h3><div class="chart" id="trT" style="min-height:220px"></div>`:""}`,
    after(){chart($("#trD"),{x:D.map(x=>x.record_date.slice(2)),series:[{data:D.map(x=>+x.tot_pub_debt_out_amt/1e12),color:"var(--acc)"}],yf:v=>"$"+nf(v,1)+"tn"});if(T.length)chart($("#trT"),{x:T.map(x=>x.record_date.slice(5)),series:[{data:T.map(x=>+x.open_today_bal/1e3),color:"var(--ink)"}],yf:v=>nf(v,0)})}}}},
 {id:"network",t:"Bitcoin network",tag:"On-chain",every:6e4,src:["mempool.space API","https://mempool.space/"],
  what:"The health of bitcoin's network: the computing power securing it (hash rate), what it costs to get a transaction confirmed (fees) and the next difficulty change.",
  how:"Falling hash rate after a price drop signals miner stress, and miners forced to sell coins add supply. Fee spikes show demand for block space. Funds watch miner economics as a floor for price.",
  async load(){const M="https://mempool.space/api/";const [fee,hr,da,tip]=await Promise.all([getJSON(M+"v1/fees/recommended"),getJSON(M+"v1/mining/hashrate/3m",{},36e5),getJSON(M+"v1/difficulty-adjustment"),getJSON(M+"blocks/tip/height").catch(()=>null)]);
   const H=hr.hashrates,eh=H[H.length-1].avgHashrate/1e18;
   return{fig:nf(eh,0)+" EH/s",sub:"hash rate",read:`Hash rate ${nf(eh,0)} EH/s; next-block fee ${fee.fastestFee} sat/vB; the next difficulty adjustment is estimated at ${sg(da.difficultyChange,2)}.`,spark:H.map(x=>x.avgHashrate),
    body:`<div class="stats">${stat("Hash rate",nf(eh,0)+" EH/s")}${stat("Fastest fee",fee.fastestFee+" sat/vB")}${stat("Within an hour",fee.hourFee+" sat/vB")}${stat("Next difficulty change",sg(da.difficultyChange,2))}${stat("Blocks to adjustment",nf(da.remainingBlocks,0))}${tip?stat("Block height",nf(tip,0)):""}</div><div class="chart" id="hrC" style="min-height:260px"></div>`,
    after(){chart($("#hrC"),{x:H.map(x=>new Date(x.timestamp*1000).toISOString().slice(5,10)),series:[{data:H.map(x=>x.avgHashrate/1e18),color:"#e08a1e"}],yf:v=>nf(v,0)})}}}},
 {id:"stablecoins",t:"Stablecoin liquidity",tag:"DeFi",every:3e5,src:["DefiLlama API","https://defillama.com/"],
  what:"Stablecoins are dollars on blockchains. Their total supply is the cash waiting on the sidelines of crypto; total value locked (TVL) is the money deposited in on-chain protocols.",
  how:"Growing stablecoin supply means new money entering crypto and buying power for later; shrinking supply means money leaving. Issuers hold mostly Treasury bills, so they are also a growing buyer of US debt.",
  async load(){const [st,ch]=await Promise.all([getJSON("https://stablecoins.llama.fi/stablecoins?includePrices=false",{},3e5),getJSON("https://api.llama.fi/v2/chains",{},3e5)]);
   const A=st.peggedAssets.map(a=>({n:a.name,s:a.symbol,c:(a.circulating&&a.circulating.peggedUSD)||0,w:(a.circulatingPrevWeek&&a.circulatingPrevWeek.peggedUSD)||0,m:(a.circulatingPrevMonth&&a.circulatingPrevMonth.peggedUSD)||0})).filter(a=>a.c>0).sort((a,b)=>b.c-a.c);
   const tot=A.reduce((s,a)=>s+a.c,0),tw=A.reduce((s,a)=>s+a.w,0),tm=A.reduce((s,a)=>s+a.m,0),C=ch.filter(c=>c.tvl>0).sort((a,b)=>b.tvl-a.tvl).slice(0,10);
   return{fig:"$"+bn(tot),sub:"stablecoins in circulation",read:`Dollar stablecoins total $${bn(tot)}: ${sg((tot/tw-1)*100)} on the week, ${sg((tot/tm-1)*100)} on the month.`,
    body:`<div class="stats">${stat("Total supply","$"+bn(tot))}${stat("Week",sg((tot/tw-1)*100))}${stat("Month",sg((tot/tm-1)*100))}</div><div class="grid g2"><div><h3>Largest stablecoins</h3><div class="bars">${A.slice(0,8).map(a=>`<div class="row"><span>${esc(a.s)}</span><span class="trk"><i style="width:${a.c/A[0].c*100}%;background:var(--acc)"></i></span><span style="text-align:right">$${bn(a.c)}</span></div>`).join("")}</div></div>
     <div><h3>Money locked, by chain</h3><div class="bars">${C.map(c=>`<div class="row"><span>${esc(c.name)}</span><span class="trk"><i style="width:${c.tvl/C[0].tvl*100}%;background:var(--ink)"></i></span><span style="text-align:right">$${bn(c.tvl)}</span></div>`).join("")}</div></div></div>`}}}
];

/* Signals hub: nine live tiles */
const sigTile=s=>`<a href="#sig-${s.id}" class="sigt" id="st-${s.id}"><span class="num">${esc(s.tag)}</span><h3>${esc(s.t)}</h3><div class="sigfig">…</div><p class="small mute sigsub">Connecting to ${esc(s.src[0].split(" (")[0])}</p><div class="sigsp" style="color:var(--acc)"></div></a>`;
async function fillTile(s){const el=$("#st-"+s.id);if(!el)return;try{const r=await s.load();if(!$("#st-"+s.id))return;$(".sigfig",el).textContent=r.fig;$(".sigsub",el).innerHTML=r.sub;if(r.spark&&r.spark.length>2)$(".sigsp",el).innerHTML=spark(r.spark,"currentColor",240,36);el.title=r.read;setLive(s.src[0].split(" (")[0])}
 catch(e){$(".sigfig",el).textContent="—";$(".sigsub",el).textContent="Live on the published site"}}
route("signals",{title:"Signals",html:()=>head({t:"Signals",d:"What the professionals watch: real positioning, odds, leverage, volatility, attention and liquidity, live and explained."})+`<div class="band"><div class="wrap">
 <div class="sigs">${SIGNALS.map(sigTile).join("")}</div>
 <p class="note">Every tile is a real public feed, fetched live in your browser and refreshed every minute (weekly and daily series refresh when their source publishes). Select one for the full readout and what it means.</p>
 <section class="part"><h2>How to read signals</h2><div class="grid g3"><div><h3>Extremes matter, levels don't</h3><p class="mute">A position or a mood is only informative compared with its own history. That is why most readouts here are percentiles or multiples of normal.</p></div><div><h3>Crowding is the risk</h3><p class="mute">When everyone is on one side, the next move is often a squeeze. Positioning, funding and attention all measure crowding from different angles.</p></div><div><h3>Confirm, don't predict</h3><p class="mute">No single signal times a market. They are most useful when several agree, or when they disagree with the price.</p></div></div></section></div></div>`,
 init(){const run=()=>SIGNALS.forEach(fillTile);run();const iv=setInterval(run,6e4);window.__cleanup=()=>clearInterval(iv)}});
SIGNALS.forEach((s,k)=>route("sig-"+s.id,{title:s.t,top:"signals",html:()=>head({t:s.t,hub:["Signals","signals"],d:s.what})+`<div class="band"><div class="wrap">
 <div class="grid g2" style="align-items:end"><div><span class="pill" id="sgP">Connecting…</span><div class="big" id="sgF" style="margin-top:10px">…</div><p class="mute" id="sgS"></p></div><div class="card"><h3>What it says now</h3><p id="sgR" style="margin:0">Loading the latest data…</p></div></div>
 <div id="sgB" style="margin-top:24px"></div>
 <section class="part"><div class="grid g2"><div><h3>What it is</h3><p class="mute">${esc(s.what)}</p></div><div><h3>How funds use it</h3><p class="mute">${esc(s.how)}</p></div></div>
 <p class="small mute">Source: <a href="${esc(s.src[1])}" target="_blank" rel="noopener">${esc(s.src[0])}</a>. Refreshes every ${s.every>=36e5?"hour":s.every>=6e4*5?Math.round(s.every/6e4)+" minutes":"minute"} while this page is open.</p>
 <p style="display:flex;gap:10px;flex-wrap:wrap">${k>0?`<a class="btn" href="#sig-${SIGNALS[k-1].id}">← ${esc(SIGNALS[k-1].t)}</a>`:""}<a class="btn" href="#signals">All signals</a>${k<SIGNALS.length-1?`<a class="btn" href="#sig-${SIGNALS[k+1].id}">${esc(SIGNALS[k+1].t)} →</a>`:""}</p></section></div></div>`,
 init(){let t0=null;const run=async()=>{try{const r=await s.load();if(!$("#sgF"))return;$("#sgF").textContent=r.fig;$("#sgS").innerHTML=r.sub;$("#sgR").textContent=r.read;$("#sgB").innerHTML=r.body||"";r.after&&r.after();t0=Date.now();setLive(s.src[0].split(" (")[0]);tick()}
   catch(e){if(!$("#sgF"))return;$("#sgF").textContent="—";$("#sgP").className="pill";$("#sgP").textContent="Offline here";$("#sgR").textContent="This feed loads live on the published site. In previews that block outside connections it cannot reach "+s.src[0]+"."}};
  const tick=()=>{const p=$("#sgP");if(p&&t0){p.className="pill on";p.innerHTML=`<i></i>Live · updated ${ago(t0)}`}};
  run();const iv=setInterval(run,Math.max(6e4,s.every)),tv2=setInterval(tick,5000);window.__cleanup=()=>{clearInterval(iv);clearInterval(tv2)}}}));

/* ===== Explanations for every market, live world data, and small upgrades ===== */
const INFO={
 spx:["The 500 largest US companies weighted by market value: the benchmark most funds are judged against.","It sets the tone for global risk appetite and is the base of most pensions and index funds.","Earnings, interest rates (via valuations) and the handful of mega-caps that make up about a third of it."],
 ccmp:["Every stock listed on Nasdaq, heavy in technology.","The cleanest read on growth and AI-related stocks.","Rate expectations hit it hardest, because long-dated tech profits are discounted more when yields rise."],
 indu:["Thirty large US blue chips, weighted by share price rather than size.","Old but widely quoted; more industrial and less tech than the S&P 500.","High-priced shares move it most, so it can diverge from broader indices."],
 ndx:["The 100 largest non-financial Nasdaq companies.","The underlying of QQQ, one of the most traded funds in the world.","AI, semiconductors and mega-cap earnings."],
 sox:["The Philadelphia semiconductor index: chip designers, makers and equipment suppliers.","Chips are the bottleneck of the AI build-out and lead the market's cycles.","AI capex, export rules and inventory cycles."],
 vix:["The 30-day volatility implied by S&P 500 options: Wall Street's fear gauge.","Above about 20 means options price more than 1.25% daily swings; spikes above 30 mark stress.","Sell-offs, event risk and demand for protection."],
 sensex:["Thirty large companies on the Bombay Stock Exchange.","India's headline index; a gauge of emerging-market appetite.","Foreign flows, the rupee and domestic growth."],
 nifty:["Fifty large companies on India's National Stock Exchange.","India's most-traded benchmark and derivatives underlying.","Banks, IT services and foreign investor flows."],
 us2y:["The yield on two-year US government debt.","The bond market's best guess of where the Fed takes rates over two years.","Fed expectations, inflation and jobs data."],
 us10y:["The yield on ten-year US government debt: the world's benchmark interest rate.","It prices mortgages, corporate debt and the discount rate for stocks.","Growth and inflation expectations, Fed policy and the supply of Treasuries."],
 us30y:["The yield on thirty-year US government debt.","Long-term borrowing costs and pension liabilities key off it.","Inflation expectations, deficits and the term premium investors demand."],
 tips10:["The real (after-inflation) yield on ten-year inflation-protected Treasuries.","The true cost of money: high real yields weigh on gold, growth stocks and housing.","Fed policy and expected growth."],
 dxy:["The dollar against six major currencies, mostly the euro.","A strong dollar tightens global financial conditions and pressures commodities and emerging markets.","US rates relative to the rest of the world, and risk appetite."],
 eurusd:["Dollars per euro: the most traded currency pair in the world.","It reflects the gap between Fed and ECB policy and between US and European growth.","Rate differentials, energy prices and capital flows."],
 usdjpy:["Yen per dollar.","The yen is funded cheaply and sold in carry trades; sharp yen rallies force those trades to unwind across markets.","The US–Japan rate gap and Bank of Japan policy."],
 usdinr:["Rupees per dollar.","India's import bill and foreign returns depend on it.","Oil prices, foreign flows and Reserve Bank of India intervention."],
 gold:["Spot gold in dollars per troy ounce.","The classic hedge against inflation, currency debasement and crisis; central banks are big buyers.","Real yields (inverse), the dollar and geopolitical fear."],
 silver:["Spot silver in dollars per ounce.","Half precious metal, half industrial (solar panels, electronics), so it swings more than gold.","Gold, industrial demand and the dollar."],
 copper:["The industrial metal used in wiring, building and power grids.","'Dr Copper' is read as a gauge of global growth, especially China's.","Chinese demand, mine supply and electrification."],
 brent:["The global benchmark price for crude oil, from the North Sea.","Oil feeds directly into inflation, consumer spending and energy stocks.","OPEC+ supply, global demand and geopolitics."],
 wti:["The US crude oil benchmark, delivered in Oklahoma.","US petrol prices and shale drilling follow it.","US inventories, shale output and the Brent spread."],
 btc:["Bitcoin: a capped-supply digital currency, 21 million coins.","The largest crypto asset; now held by funds through spot ETFs, so it trades as a high-beta risk asset.","Liquidity, ETF flows, leverage (see Signals) and the dollar."],
 eth:["Ether, the currency of the Ethereum network.","It pays for on-chain activity and staking, which links its value to network use.","Activity on Ethereum, staking yields and broad crypto sentiment."],
 sol:["The token of Solana, a fast, low-fee blockchain.","Popular for trading and payments; a barometer of speculative crypto activity.","On-chain trading volume and crypto risk appetite."],
 xrp:["The token of the XRP Ledger, aimed at cross-border payments.","One of the largest coins by value, with a big retail following.","Regulatory news and crypto sentiment."],
 bnb:["The token of the BNB Chain, linked to the Binance exchange.","It tracks the fortunes of the largest crypto exchange.","Exchange activity and regulatory news."]};
function explainHTML(x){return `<div class="grid g3" style="margin:14px 0"><div><h3 style="font-size:16px">What it is</h3><p class="small mute" style="margin:0">${esc(x[0])}</p></div><div><h3 style="font-size:16px">Why it matters</h3><p class="small mute" style="margin:0">${esc(x[1])}</p></div><div><h3 style="font-size:16px">What moves it</h3><p class="small mute" style="margin:0">${esc(x[2])}</p></div></div>`}

/* World Bank: latest annual figures for major economies */
const WB_C="USA;GBR;DEU;FRA;ITA;JPN;CHN;IND;CAN;BRA;KOR;AUS",WB_I=[["NY.GDP.MKTP.KD.ZG","GDP growth"],["FP.CPI.TOTL.ZG","Inflation"],["SL.UEM.TOTL.ZS","Unemployment"],["GC.DOD.TOTL.GD.ZS","Govt debt, % GDP"]];
async function worldBank(box){try{const res=await Promise.all(WB_I.map(i=>getJSON(`https://api.worldbank.org/v2/country/${WB_C}/indicator/${i[0]}?format=json&mrnev=1&per_page=100`,{},864e5)));const T={};
  res.forEach((r,k)=>(r[1]||[]).forEach(x=>{const c=x.country.value;T[c]=T[c]||{};if(x.value!=null)T[c][k]=[x.value,x.date]}));
  box.innerHTML=`<h3 style="margin-top:24px">Major economies, latest annual data</h3><div class="scroll"><table class="stack"><thead><tr><th>Economy</th>${WB_I.map(i=>`<th class="n">${i[1]}</th>`).join("")}</tr></thead><tbody>${Object.entries(T).sort().map(([c,v])=>`<tr><td><b>${esc(c)}</b></td>${WB_I.map((_,k)=>`<td class="n">${v[k]?nf(v[k][0],1)+"%<small class='mute'> "+esc(v[k][1])+"</small>":"—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="note">Live from the <a href="https://data.worldbank.org/" target="_blank" rel="noopener">World Bank API</a>; each figure shows its year.</p>`;setLive("World Bank")}catch(e){}}

/* ECB reference rates for the FX converter */
async function ecbRates(){const t=await getJSON("https://data-api.ecb.europa.eu/service/data/EXR/D.USD+GBP+JPY+CHF+INR+CNY+CAD+AUD.EUR.SP00.A?lastNObservations=1&format=csvdata",{},36e5);
 const rows=t.trim().split(/\r?\n/),h=rows[0].split(","),ci=h.indexOf("CURRENCY"),vi=h.indexOf("OBS_VALUE"),di=h.indexOf("TIME_PERIOD"),per={EUR:1};let d="";
 rows.slice(1).forEach(l=>{const c=l.split(",");per[c[ci]]=+c[vi];d=c[di]});const usd=per.USD,out={};for(const k in per)out[k]=per[k]/usd;return{r:out,d}}

/* Add-ons to existing pages */
Object.assign(TV_EXTRA,{
 "crypto-network":()=>{const w=$("main .band:last-of-type .wrap");if(w)w.insertAdjacentHTML("afterbegin",`<p><a class="btn acc" href="#sig-network">Live network data: hash rate, fees, difficulty →</a></p>`)},
 "crypto-stablecoins":()=>{const w=$("main .band:last-of-type .wrap");if(w)w.insertAdjacentHTML("afterbegin",`<p><a class="btn acc" href="#sig-stablecoins">Live stablecoin supply and money locked by chain →</a></p>`)},
 "crypto-derivatives":()=>{const w=$("main .band:last-of-type .wrap");if(w)w.insertAdjacentHTML("afterbegin",`<p style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn acc" href="#sig-leverage">Live funding and open interest →</a><a class="btn" href="#sig-options">Live implied volatility →</a></p>`)}});
{const lm=TV_EXTRA["live-markets"];TV_EXTRA["live-markets"]=()=>{lm();const w=$("#lm-world");if(w){const b=document.createElement("div");w.appendChild(b);worldBank(b)}}}
TV_EXTRA["fx"]=(old=>()=>{old&&old();ecbRates().then(({r,d})=>{const sel=$("#fxF");if(!sel)return;const C=Object.keys(r);sel.innerHTML=C.flatMap(a=>C.filter(b=>b!==a).map(b=>`<option value="${a}-${b}" ${a==="GBP"&&b==="USD"?"selected":""}>${a} → ${b}</option>`)).join("");
 const cv=()=>{const[a,b]=sel.value.split("-");$("#fxO").textContent=nf((+$("#fxA").value||0)*r[b]/r[a],2)+" "+b};sel.onchange=cv;$("#fxA").oninput=cv;cv();$("#fxLive").textContent="Converter uses ECB reference rates for "+d+", fetched live.";setLive("ECB")}).catch(()=>{})})(TV_EXTRA["fx"]);
Object.assign(INFO,{
 nikkei:["225 large Japanese companies, weighted by share price rather than size.","Japan's headline index; because it is price-weighted, a few high-priced chip and tech names dominate it.","AI and semiconductor stocks, the yen and Bank of Japan policy."],
 topix:["Every large company on the Tokyo Stock Exchange's prime market, weighted by size.","The broad Japanese market: far more banks and domestic firms than the Nikkei.","The economy, bank margins (helped by BoJ hikes) and the yen."],
 stoxx:["600 large and mid-sized companies across 17 European countries.","The benchmark for European equities; low weight in AI and technology.","European growth, the ECB, energy prices and trade policy."],
 dax:["Germany's 40 largest listed companies.","Export-heavy, so a read on global trade and industry.","Global demand, China, the euro and energy costs."],
 cac:["France's 40 largest listed companies.","Heavy in luxury and industrials.","Chinese consumers, the euro and French politics."],
 rut:["About 2,000 small US companies.","A read on the domestic economy and on borrowing costs.","Interest rates (much of their debt floats), credit conditions and US growth."],
 uk10y:["The yield on ten-year UK government bonds (gilts).","Sets UK mortgage and borrowing costs and reflects fiscal credibility.","Bank of England policy, UK inflation and government borrowing."],
 hy:["The extra yield high-yield (junk) bonds pay over Treasuries.","A real-time gauge of default risk and credit stress.","The economy, rates, and lenders' appetite for risk."],
 ig:["The extra yield investment-grade corporate bonds pay over Treasuries.","How much markets charge strong companies to borrow.","Corporate supply, recession risk and demand for yield."],
 gbpusd:["Dollars per pound.","Reflects UK–US rate differences and UK fiscal confidence.","Bank of England versus Fed policy, UK data and risk appetite."]});

/* ===== Trade ideas and deep dives ===== */
const IDEA_LEVEL={
 breakeven:()=>{const a=instById("us10y"),b=instById("tips10");return a&&b?a.last-b.last:null},
 s5s30:()=>{const g=k=>(CURVE.find(c=>c[0]===k)||[])[1];const a=g("5Y"),b=g("30Y");return a!=null&&b!=null?(b-a)*100:null},
 gold:()=>instById("gold").last, usdjpy:()=>instById("usdjpy").last, funding:()=>LIVE_FUND!=null?LIVE_FUND:null,
 brent:()=>instById("brent").last, nifty:()=>instById("nifty").last, copper:()=>instById("copper").last,
 hyig:()=>{const a=instById("hy"),b=instById("ig");return a&&b?(a.last-b.last)*100:null},
 nt:()=>{const a=instById("nikkei"),b=instById("topix");return a&&b?a.last/b.last:null},
 eurgbp:()=>{const a=instById("eurusd"),b=instById("gbpusd");return a&&b?a.last/b.last:null}};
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

const VIEWC={OW:"var(--up)",N:"var(--mute)",UW:"var(--dn)"},VIEWN={OW:"Overweight",N:"Neutral",UW:"Underweight"};
const ideaRow=x=>`<tr class="click" data-cls="${esc(x.asset.split(" /")[0])}" onclick="location.hash='idea-${x.id}'"><td><b>${esc(x.short)}</b><br><span class="small mute">${esc(x.asset)}</span></td><td>${esc(x.dir)}</td><td class="n">${fmtLv(x,x.entry)}</td><td class="n" data-idl="${x.id}">—</td><td class="n" data-idp="${x.id}">—</td><td class="n">${rr(x)?nf(rr(x),1)+" : 1":x.option?"Defined":"Carry"}</td><td><span class="tag">${esc(x.conv)}</span></td></tr>`;
route("ideas",{title:"Trade ideas",secs:["iv-book","iv-themes","iv-house","iv-sectors","iv-method"],html:()=>head({t:"What I think is mispriced",d:`${IDEAS.length} trade ideas across rates, credit, FX, commodities, equities and crypto, each with a thesis, entry, target, stop and what would prove me wrong. Tracked from the day they were pitched.`,nav:[["The book","iv-book"],["Themes","iv-themes"],["House view","iv-house"],["Sector views","iv-sectors"],["Method","iv-method"]]})+`<div class="band"><div class="wrap">
 <section class="part" id="iv-book"><h2>The book</h2><div class="chips" id="ivF">${["All",...new Set(IDEAS.map(x=>x.asset.split(" /")[0]))].map((c,i)=>`<button aria-pressed="${i===0}" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>
 <div class="scroll"><table class="stack"><thead><tr><th>Idea</th><th>Direction</th><th class="n">Entry</th><th class="n">Latest</th><th class="n">P&amp;L</th><th class="n">Reward : risk</th><th>Conviction</th></tr></thead><tbody id="ivT">${IDEAS.map(ideaRow).join("")}</tbody></table></div>
 <p class="note">All ideas pitched 30 Nov 2026. Latest levels come from the most recent recorded close; bitcoin funding is live. P&amp;L is in each idea's own units, before costs.</p></section>
 <section class="part" id="iv-themes"><h2>Four themes behind the book</h2><div class="grid g2">${THEMES.map(t=>`<div class="card"><h3 style="margin-top:0">${esc(t.t)}</h3><p class="mute">${esc(t.d)}</p><div style="display:flex;gap:8px;flex-wrap:wrap">${IDEAS.filter(x=>x.theme===t.id).map(x=>`<a class="btn sm" href="#idea-${x.id}">${esc(x.short)}</a>`).join("")}</div></div>`).join("")}</div></section>
 <section class="part" id="iv-house"><h2>House view, across every asset class</h2><div class="scroll"><table class="stack"><thead><tr><th>Asset class</th><th>View</th><th>Why</th><th>Expressed through</th></tr></thead><tbody>${HOUSE.map(h=>`<tr><td><b>${esc(h[0])}</b></td><td><span class="tag" style="background:color-mix(in srgb,${VIEWC[h[1]]} 14%,transparent);color:color-mix(in srgb,${VIEWC[h[1]]} 65%,var(--ink))">${VIEWN[h[1]]}</span></td><td class="mute">${esc(h[2])}</td><td>${h[3].map(id=>{const x=IDEAS.find(i=>i.id===id);return x?`<a href="#idea-${id}">${esc(x.short)}</a>`:""}).join("<br>")||"—"}</td></tr>`).join("")}</tbody></table></div></section>
 <section class="part" id="iv-sectors"><h2>US sector views</h2><div class="scroll"><table class="stack"><thead><tr><th>Sector</th><th class="n">${esc(SECTOR_LABEL)}</th><th class="n">2026 to date</th><th>View</th><th>Why</th></tr></thead><tbody>${SECTORS.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td class="n ${cl(r[1])}">${sg(r[1],1)}</td><td class="n ${cl(r[2])}">${sg(r[2],1)}</td><td><span class="tag" style="color:${VIEWC[r[3]]}">${VIEWN[r[3]]}</span></td><td class="mute">${esc(r[4])}</td></tr>`).join("")}</tbody></table></div><p class="note">Sector returns from ${SECTOR_SRC.map(srcLink).join("; ")}; a dash means not on the record. Views are mine.</p></section>
 <section class="part" id="iv-method"><h2>How each idea is built</h2><div class="grid g3">
  <div><h3>1. What is mispriced</h3><p class="mute">A specific number the market is pricing, and the evidence that it is wrong. Not "I like gold", but "positioning is near the bottom of its range while the catalyst is already priced".</p></div>
  <div><h3>2. Why, and why now</h3><p class="mute">The mechanism that closes the gap, and a dated catalyst that should force it: a data release, a central-bank meeting, a flow.</p></div>
  <div><h3>3. How it could go wrong</h3><p class="mute">Risks, a stop or a defined-risk structure, a size, and the observation that would make me exit, written down before the trade, not after.</p></div></div>
  <p class="note">These are my personal views, written for learning and discussion. They are not investment advice or a recommendation to trade.</p></section></div></div>`,
 init(){const fill=()=>IDEAS.forEach(x=>{const s=ideaStatus(x),l=$(`[data-idl="${x.id}"]`),p=$(`[data-idp="${x.id}"]`);if(!l)return;l.textContent=x.option?fmtLv(x,s.lv):x.levelKey==="funding"?(s.lv!=null?nf(s.lv,1)+"% a year":"live"):fmtLv(x,s.lv);p.textContent=s.txt;p.className="n "+cl(s.pnl)});
  $$("#ivF button").forEach(b=>b.onclick=()=>{$$("#ivF button").forEach(x=>x.setAttribute("aria-pressed",x===b));$$("#ivT tr").forEach(r=>r.style.display=b.dataset.c==="All"||r.dataset.cls===b.dataset.c?"":"none")});
  fill();liveFunding().then(fill);const iv=setInterval(()=>liveFunding().then(fill),6e4);window.__cleanup=()=>clearInterval(iv)}});

IDEAS.forEach((x,k)=>route("idea-"+x.id,{title:x.short,top:"ideas",html:()=>{const dd=DEEP.find(d=>d.idea===x.id);return head({t:x.title,hub:["Trade ideas","ideas"],d:x.oneLine})+`<div class="band"><div class="wrap">
 <div class="stats">${stat("Direction",esc(x.dir))}${stat("Entry ("+esc(x.date)+")",fmtLv(x,x.entry))}${stat("Target",x.target!=null?fmtLv(x,x.target):"Carry")}${stat("Stop",x.stop!=null?fmtLv(x,x.stop):"Premium paid")}${rr(x)?stat("Reward : risk",nf(rr(x),1)+" : 1"):""}${stat("Conviction",esc(x.conv))}${stat("Horizon",esc(x.horizon))}</div>
 <div class="grid g2" style="align-items:start;margin-top:8px">
  <div><h2>What is mispriced</h2><p>${esc(x.mispriced)}</p><h3>The trade</h3><p>${esc(x.instrument)}</p><h3>Why I think it works</h3><ol>${x.why.map(w=>`<li style="margin-bottom:8px">${esc(w)}</li>`).join("")}</ol></div>
  <div><div class="card"><div class="fp-h"><h3 style="margin:0">Where it stands</h3><span class="pill" id="ipP">Last close</span></div><div class="stats" id="ipS" style="margin:10px 0 0"></div></div>
   <div class="card" style="margin-top:14px"><h3 style="margin-top:0">${x.option?"Payoff at expiry, priced with Black–Scholes":"P&amp;L against the level"}</h3><div class="chart" id="ipC" style="min-height:260px"></div>${x.option?`<p class="small mute">Assumes ${x.option.vol}% implied volatility and rates of ${x.option.rd}% / ${x.option.rf}%${x.id==="usdjpy"?" (JPY / USD, Garman–Kohlhagen)":" (Black-76 style, futures)"}. Premium recalculates from the latest level.</p>`:""}</div>
   ${x.live&&x.live!=="funding"?`<div id="ipTV" style="height:320px;margin-top:14px"></div>`:""}</div></div>
 <div class="grid g3" style="margin-top:24px"><div class="card"><h3 style="margin-top:0">Catalysts</h3><ul style="padding-left:18px;margin:0">${x.catalysts.map(c=>`<li>${esc(c)}</li>`).join("")}</ul></div>
  <div class="card"><h3 style="margin-top:0">Risks</h3><ul style="padding-left:18px;margin:0">${x.risks.map(c=>`<li>${esc(c)}</li>`).join("")}</ul></div>
  <div class="card"><h3 style="margin-top:0">What would make me wrong</h3><p style="margin:0">${esc(x.wrong)}</p><h3 style="margin-top:18px">Sizing</h3><p class="mute" style="margin:0">${esc(x.sizing)}</p></div></div>
 ${dd?`<p style="margin-top:20px"><a class="btn" href="#dd-${dd.id}">Read the research behind it: ${esc(dd.t)} →</a></p>`:""}
 <p class="small mute" style="margin-top:16px">Sources: ${(x.src||[]).map(srcLink).filter(Boolean).join("; ")}. Personal view for learning and discussion; not investment advice.</p>
 <p style="display:flex;gap:10px;flex-wrap:wrap">${k>0?`<a class="btn" href="#idea-${IDEAS[k-1].id}">← ${esc(IDEAS[k-1].short)}</a>`:""}<a class="btn" href="#ideas">All ideas</a>${k<IDEAS.length-1?`<a class="btn" href="#idea-${IDEAS[k+1].id}">${esc(IDEAS[k+1].short)} →</a>`:""}</p></div></div>`},
 init(){const draw=()=>{const s=ideaStatus(x);
   $("#ipS").innerHTML=stat("Latest",x.levelKey==="funding"?(s.lv!=null?nf(s.lv,1)+"% a year":"—"):fmtLv(x,s.lv))+stat(x.option?"Premium at entry":"P&L",x.option?nf(s.prem,2)+(x.id==="usdjpy"?" yen":" $/t"):`<span class="${cl(s.pnl)}">${esc(s.txt)}</span>`)+(x.option?stat("Now",`<span class="${cl(s.pnl)}">${esc(s.txt)}</span>`):"")+(x.levelKey!=="funding"&&s.lv!=null&&x.target!=null?stat("To target",fmtLv(x,Math.abs(x.target-s.lv)).replace(x.unit||"","")+(x.unit||"")):"");
   if(x.levelKey==="funding"&&s.lv!=null){$("#ipP").className="pill on";$("#ipP").innerHTML="<i></i>Live funding"}
   const pts=[],L=x.option?[x.option.K1-6,x.option.K2+4]:x.levelKey==="funding"?[-10,30]:[Math.min(x.stop??x.entry,x.entry)*0.97,Math.max(x.target??x.entry,x.entry)*1.03];
   for(let i=0;i<=80;i++){const v=L[0]+(L[1]-L[0])*i/80;let p;
    if(x.option){p=Math.max(0,Math.min(v,x.option.K2)-x.option.K1)-spreadVal(x.option,x.entry,x.option.T)}else if(x.levelKey==="funding"){p=v-4}else p=x.pnlUnit==="%"?(v/x.entry-1)*100:(v-x.entry)*(x.pnlMult||1);pts.push([v,p])}
   const P=[];if(s.lv!=null&&s.lv>=L[0]&&s.lv<=L[1])P.push({x:s.lv,y:pts.reduce((a,b)=>Math.abs(b[0]-s.lv)<Math.abs(a[0]-s.lv)?b:a)[1],label:"Now"});
   xy($("#ipC"),{series:[{pts,color:"var(--acc)",w:2.6},...(x.option?[{pts:pts.map(p=>[p[0],spreadVal(x.option,p[0],x.option.T/2)-spreadVal(x.option,x.entry,x.option.T)]),color:"var(--mute)",dash:1}]:[])],zeroY:1,points:P,
    xl:x.option?(x.id==="usdjpy"?"USD/JPY at expiry (dashed: value halfway to expiry)":"Price at expiry (dashed: value halfway to expiry)"):x.levelKey==="funding"?"Funding, % a year (excess over 4% cash)":"Level",xf:v=>nf(v,x.dp>2?2:x.dp),yf:v=>nf(v,x.option?2:x.pnlUnit==="%"?1:0)+(x.option?"":x.pnlUnit==="%"?"%":x.levelKey==="funding"?"":"")})};
  draw();if(x.levelKey==="funding"){liveFunding().then(draw);const iv=setInterval(()=>liveFunding().then(draw),6e4);window.__cleanup=()=>clearInterval(iv)}
  if(x.live&&x.live!=="funding")tv($("#ipTV"),"symbol-overview",{symbols:[[x.short,x.live+"|1D"]],chartOnly:false,autosize:true,chartType:"area",dateRanges:["1m|30","3m|60","12m|1D","60m|1W"]},{html:()=>""})}}));

/* Deep dives */
route("deep-dives",{title:"Deep dives",top:"research",html:()=>head({t:"Deep dives",hub:["Research","research"],d:"Long-form research on the stories moving markets, each with the numbers, the mechanism and what to watch."})+`<div class="band"><div class="wrap"><div class="grid g2">${DEEP.map(d=>`<a href="#dd-${d.id}" class="card" style="text-decoration:none;display:block"><span class="tag">${esc(d.tag)}</span> <span class="small mute">${esc(d.d)} · ${esc(d.read)} read</span><h3 style="margin:10px 0">${esc(d.t)}</h3><div class="stats" style="margin:0">${d.key.map(k=>stat(esc(k[0]),esc(k[1]))).join("")}</div></a>`).join("")}</div></div></div>`});
DEEP.forEach(d=>route("dd-"+d.id,{title:d.t,top:"research",html:()=>{const idea=d.idea&&IDEAS.find(x=>x.id===d.idea);return head({t:d.t,hub:["Deep dives","deep-dives"]})+`<div class="band"><div class="wrap"><article class="note-body">
 <div class="dateline">${esc(d.tag)} · ${esc(d.d)} · ${esc(d.read)} read</div><div class="stats">${d.key.map(k=>stat(esc(k[0]),esc(k[1]))).join("")}</div>
 ${d.s.map(s=>`<h3>${esc(s[0])}</h3><p>${esc(s[1])}</p>`).join("")}
 ${idea?`<div class="card" style="margin-top:24px"><span class="tag">Trade idea</span><h3 style="margin:8px 0">${esc(idea.title)}</h3><p class="mute" style="margin:0 0 10px">${esc(idea.oneLine)}</p><a class="btn pri" href="#idea-${idea.id}">See the pitch →</a></div>`:""}
 <p class="small mute" style="margin-top:20px">Sources: ${(d.src||[]).map(srcLink).filter(Boolean).join("; ")}.</p></article></div></div>`}}));

/* ===== Deeper desks: central banks, FX, dashboards, companies, crypto. Loaded last, so these routes replace the simpler versions. ===== */
const CB_SHORT=c=>c.cb.replace("European Central Bank","ECB").replace("Federal Reserve","Fed").replace("Reserve Bank of ","RB ").replace("Sveriges ","").replace("Swiss National Bank","SNB").replace("Bank of England","BoE").replace("Bank of Japan","BoJ").replace("Bank of Canada","BoC");
const cbBy=ccy=>CENTRAL_BANKS.find(c=>c.ccy===ccy);
const dirTag=d=>`<span class="tag" style="background:${d==="hike"?"color-mix(in srgb,var(--dn) 14%,transparent)":d==="cut"?"color-mix(in srgb,var(--up) 14%,transparent)":""}">${d==="hike"?"Hiked":d==="cut"?"Cut":"Held"}</span>`;

/* Central banks */
route("central-banks",{title:"Central banks",top:"research",secs:["cb-score","cb-now","cb-next","cb-rates","cb-why"],
 html:()=>{const C=[...CENTRAL_BANKS].sort((a,b)=>b.mid-a.mid),H=C.filter(c=>c.dir==="hike").length,N=[...CENTRAL_BANKS].sort((a,b)=>a.nd.localeCompare(b.nd));
 return head({t:"Central banks",hub:["Research","research"],d:`${CENTRAL_BANKS.length} central banks, and ${CENTRAL_BANKS.filter(c=>c.mid>0).length===CENTRAL_BANKS.length?"all":"all but one"} of them are tightening or holding at their highs. Every one decides again before Christmas.`,nav:[["Scoreboard","cb-score"],["Policy rates now","cb-now"],["Who decides next","cb-next"],["Every rate","cb-rates"],["Why they are hiking","cb-why"]]})+`<div class="band"><div class="wrap">
 <section class="part" id="cb-score" style="margin-top:0"><div class="stats" style="margin:0">${stat("Central banks tracked",CENTRAL_BANKS.length)}${stat("Hiked at their latest meeting",H)}${stat("Held",CENTRAL_BANKS.length-H)}${stat("Cut",CENTRAL_BANKS.filter(c=>c.dir==="cut").length)}${stat("Highest rate",CB_SHORT(C[0])+" "+nf(C[0].mid,2)+"%")}${stat("Lowest rate",CB_SHORT(C[C.length-1])+" "+nf(C[C.length-1].mid,2)+"%")}</div>
 <p class="mute" style="max-width:780px;margin-top:14px">${esc(COPY.cbSummary)} ${(COPY.cbSummarySrc||[]).map(srcLink).join("; ")}</p></section>
 <section class="part" id="cb-now"><h2>Policy rates now</h2><div class="scroll"><table class="stack"><thead><tr><th>Central bank</th><th class="n">Rate</th><th>Latest meeting</th><th>Next</th><th>What markets and the bank are saying</th></tr></thead><tbody>${C.map(c=>`<tr><td><b>${esc(c.cb)}</b> <span class="tag">${c.ccy}</span></td><td class="n" style="white-space:nowrap"><b>${esc(c.rate)}</b></td><td>${dirTag(c.dir)} ${esc(c.last)}</td><td style="white-space:nowrap">${esc(c.next)}</td><td class="mute">${esc(c.lean)} · ${srcLink(c.src)}</td></tr>`).join("")}</tbody></table></div><p class="note">Sorted by policy rate. The Fed is shown at the midpoint of its ${esc(FED.range)} range in charts.</p></section>
 <section class="part" id="cb-next"><h2>Who decides next</h2><div class="tl">${N.map(c=>{const d=new Date(c.nd+"T12:00:00Z");return `<div class="card" style="display:grid;grid-template-columns:5.6em minmax(0,1fr) auto;gap:12px;align-items:center;margin-bottom:8px"><b style="font:600 18px var(--ser)">${d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"})}</b><span><b>${esc(c.cb)}</b><br><span class="small mute">${esc(c.lean)}</span></span><span class="n">${esc(c.rate)}</span></div>`}).join("")}</div><p class="note">Times and the full list of data releases are on the <a href="#calendar">calendar</a>.</p></section>
 <section class="part" id="cb-rates"><h2>Every rate</h2><div class="chart" id="cbC" style="min-height:320px"></div><p class="note">Policy rate, per cent. Red: hiked at the latest meeting; blue: held.</p></section>
 <section class="part" id="cb-why"><h2>Why they are hiking, and what it means</h2><div class="grid g3">
  <div><h3>An oil shock that will not fade</h3><p class="mute">The war in the Middle East pushed energy prices up through 2026. Central banks hiked to stop that first-round jump from becoming wage and price spirals: the RBI cited West Asia and crude volatility directly when it raised in October, and the RBNZ expects inflation to hit 4.4% this quarter on fuel prices. ${srcLink("rbi2")}; ${srcLink("rbnz")}</p></div>
  <div><h3>Different stages of the same cycle</h3><p class="mute">Australia has hiked five times this year and may be done; Canada, Sweden and the UK have only just started; the Fed, ECB and BoJ hiked in September and left the door open. The spread of starting points is what moves currencies. ${srcLink("reuterscb")}</p></div>
  <div><h3>How I trade it</h3><p class="mute">Rate gaps drive FX: the Bank of England's lead over the ECB is the core of the <a href="#idea-eurgbp">short EUR/GBP</a> idea, and the Fed's lead over the BoJ is why I think <a href="#idea-usdjpy">USD/JPY</a> stays high. The <a href="#fx">FX page</a> shows every rate gap.</p></div></div></section></div></div>`},
 init(){const C=[...CENTRAL_BANKS].sort((a,b)=>b.mid-a.mid);chart($("#cbC"),{kind:"bar",x:C.map(CB_SHORT),series:[{data:C.map(c=>c.mid),colorFn:(v,i)=>C[i]&&C[i].dir==="hike"?"var(--dn)":"var(--acc)"}],yf:v=>nf(v,2)+"%"})}});

/* FX */
const FXP=[["dxy","Dollar index","The dollar against six major currencies, mostly the euro. It is the cleanest read on global dollar demand.","Fed pricing, US growth versus the rest, and haven demand when equities fall."],
 ["eurusd","EUR/USD","The most traded pair in the world.","The Fed–ECB rate gap and the energy bill: Europe imports its oil and gas, so an oil shock hits the euro twice."],
 ["gbpusd","GBP/USD","Sterling, or 'cable'.","The Bank of England has the highest policy rate in the G4 and is still hiking, which supports the pound against the euro more than against the dollar."],
 ["usdjpy","USD/JPY","The carry-trade pair.","A 2.6-point Fed–BoJ rate gap pays investors to borrow yen; Ministry of Finance intervention caps the top near 160–162."],
 ["usdinr","USD/INR","The rupee, managed closely by the RBI.","Oil (India imports most of its crude), foreign equity flows and RBI intervention. The October hike was partly to support the rupee."]];
function fxGap(b,q){const B=cbBy(b),Q=cbBy(q);return B&&Q?{b:B,q:Q,g:B.mid-Q.mid}:null}
route("fx",{title:"FX",top:"markets",secs:["fx-now","fx-gaps","fx-pairs","fx-drivers","fx-charts"],
 html:()=>head({t:"FX",hub:["Markets","markets"],d:FX_DEK+" Rate gaps between central banks are doing most of the work.",nav:[["Now","fx-now"],["Rate gaps","fx-gaps"],["Every pair","fx-pairs"],["What drives each","fx-drivers"],["Charts","fx-charts"]]})+`<div class="band"><div class="wrap">
 <section class="part" id="fx-now" style="margin-top:0"><div class="grid g5" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px">${FXP.map(p=>kpiCard(instById(p[0]))).join("")}</div></section>
 <section class="part" id="fx-gaps"><h2>Rate gaps: who pays you to hold their currency</h2><div class="scroll"><table class="stack"><thead><tr><th>Pair</th><th>Base rate</th><th>Quote rate</th><th class="n">Gap</th><th>What it means</th></tr></thead><tbody>${[["EUR/USD","EUR","USD"],["GBP/USD","GBP","USD"],["USD/JPY","USD","JPY"],["USD/INR","USD","INR"],["EUR/GBP","EUR","GBP"],["AUD/USD","AUD","USD"],["USD/CAD","USD","CAD"],["USD/CHF","USD","CHF"],["EUR/NOK","EUR","NOK"],["EUR/SEK","EUR","SEK"]].map(([n,b,q])=>{const x=fxGap(b,q);if(!x)return"";const g=x.g;return `<tr><td><b>${n}</b></td><td>${CB_SHORT(x.b)} ${nf(x.b.mid,2)}%</td><td>${CB_SHORT(x.q)} ${nf(x.q.mid,2)}%</td><td class="n ${cl(g)}"><b>${sg(g,2,"")}</b></td><td class="mute small">${Math.abs(g)<0.3?"Close to zero: rate gaps barely matter here.":g>0?`Holding ${b} against ${q} earns about ${nf(g,2)} points a year.`:`Holding ${q} against ${b} earns about ${nf(-g,2)} points a year.`}</td></tr>`}).join("")}</tbody></table></div><p class="note">Gap = base-currency policy rate minus quote-currency policy rate (Fed at the midpoint of its range). Real carry trades use deposit or forward rates, which track these closely. Rates from the <a href="#central-banks">central banks</a> page.</p></section>
 <section class="part" id="fx-pairs"><h2>Every pair</h2>${fxMatrix()}<div class="grid g2" style="margin-top:16px;max-width:640px"><div class="field"><label for="fxA">Amount</label><input id="fxA" type="number" value="1000"></div><div class="field"><label for="fxF">From → to</label><select id="fxF">${Object.keys(fxRates()).flatMap(a=>Object.keys(fxRates()).filter(b=>b!==a).map(b=>`<option value="${a}-${b}">${a} → ${b}</option>`)).join("")}</select></div></div><div class="big" id="fxO" style="font-size:36px"></div><p class="note">Converter uses the latest recorded rates.</p></section>
 <section class="part" id="fx-drivers"><h2>What drives each</h2><div class="grid g2">${FXP.map(p=>`<div class="card"><h3>${esc(p[1])} <span class="small mute" data-q="${p[0]}" data-f="last">${fmtInst(instById(p[0]))}</span></h3><p class="small mute" style="margin:0 0 6px">${esc(p[2])}</p><p style="margin:0">${esc(p[3])}</p></div>`).join("")}<div class="card"><h3>My FX trades</h3><p style="margin:0">${IDEAS.filter(x=>x.asset==="FX").map(x=>`<a href="#idea-${x.id}">${esc(x.short||x.title)}</a>`).join("<br>")||'<a href="#ideas">All trade ideas</a>'}</p></div></div></section>
 <section class="part" id="fx-charts"><h2>Charts</h2><div class="grid g3"><div><h3>Dollar index</h3><div class="chart" id="fx1" style="min-height:220px"></div></div><div><h3>EUR/USD</h3><div class="chart" id="fx2" style="min-height:220px"></div></div><div><h3>USD/JPY</h3><div class="chart" id="fx3" style="min-height:220px"></div></div></div>${asofLine(MODELLED)}</section></div></div>`,
 init(){const R=fxRates();const cv=()=>{const[a,b]=$("#fxF").value.split("-"),v=(+$("#fxA").value||0)*R[b]/R[a];$("#fxO").textContent=nf(v,2)+" "+b};$("#fxA").oninput=cv;$("#fxF").onchange=cv;cv();
  [["fx1","dxy",2],["fx2","eurusd",4],["fx3","usdjpy",2]].forEach(([e,k,d])=>chart($("#"+e),{x:PATHS[k].x,series:[{data:SERIES[k],color:"var(--acc)"}],marks:PATHS[k].anch.map(a=>a[0]),yf:v=>nf(v,d)}))}});

/* Dashboards: add global equities, credit and commodities */
{const R=ROUTES["dashboards"],h=R.html;R.secs=["db-rates","db-macro","db-equities","db-global","db-credit","db-cross"];
 R.html=()=>h().replace(/(<a[^>]*href="#db-cross"[^>]*>[^<]*<\/a>)/,'<a href="#db-global">Global equities</a><a href="#db-credit">Credit &amp; commodities</a>$1')
  .replace('<section class="part" id="db-cross">',`<section class="part" id="db-global"><h2>Global equities</h2><div class="grid g4">${["stoxx","dax","cac","nikkei","topix","nifty","sensex","rut"].map(k=>kpiCard(instById(k))).join("")}</div><p class="note">${esc(COPY.globalNote)} See the <a href="#ideas">trade ideas</a> for how I read each.</p></section>
 <section class="part" id="db-credit"><h2>Credit &amp; commodities</h2><div class="grid g4">${["hy","ig","uk10y","copper","wti","brent","gold","silver"].map(k=>kpiCard(instById(k))).join("")}</div><div class="stats" style="margin-top:16px">${stat("HY minus IG",nf((instById("hy").last-instById("ig").last)*100,0)+" bp")}${stat("Brent minus WTI","$"+nf(instById("brent").last-instById("wti").last,2))}${stat("Gold / silver ratio",nf(instById("gold").last/instById("silver").last,1))}${stat("10Y US minus UK gilt",sg((instById("us10y").last-instById("uk10y").last)*100,0," bp"))}</div><p class="note">Derived from the recorded levels above.</p></section>
 <section class="part" id="db-cross">`)}

/* Companies: each sector carries my sector view */
{const R=ROUTES["companies"],h=R.html,MAP={Technology:"Information technology","Health care":"Health care",Financials:"Financials",Energy:"Energy"};
 R.html=()=>h().replace(/<h2>([^<]+)<\/h2><div class="toolgrid">/g,(m,s)=>{const r=SECTORS.find(x=>x[0]===(MAP[s]||s));if(!r)return m;
  const v={OW:"Overweight",UW:"Underweight",N:"Neutral"}[r[3]]||r[3],c=v==="Overweight"?"up":v==="Underweight"?"dn":"mute";return `<h2>${s}</h2><div class="card" style="margin:0 0 14px;display:flex;gap:18px;flex-wrap:wrap;align-items:baseline"><span class="${c}"><b>My view: ${v}</b></span><span class="small">${esc(SECTOR_LABEL)} <b class="${cl(r[1])}">${r[1]==null?"—":sg(r[1])}</b> · 2026 to date <b class="${cl(r[2])}">${r[2]==null?"—":sg(r[2])}</b></span><span class="small mute" style="flex:1;min-width:240px">${esc(r[4])} <a href="#ideas">Sector views →</a></span></div><div class="toolgrid">`})}

/* Crypto desks: put the live feeds on the page itself */
function embedSignal(box,id){const s=SIGNALS.find(x=>x.id===id);if(!s||!box)return;
 box.innerHTML=`<div class="card"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:baseline"><h3 style="margin:0">${esc(s.t)}, live</h3><a class="small" href="#sig-${s.id}">Full readout →</a></div><div class="big" style="font-size:40px;margin-top:8px" data-x="f">…</div><p class="mute" data-x="s"></p><p data-x="r" style="margin:0">Loading the latest data…</p><div data-x="b" style="margin-top:16px"></div><p class="small mute" style="margin-top:12px">Source: <a href="${esc(s.src[1])}" target="_blank" rel="noopener">${esc(s.src[0])}</a>, fetched in your browser.</p></div>`;
 const q=k=>box.querySelector(`[data-x="${k}"]`);
 const run=async()=>{try{const r=await s.load();if(!box.isConnected)return;q("f").textContent=r.fig;q("s").innerHTML=r.sub;q("r").textContent=r.read;q("b").innerHTML=r.body||"";r.after&&r.after();setLive(s.src[0].split(" (")[0])}catch(e){if(!box.isConnected)return;q("f").textContent="—";q("r").textContent="This feed loads live on the published site; this preview cannot reach "+s.src[0]+"."}};
 run();return setInterval(run,Math.max(6e4,s.every))}
[["crypto-derivatives",["leverage","options"],"Live funding and implied volatility"],["crypto-network",["network"],"Live Bitcoin network"],["crypto-stablecoins",["stablecoins"],"Live stablecoin supply and DeFi"]].forEach(([r,ids,t])=>{const R=ROUTES[r],h=R.html,i0=R.init;
 R.html=()=>h().replace(/<a class="btn pri"[^>]*>[^<]*<\/a>\s*(<a class="btn"[^>]*>[^<]*<\/a>)?/,"").replace(/<\/div><\/div>$/,`<section class="part"><h2>${t}</h2>${ids.map(id=>`<div id="emb-${id}" style="margin-bottom:16px"></div>`).join("")}</section></div></div>`);
 R.init=function(){i0&&i0.apply(this,arguments);const iv=ids.map(id=>embedSignal($("#emb-"+id),id));const prev=window.__cleanup;window.__cleanup=()=>{iv.forEach(clearInterval);prev&&prev()}}});

/* Chart of the day: say plainly how the record is kept */
{const R=ROUTES["chart-of-the-day"],h=R.html;R.html=()=>h().replace("Earlier charts of the day will be kept here.",`Each close brings a new chart built only from recorded numbers. The reasoning behind every past chart is kept in the <a href="#dn-archive">daily-note archive</a> (${NOTES.length} note${NOTES.length>1?"s":""} so far).`)}

/* Recession watch: four signals, each scored */
{const R=ROUTES["recession-watch"],h=R.html;R.html=()=>h().replace("Five signals that have warned before recessions, and where each stands.",`Four signals that have warned before past US recessions. ${RW.filter(r=>r[3]==="dn").length} of ${RW.length} is flashing.`).replace(/<p>([^<]*?)<\/p><\/section>\s*<\/div><\/div>$/,(m,t)=>`<p>${t} ${srcLink(RW_TEXT.creditSrc||"hy")}</p><div class="stats">${stat("High-yield spread",nf(instById("hy").last*100,0)+" bp")}${stat("Investment-grade spread",nf(instById("ig").last*100,0)+" bp")}${stat("Gap",nf((instById("hy").last-instById("ig").last)*100,0)+" bp")}</div><p class="note">How I trade it: <a href="#idea-credit">HY over IG decompression</a>.</p></section></div></div>`)}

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
 const hy=instById("hy"),rw=RW.find(r=>/High-yield/.test(r[0]));if(hy&&hy.piped&&rw){rw[1]=nf(hy.last*100,0)+" bp";rw[2]=`${dLab(hy.piped)}${COPY.hyNote?"; "+COPY.hyNote:""}`}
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

/* ===== Research desks built on the Python research layer (research.js, written by `python -m pipeline.research`):
   the pitch track record, the yield curve model, backtests and the event study. Plus the pitch sheets. ===== */
const HAS_RES=typeof RESEARCH!=="undefined"&&RESEARCH;
const GH="https://github.com/SachinMS206/Sharp-Markets";
const noRes=t=>head({t,hub:["Research","research"],d:"This copy of the site does not include the research layer's output (research.js)."})+`<div class="band"><div class="wrap"><p><a href="${GH}/tree/main/pipeline" target="_blank" rel="noopener">See the code on GitHub</a>.</p></div></div>`;
const pct=v=>nf(v*100,1)+"%";

/* ---------- 1. Track record: locked terms, git proof, daily marks in R ---------- */
function ideaR(x){const L=HAS_RES&&RESEARCH.ledger?RESEARCH.ledger.ideas.find(i=>i.id===x.id):null;
 if(L&&L.marked_by==="pipeline"&&L.r!=null)return{r:L.r,mae:L.mae_r,status:L.status,asof:L.last,by:"Pipeline (FRED)"};
 const st=ideaStatus(x),sg1=/short/i.test(x.dir)?-1:1;
 if(x.option&&st.pnl!=null)return{r:st.pnl/st.prem,status:"Open",asof:null,by:"Recorded closes"};
 if(x.levelKey==="funding")return{r:null,status:st.lv!=null?`Earning ${nf(st.lv,1)}% a year`:"Live funding",by:"Live (Hyperliquid)"};
 if(st.lv==null||x.stop==null)return{r:null,status:L&&L.status||"Open",by:L&&L.marked_by==="pipeline"?"Pipeline (FRED)":"Recorded closes"};
 const r=sg1*(st.lv-x.entry)/Math.abs(x.entry-x.stop);
 return{r,status:sg1*(st.lv-x.stop)<=0?"At or through stop":x.target!=null&&sg1*(st.lv-x.target)>=0?"At target":(L&&L.status)||"Open",by:L&&L.marked_by==="pipeline"?"Pipeline (FRED)":"Recorded closes",asof:null}}
{const R=ROUTES["ideas"],h=R.html,i0=R.init;R.secs=["iv-book","iv-record","iv-themes","iv-house","iv-sectors","iv-method"];
 R.html=()=>h().replace('<a href="#iv-themes">','<a href="#iv-record">Track record</a><a href="#iv-themes">').replace('<section class="part" id="iv-themes">',()=>{
  const reg=HAS_RES&&RESEARCH.ledger?RESEARCH.ledger.ideas:[],rows=IDEAS.map(x=>({x,L:reg.find(i=>i.id===x.id),m:ideaR(x)})),rs=rows.map(r=>r.m.r).filter(v=>v!=null);
  return `<section class="part" id="iv-record"><h2>Track record</h2><p class="mute" style="max-width:820px">Every pitch's terms are locked when it is published. The hash below covers its direction, date, entry, target and stop; <a href="${GH}/blob/main/tests/ledger.test.js" target="_blank" rel="noopener">a test</a> fails the build if any of them change, and the commit link shows when GitHub first received it. P&amp;L is in R: the gain or loss divided by the risk taken (entry to stop, or the premium for option spreads), so +1R means a pitch made what it risked. Losers stay on the record.</p>
  <div class="stats">${stat("Pitches",IDEAS.length)}${stat("Marked",rs.length)}${stat("Average",rs.length?sg(rs.reduce((a,b)=>a+b,0)/rs.length,2,"R"):"—")}${stat("Ahead",rs.filter(v=>v>0).length+" of "+rs.length)}${stat("Stopped",rows.filter(r=>/stop/i.test(r.m.status||"")).length)}${stat("Targets hit",rows.filter(r=>/target/i.test(r.m.status||"")).length)}</div>
  <div class="scroll"><table class="stack"><thead><tr><th>Pitch</th><th>Published</th><th>Locked terms</th><th>Marked by</th><th class="n">P&amp;L</th><th class="n">Worst</th><th>Status</th></tr></thead><tbody>${rows.map(({x,L,m})=>`<tr><td><a href="#idea-${x.id}"><b>${esc(x.short)}</b></a></td><td style="white-space:nowrap">${esc(x.date)}${L?`<br><a class="small" href="${GH}/commit/${L.first_commit}" target="_blank" rel="noopener">commit ${L.first_commit.slice(0,7)}</a>`:""}</td><td class="small mono">${L?`<span title="${L.hash}">${L.hash.slice(0,12)}…</span>`:"—"}</td><td class="small">${esc(m.by)}</td><td class="n ${cl(m.r)}"><b>${m.r==null?"—":sg(m.r,2,"R")}</b></td><td class="n ${cl(m.mae)}">${m.mae==null?"—":sg(m.mae,2,"R")}</td><td class="small">${esc(m.status||"Open")}</td></tr>`).join("")}</tbody></table></div>
  <p class="note">Pipeline marks use official FRED closes from the first trading day after the pitch (FRED publishes a day later, so a new pitch shows "Awaiting first close" at first). Other pitches are marked against the latest recorded close. Register: <a href="${GH}/blob/main/ledger/ideas.json" target="_blank" rel="noopener">ledger/ideas.json</a>.</p></section>
 <section class="part" id="iv-themes">`})}
/* the pitch pages get the same verdict and a link to the printable sheet */
IDEAS.forEach(x=>{const R=ROUTES["idea-"+x.id];if(!R)return;const h=R.html;R.html=()=>h().replace(/(<div class="stats">)/,`<p style="margin:0 0 10px"><a class="btn" href="#pitch-${x.id}">One-page pitch (PDF)</a></p>$1`)});

/* ---------- 2. Curve lab: Nelson–Siegel and PCA ---------- */
route("curve-lab",{title:"Curve lab",top:"markets",secs:["cl-fit","cl-rich","cl-factors","cl-pca","cl-steep"],
 html:()=>{if(!HAS_RES||!RESEARCH.curve)return noRes("Curve lab");const C=RESEARCH.curve,b=C.betas[C.betas.length-1],P=C.pca.components,S=C.s5s30;
 return head({t:"Curve lab",hub:["Markets","markets"],d:`The US Treasury curve fitted every day with a Nelson–Siegel model, and its moves broken into level, slope and curvature with principal component analysis. Eleven maturities from FRED, ${dLab(C.date)}.`,nav:[["The fit","cl-fit"],["Rich and cheap","cl-rich"],["Factors over time","cl-factors"],["What moves the curve","cl-pca"],["My steepener","cl-steep"]]})+`<div class="band"><div class="wrap">
 <div class="stats" style="margin-top:0">${stat("Level (β0)",nf(b[1],2)+"%")}${stat("Slope (−β1)",sg(-b[2]*100,0," bp"))}${stat("Curvature (β2)",sg(b[3]*100,0," bp"))}${stat("Fit error (RMSE)",nf(C.rmse_bp,1)+" bp")}${stat("Level factor share",pct(P[0].share))}${stat("Curve date",dLab(C.date))}</div>
 <section class="part" id="cl-fit"><h2>The fit</h2><div class="chart" id="clF" style="min-height:340px"></div><div class="legend"><span><i style="background:var(--ink)"></i>Treasury yields (dots)</span><span><i style="background:var(--acc)"></i>Nelson–Siegel curve</span></div>
  <p class="mute" style="max-width:820px">Nelson–Siegel describes the whole curve with three numbers: a long-run level, a slope from short to long maturities, and a hump in the middle. The decay is fixed at Diebold and Li's 0.0609 a month, so each day's fit is an ordinary least-squares regression. A smooth three-factor curve cannot match every point, and the gaps are the interesting part.</p></section>
 <section class="part" id="cl-rich"><h2>Rich and cheap</h2><div class="chart" id="clR" style="min-height:260px"></div><p class="note">Actual minus fitted yield, in basis points. Positive: the bond yields more than the smooth curve implies (cheap); negative: rich. Relative-value desks look for points that sit persistently away from the fit.</p></section>
 <section class="part" id="cl-factors"><h2>Factors over the past year</h2><div class="chart" id="clB" style="min-height:300px"></div><div class="legend"><span><i style="background:var(--ink)"></i>Level (β0, %)</span><span><i style="background:var(--acc)"></i>Slope (−β1, %)</span><span><i style="background:#e08a1e"></i>Curvature (β2, %)</span></div></section>
 <section class="part" id="cl-pca"><h2>What moves the curve</h2><div class="grid g2" style="align-items:start"><div><div class="chart" id="clP" style="min-height:300px"></div><div class="legend"><span><i style="background:var(--ink)"></i>PC1 level</span><span><i style="background:var(--acc)"></i>PC2 slope</span><span><i style="background:#e08a1e"></i>PC3 curvature</span></div></div>
  <div><div class="scroll"><table><thead><tr><th>Component</th><th class="n">Share of variance</th><th class="n">Daily vol</th><th class="n">Latest day</th></tr></thead><tbody>${P.map((p,i)=>`<tr><td><b>${["Level","Slope","Curvature"][i]}</b></td><td class="n">${pct(p.share)}</td><td class="n">${nf(p.vol_bp,1)} bp</td><td class="n ${cl(p.today_bp)}">${sg(p.today_bp,1," bp")}</td></tr>`).join("")}</tbody></table></div>
  <p class="mute">Principal component analysis of ${C.pca_window} daily changes across eleven maturities, using a Jacobi eigen-decomposition written for this site. ${pct(P[0].share+P[1].share+P[2].share)} of all curve movement is explained by three factors; the level factor alone explains ${pct(P[0].share)}. "Latest day" projects the most recent move onto each factor.</p></div></div></section>
 <section class="part" id="cl-steep"><h2>What the model says about my steepener</h2><div class="stats">${stat("5s30s actual",nf(S.actual_bp,0)+" bp")}${stat("5s30s on the fitted curve",nf(S.fitted_bp,0)+" bp")}${stat("Gap",sg(S.resid_bp,0," bp"))}</div>
  <p style="max-width:820px">${S.resid_bp>5?`The 30-year already yields more relative to the 5-year than a smooth curve implies: the slope is ${nf(S.resid_bp,0)} bp steeper than the model. On a pure relative-value view that argues against adding a steepener here, and it is the strongest point against <a href="#idea-steepener">my pitch</a>. My case rests on something the model cannot see, Treasury supply, so the model is a reason to size it smaller rather than a reason to change it.`:S.resid_bp<-5?`The 5s30s slope is ${nf(-S.resid_bp,0)} bp flatter than the fitted curve implies, so the model agrees that the long end looks rich against the 5-year. That supports <a href="#idea-steepener">my steepener</a> on relative value as well as on supply.`:`The 5s30s slope sits close to the fitted curve, so the model gives no relative-value edge either way; <a href="#idea-steepener">my steepener</a> rests on the supply argument alone.`}</p>
  <p class="note">Data: FRED constant-maturity Treasury yields (DGS1MO to DGS30). Code: <a href="${GH}/blob/main/pipeline/curve.py" target="_blank" rel="noopener">pipeline/curve.py</a>, <a href="${GH}/blob/main/pipeline/linalg.py" target="_blank" rel="noopener">pipeline/linalg.py</a>.</p></section></div></div>`},
 init(){if(!HAS_RES||!RESEARCH.curve)return;const C=RESEARCH.curve,P=C.pca.components;
  xy($("#clF"),{series:[{color:"var(--acc)",pts:C.smooth.map(([t,y])=>[t,y])},{color:"var(--ink)",dots:1,r:4.5,op:1,pts:C.taus.map((t,i)=>[t,C.actual[i]])}],xf:v=>nf(v,0)+"y",yf:v=>nf(v,2)+"%",xl:"Maturity (years)"});
  chart($("#clR"),{kind:"bar",x:C.labels,series:[{data:C.resid_bp,colorFn:v=>v>=0?"var(--acc)":"#e08a1e"}],yf:v=>nf(v,0)+" bp"});
  const B=C.betas;chart($("#clB"),{x:B.map(r=>dLab(r[0])),series:[{name:"Level",data:B.map(r=>r[1]),color:"var(--ink)"},{name:"Slope",data:B.map(r=>-r[2]),color:"var(--acc)"},{name:"Curvature",data:B.map(r=>r[3]),color:"#e08a1e"}],yf:v=>nf(v,1)+"%"});
  chart($("#clP"),{x:C.labels,series:P.map((p,i)=>({name:["Level","Slope","Curvature"][i],data:p.loadings,color:["var(--ink)","var(--acc)","#e08a1e"][i]})),ref:0,yf:v=>nf(v,1)})}});

/* ---------- 4. Backtests ---------- */
route("backtests",{title:"Backtests",top:"research",secs:["bt-verdict","bt-strats","bt-method"],
 html:()=>{if(!HAS_RES||!RESEARCH.backtests)return noRes("Backtests");const B=RESEARCH.backtests,S=B.strategies,win=S.filter(s=>s.full.sharpe>0),grossWin=S.filter(s=>s.gross&&s.gross.sharpe>0),sig=S.filter(s=>s.deflated.dsr>0.95);
 const row=(l,s)=>s?`<tr><td>${l}</td><td>${s.start.slice(0,4)}–${s.end.slice(0,4)}</td><td class="n ${cl(s.ann_bp)}">${sg(s.ann_bp,1," bp")}</td><td class="n">${nf(s.vol_bp,1)} bp</td><td class="n ${cl(s.sharpe)}"><b>${nf(s.sharpe,2)}</b></td><td class="n dn">${nf(s.max_dd_bp,0)} bp</td><td class="n">${s.hit==null?"—":pct(s.hit)}</td><td class="n">${nf(s.trades,0)}</td></tr>`:"";
 return head({t:"Backtests",hub:["Research","research"],d:"Two of my pitches turned into mechanical rules and tested on up to 36 years of FRED data, with trading costs, an out-of-sample period and a deflated Sharpe ratio. Including the results that argue against me.",nav:[["The verdict","bt-verdict"],["Each strategy","bt-strats"],["Method","bt-method"]]})+`<div class="band"><div class="wrap">
 <section class="part" id="bt-verdict" style="margin-top:0"><h2>The verdict</h2><div class="stats">${stat("Rules tested",S.length)}${stat("Positive after costs",win.length+" of "+S.length)}${stat("Positive before costs",grossWin.length+" of "+S.length)}${stat("Significant after deflation",sig.length+" of "+S.length)}</div>
  <p style="max-width:820px">${win.length===0?`None of the ${S.length} rules made money after costs, and none survives the deflated Sharpe test. That is a useful result, not an embarrassing one: my pitches are calls on today's specific catalysts, not rules that have paid on average, and the backtests show what the market has done to the naive version of each idea.`:`${win.length} of ${S.length} rules made money after costs; ${sig.length} survive the deflated Sharpe test, which allows for having tried ${S.length} variants.`} ${(()=>{const h=S.find(s=>s.id==="curve_hike");return h?`The most useful finding is the hiking-cycle test: holding a 5s30s steepener while the Fed was raising rates ${h.gross.ann_bp<0?"lost money even before costs":"made"} (${sg(h.gross.ann_bp,1," bp")} a year, Sharpe ${nf(h.gross.sharpe,2)}; ${sg(h.full.ann_bp,1," bp")} after costs), because hikes usually flatten the curve. That is the main risk to <a href="#idea-steepener">my steepener</a>, which relies on supply overpowering that pattern.`:""})()}</p></section>
 <section class="part" id="bt-strats"><h2>Each strategy</h2>${S.map((s,i)=>`<div class="card" style="margin-bottom:18px"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><h3 style="margin:0">${esc(s.name)}</h3><a class="small" href="#idea-${s.idea}">The pitch it tests →</a></div><p class="mute" style="margin:6px 0 12px">${esc(s.rule)} Cost: ${nf(s.cost_bp,1)} bp per unit of position change.</p>
  <div class="chart" id="btC${i}" style="min-height:220px"></div>
  <div class="scroll"><table style="margin-top:10px"><thead><tr><th>Period</th><th>Years</th><th class="n">Return a year</th><th class="n">Volatility</th><th class="n">Sharpe</th><th class="n">Max drawdown</th><th class="n">Hit rate</th><th class="n">Trades</th></tr></thead><tbody>${row("Full, after costs",s.full)}${row("Full, before costs",s.gross)}${row("In-sample, before "+B.split.slice(0,4),s.in_sample)}${row("Out-of-sample, "+B.split.slice(0,4)+" on",s.out_sample)}</tbody></table></div>
  <div class="stats" style="margin-top:10px">${stat("Deflated Sharpe (probability of skill)",pct(s.deflated.dsr))}${stat("Skew",nf(s.deflated.skew,2))}${stat("Kurtosis",nf(s.deflated.kurt,1))}${stat("Position now",s.position_now>0?"Long":s.position_now<0?"Short":"Flat")}</div></div>`).join("")}</section>
 <section class="part" id="bt-method"><h2>Method</h2><div class="grid g2"><div><h3>No look-ahead</h3><p class="mute">Positions are set on each day's close and earn the next day's move. Moves across data gaps of more than a week earn nothing (the 30-year Treasury was not issued from 2002 to 2006).</p><h3>Units</h3><p class="mute">P&amp;L is in basis points of the spread per unit of position: a DV01-neutral 5s30s trade, or a duration-matched Baa versus Aaa corporate bond pair. ICE's high-yield index history on FRED is limited to recent years, so Moody's Baa−Aaa spread (back to 1990) stands in for the credit quality spread.</p></div>
  <div><h3>Deflated Sharpe ratio</h3><p class="mute">Bailey and López de Prado's test: the probability that the true Sharpe ratio beats the best one you would expect by luck from the number of variants tried (${S.length} here), allowing for skew and fat tails. Above 95% is the usual bar.</p><h3>Code</h3><p class="mute"><a href="${GH}/blob/main/pipeline/backtest.py" target="_blank" rel="noopener">pipeline/backtest.py</a>, tested in <a href="${GH}/blob/main/tests/test_research.py" target="_blank" rel="noopener">tests/test_research.py</a>. Data: FRED DGS5, DGS30, DFF, DBAA, DAAA.</p></div></div></section></div></div>`},
 init(){if(!HAS_RES||!RESEARCH.backtests)return;RESEARCH.backtests.strategies.forEach((s,i)=>chart($("#btC"+i),{x:s.equity.map(r=>r[0].slice(0,7)),series:[{data:s.equity.map(r=>r[1]),color:s.full.sharpe>=0?"var(--up)":"var(--dn)"}],ref:0,yf:v=>nf(v,0)+" bp"}))}});

/* ---------- 7. Event study ---------- */
route("events",{title:"Event study",top:"research",secs:["ev-size","ev-sign","ev-largest","ev-method"],
 html:()=>{if(!HAS_RES||!RESEARCH.events)return noRes("Event study");const E=RESEARCH.events,F=E.events.FOMC,C=E.events.CPI,O=E.other,A=E.all_days_fit;
 return head({t:"How markets react to the Fed and inflation",hub:["Research","research"],d:`Every FOMC decision and CPI release from ${E.start.slice(0,4)} to ${E.end.slice(0,4)}: how much bigger the moves are, and what a hawkish surprise does to stocks. Official dates from the Fed and BLS; prices from FRED. The full write-up is the working paper.`,nav:[["How big","ev-size"],["Which way","ev-sign"],["Largest reactions","ev-largest"],["Method","ev-method"]]})+`<div class="band"><div class="wrap">
 <p style="margin:0 0 8px"><a class="btn" href="#paper">Read the working paper</a></p><section class="part" id="ev-size" style="margin-top:0"><h2>How big</h2><div class="stats">${stat("2-year move, FOMC days",nf(F.ratio_2y,2)+"× normal")}${stat("2-year move, CPI days",nf(C.ratio_2y,2)+"× normal")}${stat("S&amp;P move, FOMC days",nf(F.ratio_spx,2)+"× normal")}${stat("S&amp;P move, CPI days",nf(C.ratio_spx,2)+"× normal")}${stat("Normal day, 2-year",nf(O.mean_abs_2y_bp,1)+" bp")}${stat("Normal day, S&amp;P",nf(O.mean_abs_spx_pct,2)+"%")}</div>
  <p class="mute" style="max-width:820px">Average absolute close-to-close moves on ${F.n} FOMC decision days and ${C.n} CPI release days, against the ${nf(O.n,0)} other trading days. CPI days move the 2-year more than Fed days do: in this period inflation data has been the bigger driver of rate expectations.</p></section>
 <section class="part" id="ev-sign"><h2>Which way: the hawkish-surprise beta</h2><div class="grid g2" style="align-items:start"><div><div class="chart" id="evS" style="min-height:340px"></div><div class="legend"><span><i style="background:var(--acc)"></i>FOMC days</span><span><i style="background:#e08a1e"></i>CPI days</span></div></div>
  <div><div class="scroll"><table><thead><tr><th>Days</th><th class="n">S&amp;P % per 10 bp of 2-year</th><th class="n">R²</th><th class="n">t-stat</th></tr></thead><tbody>${[["FOMC",F.fit],["CPI",C.fit],["All other days",A]].map(([l,f])=>`<tr><td><b>${l}</b></td><td class="n ${cl(f.beta)}">${sg(f.beta*10,2,"%")}</td><td class="n">${nf(f.r2,2)}</td><td class="n">${f.t==null?"—":nf(f.t,1)}</td></tr>`).join("")}</tbody></table></div>
  <p style="margin-top:14px">On event days a 10 bp rise in the 2-year yield has gone with a ${nf(Math.abs(F.fit.beta*10),2)}% fall in the S&amp;P 500 on FOMC days and ${nf(Math.abs(C.fit.beta*10),2)}% on CPI days. On ordinary days the relationship ${A.beta>0?"flips sign: stocks and yields tend to rise together, because most days are about growth":"is much weaker"}. That switch is the signature of a policy-driven market: when news is about rates, higher yields are bad for stocks.</p></div></div></section>
 <section class="part" id="ev-largest"><h2>Largest reactions</h2><div class="grid g2">${[["FOMC decisions",F],["CPI releases",C]].map(([l,s])=>`<div><h3>${l}</h3><div class="scroll"><table><thead><tr><th>Date</th><th class="n">2-year</th><th class="n">S&amp;P 500</th></tr></thead><tbody>${s.largest.map(r=>`<tr><td>${r[0]}</td><td class="n ${cl(r[1])}">${sg(r[1],0," bp")}</td><td class="n ${cl(r[2])}">${sg(r[2],2)}</td></tr>`).join("")}</tbody></table></div></div>`).join("")}</div></section>
 <section class="part" id="ev-method"><h2>Method</h2><p class="mute" style="max-width:820px">Free consensus forecasts are not available, so the surprise is measured by the market itself: the close-to-close change in the 2-year Treasury yield on the day is the market-implied policy surprise, positive meaning hawkish. Close-to-close changes include other news that day, which biases the fit towards zero. Event dates: <a href="${esc(E.sources.fomc)}" target="_blank" rel="noopener">Federal Reserve FOMC calendar</a> and <a href="${esc(E.sources.cpi)}" target="_blank" rel="noopener">BLS CPI release archive</a> (the October 2025 CPI was not published). Code: <a href="${GH}/blob/main/pipeline/events.py" target="_blank" rel="noopener">pipeline/events.py</a>.</p></section></div></div>`},
 init(){if(!HAS_RES||!RESEARCH.events)return;const E=RESEARCH.events.events,line=(s,c)=>{const xs=s.points.map(p=>p[1]),lo=Math.min(...xs),hi=Math.max(...xs);return{color:c,w:1.5,dash:1,pts:[[lo,s.fit.alpha+s.fit.beta*lo],[hi,s.fit.alpha+s.fit.beta*hi]]}};
  xy($("#evS"),{series:[{color:"var(--acc)",dots:1,r:4,pts:E.FOMC.points.map(p=>[p[1],p[2]])},{color:"#e08a1e",dots:1,r:4,pts:E.CPI.points.map(p=>[p[1],p[2]])},line(E.FOMC,"var(--acc)"),line(E.CPI,"#e08a1e")],zeroY:1,xf:v=>nf(v,0)+" bp",yf:v=>nf(v,1)+"%",xl:"Change in 2-year yield on the day"})}});

/* ---------- 5. Market-making game ---------- */
tool("market-maker","Market maker","Simulators","Trading-firm practice","Quote a bid and an offer around a hidden value. Noise traders pay your spread; informed traders pick you off. Manage inventory and finish with a profit.",()=>`<div class="game">
 <div class="stats" id="mmS"></div>
 <div class="grid g2" style="align-items:start;margin-top:12px"><div>
  <p id="mmQ" class="mute" style="margin:0 0 10px"></p>
  <div class="grid g2"><div class="field"><label for="mmB">Your bid</label><input id="mmB" type="number" step="0.1"></div><div class="field"><label for="mmA">Your offer</label><input id="mmA" type="number" step="0.1"></div></div>
  <p style="display:flex;gap:10px;flex-wrap:wrap"><button class="pri" id="mmGo">Quote</button><button id="mmNew">New game</button></p>
  <p class="small mute">Each round three traders arrive. Noise traders buy or sell at random if your price is within reach. Informed traders know the true value and only trade when your quote is wrong. Clues narrow the value as the game goes on. At the end your inventory is marked at the true value.</p></div>
  <div><div class="chart" id="mmC" style="min-height:240px"></div><div id="mmLog" class="small" style="max-height:210px;overflow:auto;margin-top:8px"></div></div></div></div>`,
 ()=>{let g;const R=()=>Math.random(),N=()=>{let u=0;for(let i=0;i<6;i++)u+=R();return u-3};
  const start=()=>{const v=50+Math.round(N()*80)/10;g={v,round:0,rounds:15,inv:0,cash:0,est:50,clue:12,hist:[],log:[]};hint();render()};
  const hint=()=>{g.clue=Math.max(1.2,g.clue*0.78);const lo=g.v-R()*g.clue,hi=lo+g.clue;g.lo=+lo.toFixed(1);g.hi=+hi.toFixed(1);
   if(g.round===0){$("#mmB").value=(50-1).toFixed(1);$("#mmA").value=(50+1).toFixed(1)}}; // quotes carry over: move them yourself as the clue narrows
  const mtm=()=>g.cash+g.inv*g.v;
  const render=()=>{$("#mmS").innerHTML=stat("Round",Math.min(g.round+1,g.rounds)+" / "+g.rounds)+stat("Inventory",sg(g.inv,0,""))+stat("Cash",nf(g.cash,1))+stat(g.round>=g.rounds?"Final P&amp;L":"P&amp;L if value were mid of clue",g.round>=g.rounds?`<span class="${cl(mtm())}">${sg(mtm(),1,"")}</span>`:sg(g.cash+g.inv*(g.lo+g.hi)/2,1,""));
   $("#mmQ").innerHTML=g.round>=g.rounds?`<b>Game over.</b> The true value was <b>${nf(g.v,2)}</b>. ${mtm()>0?"You made money: the spread you earned from noise traders beat what informed traders took from you.":"Informed traders took more than the spread earned. Try a wider spread when the clue is wide, and skew your quotes away from your inventory."}`:`Clue: the true value is between <b>${nf(g.lo,1)}</b> and <b>${nf(g.hi,1)}</b>. Inventory limit ±10.`;
   $("#mmLog").innerHTML=g.log.slice().reverse().map(l=>`<div>${l}</div>`).join("");
   if(g.hist.length>1)chart($("#mmC"),{x:g.hist.map((_,i)=>"R"+(i+1)),series:[{name:"P&L",data:g.hist,color:"var(--acc)"}],ref:0,yf:v=>nf(v,1)});$("#mmGo").disabled=g.round>=g.rounds};
  const quote=()=>{if(g.round>=g.rounds)return;const b=+$("#mmB").value,a=+$("#mmA").value;if(!(a>b)){$("#mmQ").innerHTML="Your offer must be above your bid.";return}
   const out=[];for(let k=0;k<3;k++){const informed=R()<0.35;let side=null;
    if(informed){if(g.v>a+0.05)side="buy";else if(g.v<b-0.05)side="sell"}else{const m=(g.lo+g.hi)/2,tol=1.5+R()*1.5;side=R()<0.5?(a-m<tol?"buy":null):(m-b<tol?"sell":null)}
    if(side==="buy"&&g.inv>-10){g.inv--;g.cash+=a;out.push(`${informed?"<b>Informed</b>":"Noise"} trader bought at ${nf(a,1)}`)}
    else if(side==="sell"&&g.inv<10){g.inv++;g.cash-=b;out.push(`${informed?"<b>Informed</b>":"Noise"} trader sold at ${nf(b,1)}`)}}
   g.log.push(`Round ${g.round+1}: ${out.length?out.join("; "):"no trades"}.`);g.round++;g.hist.push(g.round>=g.rounds?mtm():g.cash+g.inv*(g.lo+g.hi)/2);if(g.round<g.rounds)hint();render()};
  $("#mmGo").onclick=quote;$("#mmNew").onclick=start;start()});

/* ---------- 6. Mental maths trainer ---------- */
const MM_KEY="sm-maths-scores";
function mathsQ(kind){const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[r(0,a.length-1)];
 if(kind==="seq"){const t=r(0,3);if(t===0){const a=r(1,30),d=r(2,15);return{q:[0,1,2,3].map(i=>a+d*i).join(", ")+", ?",a:a+4*d}}
  if(t===1){const a=r(1,6),m=r(2,4);return{q:[0,1,2,3].map(i=>a*m**i).join(", ")+", ?",a:a*m**4}}
  if(t===2){const a=r(1,9),b=r(1,9);const s=[a,b];for(let i=0;i<3;i++)s.push(s[s.length-1]+s[s.length-2]);return{q:s.slice(0,4).join(", ")+", ?",a:s[4]}}
  const a=r(2,9);return{q:[1,2,3,4].map(i=>(a+i)**2).join(", ")+", ?",a:(a+5)**2}}
 const t=kind==="mixed"?r(0,5):r(0,3);
 if(t===0){const a=r(12,99),b=r(12,99);return{q:`${a} × ${b}`,a:a*b}}
 if(t===1){const b=r(3,19),a=b*r(6,60);return{q:`${a} ÷ ${b}`,a:a/b}}
 if(t===2){const a=r(101,999),b=r(101,999);return pick([{q:`${a} + ${b}`,a:a+b},{q:`${a} − ${b}`,a:a-b}])}
 if(t===3){const p=pick([5,10,12.5,15,20,25,40,75]),n=r(2,40)*20;return{q:`${p}% of ${n}`,a:p*n/100}}
 if(t===4){const a=r(11,99)/10,b=r(2,9);return{q:`${a} × ${b}`,a:+(a*b).toFixed(2)}}
 const d=pick([4,8,5,20,25,40]),n=r(1,d-1);return{q:`${n}/${d} as a decimal`,a:n/d}}
tool("mental-maths","Mental maths","Simulators","Trading-firm practice","Timed arithmetic and number sequences in the style of trading-firm online tests. Accuracy matters: wrong answers cost you.",()=>`<div class="game">
 <div class="chips" id="mtK"><button aria-pressed="true" data-k="arith">Arithmetic: 80 in 8 minutes</button><button aria-pressed="false" data-k="mixed">Mixed: decimals, %, fractions</button><button aria-pressed="false" data-k="seq">Sequences</button></div>
 <div class="stats" id="mtS"></div>
 <div id="mtQ" style="font:600 clamp(30px,6vw,52px) var(--ser);margin:18px 0 12px;min-height:1.3em">Press start</div>
 <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><input id="mtA" inputmode="decimal" autocomplete="off" style="max-width:220px;font-size:22px" placeholder="Answer" disabled><button class="pri" id="mtGo">Start</button></div>
 <p class="small mute">Press Enter to submit. Score = right − wrong, as in many trading-firm tests. Your best scores are kept in this browser.</p>
 <h3>Your recent runs</h3><div id="mtH" class="small mute"></div></div>`,
 ()=>{let kind="arith",cur=null,right=0,wrong=0,end=0,iv=null;const dur=()=>kind==="seq"?300:480;
  const load=()=>{try{return JSON.parse(localStorage.getItem(MM_KEY)||"[]")}catch(e){return[]}},save=a=>{try{localStorage.setItem(MM_KEY,JSON.stringify(a.slice(-30)))}catch(e){}};
  const hist=()=>{const H=load().filter(h=>h.k===kind);$("#mtH").innerHTML=H.length?`Best: <b>${Math.max(...H.map(h=>h.s))}</b> · Last five: ${H.slice(-5).map(h=>h.s).join(", ")}`:"No runs yet in this mode."};
  const stats=()=>{const left=Math.max(0,Math.round((end-Date.now())/1000));$("#mtS").innerHTML=stat("Time left",iv?`${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`:`${dur()/60}:00`)+stat("Right",right)+stat("Wrong",wrong)+stat("Score",right-wrong);if(iv&&left<=0)finish()};
  const next=()=>{cur=mathsQ(kind);$("#mtQ").textContent=cur.q;$("#mtA").value="";$("#mtA").focus()};
  const finish=()=>{clearInterval(iv);iv=null;$("#mtA").disabled=true;$("#mtGo").textContent="Start";$("#mtQ").textContent=`Done: ${right} right, ${wrong} wrong, score ${right-wrong}.`;const a=load();a.push({k:kind,s:right-wrong,d:Date.now()});save(a);hist();stats()};
  $("#mtGo").onclick=()=>{if(iv){finish();return}right=wrong=0;end=Date.now()+dur()*1000;$("#mtA").disabled=false;$("#mtGo").textContent="Stop";iv=setInterval(stats,500);stats();next()};
  $("#mtA").onkeydown=e=>{if(e.key!=="Enter"||!iv||!cur)return;const v=parseFloat($("#mtA").value.replace(/,/g,""));if(isNaN(v))return;if(Math.abs(v-cur.a)<1e-6+Math.abs(cur.a)*1e-9)right++;else wrong++;stats();next()};
  $$("#mtK button").forEach(b=>b.onclick=()=>{if(iv)return;kind=b.dataset.k;$$("#mtK button").forEach(x=>x.setAttribute("aria-pressed",x===b));stats();hist()});
  stats();hist();const prev=window.__cleanup;window.__cleanup=()=>{clearInterval(iv);prev&&prev()}});

/* ---------- 8. One-page pitch sheets (print to PDF) ---------- */
IDEAS.forEach(x=>route("pitch-"+x.id,{title:x.short+" · pitch",top:"ideas",html:()=>{const L=HAS_RES&&RESEARCH.ledger?RESEARCH.ledger.ideas.find(i=>i.id===x.id):null,m=ideaR(x);
 return `<div class="band noprint" style="padding:18px 0"><div class="wrap" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><a class="btn" href="#idea-${x.id}">← Back to the pitch</a><button class="pri" onclick="print()">Download PDF</button><a class="btn" href="pitches/${x.id}.pdf" target="_blank" rel="noopener">PDF as pitched</a><span class="small mute">Choose "Save as PDF" in the print dialog. A4, one page.</span></div></div>
 <article class="sheet"><header><div><b>${esc(SITE.name)}</b> · Trade pitch · ${esc(x.asset)}</div><div>${esc(x.date)}</div></header>
 <h1>${esc(x.title)}</h1><p class="lede">${esc(x.oneLine)}</p>
 <div class="terms">${[["Direction",x.dir],["Entry",fmtLv(x,x.entry)],["Target",x.target!=null?fmtLv(x,x.target):"Carry"],["Stop",x.stop!=null?fmtLv(x,x.stop):"Premium paid"],["Reward : risk",rr(x)?nf(rr(x),1)+" : 1":"Defined"],["Conviction",x.conv],["Horizon",x.horizon],["Marked today",m.r==null?(m.status||"Open"):sg(m.r,2,"R")]].map(([k,v])=>`<div><small>${k}</small><b>${esc(String(v))}</b></div>`).join("")}</div>
 <div class="cols"><div><h2>What is mispriced</h2><p>${esc(x.mispriced)}</p><h2>The trade</h2><p>${esc(x.instrument)}</p><h2>Why it works</h2><ol>${x.why.map(w=>`<li>${esc(w)}</li>`).join("")}</ol></div>
 <div><h2>Catalysts</h2><ul>${x.catalysts.map(c=>`<li>${esc(c)}</li>`).join("")}</ul><h2>Risks</h2><ul>${x.risks.map(c=>`<li>${esc(c)}</li>`).join("")}</ul><h2>What would make me wrong</h2><p>${esc(x.wrong)}</p><h2>Sizing</h2><p>${esc(x.sizing)}</p></div></div>
 <footer><div>Sources: ${(x.src||[]).map(k=>SOURCES[k]?esc(SOURCES[k][0]):"").filter(Boolean).join("; ")}.</div><div>${L?`Terms locked at publication: commit ${L.first_commit.slice(0,7)}, hash ${L.hash.slice(0,16)}. `:""}Sachin Misra-Sharp · sachinms206.github.io/Sharp-Markets · Personal view for learning and discussion; not investment advice.</div></footer></article>`}}));

/* ===== Working paper: the policy-day sign flip. Every number is computed from research.js at render time. ===== */
function yearBetas(points){const by={};for(const [d,x,y] of points)(by[d.slice(0,4)]=by[d.slice(0,4)]||[]).push([x,y]);
 return Object.keys(by).sort().map(yr=>{const P=by[yr],n=P.length,mx=P.reduce((a,p)=>a+p[0],0)/n,my=P.reduce((a,p)=>a+p[1],0)/n,sxx=P.reduce((a,p)=>a+(p[0]-mx)**2,0);
  return{yr,n,b:sxx?P.reduce((a,p)=>a+(p[0]-mx)*(p[1]-my),0)/sxx:null,opp:P.filter(p=>p[0]*p[1]<0).length}})}
route("paper",{title:"Working paper",top:"research",secs:["p-sum","p-data","p-res","p-rob","p-why","p-lim","p-trade"],
 html:()=>{if(!HAS_RES||!RESEARCH.events)return noRes("Working paper");const E=RESEARCH.events,F=E.events.FOMC,C=E.events.CPI,O=E.other,A=E.all_days_fit,
  yF=yearBetas(F.points),yC=yearBetas(C.points),negF=yF.filter(r=>r.b<0).length,negC=yC.filter(r=>r.b<0).length,
  oppF=F.points.filter(p=>p[1]*p[2]<0).length,oppC=C.points.filter(p=>p[1]*p[2]<0).length,f2=v=>nf(Math.abs(v*10),2),y0=E.start.slice(0,4),y1=E.end.slice(0,4);
 return `<div class="band noprint" style="padding:18px 0"><div class="wrap" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><a class="btn" href="#research">← Research</a><button class="pri" onclick="print()">Download PDF</button><a class="btn" href="papers/policy-day-sign-flip.pdf" target="_blank" rel="noopener">PDF</a><a class="btn" href="#events">The data, interactive</a></div></div>
 <article class="paper">
 <p class="kicker">Working paper · ${esc(SITE.name)} · December 2026</p>
 <h1>When yields rise, stocks fall, but only on policy days</h1>
 <p class="byline">Sachin Misra-Sharp</p>
 <section id="p-sum"><h2>Summary</h2>
 <p>On an ordinary trading day since ${y0}, US stocks and the 2-year Treasury yield have tended to move together: a 10 bp rise in the 2-year has come with a ${f2(A.beta)}% <i>rise</i> in the S&amp;P 500 on average. On the ${F.n} days the Federal Reserve announced a decision and the ${C.n} days the BLS published CPI, the relationship flips. A 10 bp rise in the 2-year has come with a ${f2(F.fit.beta)}% fall on FOMC days and a ${f2(C.fit.beta)}% fall on CPI days (t-statistics ${nf(F.fit.t,1)} and ${nf(C.fit.t,1)}). The sign is negative in ${negF} of ${yF.length} calendar years for FOMC days and ${negC} of ${yC.length} for CPI days.</p>
 <p>The interpretation is simple. Most days, news is about growth, and good growth news lifts both yields and profits. On policy days, news is about the discount rate, and a higher discount rate is bad for equities. The practical consequence is that Treasuries are a weak hedge for equities exactly on the days when the most risk is concentrated.</p></section>
 <section id="p-data"><h2>Data and method</h2>
 <p>Daily closes of the 2-year constant-maturity Treasury yield (FRED series DGS2) and the S&amp;P 500 (FRED SP500), ${esc(E.start)} to ${esc(E.end)}: ${nf(O.n+F.n+C.n,0)} trading days. Event days are the final day of every scheduled FOMC meeting, from the Federal Reserve's calendar, and every CPI release day, from the BLS release archive (the October 2025 report was not published).</p>
 <p>No free source of consensus forecasts exists, so the surprise is measured by the market's own reaction: the close-to-close change in the 2-year yield, the maturity most sensitive to the expected path of policy. A positive change is a hawkish surprise. I regress the S&amp;P 500's percentage change on that change in basis points, separately for FOMC days, CPI days and all other days. All code is in the site's repository (<span class="mono">pipeline/events.py</span>) and reruns automatically on new data.</p></section>
 <section id="p-res"><h2>Results</h2>
 <p><b>Policy days are bigger.</b> The average absolute move in the 2-year is ${nf(O.mean_abs_2y_bp,1)} bp on an ordinary day, ${nf(F.mean_abs_2y_bp,1)} bp on FOMC days (${nf(F.ratio_2y,2)}×) and ${nf(C.mean_abs_2y_bp,1)} bp on CPI days (${nf(C.ratio_2y,2)}×). Equities move ${nf(F.ratio_spx,2)}× and ${nf(C.ratio_spx,2)}× their normal amount. That CPI days move the 2-year more than Fed days is itself telling: in this period, the market learned more about the path of rates from inflation data than from the Fed's own decisions, which were usually signalled in advance.</p>
 <div class="chart" id="ppS" style="min-height:320px;margin:10px 0 4px"></div>
 <p class="cap">Figure 1. S&amp;P 500 change against the change in the 2-year yield on FOMC days (blue) and CPI days (orange), with fitted lines.</p>
 <div class="scroll"><table class="ptab"><thead><tr><th>Days</th><th class="n">n</th><th class="n">S&amp;P % per +10 bp</th><th class="n">t-stat</th><th class="n">R²</th></tr></thead><tbody>${[["FOMC decision days",F.fit],["CPI release days",C.fit],["All other days",A]].map(([l,f])=>`<tr><td>${l}</td><td class="n">${f.n}</td><td class="n">${sg(f.beta*10,2)}</td><td class="n">${nf(f.t,1)}</td><td class="n">${nf(f.r2,2)}</td></tr>`).join("")}</tbody></table></div>
 <p class="cap">Table 1. Ordinary least squares of the S&amp;P 500's daily % change on the 2-year yield's daily change (bp).</p>
 <p><b>The sign flips.</b> On ordinary days the slope is positive and statistically significant, though tiny in explanatory power (R² ${nf(A.r2,3)}): on a typical day yields and stocks drift together. On policy days the slope is negative and explains ${nf(F.fit.r2*100,0)}–${nf(C.fit.r2*100,0)}% of the variation in equity returns, far more than on any ordinary day.</p></section>
 <section id="p-rob"><h2>Is it robust?</h2>
 <div class="scroll"><table class="ptab"><thead><tr><th>Year</th><th class="n">FOMC days</th><th class="n">Slope (per +10 bp)</th><th class="n">CPI days</th><th class="n">Slope (per +10 bp)</th></tr></thead><tbody>${yF.map((r,i)=>{const c=yC.find(x=>x.yr===r.yr)||{};return `<tr><td>${r.yr}</td><td class="n">${r.n}</td><td class="n">${r.b==null?"—":sg(r.b*10,2)}</td><td class="n">${c.n||"—"}</td><td class="n">${c.b==null?"—":sg(c.b*10,2)}</td></tr>`}).join("")}</tbody></table></div>
 <p class="cap">Table 2. The same regression, one calendar year at a time.</p>
 <p>With only seven to twelve events a year, single years are noisy, but the sign is negative in ${negF} of ${yF.length} years for FOMC days and ${negC} of ${yC.length} for CPI days. Stocks and the 2-year moved in opposite directions on ${oppF} of ${F.n} FOMC days (${nf(oppF/F.n*100,0)}%) and ${oppC} of ${C.n} CPI days (${nf(oppC/C.n*100,0)}%). ${(()=>{const all=[...yF.map(r=>({...r,k:"FOMC days"})),...yC.map(r=>({...r,k:"CPI days"}))].filter(r=>r.b!=null).sort((a,b)=>a.b-b.b),pos=all.filter(r=>r.b>0);return `The strongest years were ${all.slice(0,2).map(r=>`${r.yr} (${r.k})`).join(" and ")}${pos.length?`; the exceptions, ${pos.map(r=>`${r.yr} (${r.k})`).join(" and ")}, had slopes close to zero rather than strongly positive`:""}.`})()}</p></section>
 <section id="p-why"><h2>Why it happens</h2>
 <p>An equity price is expected cash flows discounted at a rate. Growth news raises expected cash flows and, through expected policy, the discount rate too; the cash-flow effect usually wins, so stocks and yields rise together. A policy or inflation surprise moves the discount rate without much new information about cash flows, so only the discount-rate effect remains. The 2-year captures that discount-rate shock more cleanly than any other maturity, which is why it is the variable here.</p>
 <p>The same mechanism explains why the stock–bond correlation turned positive after 2021, after two decades in which bonds reliably rallied when equities fell: when inflation is the dominant risk, policy news dominates, and policy news moves both assets the same way in price terms.</p></section>
 <section id="p-lim"><h2>Limitations</h2>
 <ul><li><b>Close-to-close windows</b> include everything else that happened that day. Intraday windows around the 14:00 and 08:30 releases would isolate the surprise better and would likely strengthen the result.</li>
 <li><b>The surprise is the market's reaction</b>, not a forecast miss. On a risk-off day the 2-year can fall because equities fall (a flight to safety), which biases the event-day slope towards zero, so the true effect is probably larger than measured.</li>
 <li><b>The sample is ${y0}–${y1}</b>, an inflation-dominated regime with ${F.n+C.n} events. In a low-inflation regime, policy days may carry less information and the flip may weaken.</li></ul></section>
 <section id="p-trade"><h2>What it means for trading</h2>
 <ul><li><b>Hedging:</b> on policy days, long Treasuries are not a hedge for long equities; both lose on hawkish surprises. Risk around CPI and FOMC should be cut, or hedged with equity options or short-dated rate futures, not with duration.</li>
 <li><b>Sizing:</b> 2-year moves are about ${nf((F.ratio_2y+C.ratio_2y)/2,1)}× normal on these days. Sizing positions on an average day's volatility understates event-day risk by that factor.</li>
 <li><b>Relative value:</b> because CPI moves rates more than the Fed decision itself, the cleaner trade around a data-heavy period is often in the front end of the curve rather than in equities.</li>
 <li><b>My own book:</b> the FOMC decision on 9 December and the next CPI releases are catalysts for my <a href="#idea-breakevens">breakeven</a> and <a href="#idea-steepener">curve</a> pitches. This result says those days will also be the most dangerous days for equity-heavy positions, which is why none of my pitches is a naked long in US equities.</li></ul></section>
 <footer class="pfoot">Data: FRED (DGS2, SP500), Federal Reserve FOMC calendar, BLS CPI release archive. Code and data: github.com/SachinMS206/Sharp-Markets. Numbers update automatically as new events occur; this version computed from data to ${esc(E.end)}. Personal research for learning and discussion; not investment advice.</footer>
 </article>`},
 init(){if(!HAS_RES||!RESEARCH.events)return;const E=RESEARCH.events.events,line=(s,c)=>{const xs=s.points.map(p=>p[1]),lo=Math.min(...xs),hi=Math.max(...xs);return{color:c,w:1.5,dash:1,pts:[[lo,s.fit.alpha+s.fit.beta*lo],[hi,s.fit.alpha+s.fit.beta*hi]]}};
  xy($("#ppS"),{series:[{color:"var(--acc)",dots:1,r:3.5,pts:E.FOMC.points.map(p=>[p[1],p[2]])},{color:"#e08a1e",dots:1,r:3.5,pts:E.CPI.points.map(p=>[p[1],p[2]])},line(E.FOMC,"var(--acc)"),line(E.CPI,"#e08a1e")],zeroY:1,xf:v=>nf(v,0)+" bp",yf:v=>nf(v,1)+"%",xl:"Change in 2-year yield (bp)"})}});

/* ===== Desk tools: execution tickets, the book risk report, carry and forwards, stock–bond correlation, the morning call.
   Tickets size every pitch to the same risk budget and use the site's own quant library (bond, bs) for durations and Greeks. ===== */
const BUDGET=100000;
const usd=v=>(v<0?"−$":"$")+nf(Math.abs(v),0),usdS=v=>(v>=0?"+$":"−$")+nf(Math.abs(v),0);
const modDur=(yPct,T)=>bond(100,yPct/100,yPct/100,T,2).mod;
const cbMid=c=>(CENTRAL_BANKS.find(b=>b.ccy===c)||{}).mid;
const lastOf=id=>{const i=instById(id);return i?i.last:null};
function optGreeks(o,S,T){const g=K=>bs(S,K,Math.max(T,1e-6),o.rd/100,o.vol/100,o.rf/100),a=g(o.K1),b=g(o.K2);
 return{prem:a.c-b.c,delta:a.dc-b.dc,gamma:a.g-b.g,vega:a.v-b.v,theta:a.tc-b.tc}}
function elapsedYears(x){const d=new Date(x.date+" 12:00 UTC");return Math.max(0,(Date.now()-d)/(365*864e5))}

function ticket(x){const lv=IDEA_LEVEL[x.levelKey](),L=lv!=null?lv:x.entry,risk=x.stop!=null?Math.abs(x.entry-x.stop):null,per=risk?BUDGET/risk:null;
 const T=x.target!=null&&risk?Math.abs(x.target-x.entry)*per:null,legs=[],m=[],notes=[];let carry=null;
 const C=HAS_RES&&RESEARCH.curve?RESEARCH.curve:null,yAt=t=>{const c=CURVE.find(r=>r[0]===t);return c&&c[1]};
 switch(x.id){
 case"breakevens":{const dv=BUDGET/((x.entry-x.stop)*100),yr=lastOf("tips10"),yn=lastOf("us10y"),fr=dv/(modDur(yr,10)*1e-4),fn=dv/(modDur(yn,10)*1e-4),run=3.3;
  legs.push(["Buy","10-year TIPS",usd(fr)+" face","DV01 "+usd(dv)+" per bp"],["Sell","10-year Treasury note",usd(fn)+" face","DV01 "+usd(dv)+" per bp"]);
  m.push(["P&L per bp of breakeven",usd(dv)],["Real-yield duration",nf(modDur(yr,10),2)],["Nominal duration",nf(modDur(yn,10),2)]);
  carry=`Inflation carry ≈ TIPS face × (inflation run-rate − breakeven): at a ${run}% run-rate (core PCE), about ${usd(fr*(run-L)/100)} a year.`;
  notes.push("Duration-matched so a parallel move in nominal and real yields leaves P&L unchanged; only the breakeven moves the position.");break}
 case"steepener":{const dv=BUDGET/(x.entry-x.stop),y5=yAt("5Y"),y30=yAt("30Y");
  legs.push(["Buy","5-year Treasury",usd(dv/(modDur(y5,5)*1e-4))+" face","DV01 "+usd(dv)+" per bp"],["Sell","30-year Treasury bond",usd(dv/(modDur(y30,30)*1e-4))+" face","DV01 "+usd(dv)+" per bp"]);
  m.push(["P&L per bp of 5s30s",usd(dv)],["5-year duration",nf(modDur(y5,5),2)],["30-year duration",nf(modDur(y30,30),2)]);
  if(C&&C.carry){const a=C.carry.find(r=>r.tenor===5),b=C.carry.find(r=>r.tenor===30);carry=`Three-month carry and roll-down: 5-year ${sg(a.total_bp,1," bp")}, 30-year ${sg(b.total_bp,1," bp")}, so the steepener earns ${sg(a.total_bp-b.total_bp,1," bp")} (${usdS((a.total_bp-b.total_bp)*dv)}) if the curve does not move. From the <a href="#cl-carry">curve lab</a>.`}
  notes.push("DV01-neutral: equal dollar sensitivity on each leg, so a parallel shift of the curve leaves P&L unchanged.");break}
 case"gold":{const oz=per;legs.push(["Buy","COMEX gold futures (GC, 100 oz)",nf(oz/100,1)+" contracts",usd(oz*L)+" notional"]);
  m.push(["P&L per $1/oz",usd(oz)],["Ounces",nf(oz,0)],["Micro contracts (MGC, 10 oz)",nf(oz/10,0)]);
  carry=`Futures roll at roughly the dollar cash rate minus the gold lease rate: about ${usd(oz*L*cbMid("USD")/100)} a year at ${nf(cbMid("USD"),2)}%.`;break}
 case"usdjpy":case"copper":{const o=x.option,Tl=Math.max(o.T-elapsedYears(x),1/365),S=L,g=optGreeks(o,S,Tl),fx=x.id==="usdjpy";
  const N=fx?BUDGET*S/g.prem:BUDGET/g.prem,toUsd=v=>fx?v/S:v;
  legs.push(["Buy",fx?`USD call / JPY put, strike ${o.K1}`:`LME copper call, strike $${nf(o.K1,0)}`,fx?usd(N)+" notional":nf(N,0)+" tonnes ("+nf(N/25,1)+" lots of 25 t)",`${nf(Tl*365,0)} days`],["Sell",fx?`USD call / JPY put, strike ${o.K2}`:`LME copper call, strike $${nf(o.K2,0)}`,fx?usd(N)+" notional":nf(N,0)+" tonnes","Caps the payout, cuts the premium"]);
  m.push(["Premium (max loss)",usd(BUDGET)],["Max payout at expiry",usd(toUsd((o.K2-o.K1)*N))],["Delta",fx?usd(g.delta*N)+" of USD":nf(g.delta*N,0)+" tonnes"],["Gamma per "+(fx?"¥1":"$100/t"),fx?usd(g.gamma*N)+" of USD":nf(g.gamma*N*100,0)+" tonnes"],["Vega per vol point",usd(toUsd(g.vega*N))],["Theta per day",usd(toUsd(g.theta*N))]);
  carry=`Time decay costs about ${usd(-toUsd(g.theta*N))} a day at today's level; the spread loses value every day the ${fx?"dollar":"price"} does not rise.`;
  notes.push(`${fx?"Garman–Kohlhagen":"Black-76"} with ${o.vol}% volatility; Greeks from the site's own pricing library.`);break}
 case"basis":{const N=1e6,f=lv;legs.push(["Buy","Bitcoin, spot",usd(N),"Custody or a spot ETF"],["Sell","BTC perpetual future",usd(N),"Earns funding while longs pay"]);
  m.push(["Gross exposure",usd(2*N)],["Net delta","≈ $0"],["Funding now",f!=null?nf(f,1)+"% a year":"live on the published site"]);
  carry=f!=null?`Earns about ${usd(N*f/100)} a year (${usd(N*f/100/365)} a day) at the current funding rate; exit if funding falls below ${x.stop}% (cash).`:"Earns the perpetual funding rate; exit if it falls below cash.";
  notes.push("Market-neutral: the risks are funding turning negative, exchange counterparty risk and margin calls on the short leg in a rally.");break}
 case"oil":{legs.push(["Sell","ICE Brent futures (1,000 bbl)",nf(per/1000,1)+" contracts",usd(per*L)+" notional"]);m.push(["P&L per $1/bbl",usd(per)],["Barrels",nf(per,0)]);
  carry="Roll yield depends on the curve shape: in backwardation a short futures position loses as it rolls up the curve, so roll to the next contract early.";break}
 case"credit":{const cs=BUDGET/(x.entry-x.stop),r=cbMid("USD")/100,rpv=(s,R)=>{const l=s/100/(1-R);return(1-Math.exp(-(r+l)*5))/(r+l)},hy=lastOf("hy"),ig=lastOf("ig"),dH=rpv(hy,0.3),dI=rpv(ig,0.4),nH=cs/(dH*1e-4),nI=cs/(dI*1e-4);
  legs.push(["Buy protection","CDX North America High Yield, 5-year",usd(nH)+" notional","CS01 "+usd(cs)+" per bp"],["Sell protection","CDX North America Investment Grade, 5-year",usd(nI)+" notional","CS01 "+usd(cs)+" per bp"]);
  m.push(["P&L per bp of HY − IG",usd(cs)],["HY risky duration",nf(dH,2)],["IG risky duration",nf(dI,2)]);
  carry=`Negative carry: pays about ${nf(hy,2)}% on the high-yield notional and earns ${nf(ig,2)}% on investment grade, net ${usd(nI*ig/100-nH*hy/100)} a year. At that rate carry alone would use the whole risk budget in about ${nf(BUDGET/Math.abs(nI*ig/100-nH*hy/100)*12,1)} months, which is why this is a 3–6 month trade and not a hold.`;
  notes.push("Spread-duration matched so a parallel move in both spreads leaves P&L unchanged. Uses the cash index spreads as proxies for CDX levels; recovery 30% (HY) and 40% (IG).");break}
 case"india":{const N=BUDGET/(risk/x.entry),fx=lastOf("usdinr");legs.push(["Buy","GIFT Nifty futures (USD) or a Nifty 50 ETF",usd(N)+" notional","₹"+nf(N*fx/1e7,2)+" crore"]);
  m.push(["P&L per 1% move",usd(N/100)],["Distance to stop",nf(risk/x.entry*100,1)+"%"]);carry="Also exposed to the rupee if held in INR; a USD-settled future removes it.";break}
 case"japan":{const N=BUDGET/(risk/x.entry),fx=lastOf("usdjpy"),nk=lastOf("nikkei"),tp=lastOf("topix"),yen=N*fx;
  legs.push(["Buy","TOPIX futures (¥10,000 × index)",nf(yen/(1e4*tp),1)+" contracts","¥"+nf(yen/1e6,0)+"m"],["Sell","Nikkei 225 futures (¥1,000 × index)",nf(yen/(1e3*nk),1)+" contracts","¥"+nf(yen/1e6,0)+"m"]);
  m.push(["Notional per leg",usd(N)],["P&L per 1% fall in the NT ratio",usd(N/100)]);notes.push("Equal yen notional on each leg; the ratio, not the market, drives P&L.");break}
 case"eurgbp":{const gbp=BUDGET/lastOf("gbpusd"),eur=gbp/risk,gap=cbMid("GBP")-cbMid("EUR");legs.push(["Sell","EUR/GBP spot or 3-month forward","€"+nf(eur/1e6,2)+"m","£"+nf(eur*L/1e6,2)+"m"]);
  m.push(["P&L per 10 pips",usd(BUDGET*0.001/risk)],["Policy-rate gap",sg(gap,2," pts")]);
  carry=`Carry: earns the ${nf(gap,2)}-point sterling–euro rate gap, about £${nf(eur*L*gap/100,0)} (${usd(eur*L*gap/100*lastOf("gbpusd"))}) a year, embedded in the forward points.`;break}}
 if(risk&&x.id!=="basis")m.unshift(["Loss at stop",usd(-BUDGET)],["Gain at target",T?usd(T):"—"]);
 return{legs,m,carry,notes}}

function ticketHTML(x){const t=ticket(x);return `<div class="card ticket"><div class="fp-h"><h3 style="margin:0">Execution ticket</h3><span class="tag">Risk budget ${usd(BUDGET)}</span></div>
 <div class="scroll"><table style="margin-top:10px"><thead><tr><th>Side</th><th>Instrument</th><th class="n">Size</th><th>Detail</th></tr></thead><tbody>${t.legs.map(l=>`<tr><td><b>${l[0]}</b></td><td>${l[1]}</td><td class="n">${l[2]}</td><td class="small mute">${l[3]}</td></tr>`).join("")}</tbody></table></div>
 <div class="stats">${t.m.map(r=>stat(r[0],r[1])).join("")}</div>${t.carry?`<p class="small" style="margin:6px 0"><b>Carry.</b> ${t.carry}</p>`:""}${t.notes.map(n=>`<p class="small mute" style="margin:4px 0">${n}</p>`).join("")}
 <p class="small mute" style="margin:6px 0 0">${x.id==="basis"?"Sized at $1m a side: a carry trade has no price stop, only a funding stop.":"Sized so the stop loses the budget (option spreads: the premium is the budget)."} Recomputed from the latest levels.</p></div>`}
/* the ticket goes on every pitch page, after the stats strip */
IDEAS.forEach(x=>{const R=ROUTES["idea-"+x.id];if(!R)return;const h=R.html;R.html=()=>h().replace('<div class="grid g2" style="align-items:start;margin-top:8px">',()=>ticketHTML(x)+'<div class="grid g2" style="align-items:start;margin-top:8px">')});

/* ---------- Book risk report ---------- */
route("book-risk",{title:"Book risk",top:"ideas",secs:["br-sum","br-ideas","br-corr","br-scen","br-method"],
 html:()=>{if(!HAS_RES||!RESEARCH.book)return noRes("Book risk");const B=RESEARCH.book,K=B.book,I=B.ideas,byId=Object.fromEntries(IDEAS.map(x=>[x.id,x])),top=[...I].sort((a,b)=>b.contrib-a.contrib)[0];
 return head({t:"The book, as one portfolio",hub:["Trade ideas","ideas"],d:`Every pitch sized to risk ${usd(B.budget)} to its stop, then run together on a year of daily data (${dLab(B.start)} to ${dLab(B.end)}): how much the book can lose, what drives it and how it behaves on the days that matter.`,nav:[["Summary","br-sum"],["By pitch","br-ideas"],["Correlation","br-corr"],["Scenarios","br-scen"],["Method","br-method"]]})+`<div class="band"><div class="wrap">
 <section class="part" id="br-sum" style="margin-top:0"><div class="stats">${stat("Daily volatility",usd(K.vol_day))}${stat("1-day VaR 95% (parametric)",usd(K.var95))}${stat("1-day VaR 95% (historical)",usd(K.hvar95))}${stat("1-day VaR 99% (historical)",usd(K.hvar99))}${stat("Expected shortfall 97.5%",usd(K.es975))}${stat("Diversification ratio",nf(K.diversification,2)+"×")}</div>
  <p style="max-width:820px">The ${I.length} pitches with daily price history would have moved the book by about ${usd(K.vol_day)} on a typical day. Diversification cuts risk to ${nf(100/K.diversification,0)}% of the sum of the parts. ${top?`The largest single source of risk is <a href="#idea-${top.id}">${esc(top.short)}</a>, at ${nf(top.contrib*100,0)}% of the total${top.contrib>0.5?": the book is less diversified than eleven ideas suggest, and that position is the first to cut if risk has to come down":""}.`:""} Historical VaR ${K.hvar99>K.var99?"exceeds":"is below"} the normal-distribution estimate at 99% (${usd(K.hvar99)} against ${usd(K.var99)})${K.hvar99>K.var99?", the usual sign of fat tails":""}.</p></section>
 <section class="part" id="br-ideas"><h2>By pitch</h2><div class="scroll"><table class="stack"><thead><tr><th>Pitch</th><th class="n">P&amp;L per unit of its level</th><th class="n">Daily vol</th><th class="n">VaR 95%</th><th>Share of book risk</th></tr></thead><tbody>${I.map(x=>`<tr><td><a href="#idea-${x.id}"><b>${esc(x.short)}</b></a><br><span class="small mute">${esc(x.how)}</span></td><td class="n">${usd(x.per_unit)}</td><td class="n">${usd(x.vol_day)}</td><td class="n">${usd(x.var95)}</td><td style="min-width:160px"><div class="bars"><div class="row" style="grid-template-columns:minmax(0,1fr) 4em"><span class="trk"><i style="width:${Math.max(0,Math.min(100,x.contrib*100))}%;background:${x.contrib<0?"var(--up)":"var(--acc)"}"></i></span><span class="n" style="text-align:right">${nf(x.contrib*100,1)}%</span></div></div></td></tr>`).join("")}</tbody></table></div>
  <p class="note">Shares are component contributions to the book's variance and sum to 100%; a negative share means the pitch hedges the rest. Not in the numbers: ${B.excluded.map(e=>`${esc(e.short)} (${esc(e.why)})`).join("; ")}.</p></section>
 <section class="part" id="br-corr"><h2>Correlation</h2><div class="scroll"><table class="corr"><thead><tr><th><span class="vh">Pitch</span></th>${B.corr.ids.map(i=>`<th class="n small">${esc((byId[i]||{}).short||i)}</th>`).join("")}</tr></thead><tbody>${B.corr.m.map((r,a)=>`<tr><th class="small">${esc((byId[B.corr.ids[a]]||{}).short||B.corr.ids[a])}</th>${r.map(v=>`<td class="n" style="background:color-mix(in srgb,var(${v>=0?"--up":"--dn"}) ${nf(Math.min(1,Math.abs(v))*60,0)}%,transparent)">${nf(v,2)}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="note">Correlation of daily P&amp;L between pitches (signs include each pitch's direction). Green: they make money together; red: one hedges the other.</p></section>
 <section class="part" id="br-scen"><h2>Scenarios</h2><div class="scroll"><table class="stack"><thead><tr><th>Scenario</th>${I.map(x=>`<th class="n small">${esc(x.short)}</th>`).join("")}<th class="n">Book</th></tr></thead><tbody>${B.scenarios.map(s=>`<tr><td><b>${esc(s.name)}</b><br><span class="small mute">${esc(s.desc)}; betas from ${s.n} days</span></td>${I.map(x=>`<td class="n ${cl(s.by[x.id])}">${usdS(s.by[x.id])}</td>`).join("")}<td class="n ${cl(s.total)}"><b>${usdS(s.total)}</b></td></tr>`).join("")}</tbody></table></div>
  <p style="max-width:820px">Each pitch's move is predicted from its beta to the shock, measured on the relevant days in the past year: FOMC and CPI days only for the policy shock (the <a href="#paper">working paper</a> shows why those days behave differently), every day for the others. Worst five days for the book in the window: ${B.worst_days.map(w=>`${dLab(w[0])} (${usd(w[1])})`).join(", ")}.</p></section>
 <section class="part" id="br-method"><h2>Method</h2><p class="mute" style="max-width:820px">Each pitch's P&amp;L is its dollar exposure per unit of its level (sized so the stop loses the budget; option spreads carried at their delta) times the daily change in that level from pipeline data. A pitch with no observation on a day is treated as unchanged. Parametric VaR assumes normal returns (1.645σ and 2.326σ); historical VaR and expected shortfall come from the actual distribution of the book's daily P&amp;L. Code: <a href="${GH}/blob/main/pipeline/book.py" target="_blank" rel="noopener">pipeline/book.py</a>.</p></section></div></div>`}});
{const R=ROUTES["ideas"],h=R.html;R.html=()=>h().replace('<a href="#iv-themes">','<a href="#book-risk">Book risk</a><a href="#iv-themes">').replace('<section class="part" id="iv-themes">','<p style="margin:-8px 0 28px"><a class="btn" href="#book-risk">Run the book as one portfolio: VaR, correlation and scenarios →</a></p><section class="part" id="iv-themes">')}

/* ---------- Curve lab: carry, roll-down and forwards ---------- */
{const R=ROUTES["curve-lab"],h=R.html,i0=R.init;R.secs=["cl-fit","cl-rich","cl-carry","cl-fwd","cl-factors","cl-pca","cl-steep"];
 R.html=()=>{const C=HAS_RES&&RESEARCH.curve;if(!C||!C.carry)return h();const best=[...C.carry].sort((a,b)=>b.total_bp-a.total_bp)[0],f2=C.forwards.find(f=>f.name==="2y in 1y");
  return h().replace('<a href="#cl-factors">','<a href="#cl-carry">Carry and roll</a><a href="#cl-fwd">Forwards</a><a href="#cl-factors">').replace('<section class="part" id="cl-factors">',`<section class="part" id="cl-carry"><h2>Carry and roll-down: what each bond earns if nothing moves</h2><div class="grid g2" style="align-items:start"><div><div class="chart" id="clC" style="min-height:280px"></div><div class="legend"><span><i style="background:var(--acc)"></i>Carry</span><span><i style="background:#e08a1e"></i>Roll-down</span></div></div>
  <div class="scroll"><table><thead><tr><th>Maturity</th><th class="n">Yield</th><th class="n">Carry</th><th class="n">Roll</th><th class="n">Total (bp)</th><th class="n">Return</th></tr></thead><tbody>${C.carry.map(r=>`<tr><td>${r.tenor}Y</td><td class="n">${nf(r.yield,2)}%</td><td class="n">${sg(r.carry_bp,1)}</td><td class="n">${sg(r.roll_bp,1)}</td><td class="n"><b>${sg(r.total_bp,1)}</b></td><td class="n">${sg(r.total_pct,2,"%")}</td></tr>`).join("")}</tbody></table></div></div>
  <p class="mute" style="max-width:820px">Over three months, funded at the 3-month bill rate (${nf(C.repo,2)}%). Carry is coupon income minus funding, in yield terms; roll is the gain as the bond ages into a lower-yielding point of the same curve. The total is also the break-even: how far yields can rise before the position loses money. The biggest cushion is the ${best.tenor}-year: its yield can rise ${nf(best.total_bp,1)} bp over three months before holding it loses money.</p></section>
  <section class="part" id="cl-fwd"><h2>Forwards: what the curve prices in</h2><div class="scroll"><table><thead><tr><th>Forward</th><th class="n">Today</th><th class="n">Forward</th><th class="n">Implied change</th></tr></thead><tbody>${C.forwards.map(f=>`<tr><td><b>${f.name}</b></td><td class="n">${nf(f.spot,2)}%</td><td class="n">${nf(f.forward,2)}%</td><td class="n ${cl(f.implied_change_bp)}">${sg(f.implied_change_bp,0," bp")}</td></tr>`).join("")}</tbody></table></div>
  <p class="mute" style="max-width:820px">The curve prices the 2-year at ${nf(f2.forward,2)}% in a year's time, ${sg(f2.implied_change_bp,0," bp")} from today. If you think rates rise by less than that, receiving the forward (or owning the bond) wins even though yields go up. Fitted par yields are used as zero rates, a close approximation for Treasuries.</p></section>
  <section class="part" id="cl-factors">`)};
 R.init=function(){i0&&i0.apply(this,arguments);const C=HAS_RES&&RESEARCH.curve;if(C&&C.carry&&$("#clC"))chart($("#clC"),{kind:"bar",x:C.carry.map(r=>r.tenor+"Y"),series:[{name:"Carry",data:C.carry.map(r=>r.carry_bp),color:"var(--acc)"},{name:"Roll",data:C.carry.map(r=>r.roll_bp),color:"#e08a1e"}],yf:v=>nf(v,1)+" bp",label:"Carry and roll by maturity"})}}

/* ---------- Stock–bond correlation ---------- */
route("stock-bond",{title:"Stock–bond correlation",top:"research",secs:["sb-now","sb-hist","sb-reg"],
 html:()=>{if(!HAS_RES||!RESEARCH.stockbond)return noRes("Stock–bond correlation");const S=RESEARCH.stockbond,pos=S.now_1y>0;
 return head({t:"Do bonds still hedge stocks?",hub:["Research","research"],d:`The rolling correlation between US equities and 10-year Treasuries since ${S.start.slice(0,4)}. Negative: bonds rally when stocks fall, the classic hedge. Positive: they fall together.`,nav:[["Now","sb-now"],["Since 1990","sb-hist"],["Regimes","sb-reg"]]})+`<div class="band"><div class="wrap">
 <section class="part" id="sb-now" style="margin-top:0"><div class="stats">${stat("Last 3 months",sg(S.now_3m,2,""))}${stat("Last 12 months",sg(S.now_1y,2,""))}${stat("Regime",pos?"Bonds do not hedge":"Bonds hedge")}${stat("Share of time positive since 2000",nf(S.share_positive_since_2000*100,0)+"%")}</div>
  <p style="max-width:820px">${pos?`The 12-month correlation is positive: stocks and bonds have been falling and rising together, so a balanced portfolio is less diversified than it looks. This is the regime the <a href="#paper">working paper</a> explains: when inflation and policy dominate the news, both assets react to the same discount-rate shocks.`:`The 12-month correlation is negative: bonds have been cushioning equity sell-offs, the regime that held for most of 2000–2021.`} ${Math.sign(S.now_3m)!==Math.sign(S.now_1y)?`The last three months point the other way (${sg(S.now_3m,2,"")}), so the regime may be turning: one to watch rather than to rely on.`:""} The 12-month figure is ${Math.abs(S.now_1y)<0.2?"close to zero, so neither regime is strong":"clearly away from zero"}.</p></section>
 <section class="part" id="sb-hist"><h2>Since ${S.start.slice(0,4)}</h2><div class="chart" id="sbC" style="min-height:340px"></div><div class="legend"><span><i style="background:var(--mute)"></i>3-month correlation</span><span><i style="background:var(--acc)"></i>12-month correlation</span></div><p class="note">Correlation of daily Nasdaq Composite returns (FRED NASDAQCOM, the longest free daily equity index on FRED) with the 10-year Treasury's return, proxied by minus the daily change in its yield (FRED DGS10). Month-end values.</p></section>
 <section class="part" id="sb-reg"><h2>Regimes</h2><div class="scroll"><table><thead><tr><th>From</th><th>To</th><th>Correlation</th><th class="n">Trading days</th></tr></thead><tbody>${S.regimes.slice().reverse().map(r=>`<tr><td>${r.start}</td><td>${r.end}</td><td class="${r.sign==="positive"?"dn":"up"}">${r.sign==="positive"?"Positive: no hedge":"Negative: bonds hedge"}</td><td class="n">${nf(r.n,0)}</td></tr>`).join("")}</tbody></table></div><p class="note">Spans where the 12-month correlation keeps its sign; flips lasting under three months are merged. Code: <a href="${GH}/blob/main/pipeline/stockbond.py" target="_blank" rel="noopener">pipeline/stockbond.py</a>.</p></section></div></div>`},
 init(){if(!HAS_RES||!RESEARCH.stockbond)return;const M=RESEARCH.stockbond.monthly;chart($("#sbC"),{x:M.map(r=>r[0].slice(0,7)),series:[{name:"3-month",data:M.map(r=>r[1]),color:"var(--mute)"},{name:"12-month",data:M.map(r=>r[2]),color:"var(--acc)"}],ref:0,yf:v=>nf(v,1)})}});

/* ---------- Morning call ---------- */
route("morning-call",{title:"Morning call",top:"research",html:()=>{const M=typeof MORNING!=="undefined"&&MORNING;if(!M)return head({t:"Morning call",hub:["Research","research"],d:"The first edition is on its way."});
 return head({t:M.headline,hub:["Research","research"],d:`Morning call · ${M.date} · ${M.asof}`})+`<div class="band"><div class="wrap"><div class="grid g2" style="align-items:start">
 <div><h2 style="margin-top:0">In 60 seconds</h2><ul class="mc">${M.bullets.map(b=>`<li>${esc(b)}</li>`).join("")}</ul>
  <h2>Today</h2><table><tbody>${M.today.map(e=>`<tr><td style="white-space:nowrap"><b>${esc(e[0])}</b></td><td>${esc(e[1])}</td><td class="small mute">${esc(e[2]||"")}</td></tr>`).join("")}</tbody></table></div>
 <div><div class="card"><h3 style="margin-top:0">Levels that matter</h3><table><tbody>${M.levels.map(l=>`<tr><td>${esc(l[0])}</td><td class="n"><b>${esc(l[1])}</b></td><td class="small mute">${esc(l[2])}</td></tr>`).join("")}</tbody></table></div>
  <div class="card" style="margin-top:14px"><h3 style="margin-top:0">Pitch in focus: <a href="#idea-${M.focus.id}">${esc((IDEAS.find(x=>x.id===M.focus.id)||{}).short||M.focus.id)}</a></h3><p style="margin:0">${esc(M.focus.text)}</p></div>
  ${typeof deskStrip==="function"?deskStrip():""}</div></div>
 <p class="small mute" style="margin-top:20px">${esc(M.method)} Sources: ${(M.sources||[]).map(srcLink).filter(Boolean).join("; ")}.</p></div></div>`}});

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
function impliedRating(s){const L=CM()&&CM().ladder;if(!L||!L.length||s==null)return"—";if(s<L[0].level*.6)return"Inside AAA";
 let best=L[0];for(const x of L)if(Math.abs(Math.log(Math.max(s,1)/x.level))<Math.abs(Math.log(Math.max(s,1)/best.level)))best=x;return best.rating}

/* ---------- sortable table ---------- */
function sortable(tbl){tbl.querySelectorAll("th[data-k]").forEach(th=>{th.style.cursor="pointer";th.tabIndex=0;th.setAttribute("aria-sort","none");
 const go=()=>{const k=th.dataset.k,asc=th.getAttribute("aria-sort")!=="ascending",body=tbl.tBodies[0];
  tbl.querySelectorAll("th[data-k]").forEach(h=>h.setAttribute("aria-sort","none"));th.setAttribute("aria-sort",asc?"ascending":"descending");
  [...body.rows].sort((a,b)=>{const x=a.dataset[k],y=b.dataset[k],nx=parseFloat(x),ny=parseFloat(y);const c=isFinite(nx)&&isFinite(ny)?nx-ny:String(x).localeCompare(String(y));return asc?c:-c}).forEach(r=>body.appendChild(r))};
 th.onclick=go;th.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}}})}

const noCredit=t=>head({t,hub:["Credit","credit"],d:"The credit data has not been generated in this copy of the site yet."})+`<div class="band"><div class="wrap"><p>It is built by <a href="${GH}/tree/main/pipeline" target="_blank" rel="noopener">the data pipeline</a> after each US close.</p></div></div>`;

/* ---------- agency ratings (credit_research.js, hand-researched and dated) ---------- */
const CR=()=>typeof CREDIT_RESEARCH!=="undefined"&&CREDIT_RESEARCH?CREDIT_RESEARCH:null;
const SP_SCALE=["AAA","AA+","AA","AA-","A+","A","A-","BBB+","BBB","BBB-","BB+","BB","BB-","B+","B","B-","CCC+","CCC","CCC-"];
const MD_SCALE=["Aaa","Aa1","Aa2","Aa3","A1","A2","A3","Baa1","Baa2","Baa3","Ba1","Ba2","Ba3","B1","B2","B3","Caa1","Caa2","Caa3"];
function notchOf(r){const t=String(r).split(/[\s(]/)[0];let i=SP_SCALE.indexOf(t);if(i<0)i=MD_SCALE.indexOf(t);return i<0?null:i+1}
function primaryRating(tk){const R=CR()&&CR().names[tk];if(!R||!R.r.length)return null;
 for(const ag of["S&P","Fitch","Moody's"]){const x=R.r.find(z=>z[0]===ag&&notchOf(z[1])!=null);if(x)return{agency:ag,rating:x[1].split(/[\s(]/)[0],outlook:x[2],when:x[3],notch:notchOf(x[1])}}return null}
const LADDER_OF_NOTCH=n=>n<=1?"AAA":n<=4?"AA":n<=7?"A":n<=10?"BBB":n<=13?"BB":n<=16?"B":"CCC & below";
/* spread vs rating: least-squares fit of log spread on notch across rated names; residual = rich/cheap vs rating peers */
function ratingFit(){const pts=CDS().map(n=>({n,p:primaryRating(n.tk)})).filter(z=>z.p&&z.n.cds5_bp>=5);if(pts.length<5)return null;
 const X=pts.map(z=>z.p.notch),Y=pts.map(z=>Math.log(z.n.cds5_bp)),mx=X.reduce((a,b)=>a+b)/X.length,my=Y.reduce((a,b)=>a+b)/Y.length;
 const b=X.reduce((s,x,i)=>s+(x-mx)*(Y[i]-my),0)/X.reduce((s,x)=>s+(x-mx)**2,0),a=my-b*mx;
 const res=pts.map((z,i)=>({tk:z.n.tk,name:z.n.name,notch:z.p.notch,rating:z.p.rating,agency:z.p.agency,s:z.n.cds5_bp,fit:Math.exp(a+b*X[i]),res:Y[i]-(a+b*X[i])}));
 const sd=Math.sqrt(res.reduce((s,r)=>s+r.res**2,0)/(res.length-2));return{a,b,res,sd,n:pts.length}}

/* ---------- intraday layer: re-priced every 15 minutes in US hours (pipeline/credit_live.py) ---------- */
const LIVE_URL="https://raw.githubusercontent.com/SachinMS206/Sharp-Markets/live-data/credit_live.json";
let CLIVE=null;
async function loadCreditLive(){try{const r=await fetch(LIVE_URL+"?t="+Math.floor(Date.now()/6e4),{cache:"no-store"});if(r.ok)CLIVE=await r.json()}catch(e){}return CLIVE}
const etTime=iso=>new Date(iso).toLocaleTimeString("en-US",{timeZone:"America/New_York",hour:"numeric",minute:"2-digit"})+" ET";
function liveState(L){if(!L||!L.quotes_asof)return{on:false,label:"Intraday updates start at the next US open."};
 const age=(Date.now()-new Date(L.quotes_asof))/6e4,d=new Date(L.quotes_asof).toLocaleDateString("en-GB",{timeZone:"America/New_York",day:"numeric",month:"short"});
 return age<45?{on:true,label:`Live: re-priced from share prices at ${etTime(L.quotes_asof)}, every 15 minutes`}:{on:false,label:`Market closed. Last intraday re-price ${d}, ${etTime(L.quotes_asof)}`}}
function pollCreditLive(apply){let stop=false;const tick=async()=>{if(stop)return;await loadCreditLive();try{apply(CLIVE)}catch(e){console.error(e)}};tick();const id=setInterval(tick,12e4);
 const prev=window.__cleanup;window.__cleanup=()=>{stop=true;clearInterval(id);prev&&prev()}}
const liveBadge=st=>`<span class="lbadge" style="display:inline-flex;align-items:center;gap:7px;font-size:13.5px"><i style="width:8px;height:8px;border-radius:50%;background:${st.on?"var(--up)":"var(--mute)"}"></i>${esc(st.label)}</span>`;

/* ================= Credit overview ================= */
route("credit",{title:"Credit",secs:["cr-now","cr-ladder","cr-curve","cr-cliffs","cr-global","cr-cycle","cr-names"],
 html:()=>{const C=CM();if(!C)return noCredit("Credit");
  const ig=C.indices.find(x=>x.id==="BAMLC0A0CM"),hy=C.indices.find(x=>x.id==="BAMLH0A0HYM2"),S=C.spreads,E=C.ebp;
  const names=CDS().filter(n=>!n.stale).sort((a,b)=>(b.chg_1m??0)-(a.chg_1m??0));
  return head({t:"Credit",d:"Where corporate credit trades, how stressed it is and which names are moving: the rating ladder, the spread curve, Europe and emerging markets, the credit cycle and thirty single names.",
   nav:[["Now","cr-now"],["Ideas","cds-ideas"],["Rating ladder","cr-ladder"],["Spread curve","cr-curve"],["Quality cliffs","cr-cliffs"],["Global","cr-global"],["Credit cycle","cr-cycle"],["Single names","cr-names"]]})+`<div class="band"><div class="wrap">
  <section class="part" id="cr-now" style="margin-top:0"><div class="stats">${stat("US investment grade",bp(ig&&ig.level))}${stat("US high yield",bp(hy&&hy.level))}${S.hy_ig?stat("High yield − IG",bp(S.hy_ig.level)):""}${C.hy_implied_default!=null?stat("Default rate priced in HY",nf(C.hy_implied_default*100,1)+"% a year"):""}${E?stat("Excess bond premium",sg(E.ebp*100,0," bp")):""}${S.ccc_b?stat("CCC − B",bp(S.ccc_b.level)):""}</div>
   <p style="max-width:860px">${hy?`High-yield spreads are ${bp(hy.level)}, ${tone(hy.pct)} by the standard of the history available (${pctl(hy.pct)} percentile since ${hy.since.slice(0,4)}), and ${hy.chg["1m"]>0?"wider":"tighter"} by ${bp(Math.abs(hy.chg["1m"]))} over the month. `:""}${ig?`Investment grade is ${bp(ig.level)} (${pctl(ig.pct)} percentile). `:""}${C.hy_implied_default!=null?`At 40% recovery the high-yield spread pays for about ${nf(C.hy_implied_default*100,1)}% of the index defaulting each year; realised default rates have averaged roughly 3–4% over long periods, so the gap is the risk premium. `:""}${E?`The Fed's excess bond premium, the part of corporate spreads not explained by default risk, is ${sg(E.ebp*100,0," bp")} (${pctl(E.pct)} percentile since ${E.since.slice(0,4)}): ${E.ebp>0?"investors are demanding more than fundamentals justify, which has tended to precede slower growth":"risk appetite is healthy; spreads are, if anything, rich to fundamentals"}.`:""}</p>

  <div id="crLive" style="margin:8px 0 6px"></div>
  </section>
  <section class="part" id="cr-ladder" style="margin-top:28px"><h2>The rating ladder</h2><p class="mute" style="max-width:820px">Option-adjusted spread over Treasuries for each ICE BofA US corporate rating bucket. Changes in basis points; the percentile places today's level in the history FRED provides for that index.</p>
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
   <p><a class="btn" href="#cds-monitor">Open the credit monitor</a> <a class="btn" href="#cds-ideas" style="margin-left:8px">Ideas and mispricings</a> <a href="#t-cds-pricer" style="margin-left:14px">CDS pricer</a> · <a href="#cds-method">How the spreads are made</a></p>`:`<p>The single-name monitor is being set up. <a href="#cds-method">How it works</a>.</p>`}</section>
  </div></div>`},
 init(){const C=CM();if(!C)return;
  pollCreditLive(L=>{const el=$("#crLive");if(!el||!L||!L.etfs)return;const st=liveState(L),E=Object.entries(L.etfs);
   el.innerHTML=`<h2 style="margin:18px 0 8px;font-size:1.15rem">Credit ETFs today</h2><div class="stats">${E.map(([tk,e])=>stat(`${tk} · ${e.name.replace(/^(iShares|SPDR) /,"")}`,`$${nf(e.last,2)} <span class="${e.chg_pct>=0?"up":"dn"}" style="font-size:.8em">${sg(e.chg_pct,2)}</span>`)).join("")}</div><p class="small mute" style="margin-top:6px">${liveBadge(st)} · Bond ETF prices move with spreads and Treasury yields during the day, while index spreads only update overnight. A falling HYG with steady Treasuries is spreads widening.</p>`});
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
  <section class="part" id="cm-table" style="margin-top:0"><div class="stats">${stat("Names",N.length)}${stat("Median 5y spread",bp(median(N.map(n=>n.cds5_bp))))}${stat("Widest",widest.tk+" "+bp(widest.cds5_bp))}${stat("Biggest move this week",mover.tk+" "+sg(mover.chg_1w,0," bp"))}</div>
   <p id="cmLive" style="margin:0 0 12px"></p><div class="chips" role="group" aria-label="Filter by sector"><button aria-pressed="true" data-s="">All</button>${sectors.map(s=>`<button aria-pressed="false" data-s="${esc(s)}">${esc(s)}</button>`).join("")}</div>
   <div class="scroll"><table id="cmT" class="stack"><thead><tr><th data-k="name">Company</th><th data-k="sector">Sector</th><th class="n" data-k="rt2">Agency rating</th><th class="n" data-k="cds">5y CDS (close)</th><th class="n" data-k="lv">Intraday</th><th class="n" data-k="lc">vs close</th><th class="n" data-k="d1">1 day</th><th class="n" data-k="w1">1 week</th><th class="n" data-k="m1">1 month</th><th class="n" data-k="z">vs 1-year avg (z)</th><th class="n" data-k="pd">5y default prob.</th><th class="n" data-k="rt">Trades like</th><th class="n" data-k="sh">If shares −20%</th><th>1 year</th></tr></thead><tbody>
   ${N.sort((a,b)=>b.cds5_bp-a.cds5_bp).map(n=>`<tr data-name="${esc(n.name)}" data-sector="${esc(n.sector)}" data-cds="${n.cds5_bp}" data-d1="${n.chg_1d??0}" data-w1="${n.chg_1w??0}" data-m1="${n.chg_1m??0}" data-z="${n.z_1y??0}" data-pd="${n.pd5}" data-rt="${n.cds5_bp}" data-rt2="${(primaryRating(n.tk)||{}).notch??99}" data-sh="${n.eq_down20_bp-n.cds5_bp}"><td><a href="#cds-${n.tk}"><b>${esc(n.name)}</b></a> <span class="mute small">${n.tk}</span>${n.captive?' <span class="mute small" title="Includes a captive finance arm">†</span>':""}${n.stale?' <span class="mute small">(stale)</span>':""}</td><td>${esc(n.sector)}</td><td class="n">${(p=>p?`${p.rating}<span class="mute small"> ${p.agency==="S&P"?"":p.agency}</span>`:"—")(primaryRating(n.tk))}</td><td class="n"><b>${bp(n.cds5_bp)}</b></td><td class="n" data-live="${n.tk}">…</td><td class="n" data-livec="${n.tk}">…</td><td class="n">${bpc(n.chg_1d)}</td><td class="n">${bpc(n.chg_1w)}</td><td class="n">${bpc(n.chg_1m)}</td><td class="n">${n.z_1y==null?"—":sg(n.z_1y,1,"")}</td><td class="n">${nf(n.pd5*100,1)}%</td><td class="n">${impliedRating(n.cds5_bp)}</td><td class="n">${sg(n.eq_down20_bp-n.cds5_bp,0," bp")}</td><td>${spark(n.hist.map(h=>h[1]),n.chg_1m>0?"var(--dn)":"var(--up)",110,28)}</td></tr>`).join("")}</tbody></table></div>
   <p style="margin:14px 0 0"><a class="btn" href="#cds-ideas">Research ideas and mispricings</a></p><p class="note">Agency rating: S&amp;P where verified, otherwise Fitch or Moody's, with dates on each name page. Intraday: each name is re-priced every 15 minutes in US trading hours from its live share price (Tiingo IEX), holding volatility and debt at the last close; the page checks for updates every two minutes. Click a column to sort. "Trades like" is the rating bucket whose market spread today is closest to the name's implied spread (a market-implied rating, not an agency rating); "Inside AAA" means the model puts it well below even AAA spreads, where the model is least reliable. † Liabilities include a captive finance arm (Ford Credit, GM Financial), whose debt is backed by loans to customers, so the model overstates these two. "If shares −20%": the change in the implied spread if the share price fell 20% with debt and volatility unchanged. Data as of ${CDS()[0].date}.</p></section>
  <section class="part" id="cm-map"><h2>Spread against leverage</h2><div class="chart" id="cmMap" style="min-height:380px"></div><p class="note">Market leverage (expected debt recovery ÷ (equity + expected debt recovery)) against the implied five-year spread, log scale. Names above the pack have high equity volatility for their leverage; names below have stable equity.</p></section>
  <section class="part" id="cm-read"><h2>How to read it</h2><div class="grid g3"><div><h3>What it is</h3><p class="mute">The spread a CDS dealer would need to quote for the equity market's view of the company to hold. When the shares fall or get more volatile, the implied spread widens, often before agency ratings move.</p></div><div><h3>What it is not</h3><p class="mute">A traded quote. Real CDS also prices liquidity, the dealer's balance sheet and technical demand (hedging of loans and bonds), so actual spreads can differ by a lot, especially for very safe names.</p></div><div><h3>How a desk uses it</h3><p class="mute">To screen for names where equity and credit disagree (capital-structure arbitrage), to see stress building across a sector, and to sanity-check a quote. <a href="#cds-method">Full method</a>.</p></div></div></section>
  </div></div>`},
 init(){if(!HAS_CDS)return;const t=$("#cmT");sortable(t);
  pollCreditLive(L=>{const st=liveState(L);$("#cmLive").innerHTML=liveBadge(st);for(const r of t.tBodies[0].rows){const tk=r.querySelector("[data-live]").dataset.live,v=L&&L.names&&L.names[tk];
   r.querySelector("[data-live]").innerHTML=v?bp(v.cds5_bp):"—";r.querySelector("[data-livec]").innerHTML=v?bpc(v.chg_bp):"—";r.dataset.lv=v?v.cds5_bp:"";r.dataset.lc=v?v.chg_bp:""}});
  $$(".chips button").forEach(b=>b.onclick=()=>{$$(".chips button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));const s=b.dataset.s;[...t.tBodies[0].rows].forEach(r=>r.hidden=!!s&&r.dataset.sector!==s)});
  xy($("#cmMap"),{series:[],points:CDS().map(n=>({x:n.leverage*100,y:Math.log10(Math.max(n.cds5_bp,1)),label:n.tk,color:n.chg_1m>0?"var(--dn)":"var(--acc)"})),xf:v=>nf(v,0)+"%",yf:v=>nf(10**v,0)+" bp",xl:"Market leverage"})}});

/* ================= Name pages ================= */
if(HAS_CDS)for(const [tk,n] of Object.entries(CREDIT.names))route("cds-"+tk,{title:n.name+" credit",top:"credit",html:()=>{
 const f=n.filing,secUrl=`https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${n.cik}&type=10-Q&dateb=&owner=include&count=40`;
 return head({t:`${n.name}: implied CDS ${bp(n.cds5_bp)}`,hub:["Credit monitor","cds-monitor"],d:`${n.sector} · ${tk} · equity-implied (CreditGrades), as of ${n.date}${n.stale?" (last good update; today's refresh failed)":""}`})+`<div class="band"><div class="wrap">
  <div class="stats">${stat("5y spread",bp(n.cds5_bp))}${stat("1 month",sg(n.chg_1m,0," bp"))}${stat("1-year range",`${nf(n.lo_1y,0)}–${nf(n.hi_1y,0)} bp`)}${stat("5y default probability",nf(n.pd5*100,1)+"%")}${stat("1y default probability",nf(n.pd1*100,2)+"%")}${stat("Trades like",impliedRating(n.cds5_bp))}</div>
  <div class="stats" id="nmLive" style="margin-top:12px"></div><p id="nmLiveB" style="margin:6px 0 0"></p>
  <div class="grid g2" style="align-items:start"><div><h2>Five-year spread, past year</h2><div class="chart" id="nmH" style="min-height:280px"></div></div>
  <div><h2>CDS curve</h2><div class="chart" id="nmC" style="min-height:280px"></div><p class="note">${n.cds_bp["1"]>n.cds_bp["10"]?"Inverted: the model sees most of the default risk as near-term, the shape distressed names show.":"Upward-sloping: risk builds with time, the normal shape for a solvent company."}</p></div></div>
  ${(R=>R?`<h2>Research</h2><div class="grid g2" style="align-items:start"><div><p style="max-width:640px">${esc(R.note)}</p>${R.src.length?`<p class="small mute">Sources: ${R.src.map(x=>`<a href="${x[1]}" target="_blank" rel="noopener">${esc(x[0])}</a>`).join(" · ")}</p>`:""}</div>
   <div>${R.r.length?`<table><thead><tr><th>Agency</th><th>Rating</th><th>Outlook</th><th>As of</th></tr></thead><tbody>${R.r.map(x=>`<tr><td>${esc(x[0])}</td><td><b>${esc(x[1])}</b></td><td>${esc(x[2]||"—")}</td><td class="mute small">${esc(x[3])}</td></tr>`).join("")}</tbody></table>`:`<p class="mute small">No agency rating verified from a dated public source.</p>`}
   ${(()=>{const p=primaryRating(tk),F=ratingFit();if(!p||!F)return"";const r=F.res.find(z=>z.tk===tk);if(!r)return"";return`<p class="small" style="margin-top:10px">Against other names rated like it, the model spread is <b>${r.res>0?"wider":"tighter"}</b> than its rating suggests: ${bp(r.s)} vs a fitted ${bp(r.fit)} for ${p.rating} (${sg(r.res/F.sd,1,"")} standard deviations). <a href="#cds-ideas">Screen</a></p>`})()}
   ${(I=>I.length?`<p class="small">Research idea: ${I.map(x=>`<a href="#ci-${x.id}">${esc(x.t)}</a>`).join(" · ")}</p>`:"")(((CR()||{}).ideas||[]).filter(x=>x.names.includes(tk)))}</div></div>`:"")(CR()&&CR().names[tk])}
  ${n.captive?"":""}${n.fund&&n.fund.ebitda_bn>0?`<h2>Fundamentals</h2><div class="stats">${stat("Gross debt",n.fund.debt_bn!=null?"$"+nf(n.fund.debt_bn,1)+"bn":"—")}${stat("Cash",n.fund.cash_bn!=null?"$"+nf(n.fund.cash_bn,1)+"bn":"—")}${stat("EBITDA (TTM)","$"+nf(n.fund.ebitda_bn,1)+"bn")}${stat("Net debt / EBITDA",n.fund.net_lev!=null?nf(n.fund.net_lev,1)+"x":"—")}${stat("EBITDA / interest",n.fund.coverage>0?nf(n.fund.coverage,1)+"x":"—")}</div><p class="note">From SEC filings as reported, trailing twelve months to ${n.fund.period_end||"the latest quarter"}: operating income plus depreciation and amortisation. No analyst adjustments for leases, pensions or one-off charges, so figures can differ from agency leverage measures. A dash means the filing data failed a consistency check and is not shown.</p>`:""}
  <h2>What if</h2><p class="mute" style="max-width:820px">Move the inputs and the model reprices instantly, the same calculation the pipeline runs.</p>
  <div class="tool"><div class="inputs">${F("nS","Share price ($)",n.price)}${F("nV","Equity volatility (%)",+(n.eq_vol*100).toFixed(1))}${F("nD","Liabilities per share ($)",n.debt_ps)}${F("nT","Maturity (years)",5)}</div><div class="stats" id="nmOut"></div></div>
  <h2>Inputs and sources</h2><div class="scroll"><table><tbody>
   <tr><td>Share price</td><td class="n">$${nf(n.price,2)}</td><td class="mute small">Tiingo end-of-day close, ${n.date}</td></tr>
   <tr><td>Equity volatility</td><td class="n">${nf(n.eq_vol*100,1)}%</td><td class="mute small">1,000-day realised, adjusted closes (CreditGrades standard)${n.eq_vol_1y?`; last 12 months ${nf(n.eq_vol_1y*100,1)}%`:""}</td></tr>
   <tr><td>Total liabilities</td><td class="n">$${nf(f.liabilities_bn,1)}bn</td><td class="mute small">${f.form} for the period to ${f.period_end}, filed ${f.filed} (<a href="${secUrl}" target="_blank" rel="noopener">SEC EDGAR</a>)</td></tr>
   <tr><td>Liabilities per share</td><td class="n">$${nf(n.debt_ps,2)}</td><td class="mute small">Point-in-time: only filings public on the date are used</td></tr>
   <tr><td>Asset volatility</td><td class="n">${nf(n.asset_vol*100,1)}%</td><td class="mute small">Equity volatility de-levered</td></tr>
   <tr><td>Market leverage</td><td class="n">${nf(n.leverage*100,1)}%</td><td class="mute small">0.5 × debt ÷ (equity + 0.5 × debt)</td></tr></tbody></table></div>
  ${n.captive?`<p class="note"><b>Read with care:</b> ${esc(n.name)}'s liabilities include its captive finance company, whose borrowing funds car loans and leases that are themselves assets. The model treats all of it as debt against the operating business, so this spread is overstated relative to traded CDS.</p>`:""}
  <p class="note">Model-implied, not a traded quote. <a href="#cds-method">Method and limits</a> · <a href="#cds-monitor">All names</a></p></div></div>`},
 init(){pollCreditLive(L=>{const v=L&&L.names&&L.names[tk],st=liveState(L);$("#nmLiveB").innerHTML=liveBadge(st);if(!v){$("#nmLive").innerHTML="";return}
   $("#nmLive").innerHTML=stat("Intraday 5y spread",bp(v.cds5_bp))+stat("vs last close",bpc(v.chg_bp))+stat("Share price",`$${nf(v.px,2)} <span class="${v.px_chg_pct>=0?"up":"dn"}" style="font-size:.8em">${sg(v.px_chg_pct,2)}</span>`)+stat("5y default prob. now",nf(v.pd5*100,1)+"%")});
  chart($("#nmH"),{x:n.hist.map(h=>h[0]),series:[{name:"5y",data:n.hist.map(h=>h[1]),color:"var(--acc)"}],yf:v=>nf(v,0)+" bp",endLabel:1,hatch:"nh"});
  const T=["1","3","5","7","10"];chart($("#nmC"),{x:T.map(t=>t+"y"),series:[{name:"Spread",data:T.map(t=>n.cds_bp[t]),color:"var(--ink)"}],yf:v=>nf(v,0)+" bp",marks:[0,1,2,3,4]});
  const r=n.rate??Math.log(1.04),out=()=>{const S=+$("#nS").value,V=+$("#nV").value/100,D=+$("#nD").value,T=+$("#nT").value;if(!(S>0&&V>0&&D>=0&&T>0))return;
   const fm=cgFirm(S,V,D,r),s=cgSpread(fm,T)*1e4;$("#nmOut").innerHTML=stat(`${nf(T,0)}y spread`,bp(s))+stat("Change vs today",sg(s-(T===5?n.cds5_bp:cgSpread(cgFirm(n.price,n.eq_vol,n.debt_ps,r),T)*1e4),0," bp"))+stat(`Default prob. by ${nf(T,0)}y`,nf((1-cgSurv(fm,T))*100,1)+"%")+stat("Asset volatility",nf(fm.sig*100,1)+"%")};
  ["nS","nV","nD","nT"].forEach(id=>$("#"+id).oninput=out);out()}});

/* ================= Research ideas and mispricings ================= */
route("cds-ideas",{title:"Credit ideas and mispricings",top:"credit",secs:["ci-screen","ci-ideas","ci-bias",...(CR()?CR().ideas.map(x=>"ci-"+x.id):[])],
 html:()=>{if(!HAS_CDS||!CR())return noCredit("Credit ideas and mispricings");const F=ratingFit(),I=CR().ideas;
  const rows=F?F.res.slice().sort((a,b)=>b.res-a.res):[];
  return head({t:"Credit ideas and mispricings",hub:["Credit","credit"],d:`Where the equity market and the rating agencies disagree, and ${I.length} research ideas that come out of it. Ratings researched ${CR().asof}; spreads update daily.`,nav:[["Spread vs rating","ci-screen"],["Ideas","ci-ideas"],["Why the model is biased","ci-bias"]]})+`<div class="band"><div class="wrap">
  <section class="part" id="ci-screen" style="margin-top:0"><h2>Spread against rating</h2><p class="mute" style="max-width:860px">Each rated name's equity-implied five-year spread against its agency rating, with a straight line fitted through log spreads. Distance from the line is the screen: above it, the equity market prices more risk than the rating implies; below it, less. The fit absorbs the model's average bias, so the residual is cleaner than comparing spreads with index levels.</p>
   ${F?`<div class="chart" id="ciFit" style="min-height:400px"></div>
   <div class="scroll" style="margin-top:16px"><table class="stack"><thead><tr><th>Company</th><th class="n">Rating</th><th class="n">Model spread</th><th class="n">Fitted for rating</th><th class="n">Gap (s.d.)</th><th>Reading</th></tr></thead><tbody>${rows.map(r=>`<tr><td><a href="#cds-${r.tk}"><b>${esc(r.name)}</b></a> <span class="mute small">${r.tk}</span></td><td class="n">${r.rating}<span class="mute small"> ${r.agency==="S&P"?"":r.agency}</span></td><td class="n">${bp(r.s)}</td><td class="n">${bp(r.fit)}</td><td class="n"><b class="${r.res>0?"dn":"up"}">${sg(r.res/F.sd,1,"")}</b></td><td class="small">${Math.abs(r.res/F.sd)<1?"In line with peers":r.res>0?"Equity sees more risk than the rating: downgrade risk, or equity too gloomy":"Equity sees less risk than the rating: upgrade candidate, or the model is blind (event risk, captive debt)"}</td></tr>`).join("")}</tbody></table></div>
   <p class="note">Fit across ${F.n} names: each notch down the scale adds about ${nf((Math.exp(F.b)-1)*100,0)}% to the model spread. Ratings are S&amp;P where verified, otherwise Fitch or Moody's; see each name page for agency, outlook and date. Names without a verified rating are left out.</p>`:`<p>Not enough rated names yet.</p>`}</section>
  <section class="part" id="ci-ideas"><h2>Research ideas</h2><p class="mute" style="max-width:860px">Written up from the screen and the agencies' own published views. They are research, not recommendations, and not part of the <a href="#track-record">locked trade ledger</a>: single-name CDS cannot be marked from public data, so the model levels shown are the site's equity-implied spreads, not prices you could trade.</p>
   ${I.map(x=>`<article class="card" id="ci-${x.id}" style="margin:18px 0;padding:22px"><span class="tag">${esc(x.stance)}</span><h3 style="margin:.3em 0 .5em">${esc(x.t)}</h3>
    <div class="stats" style="margin-bottom:12px">${x.names.map(tk=>{const n=CREDIT.names[tk];if(!n)return"";const p=primaryRating(tk);return stat(`${esc(n.name)}${p?" · "+p.rating:""}`,`${bp(n.cds5_bp)} <span class="small">${bpc(n.chg_1m)} 1m</span>`)}).join("")}</div>
    <p><b>Thesis.</b> ${esc(x.thesis)}</p><p><b>How to express it.</b> ${esc(x.express)}</p>
    <div class="grid g3"><div><h4 style="margin:.2em 0">Catalysts</h4><p class="small">${esc(x.catalysts)}</p></div><div><h4 style="margin:.2em 0">Risks</h4><p class="small">${esc(x.risks)}</p></div><div><h4 style="margin:.2em 0">What would change the view</h4><p class="small">${esc(x.watch)}</p></div></div>
    <p class="small mute" style="margin:8px 0 0">${x.names.map(tk=>`<a href="#cds-${tk}">${esc((CREDIT.names[tk]||{}).name||tk)}: research and sources</a>`).join(" · ")}</p></article>`).join("")}</section>
  <section class="part" id="ci-bias"><h2>Why the model is biased, and in which direction</h2><div class="grid g3">
   <div><h3>Too wide: prepaid customers</h3><p class="mute">Airlines and cruise lines carry large liabilities for tickets and loyalty points already sold, and for customer deposits. They are obligations to deliver a service, not debt, but they sit in total liabilities and raise the default barrier.</p></div>
   <div><h3>Too wide: captive finance</h3><p class="mute">Ford and GM consolidate finance companies whose borrowing funds car loans that are themselves assets. The model treats it as operating debt.</p></div>
   <div><h3>Too tight: event risk and big safe names</h3><p class="mute">A pending buyout pins the share price and kills its volatility just as leverage is about to rise (Caesars). Mega-caps with low volatility get spreads near zero, below where real CDS trades because of liquidity premia.</p></div></div>
   <p class="note">The one direct check available: ICE data put Oracle's 5-year CDS around 203 bp in 2026, and the model's equity-implied spread for Oracle sits in the same place. <a href="#cds-method">Full method</a>.</p></section>
  </div></div>`},
 init(){const F=ratingFit();if(!F)return;const lo=Math.min(...F.res.map(r=>r.notch)),hi=Math.max(...F.res.map(r=>r.notch));
  xy($("#ciFit"),{series:[{pts:[[lo,F.a+F.b*lo],[hi,F.a+F.b*hi]].map(p=>[p[0],p[1]/Math.LN10]),color:"var(--mute)",dash:1,w:1.6}],
   points:F.res.map(r=>({x:r.notch,y:Math.log10(r.s),label:r.tk,color:Math.abs(r.res/F.sd)<1?"var(--mute)":r.res>0?"var(--dn)":"var(--acc)"})),
   xf:v=>SP_SCALE[Math.round(v)-1]||"",yf:v=>nf(10**v,0)+" bp",xl:"Agency rating (S&P scale)"})}});

/* ================= Method ================= */
route("cds-method",{title:"How the credit monitor works",top:"credit",html:()=>head({t:"How the credit monitor works",hub:["Credit","credit"],d:"CreditGrades, the equity-implied CDS model built by RiskMetrics with JPMorgan, Goldman Sachs and Deutsche Bank, run every evening on public data."})+`<div class="band"><div class="wrap" style="max-width:860px">
 <h2>Why not real CDS quotes?</h2><p>Single-name CDS prices come from dealers and are licensed by S&amp;P Global (Markit), ICE and Bloomberg; they cannot be republished on a public site. The equity market is public, liquid and fast, and a structural model turns it into a credit spread. Desks use exactly this to screen for names where equity and credit disagree.</p>
 <h2>The model</h2><p>A company defaults when the value of its assets <i>V</i> falls to a barrier <i>L̄D</i>: debt per share <i>D</i> times the recovery lenders can expect. Recovery is uncertain (lognormal, mean <i>L̄</i> = 0.5, standard deviation λ = 0.3), which lets the model produce sensible spreads even at short maturities, where a pure Merton model gives almost zero.</p>
 <ul><li>Asset volatility: σ = σ<sub>S</sub> × S ÷ (S + L̄D)</li><li>Distance to the barrier: d = (S + L̄D) ÷ (L̄D) × e<sup>λ²</sup></li><li>Survival to t: P(t) = Φ(−A/2 + ln d ÷ A) − d·Φ(−A/2 − ln d ÷ A), with A² = σ²t + λ²</li><li>The par CDS spread follows in closed form (Finger et al., 2002). Recovery on the CDS is 40%, the market convention for senior unsecured debt.</li></ul>
 <p>The closed form is unit-tested against a brute-force integration of the survival curve: they agree to a fraction of a basis point.</p>
 <h2>The inputs</h2><ul><li><b>Share price:</b> Tiingo end-of-day close.</li><li><b>Equity volatility:</b> 1,000-day realised volatility of daily log returns (split- and dividend-adjusted), the window in the technical document. A short window lets a single rally or crash swamp the estimate: a share that triples in a year looks risky to a one-year window even though its leverage has collapsed.</li><li><b>Debt per share:</b> total liabilities from the latest 10-K or 10-Q in SEC EDGAR, divided by shares outstanding from the same filing. A filing is used only from the day it was filed, so the history has no look-ahead; share counts are adjusted for any split after the filing.</li><li><b>Risk-free rate:</b> the 5-year Treasury yield from the site's data pipeline.</li></ul>
 <h2>Limits</h2><ul><li>Banks and insurers are left out: their balance sheets are mostly deposits and policy reserves, which the model would read as debt.</li><li>Carmakers with captive finance arms (Ford, GM) consolidate tens of billions of debt that funds customer loans; the model reads it as operating debt and overstates their spreads. They are flagged on the monitor.</li><li>Total liabilities include items that are not debt (payables, deferred tax), so the barrier is conservative for some companies; the parameters follow the original calibration rather than being fitted to each name.</li><li>Real CDS adds liquidity and supply-and-demand premia. For very safe names the model's spread is typically below the traded one; for distressed names it can overshoot.</li><li>Realised volatility lags: after a shock, the share price moves the spread at once, but the volatility input catches up only slowly. The one-year figure is shown on each name page for comparison.</li></ul>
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

/* ===== Term premium (Kim–Wright), VIX term structure (Cboe), Treasury auction monitor (TreasuryDirect).
   All three come from the research layer (pipeline/markets_extra.py), refreshed with the daily data run. ===== */
const RX=k=>HAS_RES&&RESEARCH[k]?RESEARCH[k]:null;
const pc100=(v,d=0)=>v==null?"—":nf(v*100,d)+"%";
const ordn=p=>{if(p==null)return"—";const n=Math.round(p*100),t=n%100,u=n%10;return n+(t>=11&&t<=13?"th":u===1?"st":u===2?"nd":u===3?"rd":"th")};

/* ================= Term premium ================= */
route("term-premium",{title:"Term premium",top:"research",secs:["tp-now","tp-hist","tp-curve","tp-read"],
 html:()=>{const T=RX("term_premium");if(!T)return noRes("Term premium");
  const up=T.tp_chg_bp["1y"]>0;
  return head({t:"Why are long yields where they are?",hub:["Research","research"],d:`The 10-year Treasury yield split into what markets expect the Fed to do and the extra return investors demand for holding a long bond: the term premium. Kim–Wright model from the Federal Reserve Board, data to ${T.date}.`,nav:[["Now","tp-now"],["Since 1990","tp-hist"],["Across maturities","tp-curve"],["How to read it","tp-read"]]})+`<div class="band"><div class="wrap">
  <section class="part" id="tp-now" style="margin-top:0"><div class="stats">${stat("10-year zero-coupon yield",nf(T.yield10,2)+"%")}${stat("Expected short rates",nf(T.exp10,2)+"%")}${stat("Term premium",nf(T.tp10,2)+"%")}${stat("Term premium, 1 year",sg(T.tp_chg_bp["1y"],0," bp"))}${stat("10-year yield, 1 year",sg(T.yield_chg_bp["1y"],0," bp"))}${stat("Percentile since 1990",ordn(T.pct))}</div>
   <p style="max-width:860px">Of the ${nf(T.yield10,2)}% ten-year yield, about ${nf(T.exp10,2)} points is the average Fed rate markets expect over the decade and ${nf(T.tp10,2)} points is term premium. Over the past year the term premium has ${up?"risen":"fallen"} ${nf(Math.abs(T.tp_chg_bp["1y"]),0)} bp while the yield moved ${sg(T.yield_chg_bp["1y"],0," bp")}: ${Math.abs(T.tp_chg_bp["1y"])>Math.abs(T.yield_chg_bp["1y"])?"the term premium has done more than all of the work, so expectations for the Fed have moved the other way":"rate expectations have also played a part"}. ${T.tp10>1?"A premium above 1% is high by post-2008 standards: investors want paying for inflation and supply risk.":T.tp10<0?"A negative premium means investors pay up for duration, as when bonds are prized as a hedge.":"It sits between the negative readings of the QE years and the 2–2.5% of the early 1990s."}</p></section>
  <section class="part" id="tp-hist"><h2>Since 1990</h2><div class="chart" id="tpH" style="min-height:340px"></div><div class="legend"><span><i style="background:var(--ink)"></i>10-year yield</span><span><i style="background:var(--mute)"></i>Expected short rates</span><span><i style="background:var(--acc)"></i>Term premium</span></div>
   <p class="note">Monthly, end of month. Range of the term premium since 1990: ${nf(T.lo,2)}% to ${nf(T.hi,2)}%. Fitted zero-coupon yields, so the 10-year figure differs slightly from the quoted on-the-run note.</p></section>
  <section class="part" id="tp-curve"><h2>Across maturities</h2><div class="grid g2" style="align-items:start"><div><div class="chart" id="tpC" style="min-height:280px"></div><p class="small mute" style="margin-top:4px">Term premium by maturity</p></div>
   <div class="scroll"><table><thead><tr><th>Maturity</th><th class="n">Yield</th><th class="n">Expected rates</th><th class="n">Term premium</th></tr></thead><tbody>${T.curve.map(c=>`<tr><td>${c.tenor} year${c.tenor>1?"s":""}</td><td class="n">${nf(c.yield,2)}%</td><td class="n">${nf(c.exp,2)}%</td><td class="n"><b>${nf(c.tp,2)}%</b></td></tr>`).join("")}</tbody></table>
   <p class="small" style="margin-top:10px">The premium rises with maturity: the longer the bond, the more inflation and supply risk the holder carries. This is what a steepener is partly a bet on.</p></div></div></section>
  <section class="part" id="tp-read"><h2>How to read it</h2><div class="grid g3"><div><h3>Why desks care</h3><p class="mute">If long yields rise because the term premium rises, the Fed is not the driver: it is supply, inflation uncertainty or a shift in who buys Treasuries. That changes the trade: curve steepeners and term-premium trades rather than betting on the next meeting.</p></div><div><h3>The model</h3><p class="mute">Kim and Wright (2005) fit a three-factor, arbitrage-free model to the Treasury curve and survey forecasts of short rates; the Fed Board publishes the decomposition daily. The New York Fed's ACM model is the other common version and gives similar trends.</p></div><div><h3>Limits</h3><p class="mute">Term premium is not observed; it is whatever the model cannot explain with expected rates, so the level is model-dependent. Changes are more reliable than levels. <a href="#curve-lab">Curve lab</a> · <a href="#fed-rates">Fed &amp; Rates</a></p></div></div></section>
  </div></div>`},
 init(){const T=RX("term_premium");if(!T)return;const M=T.monthly;
  chart($("#tpH"),{x:M.map(r=>r[0]),series:[{name:"Yield",data:M.map(r=>r[1]),color:"var(--ink)"},{name:"Expected",data:M.map(r=>r[3]),color:"var(--mute)"},{name:"Term premium",data:M.map(r=>r[2]),color:"var(--acc)"}],ref:0,yf:v=>nf(v,1)+"%"});
  chart($("#tpC"),{x:T.curve.map(c=>c.tenor+"y"),series:[{name:"Term premium",data:T.curve.map(c=>c.tp),color:"var(--acc)"}],kind:"bar",yf:v=>nf(v,2)+"%",label:"Term premium by maturity"})}});

/* ================= VIX term structure ================= */
route("vix-curve",{title:"VIX term structure",top:"markets",secs:["vx-now","vx-hist","vx-ep","vx-read"],
 html:()=>{const V=RX("vix_curve");if(!V)return noRes("VIX term structure");const inv=V.ratio>1;
  return head({t:`Volatility curve: ${inv?"inverted":"upward-sloping"}`,hub:["Markets","markets"],d:`Implied volatility on the S&P 500 at four horizons, from Cboe's VIX9D, VIX, VIX3M and VIX6M, as of ${V.date}. When short-dated volatility trades above longer-dated, the market is paying up for protection right now: a classic stress signal.`,nav:[["Now","vx-now"],["Ratio history","vx-hist"],["Inversions","vx-ep"],["How to read it","vx-read"]]})+`<div class="band"><div class="wrap">
  <section class="part" id="vx-now" style="margin-top:0"><div class="grid g2" style="align-items:start"><div class="chart" id="vxC" style="min-height:280px"></div>
   <div><div class="stats">${V.now.map(x=>stat(`${x.index} · ${x.days} days`,nf(x.level,2))).join("")}${stat("VIX ÷ VIX3M",`<span class="${inv?"dn":"up"}">${nf(V.ratio,3)}</span>`)}${stat("A month ago",nf(V.ratio_1m,3))}</div>
   <p>${inv?`The curve is <b>inverted</b>: one-month implied volatility is above three-month. Since 2008 that has happened on ${pc100(V.pct_inverted_since_2008,0)} of days.`:`The curve is <b>in contango</b>: longer-dated volatility costs more, the normal state, seen on ${pc100(1-V.pct_inverted_since_2008,0)} of days since 2008. The ratio is at the ${ordn(V.pct_rank)} percentile of that history${V.ratio>.95?", close to inverting":""}.`}${(()=>{const a=V.now.find(x=>x.index==="VIX9D"),b=V.now.find(x=>x.index==="VIX");return a&&b&&a.level>b.level?` The very front is kinked: 9-day volatility (${nf(a.level,1)}) is above 1-month (${nf(b.level,1)}), so the market is paying for protection against something in the next week or two.`:""})()}</p></div></div></section>
  <section class="part" id="vx-hist"><h2>VIX ÷ VIX3M, past ten years</h2><div class="chart" id="vxH" style="min-height:320px"></div><p class="note">Weekly. Above 1 (dashed line): inverted. Data: Cboe daily index history.</p></section>
  <section class="part" id="vx-ep"><h2>Recent inversions</h2><div class="scroll"><table><thead><tr><th>From</th><th>To</th><th class="n">Peak ratio</th></tr></thead><tbody>${V.episodes.slice().reverse().map(e=>`<tr><td>${e.start}</td><td>${e.end}</td><td class="n">${nf(e.peak,3)}</td></tr>`).join("")}</tbody></table></div><p class="note">Spells of at least five calendar days with VIX above VIX3M.</p></section>
  <section class="part" id="vx-read"><h2>How to read it</h2><div class="grid g3"><div><h3>Contango is normal</h3><p class="mute">Over longer horizons more can go wrong, so longer-dated options carry more volatility. Sellers of volatility earn that slope, which is why short-VIX products made steady money for years.</p></div><div><h3>Inversion is stress</h3><p class="mute">In a sell-off, demand for near-dated puts spikes and the front of the curve jumps above the back. Inversions have clustered around 2008, 2011, 2015, 2018, March 2020 and April 2025.</p></div><div><h3>What desks do with it</h3><p class="mute">Volatility traders watch the slope for roll yield on VIX futures; risk managers use inversion as a de-risking trigger; and it sits beside credit spreads as a cross-check. <a href="#credit">Credit</a> · <a href="#vol-surface">Options surface</a></p></div></div></section>
  </div></div>`},
 init(){const V=RX("vix_curve");if(!V)return;chart($("#vxC"),{x:V.now.map(x=>x.days+"d"),series:[{name:"Implied vol",data:V.now.map(x=>x.level),color:V.ratio>1?"var(--dn)":"var(--acc)"}],yf:v=>nf(v,1),marks:V.now.map((_,i)=>i)});
  const W=V.weekly;chart($("#vxH"),{x:W.map(r=>r[0]),series:[{name:"VIX/VIX3M",data:W.map(r=>r[1]),color:"var(--acc)"}],ref:1,yf:v=>nf(v,2)})}});

/* ================= Treasury auctions ================= */
route("auctions",{title:"Treasury auctions",top:"markets",secs:["au-latest","au-recent","au-read"],
 html:()=>{const A=RX("auctions");if(!A)return noRes("Treasury auctions");const L=A.latest;
  const weak=L.filter(x=>x.avg_btc&&x.btc<x.avg_btc*.96||x.avg_dealer&&x.dealer>x.avg_dealer*1.3),strong=L.filter(x=>x.avg_btc&&x.btc>x.avg_btc*1.04&&x.dealer<=x.avg_dealer);
  return head({t:"Treasury auctions",hub:["Markets","markets"],d:`Results of the latest 2- to 30-year Treasury auctions against the previous ${A.lookback} of each, from TreasuryDirect. Weak demand at auction pushes yields up; it is one of the clearest windows into who is buying US debt.`,nav:[["Latest by maturity","au-latest"],["Recent auctions","au-recent"],["How to read it","au-read"]]})+`<div class="band"><div class="wrap">
  <section class="part" id="au-latest" style="margin-top:0"><p style="max-width:860px">${weak.length?`Softer demand at the latest ${weak.map(x=>x.term).join(", ")} auction${weak.length>1?"s":""}: a lower bid-to-cover or dealers left holding more than usual. `:"No auction stands out as weak against its recent average. "}${strong.length?`Firmer: ${strong.map(x=>x.term).join(", ")}.`:""}</p>
   <div class="scroll"><table class="stack"><thead><tr><th>Security</th><th>Auction</th><th class="n">High yield</th><th class="n">vs last</th><th class="n">Bid-to-cover</th><th class="n">${A.lookback}-auction avg</th><th class="n">Dealers</th><th class="n">avg</th><th class="n">Indirect</th><th class="n">avg</th><th class="n">Size</th></tr></thead><tbody>${L.map(x=>`<tr><td><b>${x.term}</b>${x.reopening?' <span class="mute small">reopening</span>':""}</td><td>${x.date}</td><td class="n">${nf(x.high_yield,3)}%</td><td class="n">${x.yield_chg_bp==null?"—":sg(x.yield_chg_bp,1," bp")}</td><td class="n"><b class="${x.btc<x.avg_btc?"dn":"up"}">${nf(x.btc,2)}</b></td><td class="n">${nf(x.avg_btc,2)}</td><td class="n"><b class="${x.dealer>x.avg_dealer?"dn":"up"}">${pc100(x.dealer,1)}</b></td><td class="n">${pc100(x.avg_dealer,1)}</td><td class="n">${pc100(x.indirect,1)}</td><td class="n">${pc100(x.avg_indirect,1)}</td><td class="n">$${nf(x.size_bn,0)}bn</td></tr>`).join("")}</tbody></table></div>
   <div class="grid g2" style="margin-top:20px"><div><h3>Bid-to-cover by auction</h3><div class="chart" id="auB" style="min-height:260px"></div></div><div><h3>Dealer share by auction</h3><div class="chart" id="auD" style="min-height:260px"></div></div></div>
   <div class="legend"><span><i style="background:var(--acc)"></i>10-year</span><span><i style="background:var(--ink)"></i>2-year</span><span><i style="background:var(--dn)"></i>30-year</span></div>
   <p class="note">Shares are of competitive awards. Indirect bidders bid through the Fed or dealers on behalf of others, mostly foreign central banks and fund managers; direct bidders bid for their own account; primary dealers must bid and take what others do not. "vs last" is the change in high yield from the previous auction of the same maturity, mostly the market's move in between, not the auction itself.</p></section>
  <section class="part" id="au-recent"><h2>Most recent auctions</h2><div class="scroll"><table><thead><tr><th>Date</th><th>Security</th><th class="n">High yield</th><th class="n">Bid-to-cover</th><th class="n">Dealers</th><th class="n">Indirect</th><th class="n">Size</th></tr></thead><tbody>${A.recent.map(x=>`<tr><td>${x.date}</td><td>${x.term}${x.reopening?' <span class="mute small">reopening</span>':""}</td><td class="n">${nf(x.high_yield,3)}%</td><td class="n">${nf(x.btc,2)}</td><td class="n">${pc100(x.dealer,1)}</td><td class="n">${pc100(x.indirect,1)}</td><td class="n">$${nf(x.size_bn,0)}bn</td></tr>`).join("")}</tbody></table></div></section>
  <section class="part" id="au-read"><h2>How to read it</h2><div class="grid g3"><div><h3>Bid-to-cover</h3><p class="mute">Bids received per dollar sold. Below its recent average means less demand; the market reacts to the gap, not the level.</p></div><div><h3>Dealer takedown</h3><p class="mute">Primary dealers are the buyers of last resort. A high share means end investors stayed away and dealers must sell the bonds on, which tends to cheapen that part of the curve.</p></div><div><h3>The tail</h3><p class="mute">Desks also compare the high yield with the when-issued yield just before the auction (the "tail"). When-issued quotes are not free, so the tail is not shown here. <a href="#term-premium">Term premium</a> · <a href="#curve-lab">Curve lab</a></p></div></div></section>
  </div></div>`},
 init(){const A=RX("auctions");if(!A)return;const g=t=>A.latest.find(x=>x.term===t);const a=g("10-Year"),b=g("2-Year"),c=g("30-Year");if(!a)return;
  const xs=a.history.map(h=>h[0].slice(0,7)),al=(s,i)=>s?xs.map(m=>{const r=s.history.find(h=>h[0].slice(0,7)===m);return r?r[i]:null}):xs.map(()=>null);
  chart($("#auB"),{x:xs,series:[{name:"10y",data:a.history.map(h=>h[1]),color:"var(--acc)"},{name:"2y",data:al(b,1),color:"var(--ink)"},{name:"30y",data:al(c,1),color:"var(--dn)"}],yf:v=>nf(v,2)});
  chart($("#auD"),{x:xs,series:[{name:"10y",data:a.history.map(h=>h[2]*100),color:"var(--acc)"},{name:"2y",data:al(b,2).map(v=>v==null?null:v*100),color:"var(--ink)"},{name:"30y",data:al(c,2).map(v=>v==null?null:v*100),color:"var(--dn)"}],yf:v=>nf(v,0)+"%"})}});

/* Morning call: desk strip built from the latest data, so it is current even before the written call */
function deskStrip(){const rows=[];
 if(HAS_CDS){const N=CDS().filter(n=>!n.stale&&n.chg_1d!=null).sort((a,b)=>Math.abs(b.chg_1d)-Math.abs(a.chg_1d)).slice(0,3);
  if(N.length)rows.push(["Credit movers (1 day)",N.map(n=>`<a href="#cds-${n.tk}">${esc(n.tk)}</a> ${sg(n.chg_1d,0," bp")}`).join(" · ")])}
 const V=RX("vix_curve");if(V)rows.push(["Volatility curve",`<a href="#vix-curve">VIX ÷ VIX3M ${nf(V.ratio,2)}</a>: ${V.ratio>1?"inverted":"contango"}`]);
 const T=RX("term_premium");if(T)rows.push(["10-year term premium",`<a href="#term-premium">${nf(T.tp10,2)}%</a>, ${sg(T.tp_chg_bp["1m"],0," bp")} on the month`]);
 const A=RX("auctions");if(A){const l=A.latest.slice().sort((a,b)=>b.date.localeCompare(a.date))[0];rows.push(["Last coupon auction",`<a href="#auctions">${l.term}, ${l.date}</a>: bid-to-cover ${nf(l.btc,2)} (avg ${nf(l.avg_btc,2)})`])}
 return rows.length?`<div class="card" style="margin-top:14px"><h3 style="margin-top:0">Desk dashboard</h3><table><tbody>${rows.map(r=>`<tr><td class="small">${r[0]}</td><td class="small">${r[1]}</td></tr>`).join("")}</tbody></table><p class="small mute" style="margin:6px 0 0">Updated with the data, independent of the written call.</p></div>`:""}

applyHistory();shell();liveHeader();addEventListener("hashchange",()=>go());go();cryptoFeed();marketsFeed();
