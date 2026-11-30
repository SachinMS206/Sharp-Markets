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
function chart(el,o){el.classList.add("chart");el.innerHTML='<svg role="img"></svg><div class="tip"></div>';const s=el.firstChild,tip=el.lastChild;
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
const heatC=(v,scale=3)=>{if(v==null)return"#77777a";const t=Math.min(1,Math.abs(v)/scale);return v>=0?`rgb(${Math.round(40-20*t)},${Math.round(120+20*t)},${Math.round(80-10*t)})`:`rgb(${Math.round(150+60*t)},${Math.round(60-25*t)},${Math.round(64-20*t)})`};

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

/* ===== the draggable, zoomable map used by hubs ===== */
function hubMap(el,key,root,nodes){
 const def=(i,n)=>{const a=-Math.PI/2+i*2*Math.PI/n;return[800+Math.cos(a)*470-125,560+Math.sin(a)*330-90]};
 let pos=store.get("map:"+key,null)||{};nodes.forEach((nd,i)=>{if(!pos[nd.href])pos[nd.href]=def(i,nodes.length)});
 el.innerHTML=`<div class="mapbar"><button class="sm" data-z="1.2" aria-label="Zoom in">＋ Zoom in</button><button class="sm" data-z="0.83" aria-label="Zoom out">− Zoom out</button><button class="sm" data-fit>Fit</button><button class="sm" data-reset>Reset layout</button><span class="mute small">Drag a section where you like. Pinch, or Ctrl + scroll, to zoom.</span></div>
 <div class="map" tabindex="0" aria-label="${esc(root.t)} map"><div class="world"><svg class="links" width="1600" height="1120"></svg>
 <div class="node root" style="left:${800-140}px;top:${560-70}px"><div class="hd"><a href="#${root.href}">${esc(root.t)}</a></div><p>${esc(root.d)}</p></div>
 ${nodes.map((nd,i)=>`<div class="node" data-h="${nd.href}" style="left:${pos[nd.href][0]}px;top:${pos[nd.href][1]}px"><div class="hd"><b>${i+1}</b><a href="#${nd.href}">${esc(nd.t)}</a></div><ul>${nd.links.map(l=>`<li><a href="#${l[1]}">${esc(l[0])}</a></li>`).join("")}</ul></div>`).join("")}</div></div>
 <details class="maplist"><summary class="small mute" style="cursor:pointer;padding:8px 0">Prefer a list?</summary><ol>${nodes.map(nd=>`<li><a href="#${nd.href}"><b>${esc(nd.t)}</b></a><br>${nd.links.map(l=>`<a class="small mute" href="#${l[1]}">${esc(l[0])}</a>`).join(" · ")}</li>`).join("")}</ol></details>`;
 const map=$(".map",el),world=$(".world",el),svg=$("svg.links",el);let tx=0,ty=0,sc=1;
 const apply=()=>world.style.transform=`translate(${tx}px,${ty}px) scale(${sc})`;
 const links=()=>{const r=$(".node.root",el),cx=r.offsetLeft+r.offsetWidth/2,cy=r.offsetTop+r.offsetHeight/2;
  svg.innerHTML=$$(".node[data-h]",el).map(n=>{const nx=n.offsetLeft+n.offsetWidth/2,ny=n.offsetTop+n.offsetHeight/2;return `<path d="M${cx} ${cy}C${(cx+nx)/2} ${cy} ${(cx+nx)/2} ${ny} ${nx} ${ny}" fill="none" stroke="var(--mute)" stroke-opacity=".5" stroke-width="1.4" stroke-dasharray="4 5"/>`}).join("")};
 const fit=()=>{const ns=$$(".node",el);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const n of ns){x0=Math.min(x0,n.offsetLeft);y0=Math.min(y0,n.offsetTop);x1=Math.max(x1,n.offsetLeft+n.offsetWidth);y1=Math.max(y1,n.offsetTop+n.offsetHeight)}
  const W=map.clientWidth,H=map.clientHeight;sc=Math.min(1.15,Math.min((W-40)/(x1-x0),(H-40)/(y1-y0)));tx=(W-(x1-x0)*sc)/2-x0*sc;ty=(H-(y1-y0)*sc)/2-y0*sc;apply()};
 const zoom=(f,cx=map.clientWidth/2,cy=map.clientHeight/2)=>{const n=Math.min(2.5,Math.max(.3,sc*f));tx=cx-(cx-tx)*n/sc;ty=cy-(cy-ty)*n/sc;sc=n;apply()};
 $$("[data-z]",el).forEach(b=>b.onclick=()=>zoom(+b.dataset.z));$("[data-fit]",el).onclick=fit;
 $("[data-reset]",el).onclick=()=>{pos={};$$(".node[data-h]",el).forEach((n,i)=>{const p=def(i,nodes.length);pos[n.dataset.h]=p;n.style.left=p[0]+"px";n.style.top=p[1]+"px"});store.set("map:"+key,null);links();fit()};
 map.addEventListener("wheel",e=>{e.preventDefault();const r=map.getBoundingClientRect();if(e.ctrlKey||e.metaKey)zoom(Math.exp(-e.deltaY*.01),e.clientX-r.left,e.clientY-r.top);else{tx-=e.deltaX;ty-=e.deltaY;apply()}},{passive:false});
 const pts=new Map();let drag=null,pinch=null;
 map.addEventListener("pointerdown",e=>{if(e.target.closest("a"))return;pts.set(e.pointerId,[e.clientX,e.clientY]);map.setPointerCapture(e.pointerId);
  if(pts.size===2){const[a,b]=[...pts.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),sc};drag=null;return}
  const nd=e.target.closest(".node[data-h]");drag=nd&&e.target.closest(".hd")?{nd,x:e.clientX,y:e.clientY,l:nd.offsetLeft,t:nd.offsetTop}:{pan:1,x:e.clientX,y:e.clientY,tx,ty};map.classList.add("grabbing")});
 map.addEventListener("pointermove",e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&pts.size===2){const[a,b]=[...pts.values()],r=map.getBoundingClientRect();zoom(pinch.sc*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d/sc,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);return}
  if(!drag)return;if(drag.pan){tx=drag.tx+e.clientX-drag.x;ty=drag.ty+e.clientY-drag.y;apply()}else{const l=drag.l+(e.clientX-drag.x)/sc,t=drag.t+(e.clientY-drag.y)/sc;drag.nd.style.left=l+"px";drag.nd.style.top=t+"px";pos[drag.nd.dataset.h]=[l,t];links()}});
 const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(drag&&!drag.pan)store.set("map:"+key,pos);drag=null;map.classList.remove("grabbing")};
 map.addEventListener("pointerup",up);map.addEventListener("pointercancel",up);
 map.addEventListener("keydown",e=>{const k={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];if(k){tx+=k[0];ty+=k[1];apply();e.preventDefault()}if(e.key==="+"||e.key==="=")zoom(1.2);if(e.key==="-")zoom(.83)});
 requestAnimationFrame(()=>{links();fit()});observe(map,()=>{});
}

