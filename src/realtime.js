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
