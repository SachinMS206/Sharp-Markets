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



/* ===== Site settings ===== */
const SITE = {name:"Sharp Markets", email:"sachinmisrasharp727@gmail.com", tagline:"Every market, explained as it moves."};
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
 credit:"The Baa corporate spread and the Chicago Fed's financial conditions index are not yet tracked here. With real yields near 2.8% and the dollar at a 22-month high, conditions have tightened through rates and currency rather than through credit so far."};

/* ===== World economy table: [economy, policy rate, inflation, unemployment] ===== */
const WORLD_ECON = [["United States","3.75–4.00%","Core PCE 3.3% (Oct)","4.1% (Oct)"],["United Kingdom","4.00%","CPI 3.6% (Oct)","—"],["Euro area","2.50%","HICP 3.8% (Sep)","—"],["Japan","1.25%","Underlying at 2% target","—"],["India","—","—","—"]];
const WORLD_ECON_SRC = ["bls","boe","kpmg","mitrade"];

/* ===== Bitcoin log: notable recorded prices [date, price, what happened], oldest first ===== */
const BTC_LOG = [["10 Nov","$74,600","Ahead of US consumer prices"],["14 Nov","$63,500","Breaks lower"],["20 Nov","$61,400","Lowest since July"],["21 Nov","$55,100","The trough"],["26 Nov","$60,510","Holds above $60,000 over Thanksgiving"],["30 Nov","$59,404","November ends about 23.5% lower"]];

const EARNINGS_TEXT = "The third-quarter season has finished. The fourth-quarter season opens with the big US banks in mid-January. Dates are confirmed by companies about a month ahead; check each investor-relations page.";
const FX_DEK = "The dollar index rose 2.1% in November to a 22-month high.";

/* ===== Trade ideas: what I think is mispriced, and why. Each idea is dated at its entry level and tracked against the latest recorded level.
   level(): how to read the current level from the recorded data, in the idea's units. ===== */
