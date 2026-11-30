/* ===== On-the-record snapshot: close of Monday 30 November 2026 (New York) ===== */
const ASOF = "Monday 30 November 2026, after the New York close";
const ASOF_SHORT = "30 Nov 2026";

/* Instruments. day/mon are % changes (mon = November); null = not recorded. src keys refer to SOURCES */
const INST = [
 {id:"spx",name:"S&P 500",cls:"Equities",last:7344.73,day:0.65,mon:-3.1,dp:2,src:"cnbc",note:"Closed the month in the red after a correction during November."},
 {id:"ccmp",name:"Nasdaq Composite",cls:"Equities",last:24479.21,day:1.45,mon:-3.8,dp:2,src:"cnbc",note:"Second monthly loss in a row."},
 {id:"indu",name:"Dow Jones Industrial",cls:"Equities",last:50823.73,day:0.10,mon:-1.8,dp:2,src:"cnbc"},
 {id:"ndx",name:"Nasdaq-100 (27 Nov)",cls:"Equities",last:26726.39,day:2.61,mon:null,dp:2,src:"recap"},
 {id:"sox",name:"Philadelphia Semis (27 Nov)",cls:"Equities",last:9186.71,day:4.69,mon:null,dp:2,src:"recap"},
 {id:"vix",name:"VIX (27 Nov)",cls:"Equities",last:23.81,day:null,mon:null,dp:2,src:"recap"},
 {id:"sensex",name:"BSE Sensex",cls:"Equities",last:84594.94,day:1.51,mon:null,dp:2,src:"goodret"},
 {id:"nifty",name:"Nifty 50",cls:"Equities",last:25952.80,day:1.35,mon:null,dp:2,src:"goodret"},
 {id:"us2y",name:"US 2-year (27 Nov)",cls:"Rates",last:4.69,unit:"%",day:null,mon:null,dp:2,src:"etft"},
 {id:"us10y",name:"US 10-year (27 Nov)",cls:"Rates",last:4.94,unit:"%",day:null,mon:0.005,bp:true,dp:2,src:"etft",note:"Round trip: 4.934% on 30 Oct, 5.12% on 16 Nov, 4.939% on 27 Nov."},
 {id:"us30y",name:"US 30-year (27 Nov)",cls:"Rates",last:5.33,unit:"%",day:null,mon:null,dp:2,src:"street"},
 {id:"tips10",name:"US 10-year real (TIPS)",cls:"Rates",last:2.78,unit:"%",day:null,mon:0.118,bp:true,dp:2,src:"miyano"},
 {id:"dxy",name:"Dollar index (27 Nov)",cls:"FX",last:104.006,day:null,mon:2.09,dp:2,src:"miyano",note:"Highest in about 22 months; fifth weekly gain."},
 {id:"eurusd",name:"EUR/USD (27 Nov)",cls:"FX",last:1.09358,day:null,mon:-1.99,dp:4,src:"miyano"},
 {id:"usdjpy",name:"USD/JPY (27 Nov)",cls:"FX",last:159.513,day:null,mon:1.24,dp:2,src:"miyano"},
 {id:"usdinr",name:"USD/INR",cls:"FX",last:92.42,day:null,mon:null,dp:2,src:"goodret"},
 {id:"gold",name:"Gold, spot",cls:"Commodities",last:3635.40,day:-0.48,mon:-6.2,dp:2,unit:"$",src:"kitco"},
 {id:"silver",name:"Silver (27 Nov)",cls:"Commodities",last:43.738,day:null,mon:-10.56,dp:2,unit:"$",src:"miyano"},
 {id:"copper",name:"Copper",cls:"Commodities",last:null,day:null,mon:-14.56,dp:2,src:"miyano"},
 {id:"brent",name:"Brent crude",cls:"Commodities",last:91.43,day:null,mon:null,dp:2,unit:"$",src:"mitrade"},
 {id:"wti",name:"WTI crude (approx.)",cls:"Commodities",last:84,day:1.0,mon:null,dp:0,unit:"$",src:"goodret"},
 {id:"btc",name:"Bitcoin",cls:"Crypto",last:59404,day:0.6,mon:-23.5,dp:0,unit:"$",src:"pillows",note:"Eighth straight weekly loss; worst month of 2026."},
 {id:"eth",name:"Ether",cls:"Crypto",last:1655.57,day:1.38,mon:-25.36,dp:2,unit:"$",src:"fortune"},
 {id:"sol",name:"Solana (26 Nov)",cls:"Crypto",last:71.2,day:null,mon:null,dp:2,unit:"$",src:"toobit"},
 {id:"xrp",name:"XRP (26 Nov)",cls:"Crypto",last:0.945,day:null,mon:null,dp:3,unit:"$",src:"toobit"},
 {id:"bnb",name:"BNB (26 Nov)",cls:"Crypto",last:555,day:null,mon:null,dp:0,unit:"$",src:"toobit"}
];