/* ===== page scaffolding ===== */
const ROUTES={},SECMAP={};
function route(name,o){ROUTES[name]=o;(o.secs||[]).forEach(s=>SECMAP[s]=name)}
function head(o){return `<div class="band phead"><div class="wrap"><div class="crumbs"><a href="#home">${SITE.name}</a>${o.hub?` / <a href="#${o.hub[1]}">${esc(o.hub[0])}</a>`:""}</div><h1>${esc(o.t)}</h1>${o.d?`<p class="lede">${esc(o.d)}</p>`:""}${o.nav?`<nav class="secnav" aria-label="On this page">${o.nav.map(n=>`<a href="#${n[1]}">${esc(n[0])}</a>`).join("")}</nav>`:""}</div></div>`}
const asofLine=(extra="")=>`<p class="note">On the record: ${ASOF}.${extra?" "+extra:""}</p>`;
const MODELLED="Circles are recorded closes; the path between them is modelled.";

const NAV=[["Markets","markets"],["Research","research"],["Hedge Fund Data","hedge-fund-data"],["Tools","tools"],["Crypto","crypto"],["Careers","careers"]];
const LOGO=`<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="var(--ink)"/><path d="M7 24 L13 9 L16 16 L19 12 L25 24" fill="none" stroke="var(--bg)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M7 27.5h18" stroke="var(--bg)" stroke-width="1.2" opacity=".6"/></svg>`;
function shell(){
 const tape=INST.filter(i=>i.last!=null).map(i=>`<span><b>${esc(i.name.replace(/ \(.+\)/,""))}</b><span data-q="${i.id}" data-f="last">${fmtInst(i)}</span><em class="${cl(i.day??i.mon)}" style="font-style:normal">${i.day!=null?sg(i.day):i.mon!=null?sg(i.mon)+" "+MONTH_LABEL:""}</em></span>`).join("");
 document.body.insertAdjacentHTML("afterbegin",`<a class="skip" href="#main" id="skiplink">Skip to content</a>
 <header class="top"><div class="mast" style="position:relative"><a class="logo" href="#home">${LOGO}${SITE.name}</a>
 <button class="menu sm" aria-expanded="false" aria-controls="mainnav">Menu</button>
 <nav class="main" id="mainnav" aria-label="Main">${NAV.map(n=>`<a href="#${n[1]}">${n[0]}</a>`).join("")}<a class="cta" href="#contact">Contact us</a></nav></div>
 <div class="tape" aria-label="Closing levels"><div class="run">${tape}${tape}</div></div></header><main id="main" tabindex="-1"></main>
 <footer class="foot band"><div class="wrap"><div class="fcols">
 <div><a class="logo" href="#home">${LOGO}${SITE.name}</a><p class="mute small" style="margin-top:10px">Research on US and global markets. What moved, and why, every trading day after the New York close.</p><a class="btn" href="#contact">Contact us</a></div>
 <div><h4>Markets</h4><a href="#markets">All markets</a><a href="#live-markets">Live Markets</a><a href="#fed-rates">Fed &amp; Rates</a><a href="#calendar">Calendar</a><h4 style="margin-top:14px">Research</h4><a href="#research">All research</a><a href="#daily-note">Daily note</a></div>
 <div><h4>Hedge Fund Data</h4><a href="#hedge-fund-data">All eight screens</a><h4 style="margin-top:14px">Tools</h4><a href="#tools">All tools</a><a href="#lab">Lab</a><a href="#simulators">Simulators</a></div>
 <div><h4>Crypto</h4><a href="#crypto-exchanges">Where it trades</a><a href="#crypto-prices">Prices</a><a href="#crypto-bitcoin">Bitcoin</a><a href="#crypto-derivatives">Derivatives</a><a href="#crypto-network">Network</a><a href="#crypto-stablecoins">Stablecoins &amp; DeFi</a></div>
 <div><h4>Careers</h4><a href="#careers">All of Careers</a><a href="#application-tracker">Application tracker</a><h4 style="margin-top:14px">${SITE.name}</h4><a href="#methodology">Methodology</a><a href="#sources">Data sources</a><a href="#legal">Legal notice</a><a href="#privacy">Privacy and cookies</a></div></div>
 <div class="legalline"><span>© 2026 ${SITE.name}</span><span><a href="#legal">For information only. Not investment advice.</a></span></div></div></footer>`);
 const mb=$(".menu"),nv=$("#mainnav");mb.onclick=()=>{const o=nv.classList.toggle("open");mb.setAttribute("aria-expanded",o)};
 $("#skiplink").onclick=e=>{e.preventDefault();$("#main").focus()};
}
let CUR="";
function go(){const h=(location.hash||"#home").slice(1)||"home";let name=ROUTES[h]?h:SECMAP[h];if(!name){name="home"}
 $("#mainnav").classList.remove("open");
 if(name!==CUR){OBS.splice(0).forEach(o=>o.disconnect());if(window.__cleanup){window.__cleanup();window.__cleanup=null}
  const r=ROUTES[name],m=$("#main");m.innerHTML=r.html();document.title=name==="home"?SITE.name:(r.title+": "+SITE.name);
  $$("#mainnav a").forEach(a=>a.toggleAttribute("aria-current",a.getAttribute("href")==="#"+(r.top||name)));
  try{r.init&&r.init(m)}catch(e){console.error(e)}CUR=name}
 if(h!==name){const t=document.getElementById(h);if(t)setTimeout(()=>t.scrollIntoView({behavior:"smooth",block:"start"}),30)}else window.scrollTo(0,0)}