const IDEAS = [
 {id:"breakevens",title:"Inflation is underpriced: long US 10-year breakevens",short:"Long 10Y breakeven",dir:"Long",asset:"Rates / inflation",conv:"High",horizon:"3–6 months",date:"30 Nov 2026",
  entry:2.16,target:2.50,stop:1.95,unit:"%",dp:2,pnlUnit:"bp",pnlMult:100,levelKey:"breakeven",
  instrument:"Long 10-year TIPS against short 10-year nominal Treasuries, duration-matched (or long a breakeven ETF pair). Profit if the gap between nominal and real yields widens.",
  oneLine:"The bond market prices 2.16% average inflation for ten years while every recent print runs at 3.3–3.8%.",
  mispriced:"Ten-year breakeven inflation (nominal 4.94% minus real 2.78%) is 2.16%. Headline PCE inflation is 3.8% and core 3.3%, the highest in almost three years, and core has been at or above 3% since March. The market is pricing a fast, clean return to target that the data are not showing.",
  why:["The Fed is hiking because inflation is re-accelerating, not because the economy is overheating. That keeps realised inflation above the breakeven for the next several prints, and TIPS accrue that inflation in their principal.",
       "Energy is pushing headline inflation up across the G10: euro-area inflation is 3.8% and the Bank of England expects UK inflation near 5% by mid-2027. Inflation abroad is not falling either.",
       "Breakevens are cheap insurance: if inflation surprises up, they reprice fast. If it falls, the move is slow because the Fed is already restrictive."],
  catalysts:["November jobs report, 4 December","Fed decision and projections, 9 December","November CPI and PCE prints"],
  risks:["A recession or oil collapse pulls inflation expectations down quickly.","A very hawkish Fed boosts credibility and compresses breakevens even as inflation stays high.","TIPS are less liquid than nominal Treasuries; spreads widen in a sell-off."],
  wrong:"Two consecutive core PCE prints below 0.2% month on month, or the 10-year breakeven closing below 1.95%.",
  sizing:"Size to 1% of capital at risk to the stop: about 21 bp of breakeven move.",
  live:"DGS10",src:["street","miyano","mitrade"]},
 {id:"steepener",title:"Supply isn't priced: 5s30s Treasury curve steepener",short:"5s30s steepener",dir:"Steepener",asset:"Rates / curve",conv:"Medium",horizon:"3–9 months",date:"30 Nov 2026",
  entry:58,target:85,stop:45,unit:" bp",dp:0,pnlUnit:"bp",pnlMult:1,levelKey:"s5s30",
  instrument:"Receive 5-year, pay 30-year in DV01-neutral size (long 5-year notes, short 30-year bonds). Profit if 30-year yields rise relative to 5-year.",
  oneLine:"US debt grew about $2.4tn in a year to $40.8tn, yet the 30-year pays only 58 bp more than the 5-year.",
  mispriced:"The extra yield for lending for 30 years instead of 5 (the 5s30s spread) is 58 bp. With public debt at $40.82tn and rising roughly $2.4tn a year, and the average interest bill climbing, investors are being paid little for absorbing ever more long-dated supply.",
  why:["Hiking cycles flatten the front of the curve (2s10s is only +22 bp), but the 5s30s segment is driven more by term premium, which rises with deficits and inflation uncertainty.",
       "The Treasury's growing interest bill and cash needs mean more coupon issuance; the long end has to clear that supply.",
       "Real yields rose 12 bp in November while nominal 10-year yields round-tripped: investors are already demanding more compensation for duration risk."],
  catalysts:["Quarterly refunding announcement (early February)","Fed projections on 9 December: a higher long-run rate dot","Any fiscal package or debt-ceiling news"],
  risks:["Recession fears: a growth scare rallies the long end and flattens the curve.","A dovish Fed pivot steepens via the 5-year instead, which still helps but changes the risk profile.","Pension and insurer demand for long bonds at year-end."],
  wrong:"5s30s closes below 45 bp, or the Fed signals rate cuts within six months.",
  sizing:"DV01-neutral; risk 13 bp of spread to the stop. Target is 2:1 reward to risk.",
  live:"DGS30",src:["street","treasury"]},
 {id:"gold",title:"Positioning is washed out: long gold",short:"Long gold",dir:"Long",asset:"Commodities",conv:"Medium",horizon:"1–3 months",date:"30 Nov 2026",
  entry:3635.40,target:3950,stop:3420,unit:"",dp:0,pnlUnit:"%",levelKey:"gold",
  instrument:"Long spot gold (or a gold ETF / micro futures). Stop below the 15-month low.",
  oneLine:"Gold fell about 6% in November and speculators' futures positioning is near the bottom of its one-year range.",
  mispriced:"The move down was driven by higher real yields and a stronger dollar, both of which are now well known and largely priced: the December hike is 85–95% priced. Meanwhile speculative futures positioning in gold sits near the 6th percentile of the past year, so the selling has largely happened.",
  why:["When the most-anticipated hike of the year is delivered, the 'sell the rumour, buy the fact' pattern often favours gold, especially if the Fed signals the end of the cycle.",
       "Washed-out positioning means fewer forced sellers and more potential buyers if the trend turns.",
       "Inflation re-accelerating (headline PCE 3.8%) is the classic environment for gold once real-yield pressure peaks."],
  catalysts:["Fed decision, 9 December","Weekly CFTC positioning (every Friday)","A turn lower in the dollar index from its 22-month high"],
  risks:["The Fed signals more hikes into 2027 and real yields push higher.","The dollar keeps rising.","Central-bank buying slows."],
  wrong:"A close below $3,420 (below the 15-month low near $3,426).",
  sizing:"Risk is about 5.9% to the stop, so position at roughly one sixth of normal notional for a 1% capital risk.",
  live:"OANDA:XAUUSD",src:["kitco","miyano","mitrade"]},
 {id:"usdjpy",title:"Two hikes, same gap: USD/JPY call spread",short:"USD/JPY 160/163 call spread",dir:"Long (capped)",asset:"FX",conv:"Medium",horizon:"1 month",date:"30 Nov 2026",
  entry:159.51,target:163,stop:null,unit:"",dp:2,pnlUnit:"%",levelKey:"usdjpy",option:{K1:160,K2:163,T:1/12,vol:10,rd:1.25,rf:3.9},
  instrument:"Buy a one-month USD/JPY 160 call and sell a 163 call. Maximum loss is the premium; maximum gain is the 3-yen width less the premium.",
  oneLine:"Markets expect the BoJ hike on 18 December to rescue the yen, but the Fed hikes nine days earlier and the rate gap stays the same.",
  mispriced:"Overnight swaps price about an 86% chance the Bank of Japan hikes to 1.50% on 18 December, and many expect that to support the yen. But the Fed is about 95% priced to hike on 9 December: if both move 25 bp, the interest-rate gap that drives the carry trade is unchanged. Speculators are already heavily long the yen in futures, so the crowded side is the yen.",
  why:["Carry still pays: holding dollars against yen earns roughly 2.5 percentage points a year in rate difference.",
       "A 'dovish hike' from the BoJ (hike, but signal a long pause) is the more likely shape given Japan's Q3 GDP contraction, and that would weaken the yen.",
       "Japan's intervention line near 160 caps the upside, which is exactly why a call spread, not an outright long, is the right structure: it sells the part of the move intervention would take away."],
  catalysts:["Fed decision, 9 December","BoJ decision and guidance, 18 December","Japan Ministry of Finance comments on intervention"],
  risks:["Actual intervention: Tokyo sells dollars and USD/JPY drops several yen in minutes.","A hawkish BoJ that signals more hikes.","A US growth scare that pulls US yields down sharply."],
  wrong:"The BoJ signals consecutive hikes into early 2027, or Japan intervenes and USD/JPY closes below 155.",
  sizing:"Premium at risk only; size so the full premium is about 0.5% of capital.",
  live:"FX:USDJPY",src:["miyano","cbcal"]},
 {id:"basis",title:"Fear without capitulation: bitcoin cash-and-carry",short:"BTC basis carry",dir:"Market-neutral",asset:"Crypto",conv:"Medium",horizon:"Ongoing, reviewed weekly",date:"30 Nov 2026",
  entry:11.0,target:null,stop:4,unit:"% a year",dp:1,pnlUnit:"",levelKey:"funding",
  instrument:"Buy spot bitcoin and short the same amount of the bitcoin perpetual future. Collect the funding that leveraged longs pay, with no net exposure to the price.",
  oneLine:"Sentiment is at 'Extreme Fear' (19/100) after a 23% fall, yet leveraged longs still pay about 11% a year to stay in.",
  mispriced:"Funding on bitcoin perpetuals is about +11% annualised while one-month Treasury bills yield around 4%. In a market at 'Extreme Fear' after its worst month of the year, leveraged traders are still paying a large premium to be long. That premium is the mispricing: a hedged position earns it without taking a view on price.",
  why:["The trade is delta-neutral: if bitcoin falls, the short perpetual gains what the spot loses.",
       "Persistent positive funding in a falling market means leverage has not been flushed out, a sign the premium may last until there is a proper capitulation.",
       "At 11% against about 4% for cash, the excess return is around 7 percentage points a year before costs."],
  catalysts:["Funding rate (live on this page)","Open interest falling sharply (a leverage flush)","ETF flows"],
  risks:["Funding turns negative and the trade starts to cost money.","Exchange or counterparty failure on the derivatives leg.","A sharp rally forces margin calls on the short leg; keep it well collateralised."],
  wrong:"Seven-day average funding below 4% a year, at which point cash pays the same with less risk.",
  sizing:"Capital-intensive but low-volatility; keep the short leg at no more than 2x leverage.",
  live:"funding",src:["pillows","fortune"]}
];

