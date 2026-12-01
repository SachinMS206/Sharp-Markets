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