const SOURCES = {
 cnbc:["CNBC, stock market live updates, 30 Nov 2026","https://www.cnbc.com/2026/11/29/stock-market-today-live-updates.html"],
 recap:["Stock Market Today recap, 28 Nov 2026","https://stock.quant-labs.workers.dev/en/stock-market-today/2026-11-28"],
 goodret:["Goodreturns market ticker, 30 Nov 2026","https://www.goodreturns.in/news/gold-silver-rate-today-30-11-2026-live-updates-spot-gold-silver-price-mcx-gold-24k-22k-18k-gold-rate-1550415.html"],
 etft:["ETF Trends, Treasury yields snapshot, 27 Nov 2026","https://www.etftrends.com/fixed-income-content-hub/treasury-yields-snapshot-november-27-2026/"],
 street:["StreetStats, Treasury curve, 27 Nov 2026","https://streetstats.finance/rates/treasuries"],
 miyano:["US Market Report, November 2026 (month-end figures to 27 Nov)","https://note.com/hirokimiyano/n/n8d9fa9fe1009?hl=en"],
 kitco:["Kitco gold spot, 30 Nov 2026 12:11 ET","https://www.kitco.com/charts/gold"],
 mitrade:["Mitrade gold analysis, 30 Nov 2026","https://www.mitrade.com/insights/commodity-analysis/gold/wall-street-bullish-gold-above-3600"],
 pillows:["Crypto & Finance market report, 30 Nov 2026","https://tedpillows.substack.com/p/crypto-and-finance-market-report-d31"],
 fortune:["Fortune, price of Ethereum, 30 Nov 2026","https://fortune.com/article/price-of-ethereum-11-30-2026/"],
 toobit:["Toobit crypto daily recap, 26 Nov 2026","https://www.toobit.com/en-US/news/crypto-market-daily-recap-november-26-2026"],
 fed:["Regards of Wall Street, December 2026 Fed meeting","https://www.regardsofwallstreet.com/news/december-2026-fed-meeting-dates-hike-odds"],
 bls:["BLS, Employment Situation, October 2026","https://www.bls.gov/news.release/empsit.nr0.htm"],
 claims:["Anadolu / US Labor Department, jobless claims, 25 Nov 2026","https://aa.com.tr/en/americas/us-jobless-claims-fall-to-189-000-below-expectations/4137615"],
 boe:["Bank of England, Monetary Policy Report, November 2026","https://www.bankofengland.co.uk/monetary-policy-report/2026/November-2026"],
 cbcal:["Central bank calendar, 30 Nov 2026","https://interestratedecision.com/calendar/"],
 kpmg:["KPMG central bank scanner, November 2026","https://kpmg.com/us/en/articles/2026/november-2026-central-bank-scanner.html"],
 fox:["Fox Business, stocks 30 Nov 2026","https://www.foxbusiness.com/markets/stocks-11-30-2026"]
};

/* Monthly paths: recorded anchor points [index, value]; everything between anchors is modelled */
const TD = ["30 Oct","2 Nov","3 Nov","4 Nov","5 Nov","6 Nov","9 Nov","10 Nov","11 Nov","12 Nov","13 Nov","16 Nov","17 Nov","18 Nov","19 Nov","20 Nov","23 Nov","24 Nov","25 Nov","27 Nov","30 Nov"];
const CAL = Array.from({length:31},(_,i)=>i===0?"31 Oct":`${i} Nov`);
const PATHS = {
 spx:{x:TD,anch:[[0,7579.7],[19,7297.49],[20,7344.73]],vol:.011,seed:11},
 ccmp:{x:TD,anch:[[0,25446],[19,24129.50],[20,24479.21]],vol:.016,seed:12},
 indu:{x:TD,anch:[[0,51756],[19,50774.94],[20,50823.73]],vol:.009,seed:13},
 us10y:{x:TD,anch:[[0,4.934],[9,5.10],[11,5.12],[15,4.92],[17,4.91],[19,4.939],[20,4.94]],vol:.006,seed:14},
 dxy:{x:TD,anch:[[0,101.879],[19,104.006],[20,103.9]],vol:.003,seed:15},
 eurusd:{x:TD,anch:[[0,1.11583],[16,1.0890],[19,1.09358],[20,1.0936]],vol:.003,seed:16},
 usdjpy:{x:TD,anch:[[0,157.561],[19,159.513],[20,159.5]],vol:.004,seed:17},
 gold:{x:TD,anch:[[0,3875.84],[19,3644.05],[20,3635.4]],vol:.012,seed:18},
 btc:{x:CAL,anch:[[0,77582],[10,74600],[11,73899],[14,63500],[20,61400],[21,55100],[25,60370],[26,60510],[30,59404]],vol:.02,seed:19},
 eth:{x:CAL,anch:[[0,2218.29],[20,1735],[26,1698],[29,1633],[30,1655.57]],vol:.025,seed:20}
};

const CURVE = [["1M",null],["3M",4.27],["1Y",4.60],["2Y",4.72],["5Y",4.75],["10Y",4.94],["30Y",5.33]]; // 27 Nov; 3M implied from 10Y−3M spread of +67bp

const CENTRAL_BANKS = [
 {cb:"Federal Reserve",ccy:"USD",rate:"3.75–4.00%",mid:3.875,last:"28 Oct: hold (hiked in September)",next:"9 Dec",lean:"Hike priced: 25 bp about 85–89%, 50 bp 11–15%",src:"fed"},
 {cb:"European Central Bank",ccy:"EUR",rate:"2.50% (deposit)",mid:2.5,last:"29 Oct: hold (hiked 10 Sep)",next:"17 Dec",lean:"Hawkish hold; a December hike needs second-round inflation",src:"kpmg"},
 {cb:"Bank of England",ccy:"GBP",rate:"4.00%",mid:4.0,last:"5 Nov: +25 bp, 8–1 vote",next:"17 Dec",lean:"Survey median sees 4.25% in February",src:"boe"},
 {cb:"Bank of Japan",ccy:"JPY",rate:"1.25%",mid:1.25,last:"30 Oct: hold, 8–1 (hiked 18 Sep)",next:"18 Dec",lean:"One dissent for 1.50%",src:"cbcal"}
];