/* ===== Deep dives: long-form research. Each section is [heading, paragraph]. ===== */
const DEEP = [
 {id:"inflation",t:"Inflation is re-accelerating, and the bond market is not pricing it",d:"30 Nov 2026",read:"7 min",tag:"Macro",idea:"breakevens",
  key:[["Headline PCE","3.8%"],["Core PCE","3.3%"],["10Y breakeven","2.16%"],["Fed hike priced","85–95%"]],
  s:[["The data","The Fed's preferred inflation gauge, the personal consumption expenditures price index, rose 3.8% in the year to October. Core PCE, which strips out food and energy, rose 3.3%, up from 3.1% in September, above the 3.2% forecast and the highest in almost three years. Both rose 0.3% on the month. Core PCE has been at or above 3% every month since March."],
     ["A strange divergence","Normally the consumer price index runs above PCE. In 2026 it has not: core CPI was 2.6% in September while core PCE was 3.1%. The gap comes from what each measure covers and weights, including health care and financial services that PCE counts and CPI largely does not. October CPI could not publish a year-on-year rate because the 2025 government shutdown left October 2025 prices missing, so PCE is the cleaner read right now."],
     ["What the market prices","The ten-year breakeven, the inflation rate at which nominal and inflation-protected Treasuries return the same, is about 2.16% (4.94% nominal minus 2.78% real). That implies inflation averaging just over 2% for a decade, starting from a 3.3–3.8% run rate. Either the market expects a sharp disinflation, or it trusts the Fed to deliver one."],
     ["Why the Fed is hiking","The FOMC raised rates in September, held in October with two dissents for another hike, and is 85–95% priced to hike again on 9 December. It is not hiking into a boom: payrolls are slowing and unemployment is steady at 4.1%. It is hiking because inflation is moving the wrong way."],
     ["The international picture","This is not just American. Euro-area inflation is 3.8%, driven by energy, and the Bank of England raised rates in November and expects UK inflation near 5% by mid-2027. The Bank of Japan, with Japanese inflation at 3.5%, is set to hike for the third time this year."],
     ["What to watch","The November jobs report on 4 December, the Fed's new projections on 9 December, and whether core PCE monthly prints stay at 0.3%. Three more prints like October's would make a 2.16% breakeven very hard to defend."]]},
 {id:"yen",t:"Fed versus BoJ: why two hikes will not rescue the yen",d:"30 Nov 2026",read:"6 min",tag:"FX",idea:"usdjpy",
  key:[["USD/JPY","159.5–159.7"],["BoJ hike odds","~86%"],["Fed hike odds","85–95%"],["Japan CPI (Oct)","3.5%"]],
  s:[["The setup","USD/JPY is pressing against 160, the level where Tokyo has intervened before. Japanese inflation hit 3.5% in October, the highest in about three years, and Governor Ueda's comments pushed overnight-swap odds of a 25 bp hike on 18 December to about 86%. A Reuters poll found 61 of 71 economists expecting the policy rate to reach 1.50%."],
     ["The problem","The Fed decides nine days earlier and is also expected to hike 25 bp. If both move, the gap between US and Japanese rates, which is what makes borrowing yen to buy dollars profitable, does not narrow. Analysts at Commerzbank argue that expected Fed tightening has neutralised the currency effect of BoJ hikes."],
     ["Growth limits the BoJ","Japan's economy contracted in the third quarter. That makes a 'dovish hike' likely: the BoJ raises rates but signals a long pause. For the yen, guidance matters more than the hike itself."],
     ["The intervention ceiling","Japan has spent heavily defending the yen this year, and intervention risk near 160 is why many strategists say chasing USD/JPY higher is unattractive. That is the case for a capped structure: a call spread profits from a grind higher but does not pay for the part of the move intervention would take back."],
     ["What would change the view","A hawkish BoJ that signals consecutive hikes into 2027, or a US growth scare that pulls Treasury yields sharply lower, would narrow the rate gap and support the yen."]]},
 {id:"nvidia",t:"The Nvidia shock: eleven days that moved the whole market",d:"30 Nov 2026",read:"5 min",tag:"Equities",idea:null,
  key:[["Fall before return","about 33%"],["Day of return","+31%"],["Nasdaq that day","+6.5%"],["Nasdaq, November","−3.8%"]],
  s:[["What happened","Nvidia's chief executive, Jensen Huang, resigned on 13 November amid investigations into his personal conduct. Over the following days the stock fell about 33% from its level before the news broke. On 23 November the board unanimously reinstated him as president, chief executive and director, saying it had received input from senior levels of the US government. Investigations are continuing."],
     ["The market reaction","Nvidia closed up about 31% on the day of his return, its third-best day on record, adding close to $1 trillion of market value. The Nasdaq rose about 6.5% and the Dow more than 1,400 points. One company's governance had moved the entire index."],
     ["Why one stock can do this","Nvidia is one of the largest companies in the S&P 500 and the Nasdaq, and the AI build-out it supplies underpins the earnings outlook for much of big tech. When the market priced a key-person discount into Nvidia, it repriced the whole AI complex with it. That concentration is the main structural risk in US equities."],
     ["What it means now","The return removed the immediate leadership risk but not the investigations, so some discount may linger. The broader lesson for risk management: index exposure is now heavily single-name exposure, and diversification by holding 'the market' is weaker than it looks."]]},
 {id:"ipo",t:"Record supply: what Anthropic's IPO tells us about AI valuations",d:"30 Nov 2026",read:"5 min",tag:"Equities",idea:null,
  key:[["Raised","$81.3bn"],["IPO price","$83"],["First-day close","$97.17"],["Opening trade","$111.50"]],
  s:[["The deal","Anthropic priced its IPO at $83 a share on 18 November, selling 980 million shares and raising $81.3bn, the largest IPO on record, ahead of SpaceX's $75bn earlier this year. Bloomberg reported the book was about six times oversubscribed."],
     ["The first week","The shares opened at $111.50, valuing the company at roughly $2 trillion, then faded to close the first day at $97.17, up 17%. Within three trading days the stock had slipped below its IPO price as a wider tech sell-off hit AI valuations, before rebounding on 30 November on revenue forecasts and index inclusion."],
     ["Why supply matters","A record $81bn of new stock, alongside SpaceX's listing, has to be bought by someone. Large issuance soaks up money that would otherwise go into existing shares, which is one reason AI-related stocks struggled during November even before the Nvidia news."],
     ["Index inclusion","Inclusion in major indices such as MSCI's forces passive funds to buy, which can support the shares around the inclusion date. Watch for the opposite effect afterwards, when that forced demand is gone."],
     ["The takeaway","Investor appetite for AI is still strong enough to absorb record deals, but the fade from the opening price shows that valuations, not access, are now the constraint."]]},
 {id:"crypto",t:"Crypto: fear without capitulation",d:"30 Nov 2026",read:"5 min",tag:"Crypto",idea:"basis",
  key:[["Bitcoin, November","about −23.5%"],["Weekly losses","8 in a row"],["Fear & greed","19"],["BTC funding","about +11%/yr"]],
  s:[["The fall","Bitcoin fell from about $77,600 at the start of November to around $59,400, its worst month of 2026, after eight consecutive weekly losses, one short of the 2022 record. Ether fell about 25% to roughly $1,656. The low came on 21 November near $55,100."],
     ["The mood","The crypto fear and greed index is at 19, 'Extreme Fear'. In past cycles, readings this low have often come near local lows, but they are a description of mood, not a timing signal."],
     ["The tell","What has not happened is a leverage flush. Funding on bitcoin perpetual futures is still about +11% a year: traders are paying to stay long. In a true capitulation, funding usually turns negative as leveraged longs are liquidated. That leaves room for one more washout, and it also creates a carry opportunity (see the trade idea)."],
     ["Macro links","A stronger dollar and higher real yields have weighed on every asset that pays no income, crypto included. A turn in either would matter more for bitcoin than any crypto-specific news."],
     ["What to watch","Funding and open interest (live on the Signals desk), ETF flows, and whether bitcoin can hold the $55,000 area on any retest."]]}
];

