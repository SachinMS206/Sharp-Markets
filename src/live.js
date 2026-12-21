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