const CALENDAR = [
 {d:"Thu 3 Dec",t:"08:30 ET",what:"US initial jobless claims (week to 28 Nov)",prev:"189k",cons:"about 195k",tag:"Macro"},
 {d:"Fri 4 Dec",t:"08:30 ET",what:"US jobs report, November",prev:"+165k, 4.1%",cons:"+90k, 4.1%",tag:"Macro"},
 {d:"Tue 8 Dec",t:"",what:"FOMC meeting begins",prev:"",cons:"",tag:"Central bank"},
 {d:"Wed 9 Dec",t:"14:00 ET",what:"FOMC decision, projections; Chair Warsh speaks 14:30",prev:"3.75–4.00%",cons:"+25 bp to 4.00–4.25%",tag:"Central bank"},
 {d:"Thu 17 Dec",t:"",what:"ECB decision",prev:"2.50%",cons:"",tag:"Central bank"},
 {d:"Thu 17 Dec",t:"12:00 UK",what:"Bank of England decision",prev:"4.00%",cons:"",tag:"Central bank"},
 {d:"Fri 18 Dec",t:"",what:"Bank of Japan decision",prev:"1.25%",cons:"",tag:"Central bank"}
];

const MACRO = [
 ["US unemployment rate, Oct","4.1%","down from 4.2% in September","bls"],
 ["US payrolls, Oct","+165,000","beat expectations","bls"],
 ["Initial jobless claims, wk to 21 Nov","189,000","lowest since mid-October; expected 200k","claims"],
 ["Continuing claims, wk to 14 Nov","1.697m","down 95,000","claims"],
 ["US core PCE inflation, Oct","3.3%","released 25 Nov","mitrade"],
 ["UK CPI inflation, Oct","3.6%","BoE expects about 5% by mid-2027","boe"],
 ["Euro-area inflation, Sep","3.8%","driven mainly by energy","kpmg"]
];

/* World exchanges: local session times (regular hours) */
const EXCH = [
 {n:"New York (NYSE, Nasdaq)",tz:"America/New_York",o:"09:30",c:"16:00",lat:40.7,lon:-74,idx:"spx"},
 {n:"Toronto (TSX)",tz:"America/Toronto",o:"09:30",c:"16:00",lat:43.7,lon:-79.4},
 {n:"São Paulo (B3)",tz:"America/Sao_Paulo",o:"10:00",c:"17:00",lat:-23.5,lon:-46.6},
 {n:"London (LSE)",tz:"Europe/London",o:"08:00",c:"16:30",lat:51.5,lon:-0.1},
 {n:"Frankfurt (Xetra)",tz:"Europe/Berlin",o:"09:00",c:"17:30",lat:50.1,lon:8.7},
 {n:"Paris (Euronext)",tz:"Europe/Paris",o:"09:00",c:"17:30",lat:48.9,lon:2.35},
 {n:"Zurich (SIX)",tz:"Europe/Zurich",o:"09:00",c:"17:30",lat:47.4,lon:8.5},
 {n:"Johannesburg (JSE)",tz:"Africa/Johannesburg",o:"09:00",c:"17:00",lat:-26.2,lon:28},
 {n:"Riyadh (Tadawul)",tz:"Asia/Riyadh",o:"10:00",c:"15:00",lat:24.7,lon:46.7,days:[0,1,2,3,4]},
 {n:"Mumbai (NSE, BSE)",tz:"Asia/Kolkata",o:"09:15",c:"15:30",lat:19.1,lon:72.9,idx:"sensex"},
 {n:"Hong Kong (HKEX)",tz:"Asia/Hong_Kong",o:"09:30",c:"16:00",lat:22.3,lon:114.2},
 {n:"Shanghai (SSE)",tz:"Asia/Shanghai",o:"09:30",c:"15:00",lat:31.2,lon:121.5},
 {n:"Tokyo (TSE)",tz:"Asia/Tokyo",o:"09:00",c:"15:30",lat:35.7,lon:139.7},
 {n:"Seoul (KRX)",tz:"Asia/Seoul",o:"09:00",c:"15:30",lat:37.6,lon:127},
 {n:"Singapore (SGX)",tz:"Asia/Singapore",o:"09:00",c:"17:00",lat:1.3,lon:103.8},
 {n:"Sydney (ASX)",tz:"Australia/Sydney",o:"10:00",c:"16:00",lat:-33.9,lon:151.2}
];