Object.assign(SOURCES,{
 treasury:["US Treasury Fiscal Data, debt to the penny","https://fiscaldata.treasury.gov/datasets/debt-to-the-penny/"],
 pce:["CNBC, PCE inflation report, October 2026","https://www.cnbc.com/2026/11/25/pce-inflation-report-october-2026.html"],
 pce2:["Advisor Perspectives, core PCE 3.3% in October","https://www.advisorperspectives.com/dshort/updates/2026/11/25/inflation-pce-price-index-october-2026"],
 boj:["Admiral Markets, BoJ decision preview, 18 Dec 2026","https://admiralmarkets.com/analytics/traders-blog/boj-rate-decision-december-2026-preview"],
 yen:["FXStreet, why the yen is still weakening","https://www.fxstreet.com/news/bank-of-japan-set-to-hike-in-december-why-the-japanese-yen-is-still-weakening-anyway-202611131247"],
 nvda:["Nvidia 8-K: board reinstates Jensen Huang","https://www.sec.gov/Archives/edgar/data/0001045810/000104581026000090/nov23pressrelease.htm"],
 nvda2:["CNBC, Nvidia stock after Huang's reinstatement","https://www.cnbc.com/2026/11/23/nvidia-jensen-huang-ceo.html"],
 ant:["CNN, Anthropic's first day of trading","https://www.cnn.com/2026/11/19/business/live-news/anthropic-ipo"],
 ant2:["Yahoo Finance, Anthropic IPO explainer","https://finance.yahoo.com/markets/stocks/articles/everything-know-anthropic-ipo-135233230.html"]});
DEEP.forEach(d=>d.src={inflation:["pce","pce2","street","boe"],yen:["boj","yen","miyano"],nvidia:["nvda","nvda2","cnbc"],ipo:["ant","ant2"],crypto:["pillows","fortune","toobit"]}[d.id]);
IDEAS.find(x=>x.id==="steepener").src=["street","treasury"];IDEAS.find(x=>x.id==="breakevens").src=["street","pce","boe"];IDEAS.find(x=>x.id==="usdjpy").src=["miyano","boj","yen"];