/* Companies: reference list (no prices are published here) */
const COMPANIES = {
 "Technology":[["NVDA","Nvidia","Chips for AI data centres; November's swing factor after its CEO's ouster and return"],["MSFT","Microsoft","Cloud, software, AI partner"],["AAPL","Apple","Devices and services"],["GOOGL","Alphabet","Search, YouTube, cloud"],["META","Meta Platforms","Social apps and advertising"],["AVGO","Broadcom","Networking chips and software"],["TSM","TSMC","Contract chipmaking"],["ASML","ASML","Lithography machines"]],
 "Financials":[["JPM","JPMorgan Chase","Largest US bank"],["GS","Goldman Sachs","Investment bank, trading"],["MS","Morgan Stanley","Wealth and investment bank"],["BAC","Bank of America","Retail and corporate bank"],["BLK","BlackRock","Asset manager"],["V","Visa","Card payments network"],["HSBA","HSBC","Global bank, Asia-weighted"],["BRK.B","Berkshire Hathaway","Insurance and holdings"]],
 "Health care":[["LLY","Eli Lilly","Obesity and diabetes drugs"],["UNH","UnitedHealth","Insurance and care"],["JNJ","Johnson & Johnson","Pharma and medtech"],["MRK","Merck","Pharma"],["ABBV","AbbVie","Pharma"],["NVO","Novo Nordisk","Obesity and diabetes drugs"],["AZN","AstraZeneca","Pharma"]],
 "Energy":[["XOM","ExxonMobil","Integrated oil and gas"],["CVX","Chevron","Integrated oil and gas"],["SHEL","Shell","Integrated oil, gas and trading"],["BP","BP","Integrated oil and gas"],["COP","ConocoPhillips","Exploration and production"],["SLB","SLB","Oilfield services"]]
};

/* Hedge fund data: example readings for each screen (replace with live feeds) */
const HFD = [
 {id:"ships",t:"Ships",fig:"15,103",unit:"vessels at sea",win:"Transits a day through 28 chokepoints, 60 days",src:"AIS transponder broadcasts",why:"Tanker and container transits lead trade data by weeks: a slowdown at Hormuz or Panama reaches freight rates, oil spreads and import prices before official statistics do.",base:15103,vol:.02,len:60},
 {id:"orbit",t:"From orbit",fig:"44,165",unit:"heat detections, 24 h",win:"Detections by region, 24 hours",src:"Satellite thermal anomalies (NASA FIRMS-style VIIRS/MODIS)",why:"Flares at refineries and smelters, and fires near crops and mines, show activity and disruption where on-the-ground data is slow or absent.",base:44165,vol:.12,len:30},
 {id:"jets",t:"Jets",fig:"1,009",unit:"business jets heard now",win:"Aircraft by region, now",src:"ADS-B receivers",why:"Corporate-jet trips to a rival's headquarters or a banker's city have preceded takeover announcements; the count also tracks executive confidence.",base:1009,vol:.08,len:48},
 {id:"attention",t:"Attention",fig:"4×",unit:"Binance readers against normal",win:"Binance readers a day, 60 days",src:"Encyclopedia page views",why:"Spikes in reading about an exchange, company or crisis mark retail attention, often near turning points in crowded trades.",base:4,vol:.15,len:60},
 {id:"predictions",t:"Predictions",fig:"96%",unit:"25 bp increase",win:"\"Fed decision in December?\"",src:"Prediction markets",why:"Money-backed odds on the Fed, elections and data releases move faster than surveys; compare them with futures pricing for the same event.",base:96,vol:.03,len:30},
 {id:"positioning",t:"Positioning",fig:"100th",unit:"percentile, Swiss franc",win:"Swiss franc speculators' net position, 52 weeks",src:"CFTC Commitments of Traders",why:"Positioning at an extreme of its one-year range means the trade is crowded: the bigger risk is an unwind, not more of the same.",base:100,vol:.05,len:52},
 {id:"insiders",t:"Insiders",fig:"$4.3bn",unit:"sold net, 45 days",win:"Insiders' net flow a day, 30 days",src:"SEC Form 4 filings",why:"Executives sell for many reasons but buy for one. Clusters of open-market buying are the stronger signal.",base:-143,vol:.6,len:30},
 {id:"power",t:"Power",fig:"458.0 GW",unit:"lower-48 demand, now",win:"Lower-48 demand a day, 60 days",src:"US grid operators (EIA hourly)",why:"Electricity demand is a real-time read on industry, weather and, now, data-centre build-out for AI.",base:458,vol:.04,len:60}
];

const CHOKE = [["Strait of Hormuz",26.6,56.3],["Strait of Malacca",2.5,101.5],["Suez Canal",30.6,32.3],["Bab el-Mandeb",12.6,43.3],["Panama Canal",9.1,-79.7],["Bosporus",41.1,29.1],["Strait of Gibraltar",36,-5.6],["Cape of Good Hope",-34.4,18.5],["English Channel",50.5,0.5],["Danish Straits",55.6,11],["Taiwan Strait",24,119.5],["Lombok Strait",-8.5,115.7],["Strait of Dover",51,1.5],["Cape Horn",-56,-67.3]];

/* Crypto venues */
const VENUES = [
 {n:"Binance",type:"Centralised exchange",note:"Largest spot and perpetuals venue by volume",lat:25.2,lon:55.3,where:"Dubai-registered entities"},
 {n:"Coinbase",type:"Centralised exchange",note:"Largest US-listed exchange; custodian for many spot ETFs",lat:37.8,lon:-122.4,where:"United States"},
 {n:"OKX",type:"Centralised exchange",note:"Spot, perpetuals and options",lat:-4.6,lon:55.5,where:"Seychelles"},
 {n:"Bybit",type:"Centralised exchange",note:"Derivatives-led exchange",lat:25.2,lon:55.3,where:"Dubai"},
 {n:"Kraken",type:"Centralised exchange",note:"US and European spot and futures",lat:37.8,lon:-122.4,where:"United States"},
 {n:"Bitstamp",type:"Centralised exchange",note:"One of the oldest exchanges; Luxembourg-licensed",lat:49.6,lon:6.1,where:"Luxembourg"},
 {n:"CME Group",type:"Regulated futures",note:"Bitcoin and ether futures and options for institutions",lat:41.9,lon:-87.6,where:"Chicago"},
 {n:"Deribit",type:"Options exchange",note:"Most crypto options open interest",lat:25.2,lon:55.3,where:"Dubai"},
 {n:"Hyperliquid",type:"On-chain derivatives",note:"Order-book perpetuals on its own chain",lat:0,lon:0,where:"On-chain"},
 {n:"Uniswap",type:"On-chain exchange",note:"Largest automated market maker on Ethereum",lat:0,lon:0,where:"On-chain"}
];

/* Market history: major US bear markets (S&P 500 / predecessor, peak to trough, price) */
const BEARS = [
 {n:"The Great Crash",peak:"Sep 1929",trough:"Jun 1932",dd:-86,months:33,cause:"Speculative bubble, bank failures, the Depression"},
 {n:"1937–38",peak:"Mar 1937",trough:"Mar 1938",dd:-54,months:12,cause:"Premature tightening during the recovery"},
 {n:"Post-war",peak:"May 1946",trough:"Jun 1949",dd:-30,months:37,cause:"Demobilisation and inflation"},
 {n:"Kennedy slide",peak:"Dec 1961",trough:"Jun 1962",dd:-28,months:6,cause:"Valuation reset, steel-price clash"},
 {n:"1968–70",peak:"Nov 1968",trough:"May 1970",dd:-36,months:18,cause:"Inflation and Vietnam-era tightening"},
 {n:"1973–74",peak:"Jan 1973",trough:"Oct 1974",dd:-48,months:21,cause:"Oil embargo, stagflation, Nifty Fifty collapse"},
 {n:"1980–82",peak:"Nov 1980",trough:"Aug 1982",dd:-27,months:20,cause:"Volcker's rate shock"},
 {n:"Black Monday",peak:"Aug 1987",trough:"Dec 1987",dd:-34,months:3,cause:"Portfolio insurance; −20.5% on 19 Oct alone"},
 {n:"Dot-com bust",peak:"Mar 2000",trough:"Oct 2002",dd:-49,months:31,cause:"Tech valuations, then recession and accounting scandals"},
 {n:"Global financial crisis",peak:"Oct 2007",trough:"Mar 2009",dd:-57,months:17,cause:"Housing and bank leverage"},
 {n:"Covid crash",peak:"Feb 2020",trough:"Mar 2020",dd:-34,months:1,cause:"Pandemic shutdowns; fastest bear market on record"},
 {n:"2022 inflation bear",peak:"Jan 2022",trough:"Oct 2022",dd:-25,months:9,cause:"Fastest Fed hiking since the 1980s"}
];

/* S&P 500 annual total returns (%), for history games */
const SPX_TR = {2008:-37.0,2009:26.5,2010:15.1,2011:2.1,2012:16.0,2013:32.4,2014:13.7,2015:1.4,2016:12.0,2017:21.8,2018:-4.4,2019:31.5,2020:18.4,2021:28.7,2022:-18.1,2023:26.3,2024:25.0};

/* Research library (written for this snapshot) */
const LIBRARY = [
 {sec:"Equities",t:"A governance discount, priced and then unpriced",d:"30 Nov 2026",
  b:["November's equity story was less about earnings than about who runs the most important company in the index. The ouster and return of Nvidia's chief executive put a key-person discount on the stock and, through its weight, on the Nasdaq.",
     "The Nasdaq fell 3.8% on the month and the S&P 500 3.1%; all three benchmarks were at one point more than 10% below their records. The rebound since Thanksgiving was led by semiconductors (the SOX rose 4.7% on 27 November alone).",
     "What to watch: whether the rally broadens beyond chips. A rally led by a handful of names with the VIX still near 24 is a relief move until breadth confirms it."]},
 {sec:"Rates",t:"Why the 10-year fell while the Fed got ready to hike",d:"30 Nov 2026",
  b:["The 10-year Treasury yield ended November almost exactly where it began (4.934% to 4.939%) after touching 5.12% in mid-month. Over the same weeks the 3-month to 1-year bills rose about 15 bp as markets priced a December hike.",
     "That is a flattening: the front end carries the hike, while long bonds are bought as protection against the damage tighter policy could do. The 10-year to 2-year spread is now about +22 bp, the 10-year to 3-month about +67 bp.",
     "Real yields did the work: the 10-year TIPS yield rose about 12 bp to 2.78%, which is also why gold had its worst month in a while."]},
 {sec:"FX",t:"The dollar at a 22-month high",d:"30 Nov 2026",
  b:["The dollar index rose 2.09% in November to 104.0, its fifth weekly gain. The euro fell about 2% to 1.094, touching 1.0881 on 23 November, its lowest since April 2025.",
     "The yen weakened past 159 per dollar even after the Bank of Japan's September hike, because the gap to US rates is what matters for carry, and the Fed is moving first.",
     "Divergence is the theme for December: the Fed, ECB, Bank of England and Bank of Japan all decide within nine days, and only the Fed is fully priced to move."]},
 {sec:"Macro",t:"Sticky inflation, steady jobs",d:"30 Nov 2026",
  b:["Core PCE, the Fed's preferred gauge, ran at 3.3% in October. Payrolls rose 165,000 and unemployment slipped to 4.1%. Weekly claims fell to 189,000, the lowest since mid-October.",
     "That mix leaves little case for patience at the Fed: futures give a quarter-point hike roughly 85–89% odds and a half-point move the rest.",
     "The November payrolls report on 4 December (consensus about +90,000) is the last major print before the decision."]},
 {sec:"Credit",t:"What tighter money means for spreads",d:"30 Nov 2026",
  b:["Credit has been the quiet market. Hiking cycles widen spreads with a lag: refinancing costs rise first for floating-rate and lower-rated borrowers.",
     "With the 10-year near 5% and real yields near 2.8%, the all-in cost of high-yield debt is the highest in years, which matters more for defaults than the spread alone.",
     "Watch new-issue concessions and leveraged-loan prices for the first signs of strain."]}
];

/* Careers: question bank */
const QBANK = [
 {c:"Mental maths",q:"What is 17 × 24?",a:"408. (17 × 24 = 17 × 25 − 17 = 425 − 17.)"},
 {c:"Mental maths",q:"What is 7/8 as a percentage, and 1/7 to three decimal places?",a:"87.5%; 0.143 (1/7 = 0.142857…)."},
 {c:"Mental maths",q:"A stock goes up 20% then down 20%. Net change?",a:"−4%. 1.2 × 0.8 = 0.96."},
 {c:"Mental maths",q:"Roughly how long does money take to double at 6% a year?",a:"About 12 years (rule of 72: 72 / 6). Exactly ln2/ln1.06 ≈ 11.9."},
 {c:"Probability",q:"Expected number of rolls of a fair die to see a six?",a:"6. The number of trials to a first success with p = 1/6 is geometric with mean 1/p."},
 {c:"Probability",q:"Two cards are drawn from a deck. Probability both are aces?",a:"(4/52)(3/51) = 1/221 ≈ 0.45%."},
 {c:"Probability",q:"You flip a fair coin until two heads in a row. Expected flips?",a:"6. Set E = expected from start, solve E = 1 + ½(1 + ½·0 + ½E) + ½E → E = 6."},
 {c:"Probability",q:"A test is 99% accurate; the disease affects 1 in 1,000. You test positive. Chance you have it?",a:"About 9%. Of 100,000 people: 100 sick (99 positive), 99,900 well (999 positive). 99 / 1,098 ≈ 9%."},
 {c:"Probability",q:"Expected value of the maximum of two fair dice?",a:"161/36 ≈ 4.47. P(max ≤ k) = (k/6)², so E = Σ k[(k/6)² − ((k−1)/6)²]."},
 {c:"Probability",q:"Three points are chosen at random on a circle. Probability the triangle contains the centre?",a:"1/4."},
 {c:"Brainteasers",q:"How many times a day do a clock's hands overlap?",a:"22. They meet every 12/11 hours."},
 {c:"Brainteasers",q:"Estimate the number of piano tuners in London.",a:"Structure matters more than the number: population ~9m → households ~3.5m → maybe 1 in 30 with a piano → ~120k pianos, tuned once a year, ~4 tunings a day × 230 days ≈ 900 per tuner → roughly 130 tuners."},
 {c:"Brainteasers",q:"You have 8 balls, one heavier. Fewest weighings on a balance to find it?",a:"2. Weigh 3 vs 3; if equal, weigh the remaining 2; if not, take the heavy three and weigh 1 vs 1."},
 {c:"Markets",q:"What happens to bond prices when yields rise, and why?",a:"They fall. A bond's fixed cash flows are discounted at the higher yield. Longer-duration bonds fall more."},
 {c:"Markets",q:"What is the yield curve and what does an inversion signal?",a:"Yields across maturities. Short rates above long rates (inversion) has preceded most US recessions, because markets expect the central bank to cut later."},
 {c:"Markets",q:"The Fed is expected to hike next week. Walk me through the effect on the dollar, the 2-year and gold.",a:"Mostly priced already, so the surprise is what matters. A hike plus hawkish guidance: 2-year up, dollar up, gold down (higher real yields). A 'dovish hike' can do the reverse."},
 {c:"Markets",q:"Pitch me a trade.",a:"Give a thesis, why it isn't priced, the instrument, the catalyst, the risk and where you're wrong. E.g. curve steepener into a hiking cycle that markets see ending soon."},
 {c:"Markets",q:"What is the VIX?",a:"A 30-day implied volatility index derived from S&P 500 option prices. Around 24 means options price daily moves of roughly 24/√252 ≈ 1.5%."},
 {c:"Options",q:"What is put–call parity?",a:"C − P = S − K·e^(−rT) for European options on a non-dividend stock. Otherwise there is an arbitrage."},
 {c:"Options",q:"Rough price of a one-year at-the-money call?",a:"About 0.4 × σ × S × √T. With σ = 20%, S = 100: about 8."},
 {c:"Options",q:"What is gamma and why do market makers care?",a:"The rate of change of delta. Short gamma means hedging forces you to buy high and sell low as the price moves."},
 {c:"Technicals (IB)",q:"Walk me through the three statements.",a:"Income statement (revenue to net income) feeds the balance sheet via retained earnings and the cash flow statement starts from net income, adjusts for non-cash items and working capital, and ends with cash, which ties to the balance sheet."},
 {c:"Technicals (IB)",q:"Depreciation goes up by £10. Walk it through the statements (25% tax).",a:"Operating income −10, net income −7.5. Cash flow: net income −7.5, add back 10 → cash +2.5. Balance sheet: PP&E −10, cash +2.5, assets −7.5; retained earnings −7.5."},
 {c:"Technicals (IB)",q:"How do you value a company?",a:"Intrinsic (DCF), relative (trading comparables, precedent transactions) and, for buyouts, an LBO. Triangulate into a football-field range."},
 {c:"Technicals (IB)",q:"What is WACC?",a:"Weighted average cost of capital: E/V × cost of equity + D/V × cost of debt × (1 − tax). The discount rate for unlevered free cash flow."},
 {c:"Coding",q:"Find the two numbers in an array that sum to a target in linear time.",a:"One pass with a hash map from value to index: for each x, check whether target − x was seen."},
 {c:"Coding",q:"How would you compute a rolling 20-day volatility efficiently?",a:"Keep running sums of returns and squared returns, add the new and drop the old each step: O(1) per update. Annualise with √252."},
 {c:"Behavioural",q:"Why markets, and why this firm?",a:"Specific beats general: a market you follow and what you learned, then what this firm does differently (product, culture, people you spoke to)."},
 {c:"Behavioural",q:"Tell me about a time you were wrong.",a:"Situation, what you believed, the evidence that changed your mind, what you did, what you do differently now. Markets interviewers want to see you update."}
];

const TRACKS = {
 "Sales & trading":"markets knowledge, a market view, trade pitch, quick maths, why S&T",
 "Quant trading":"probability, expected value, mental arithmetic, market-making games, betting under uncertainty",
 "Investment banking":"accounting, valuation, DCF and WACC, M&A logic, deal discussion, fit",
 "Asset management":"stock pitch, valuation, portfolio construction, risk, macro view"
};

const FIRMS = {
 "Banks":["Goldman Sachs","JPMorgan","Morgan Stanley","Bank of America","Citi","Barclays","Deutsche Bank","UBS","BNP Paribas","HSBC","Société Générale","Nomura"],
 "Boutiques":["Evercore","Lazard","PJT Partners","Centerview","Moelis","Rothschild & Co","Perella Weinberg","Guggenheim","Houlihan Lokey"],
 "Asset managers":["BlackRock","Vanguard","Fidelity","PIMCO","Schroders","M&G","Legal & General","Capital Group","Baillie Gifford","Ruffer"],
 "Hedge funds":["Citadel","Millennium","Bridgewater","Man Group","D. E. Shaw","Two Sigma","Point72","Balyasny","Marshall Wace","Brevan Howard","Elliott"],
 "Trading and quant":["Jane Street","Optiver","IMC","Susquehanna (SIG)","Citadel Securities","Jump Trading","Hudson River Trading","DRW","Flow Traders","XTX Markets","G-Research","GSA Capital","Squarepoint","Qube Research"]
};

/* Recruiting calendar: typical UK/US windows (month index 0 = Jan); check each firm */
const RECRUIT = [
 {k:"Summer internships",who:"Penultimate-year students",open:[7,11],note:"Most banks and trading firms open July–September and fill on a rolling basis; apply in the first weeks.",id:"summer-internship"},
 {k:"Early insight / spring weeks",who:"First-year students (UK)",open:[9,1],note:"Open roughly October to January for programmes the following spring. Strong route to an internship offer.",id:"early-insight"},
 {k:"Full-time graduate",who:"Final-year students",open:[7,10],note:"Mostly filled from summer interns; remaining places open in the autumn.",id:"full-time"},
 {k:"Off-cycle internships",who:"Any year, often gap or master's students",open:[0,11],note:"Rolling all year, for 3–6 month placements.",id:"off-cycle"}
];

/* ===== Site settings ===== */
const SITE = {name:"Sharp Markets", email:"sachinmisrasharp727@gmail.com", tagline:"Markets, on the record."};
const MONTH_LABEL = "Nov";   /* the month the 'mon' changes cover */

/* ===== Daily notes, newest first. A scheduled task adds one after each New York close. ===== */
const NOTES = [
 {date:"30 Nov 2026", asof:"Monday 30 November 2026", title:"Stocks end a bruising November higher",
  points:[["Stocks snapped back, the month did not","The Nasdaq rose 1.45% on Monday but lost 3.8% in November, its second monthly fall in a row. All three benchmarks were in a correction at one point."],
          ["A hike is priced for 9 December","Futures give a quarter-point Fed increase roughly 85–89% odds. The 10-year sits near 4.94%, back where it started the month."],
          ["Dollar up, bitcoin down","The dollar index gained 2.1% to a 22-month high. Bitcoin fell about 23% in November, its worst month of 2026."]],
  body:[["The close","The S&P 500 rose 0.65% to 7,344.73 and the Nasdaq Composite 1.45% to 24,479.21; the Dow added 0.1% to 50,823.73. It was a good end to a bad month: the Nasdaq lost 3.8% in November, the S&P 500 3.1% and the Dow 1.8%, and all three were at one point more than 10% below their records."],
        ["Why it moved","Two stories ran the month. The ouster and return of Nvidia's chief executive put a governance discount on the market's most important stock, and Anthropic's record-setting listing pulled money and attention across the AI complex. The Thanksgiving-week rebound was led by chips: the Philadelphia semiconductor index rose 4.7% on Friday alone."],
        ["Rates and the Fed","The Fed meets on 8–9 December and futures give a quarter-point increase roughly 85–89% odds. Short bills rose about 15 bp over the month as that hike was priced, yet the 10-year finished almost exactly where it began, near 4.94%, after touching 5.12% in mid-month. Core PCE inflation ran at 3.3% in October; weekly jobless claims fell to 189,000."],
        ["Dollar, metals, crypto","The dollar index rose 2.1% in November to 104.0, a 22-month high, and the euro slipped below 1.10. Gold fell about 6% as real yields rose, silver 10.6% and copper 14.6%. Bitcoin is near $59,400, down roughly 23% on the month after eight straight weekly losses; ether is near $1,656."],
        ["What to watch","Friday's November payrolls (consensus about +90,000, unemployment 4.1%), then the Fed on 9 December, the ECB and Bank of England on 17 December and the Bank of Japan on 18 December."]],
  sources:["cnbc","fox","recap","fed","miyano","pillows"]}
];

/* ===== Chart of the day ===== */
const COTD = {date:"30 Nov 2026",title:"The front end priced the hike; the long end shrugged",kind:"bar",unit:" bp",
 x:["3M","6M","1Y","2Y","5Y","7Y","10Y"],data:[16.4,16.7,14.5,1.2,null,null,0.5],legend:"Change over November (bp)",
 text:"Bills out to one year rose about 15 bp as markets priced a December hike. The 2-year barely moved and the 10-year finished up half a basis point. A Fed that is tightening into sticky inflation is flattening the curve from the front, while long bonds are bought as insurance.",
 note:"Changes 30 Oct to 27 Nov.",src:"miyano"};

/* ===== Fed & rates ===== */
const FED = {range:"3.75–4.00%",text:"Federal funds target range. The Fed hiked in September and held on 28 October with two dissents in favour of another increase. Effective rate about 3.88%.",
 next:"Wednesday 9 December, 14:00 ET",nextISO:"2026-12-09T19:00:00Z",nextNote:"Meeting 8–9 December. New projections with the statement; Chair Kevin Warsh speaks at 14:30.",
 odds:[["Hold at 3.75–4.00%",0],["+25 bp to 4.00–4.25%",87],["+50 bp to 4.25–4.50%",13]],
 oddsNote:"Midpoint of reported ranges (25 bp: 85–89%; 50 bp: 11–15%).",src:"fed"};
const SPREADS = [["10Y − 2Y","+22 bp"],["10Y − 3M","+67 bp"],["10Y real","2.78%"],["Breakeven (10Y)","2.16%"]];

/* ===== Recession watch ===== */
const RW = [["Curve 10Y−3M","+67 bp","Positive: no inversion","up"],["Sahm rule","~0.0–0.1 pp","Trigger is 0.5 pp","up"],["Initial claims","189k","Lowest since mid-Oct","up"],["Credit spreads","Not recorded","See below","mute"]];

/* ===== Recession watch text (each section's paragraph; plain text) ===== */
const RW_TEXT = {
 curve:"An inverted curve (3-month above 10-year) has come before most US recessions, typically by 6 to 18 months. On 27 November the 10Y−3M spread was +67 bp and 10Y−2Y +22 bp: upward sloping.", curveSrc:"street",
 sahm:"The rule triggers when the three-month average unemployment rate rises 0.5 points above its low of the previous year. Unemployment has stayed in a narrow 4.1–4.2% band (4.1% in October), so the indicator sits near zero.", sahmVal:0.07, sahmSrc:"bls",
 claims:"Initial claims fell to 189,000 in the week to 21 November, below the 200,000 expected and the lowest since mid-October; continuing claims fell to 1.697 million. Sustained readings above about 300,000 have accompanied past recessions.", claimsSrc:"claims",
 credit:"The Baa corporate spread and the Chicago Fed's financial conditions index are not on the record for this snapshot. With real yields near 2.8% and the dollar at a 22-month high, conditions have tightened through rates and currency rather than through credit so far."};

/* ===== World economy table: [economy, policy rate, inflation, unemployment] ===== */
const WORLD_ECON = [["United States","3.75–4.00%","Core PCE 3.3% (Oct)","4.1% (Oct)"],["United Kingdom","4.00%","CPI 3.6% (Oct)","—"],["Euro area","2.50%","HICP 3.8% (Sep)","—"],["Japan","1.25%","Underlying at 2% target","—"],["India","—","—","—"]];
const WORLD_ECON_SRC = ["bls","boe","kpmg","mitrade"];

/* ===== Bitcoin log: notable recorded prices [date, price, what happened], oldest first ===== */
const BTC_LOG = [["10 Nov","$74,600","Ahead of US consumer prices"],["14 Nov","$63,500","Breaks lower"],["20 Nov","$61,400","Lowest since July"],["21 Nov","$55,100","The trough"],["26 Nov","$60,510","Holds above $60,000 over Thanksgiving"],["30 Nov","$59,404","November ends about 23.5% lower"]];

const EARNINGS_TEXT = "The third-quarter season has finished. The fourth-quarter season opens with the big US banks in mid-January. Dates are confirmed by companies about a month ahead; check each investor-relations page.";
const FX_DEK = "The dollar index rose 2.1% in November to a 22-month high.";
