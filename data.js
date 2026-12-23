/* ===== On-the-record snapshot: close of Tuesday 22 December 2026 (New York). Rewritten each weekday morning. ===== */
const ASOF = "Tuesday 22 December 2026, after the New York close";
const ASOF_SHORT = "22 Dec 2026";

/* Instruments. day/mon are % changes (mon = month to date, MONTH_LABEL); null = not recorded. A date in brackets in a name means that value is older than ASOF. src keys refer to SOURCES */
const INST = [
 {id:"spx",name:"S&P 500",cls:"Equities",last:7318.07,day:-0.42,mon:-0.36,dp:2,src:"xin23dec",note:"Ended a four-day winning run on 22 December as chip stocks fell on US export curbs; up about 6.9% in 2026."},
 {id:"ccmp",name:"Nasdaq Composite",cls:"Equities",last:24745.98,day:-1.08,mon:1.09,dp:2,src:"xin23dec",note:"Fell 1.08% on 22 December as Nvidia lost 4.6% after a credit-rating downgrade; up about 6.5% in 2026."},
 {id:"indu",name:"Dow Jones Industrial",cls:"Equities",last:49781.23,day:-0.04,mon:-2.05,dp:2,src:"xin23dec"},
 {id:"ndx",name:"Nasdaq-100",cls:"Equities",last:27528.26,day:-1.33,mon:null,dp:2,src:"mit23dec"},
 {id:"sox",name:"Philadelphia Semis",cls:"Equities",last:9662.63,day:-4.57,mon:2.37,dp:2,src:"ceo22dec",note:"Fell 4.57% on 22 December on the China chip-export bill; about 34% below its June high but up about 36% in 2026."},
 {id:"vix",name:"VIX",cls:"Equities",last:17.35,day:null,mon:null,dp:2,src:"ceo22dec"},
 {id:"sensex",name:"BSE Sensex",cls:"Equities",last:82806.55,day:-0.57,mon:-2.6,dp:0,src:"univ22dec"},
 {id:"nifty",name:"Nifty 50",cls:"Equities",last:25446.3,day:-0.45,mon:-2.69,dp:2,src:"univ22dec",note:"Down about 2.7% in December after November's record foreign buying; the RBI raised rates by 50 bp on 4 December."},
 {id:"nikkei",name:"Nikkei 225",cls:"Equities",last:61013.6,day:-0.69,mon:1.57,dp:2,src:"xin22dec",note:"Price-weighted, so a few AI-chip names dominate; record close 72,366 in June."},
 {id:"topix",name:"Topix",cls:"Equities",last:3921.51,day:0.3,mon:1.1,dp:2,src:"xin22dec"},
 {id:"stoxx",name:"STOXX Europe 600",cls:"Equities",last:650.54,day:0.53,mon:1.03,dp:2,src:"mlq22dec",note:"A fourth straight gain on 22 December."},
 {id:"dax",name:"DAX",cls:"Equities",last:25951.22,day:0.64,mon:2.28,dp:2,src:"adhoc22dec"},
 {id:"cac",name:"CAC 40",cls:"Equities",last:8266.13,day:0.54,mon:1.42,dp:2,src:"adhoc22dec"},
 {id:"rut",name:"Russell 2000",cls:"Equities",last:2676.87,day:-0.7,mon:null,dp:2,src:"ceo22dec"},
 {id:"us2y",name:"US 2-year",cls:"Rates",last:4.85,unit:"%",day:null,mon:null,dp:2,src:"ceo22dec"},
 {id:"us10y",name:"US 10-year",cls:"Rates",last:5.02,unit:"%",day:null,mon:null,bp:true,dp:2,src:"ceo22dec",note:"Back above 5% since 21 December for the first time since 9 December."},
 {id:"us30y",name:"US 30-year",cls:"Rates",last:5.41,unit:"%",day:null,mon:null,dp:2,src:"ceo22dec"},
 {id:"uk10y",name:"UK 10-year gilt",cls:"Rates",last:5.03,unit:"%",day:null,mon:null,dp:2,src:"tegilt"},
 {id:"hy",name:"US high-yield spread (21 Dec)",cls:"Credit",last:3.57,unit:"%",day:null,mon:null,dp:2,src:"fredpipe",note:"Narrower than the 3.77% of 26 November, the widest since May 2025."},
 {id:"ig",name:"US investment-grade spread (21 Dec)",cls:"Credit",last:0.96,unit:"%",day:null,mon:null,dp:2,src:"fredpipe"},
 {id:"tips10",name:"US 10-year real (TIPS) (21 Dec)",cls:"Rates",last:2.87,unit:"%",day:null,mon:null,bp:true,dp:2,src:"fredpipe"},
 {id:"dxy",name:"Dollar index",cls:"FX",last:106.13,day:-0.03,mon:null,dp:2,src:"rio22dec",note:"Just below the 21-month high set the week before."},
 {id:"eurusd",name:"EUR/USD (18 Dec)",cls:"FX",last:1.0693,day:null,mon:null,dp:4,src:"fredpipe"},
 {id:"usdjpy",name:"USD/JPY (18 Dec)",cls:"FX",last:161.67,day:null,mon:null,dp:2,src:"fredpipe"},
 {id:"usdinr",name:"USD/INR (18 Dec)",cls:"FX",last:92.31,day:null,mon:null,dp:2,src:"fredpipe"},
 {id:"gbpusd",name:"GBP/USD (18 Dec)",cls:"FX",last:1.2787,day:null,mon:null,dp:4,src:"fredpipe"},
 {id:"gold",name:"Gold, spot",cls:"Commodities",last:3606.28,day:-0.5,mon:-0.8,dp:2,unit:"$",src:"rio22dec",note:"Near a three-week low as Treasury yields rose back above 5%; about $3,589 in Asian trade on 23 December."},
 {id:"silver",name:"Silver",cls:"Commodities",last:42.16,day:-0.3,mon:null,dp:2,unit:"$",src:"rio22dec"},
 {id:"copper",name:"Copper, LME 3-month",cls:"Commodities",last:12039,day:null,mon:-1.2,dp:0,unit:"$",src:"admcu22dec",note:"Traded about $11,900–12,040 on 22 December; the November low was $11,571."},
 {id:"brent",name:"Brent crude",cls:"Commodities",last:93.9,day:3.63,mon:3.64,dp:2,unit:"$",src:"nation23dec",note:"Jumped 3.6% on 22 December after attacks on tankers in the Gulf; it was $83.33 on 15 December."},
 {id:"wti",name:"WTI crude",cls:"Commodities",last:84.34,day:3.27,mon:2.22,dp:2,unit:"$",src:"nation23dec"},
 {id:"btc",name:"Bitcoin",cls:"Crypto",last:47096.51,day:-1.83,mon:null,dp:0,unit:"$",src:"fredpipe",note:"Fell to about $40,800 on 5 December after a leverage flush; Coinbase price, updated by the data pipeline."},
 {id:"eth",name:"Ether",cls:"Crypto",last:1518.6,day:-1.7,mon:null,dp:2,unit:"$",src:"fredpipe"},
 {id:"sol",name:"Solana",cls:"Crypto",last:58.58,day:-2.9,mon:null,dp:2,unit:"$",src:"fredpipe"},
 {id:"xrp",name:"XRP",cls:"Crypto",last:0.7633,day:-1.98,mon:null,dp:3,unit:"$",src:"fredpipe"},
 {id:"bnb",name:"BNB",cls:"Crypto",last:450.91,day:2.25,mon:null,dp:0,unit:"$",src:"fredpipe"}
];

const SOURCES = {
 reuterscb:["Reuters, where G10 central banks stand, 5 Nov 2026","https://kfgo.com/?p=1372293"],
 rba:["RBA, Statement on Monetary Policy, November 2026","https://www.rba.gov.au/publications/smp/2026/nov/overview.html"],
 cba:["CommBank, RBA pause likely after November's split vote","https://www.commbank.com.au/articles/newsroom/2026/11/rba-rate-pause-split-vote-december-2026.html"],
 boc:["Bank of Canada, rate raised to 2.5%, 28 Oct 2026","https://www.bankofcanada.ca/2026/10/fad-press-release-2026-10-28/"],
 rbnz:["The Spinoff, RBNZ's surprise OCR hold, 29 Oct 2026","https://thespinoff.co.nz/politics/29-10-2026/reserve-banks-surprise-ocr-hold-economists-flabbergasted-borrowers-relieved-savers-stuck"],
 rbnzcal:["RBNZ, events calendar","https://www.rbnz.govt.nz/en"],
 norges:["Norges Bank, rate decision November 2026","https://www.norges-bank.no/en/topics/monetary-policy/Monetary-policy-meetings/2026/november-2026/"],
 riks:["Sveriges Riksbank, policy rate 2.00%","https://www.riksbank.se/en-gb/press-and-published/notices-and-press-releases/debate-articles/"],
 snb:["SNB, September 2026 assessment: summary of discussion","https://www.snb.ch/en/publications/communication/summaries/zus_20261022"],
 snbcal:["MNI, SNB meeting 10 Dec 2026","https://www.mnimarkets.com/events/110675-X"],
 rbi:["RBI, MPC resolution, 5–7 Oct 2026","https://rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=24511"],
 paisa:["5paisa, RBI MPC October 2026 decision","https://www.5paisa.com/blog/rbi-mpc-meeting-schedule"],
 rbi2:["Moneylife, RBI raises repo rate to 5.50%, 7 Oct 2026","https://www.moneylife.in/article/repo-rate-raised-to-550-percentage-by-rbi-amid-challenging-global-uncertainty-inflation/81869.html"],
 nifty:["Khan List, Nifty reclaims 26,000 on record FPI inflows, 30 Nov 2026","https://khanlist.com/story/nifty-reclaims-26000-erases-2026-losses-as-record-fpi-263b6241"],
 stoxx:["BigGo Finance, European close, 30 Nov 2026","https://finance.biggo.com/news/c372f25b-1f44-43d7-a1bb-624a047d23c0"],
 rut:["Day Trading Toolkit, weekly market insights, 30 Nov 2026","https://daytradingtoolkit.com/market-insights/weekly-market-insights-november-30-december-4-2026"],
 gilt:["Trading Economics, UK 10-year gilt yield","https://tradingeconomics.com/united-kingdom/government-bond-yield"],
 hy:["FRED, ICE BofA US High Yield OAS (BAMLH0A0HYM2)","https://fred.stlouisfed.org/series/BAMLH0A0HYM2"],
 hy2:["FOMC Alerts, high-yield spreads widest since May 2025, 30 Nov 2026","https://fattail.ai/hy-spreads-377-widest-since-may-dec-9/"],
 tvq:["TradingView quote, 30 Nov 2026, late evening UK time","https://www.tradingview.com/symbols/GBPUSD/"],
 copper:["SMM, copper weekly review, 27 Nov 2026","https://news.metal.com/newscontent/YCSFCIPIPSGETYL2P6NIAUS7JQBERUBZSMV2K3Q-copper-prices-bottomed-out-with-imported-supply-driving-inventory-buildup-and-spot-premium-recovery-smm-macro-weekly-review"],
 copper2:["Discovery Alert, copper rebound: sentiment or demand?, 28 Nov 2026","https://discoveryalert.com/analysis/copper-price-rebound-demand-recovery-november-2026/"],
 oil:["FX Broker Trust, financial breakfast, 1 Dec 2026","https://www.fxbrokertrust.com/insights/financial-breakfast-1-december-ratehike-bets-weigh-on-gold-oil-posts-first-monthly-drop-since-june"],
 eia:["EIA, Short-Term Energy Outlook, global oil","https://www.eia.gov/outlooks/steo/report/global_oil.php"],
 opec:["Discovery Alert, OPEC+ holds December output as Brent hits $117.64","https://discoveryalert.com/news/opec-december-output-brent-hormuz-risk-november-2026/"],
 sectors:["investingLive, November sector performance, 30 Nov 2026","https://investinglive.com/stocks/us-stocks-november-was-brutal-for-tech-less-so-for-the-rest-of-wall-street/"],
 sectorsytd:["Chartrow, S&P 500 sector performance YTD, 25 Nov 2026","https://chartrow.com/sp500/sector-performance"],
 ccc:["Korea Invest Insights, high yield crossed 350bp, 24 Nov 2026","https://koreainvestinsights.substack.com/p/high-yield-crossed-350bp-the-damage"],
 alloc:["The Allocation Note, 29 Nov 2026","https://parallaxresearch.substack.com/p/equities-rebounded-while-credit-spreads"],
 citi:["Benzinga, Citi on crowded small-cap shorts, 28 Nov 2026","https://www.benzinga.com/news/26/11/63689187/citi-says-small-cap-bears-are-profitable-thats-exactly-when-squeezes-happen"],
 smallrate:["Rallies, small caps lose their edge as rate pressures build","https://rallies.ai/news/small-caps-lose-their-edge-as-rate-pressures-build-fc7e0319cef5c845"],
 fpi:["Business Today, record FII buying and rupee recovery, 30 Nov 2026","https://www.businesstoday.in/markets/stocks/story/fii-record-buying-rupee-recovery-cooling-oil-has-india-finally-turned-the-corner-570300-2026-11-30"],
 fpi2:["News Orbiter, record ₹1.54 lakh crore FPI inflow, Nov 2026","https://www.newsorbiter.com/foreign-investors-pour-record-154-lakh-crore-indian-equities-november-2026/"],
 nkyfall:["BBN Times, Nikkei falls as chip stocks plunge while Topix rises","https://www.bbntimes.com/companies/nikkei-225-falls-to-61-077-90-as-advantest-and-tokyo-electron-plunge-while-topix-rises"],
 nky2:["BBN Times, Nikkei rises as Kioxia and SoftBank rebound, 26 Nov 2026","https://www.bbntimes.com/financial/nikkei-225-rises-0-86-to-57-499-16-as-kioxia-soars-12-6-on-nvidia-tie-up-and-softbank-rebounds"],
 ecb:["CEO Economy, European stocks and ECB hike expectations","https://ceoeconomy.com/article/european-stocks-rebound-week-stoxx-600-dax-ftse-ecb-hike"],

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
 fox:["Fox Business, stocks 30 Nov 2026","https://www.foxbusiness.com/markets/stocks-11-30-2026"],
 piq:["PiQ / Reuters, Asian stocks mixed as Treasury yields rise, 1 Dec 2026","https://piqmarkets.com/story/asian-stocks-mixed-as-treasury-yields-rise-and-dollar-holds-near-20-month-high"],
 reutersasia:["Reuters via Business Standard, Asian stocks pause, dollar supported, 1 Dec 2026","https://www.business-standard.com/amp/markets/news/asian-stocks-pause-dollar-supported-as-ai-and-us-fed-risks-in-focus-126120100098_1.html"],
 finscans:["FinScans, Asian stocks mixed as Kospi gains, 1 Dec 2026","https://finscans.com/news/2026/12/01/asian-stocks-mixed-as-kospi-gains-2-and-china-manufacturing"],
 saxo1dec:["Saxo, Asia market quick take, 1 Dec 2026","https://www.home.saxo/en-sg/content/articles/macro/asia-market-quick-take-1-december-2026-01122026"],
 invcal:["Investing.com, manufacturing PMI, ISM and JOLTS due Tuesday, 30 Nov 2026","https://uk.investing.com/news/stock-market-news/manufacturing-pmi-ism-data-and-jolts-job-openings-due-tuesday-93CH-5009296"],
 fxco:["FX.co, EUR/USD week preview: ISM, euro-area CPI and payrolls, 30 Nov 2026","https://www.fx.co/en/analysis/465113"],
 admiral:["Admirals, week ahead 30 Nov to 4 Dec 2026","https://admiralmarkets.com/analytics/traders-blog/week-ahead-30-november-4-december-2026"],
 traderfactor:["TraderFactor, dollar steadies as ISM, JOLTS and euro-area inflation take focus, 1 Dec 2026","https://traderfactor.com/dollar-steadies-ism-jolts-europe-inflation-focus/"],
 reuters2dec:["Reuters via Global Banking & Finance, Asian stocks bounce while dollar climbs on hawkish Fed bets, 2 Dec 2026","https://www.globalbankingandfinance.com/asian-stocks-bounce-while-dollar-climbs-hawkish-fed-bets/"],
 reutersfx2dec:["Reuters via Global Banking & Finance, dollar holds near 21-month high as yen faces intervention risk, 2 Dec 2026","https://www.globalbankingandfinance.com/dollar-holds-near-21-month-high-yen-faces-rising/"],
 piq2dec:["PiQ / Reuters, Asian stocks rise, dollar near 21-month high on Fed rate bets, 2 Dec 2026","https://piqmarkets.com/story/asian-stocks-rise-dollar-near-21-month-high-on-fed-rate-bets"],
 fxempire2dec:["FXEmpire, Brent eyes $96.51 as Hormuz mines lift oil, 2 Dec 2026","https://www.fxempire.com/forecasts/article/natural-gas-and-oil-forecast-brent-eyes-96-51-as-hormuz-mines-lift-oil-1649034"],
 fool1dec:["Motley Fool, stock market today, 1 Dec 2026","https://www.fool.com/coverage/stock-market-today/2026/12/01/stock-market-today-dec-1-stocks-roar-back-after-a-brutal-november-is-wall-street-setting-up-for-a-december-rally/"],
 longbridge2dec:["Longbridge, Nikkei closes morning session at 61,357, 2 Dec 2026","https://longbridge.com/en/news/307426389"],
 brecorder2dec:["Reuters via Business Recorder, Indian shares set for a muted start, 2 Dec 2026","https://www.brecorder.com/news/40451701/indian-shares-set-for-a-muted-start-as-higher-crude-us-yields-weigh"],
 actionforex2dec:["ActionForex, economic data calendar, 2 Dec 2026","https://www.actionforex.com/economic-calendar/662321-eco-data-12-2-26/"],
 finscans1dec:["FinScans, euro-area inflation cools to 3.7% in November, 1 Dec 2026","https://finscans.com/news/2026/12/01/eurusd-rallies-to-10923-as-eurozone-inflation-cools-to-37"],
 sguardian2dec:["Sunday Guardian, bitcoin price today, 2 Dec 2026","https://sundayguardianlive.com/business/bitcoin-price-today-december-2-2026-btc-trades-at-60147-check-latest-bitcoin-price-in-india-in-inr-market-trends-price-snapshot-updates-330646/"],
 ap3dec:["AP via KIRO 7, Asian stocks are mixed as the Nvidia inquiry widens in the US, 3 Dec 2026","https://www.kiro7.com/news/business/asian-stocks-are/VCTBEGWUXI4AHE74XYPTAW6UI4/"],
 binance3dec:["Binance Square, Asia midday moves: Kospi jumps 3.1%, Nikkei gains 1.8%, 3 Dec 2026","https://www.binance.com/en/square/post/12-03-2026-asia-midday-moves-kospi-jumps-3-1-nikkei-gains-1-8-on-chip-buying-hang-seng-slips-394777024842028"],
 yahooidx2dec:["AP via Yahoo Finance, how major US stock indexes fared, 2 Dec 2026","https://finance.yahoo.com/markets/world-indices/articles/major-us-stock-indexes-fared-212554240.html"],
 journalarta2dec:["JournalArta, S&P 500 closes at 7,401 as five-session range holds, 2 Dec 2026","https://journalarta.com/en/2026/12/03/sp-500-closes-at-7401-as-five-session-range-holds/"],
 angelone3dec:["Angel One, crude extends three-day rally on US-Iran clashes near Hormuz, 3 Dec 2026","https://www.angelone.in/news/commodities/crude-oil-prices-extend-three-day-rally-as-us-iran-clashes-raise-strait-of-hormuz-supply-concerns-december-3-2026"],
 mitrade3dec:["Mitrade, gold rebounds after ADP miss, 3 Dec 2026","https://www.mitrade.com/insights/commodity-analysis/gold/gold-rebounds-adp-miss-hawkish-fed"],
 piqfx3dec:["PiQ Markets, dollar hits 21-month high; yen touches 160.90, 3 Dec 2026","https://piqmarkets.com/story/dollar-hits-21-month-high-yen-touches-160-90-per-dollar"],
 traderfactor3dec:["TraderFactor, gold rebounds as dollar holds firm, ISM services and payrolls in focus, 3 Dec 2026","https://traderfactor.com/dollar-holds-firm-ism-services-and-nfp-in-focus/"],
 riotimes2dec:["Rio Times, global economy briefing, 2 Dec 2026","https://www.riotimesonline.com/global-economy-briefing-december-2-2026/"],
 star7dec:["Reuters via The Star, Asia shares edge down, with wary eye on Nvidia, 7 Dec 2026","https://www.thestar.com.my/business/business-news/2026/12/07/asia-shares-edge-down-with-wary-eye-on-nvidia"],
 piq7dec:["PiQ Markets, Asian shares edge lower as Nvidia filing deadline and Fed meeting loom, 7 Dec 2026","https://piqmarkets.com/story/asian-shares-edge-lower-as-nvidia-filing-deadline-and-fed-meeting-loom"],
 biggo7dec:["BigGo Finance, Asian stocks waver as Nvidia crisis tests AI trade ahead of Fed decision, 7 Dec 2026","https://finance.biggo.com/news/f03fa787-f961-45e8-b202-92010b65ac4b"],
 lanacion4dec:["AP via La Nación, how major US stock indexes fared Friday, 4 Dec 2026","https://www.lanacion.com.ar/usa/how-major-us-stock-indexes-fared-friday-1242026-nid04122026/"],
 adn4dec:["AP via Anchorage Daily News, Nvidia and other AI stocks drag down Wall Street, 4 Dec 2026","https://www.adn.com/business-economy/2026/12/04/nvidia-other-ai-stocks-drag-down-wall-street-even-as-most-stocks-rise/"],
 stockanalysis4dec:["StockAnalysis, US economy unexpectedly loses 6,000 jobs in November, 4 Dec 2026","https://stockanalysis.com/news/us-jobs-report-november-2026/"],
 morningstar4dec:["Dow Jones via Morningstar, oil prices extend losses as supply concerns ease, 4 Dec 2026","https://www.morningstar.com/news/dow-jones/20261204932/oil-prices-extend-losses-as-global-supply-concerns-ease"],
 newsquawk7dec:["Newsquawk, Week in Focus 7–11 December 2026, 4 Dec 2026","https://www.newsquawk.com/headlines/week-in-focus-december-7-11th-2026---highlights-include-fomc-us-cpi-rba-rbnz-snb-boc-and-uk-gdp"],
 te7dec:["Trading Economics, week ahead from 7 Dec 2026, 4 Dec 2026","https://tradingeconomics.com/articles/12042026175734.htm"],
 ap8dec:["AP via WSLS, Asian stocks are mixed after Nvidia and other AI stocks drag Wall St lower, 8 Dec 2026","https://www.wsls.com/business/2026/12/08/asian-stocks-are-mixed-after-nvidia-and-other-ai-stocks-drag-wall-st-lower/"],
 saxo8dec:["Saxo, Asia Market Quick Take, 8 Dec 2026","https://www.home.saxo/en-sg/content/articles/macro/asia-market-quick-take-08-december-2026-08122026"],
 foolnvda7dec:["Motley Fool, Stock market today, 7 Dec 2026: Nvidia falls after delayed 10-Q filing","https://www.fool.com/coverage/stock-market-today/2026/12/07/stock-market-today-dec-7-nvidia-falls-after-delayed-10-q-filing-discloses-material-internal-control-weaknesses/"],
 rba8dec:["Reserve Bank of Australia, monetary policy decision, 8 Dec 2026","https://www.rba.gov.au/media-releases/2026/mr-26-33.html"],
 fxbt8dec:["FXBrokerTrust, Dec 8 market wrap: gold eases off two-week high, oil falls over 2%, 8 Dec 2026","https://www.fxbrokertrust.com/insights/dec-8-market-wrap-gold-eases-off-twoweek-high-oil-falls-over-2-ahead-of-fed-hike"],
 mitrade8dec:["Mitrade, Market news today Australia, 8 Dec 2026","https://www.mitrade.com/au/insights/daily-market-outlook/news-today/market-news-today-australia-2026-12-08"],
 ceoeconomy8dec:["CEO Economy, S&P 500 climbs 0.48% to 7,257.08 as Nasdaq gains 0.84%, 8 Dec 2026","https://ceoeconomy.com/article/nyse-market-close-2026-12-08"],
 kuwaittimes9dec:["AFP via Kuwait Times, Asian stocks fall as traders gear up for Fed decision, 9 Dec 2026","https://kuwaittimes.com/article/55242/business/asian-stocks-fall-as-traders-gear-up-for-fed-decision/"],
 fmt9dec:["Reuters via Free Malaysia Today, Asian shares dip on tech losses as Nvidia, Fed uncertainty weigh, 9 Dec 2026","https://www.freemalaysiatoday.com/category/business/2026/12/09/asian-shares-dip-on-tech-losses-as-nvidia-fed-uncertainty-weigh"],
 terbnz9dec:["Trading Economics, New Zealand interest rate news stream (RBNZ hike to 3%), 9 Dec 2026","https://tradingeconomics.com/new-zealand/interest-rate/news/580262"],
 actionforex7dec:["ActionForex, economic calendar 7–11 Dec 2026","https://www.actionforex.com/economic-calendar/663156-summary-12-7-12-11-2/"],
 mitrade9dec:["Mitrade, Market news today Australia: Fed decision and Nvidia filing loom, 9 Dec 2026","https://www.mitrade.com/au/insights/daily-market-outlook/news-today/market-news-today-australia-2026-12-09"],
 vistap9dec:["Vistap Global, S&P 500, Dow and Nasdaq close little changed as the Fed signals more hikes, 9 Dec 2026","https://vistapglobal.com/sp-500-dow-and-nasdaq-close-little-changed-as-the-fed-signals-more-hikes-bitcoin-gold-micron-and-chewy-in-focus-december-9-2026-ant-avgo-chwy-coin-eprx-jpm-modd-mu-nvda-ser-s/"],
 saxo10dec:["Saxo, Asia Market Quick Take, 10 Dec 2026","https://www.home.saxo/en-sg/content/articles/macro/asia-market-quick-take-10-december-2026-10122026"],
 edge10dec:["Edge Consultancy, Asia market wrap, 10 Dec 2026","https://edgeconsultancykw.com/asia-market-wrap-10-december-2026/"],
 hdfc10dec:["HDFC Sky, Sensex and Nifty open flat as IT sell-off meets hawkish Fed, 10 Dec 2026","https://hdfcsky.com/news/bse-nse-sensex-december-10-2026-open-report-sensex-nifty-open-flat-as-it-sell-off-meets-hawkish-fed"],
 mitrade10dec:["Mitrade, Gold whipsaws after Fed rate hike, 10 Dec 2026","https://www.mitrade.com/insights/commodity-analysis/gold/gold-whipsaws-after-fed-rate-hike"],
 newsquawk7to11dec:["Newsquawk, Week in Focus: 7–11 December 2026","https://www.newsquawk.com/headlines/week-in-focus-december-7-11th-2026---highlights-include-fomc-us-cpi-rba-rbnz-snb-boc-and-uk-gdp"],
 saxo14dec:["Saxo, Asia Market Quick Take, 14 Dec 2026","https://www.home.saxo/en-sg/content/articles/macro/asia-market-quick-take--14-december-2026-14122026"],
 ap14dec:["AP via ClickOnDetroit, Asian shares mostly gain after Wall Street halts a global sell-off, 14 Dec 2026","https://www.clickondetroit.com/business/2026/12/14/asian-shares-mostly-gain-after-wall-street-halts-a-global-sell-off/"],
 edge14dec:["Edge Consultancy, Asia market wrap, 14 Dec 2026","https://edgeconsultancykw.com/asia-market-wrap-14-december-2026/"],
 fxbt14to18dec:["FX Broker Trust, Market preview 14–18 Dec: US retail sales and three central bank decisions, 13 Dec 2026","https://www.fxbrokertrust.com/insights/market-preview-dec-1418-us-retail-sales-and-three-central-bank-decisions"],
 tf14dec:["Trader Factor, Market outlook this week: ECB, BoE, BoJ and US PPI, 14 Dec 2026","https://traderfactor.com/market-outlook-this-week-ecb-boe-boj-and-us-ppi/"],
 ap15dec:["AP via WSLS, Asian stocks drop after Wall Street ends lower in a shaky day of trading, 15 Dec 2026","https://www.wsls.com/business/2026/12/15/asian-stocks-drop-after-wall-street-ends-lower-in-a-shaky-day-of-trading/"],
 saxo15dec:["Saxo, Asia Market Quick Take, 15 Dec 2026","https://www.home.saxo/en-hk/content/articles/macro/asia-market-quick-take-15-december-2026-15122026"],
 hdfc15dec:["HDFC Sky, Sensex and Nifty slip in early trade despite India–US trade deal, 15 Dec 2026","https://hdfcsky.com/news/bse-nse-sensex-december-15-2026-open-report-sensex-nifty-slip-in-early-trade-as-weak-global-cues-offset-india-us-trade-deal"],
 atfx15dec:["ATFX, Sterling in focus ahead of UK unemployment, CPI and BoE rate decision, 15 Dec 2026","https://www.atfxcapital.com/en/analysis/market-news/20261215-daily-market-highlight"],
 ceo14dec:["CEO Economy, S&P 500 sinks 1.15% to 6,984.58 as Dow falls 494 points, 14 Dec 2026","https://ceoeconomy.com/article/nyse-market-close-2026-12-14"],
 ap16dec:["AP via News4JAX, Asian stocks are mixed after losses in major technology stocks deepen on Wall St, 16 Dec 2026","https://www.news4jax.com/business/2026/12/16/asian-stocks-are-mixed-after-losses-in-major-technology-stocks-deepen-on-wall-st/"],
 apclose15dec:["AP via Yahoo Finance, How major US stock indexes fared Tuesday 12/15/2026, 15 Dec 2026","https://finance.yahoo.com/markets/world-indices/articles/major-us-stock-indexes-fared-211621873.html"],
 ebn15dec:["Eurasia Business News, Stock market today: Dow erases 2026 gains as Oracle's rally fails to lift Wall Street, 15 Dec 2026","https://eurasiabusinessnews.com/2026/12/16/stock-market-today-december-15-2026-dow-erases-2026-gains-as-oracles-rally-fails-to-lift-wall-street-gold-at-3695/"],
 kucoin16dec:["KuCoin, Crypto daily market report, 16 Dec 2026","https://www.kucoin.com/news/articles/crypto-daily-market-report-december-16-2026"],
 bbh14dec:["BBH, Drivers for the week of December 14, 2026, 14 Dec 2026","https://www.bbh.com/us/en/insights/blog/mind-on-the-markets/Drivers-for-the-Week-of-December-14-2026.html"],
 keyevents14dec:["ZeroHedge via ifttt, Key events this busy week: PPI, retail sales, PMIs and central banks, 14 Dec 2026","https://ifttt.itbehere.com/2026/12/14/key-events-this-busy-week-ppi-retail-sales-pmis-oracle-and-central-banks-galore/"],
 tn14dec:["TradingNews, GBP/USD slides to 1.2880 ahead of UK CPI and the BoE, 14 Dec 2026","https://www.tradingnews.com/news/gbp-usd-slides-to-12880-an-eight-month-low-boe-hike-to-425-could-lift-sterling-to-13050-usd"],
 mw15dec:["MoneyWeek, Live: inflation expected to have accelerated in November, 15 Dec 2026","https://moneyweek.com/economy/news/live/inflation-cpi-november-2026-report"],
 ap17dec:["AP via ClickOrlando, Asian shares advance, led by tech stocks after Wall Street rallies to its best day in weeks, 17 Dec 2026","https://www.clickorlando.com/business/2026/12/17/asian-shares-advance-led-by-tech-stocks-after-wall-street-rallies-to-its-best-day-in-weeks/"],
 bbg17dec:["Bloomberg via Swissinfo, Asian stocks rally on wave of AI deals, oil climbs: markets wrap, 17 Dec 2026","https://www.swissinfo.ch/eng/asian-stocks-rally-on-wave-of-ai-deals,-oil-climbs:-markets-wrap/92556389"],
 hdfc17dec:["HDFC Sky, Global markets today: Asia rises after Wall Street rebound, oil spikes, 17 Dec 2026","https://hdfcsky.com/news/global-markets-today-december-17-2026-asia-rises-after-wall-street-rebound-oil-spikes-india-may-open-lower"],
 ndfx17dec:["NDFX, BoE and ECB rate decision daily market update, 17 Dec 2026","https://www.ndfxbonus.com/boe-ecb-rate-decision-daily-market-update-dec-17-2026/"],
 tf17dec:["TraderFactor, Forex market today: ECB and BoE rate decisions in focus as dollar rallies, 17 Dec 2026","https://traderfactor.com/ecb-boe-rate-decisions-in-focus-dollar-rallies/"],
 pg16dec:["Planning Geek, UK inflation holds at 3.6% before Bank Rate decision, 16 Dec 2026","https://www.planninggeek.co.uk/2026/uk-inflation-november-2026/"],
 piqboe17dec:["PiQ, Bank of England set to raise rates as slowdown signs gather, 17 Dec 2026","https://piqmarkets.com/story/bank-of-england-set-to-raise-rates-as-slowdown-signs-gather"],
 piqecb16dec:["PiQ, ECB expected to raise rates to 2.75% on Thursday, 16 Dec 2026","https://piqmarkets.com/story/ecb-expected-to-raise-rates-to-2-75-on-thursday"],
 piqpmi16dec:["PiQ, UK private-sector growth slows to 50.5 in December, PMI shows, 16 Dec 2026","https://piqmarkets.com/story/uk-private-sector-growth-slows-to-50-5-in-december-pmi-shows"],
 br21dec:["Reuters via Business Recorder, Shares rise in Asia, inflation and Nvidia remain a risk, 21 Dec 2026","https://www.brecorder.com/news/40454582/shares-rise-in-asia-inflation-and-nvidia-remain-a-risk"],
 saxo21dec:["Saxo, Asia Market Quick Take, 21 Dec 2026","https://www.home.saxo/en-hk/content/articles/macro/asia-market-quick-take-21-december-2026-21122026"],
 te21dec:["Trading Economics, Japan stock market (Nikkei 225 closes 1.60% higher), 21 Dec 2026","https://tradingeconomics.com/japan/stock-market"],
 ap18dec:["AP via Yahoo Finance, How major US stock indexes fared Friday 12/18/2026, 18 Dec 2026","https://finance.yahoo.com/markets/world-indices/articles/major-us-stock-indexes-fared-212032624.html"],
 tcc18dec:["The Company Chronicle, Stocks close higher a third day: Nasdaq up 1.9%, S&P 500 gains 3.3% on the week, 18 Dec 2026","https://thecompanychronicle.com/story/stocks-close-nasdaq-up-1-9-percent-sp500-3-3-percent-week-micron-falls-6-2-percent-december-18-2026"],
 mp18dec:["MarketPulse, Bank of Japan raises interest rates to their highest level since 1995, 18 Dec 2026","https://www.marketpulse.com/markets/bank-of-japan-raises-interest-rates-to-their-highest-level-since-1995-yen-still-weak/"],
 il18dec:["investingLive, Bank of Japan signals more rate hikes after 7-2 vote, 18 Dec 2026","https://investinglive.com/central-banks/bank-of-japan-signals-more-rate-hikes-after-7-2-vote-how-soon-is-the-next-one-alt-headlines/"],
 sa17decboe:["StockAnalysis, Bank of England holds rates at 4% as four members vote for an increase, 17 Dec 2026","https://stockanalysis.com/news/bank-of-england-holds-rates-december-2026/"],
 kt17decboe:["Reuters via Khaleej Times, Bank of England wrong-foots investors by holding rates but could move in February, 17 Dec 2026","https://www.khaleejtimes.com/business/bank-of-england-wrong-foots-investors-by-holding-rates-but-could-move-in-february-2"],
 sa17dececb:["StockAnalysis, ECB raises rates by 0.25% to 2.75%, staff lift inflation forecasts, 17 Dec 2026","https://stockanalysis.com/news/ecb-raises-rates-december-2026/"],
 fxs18dec:["FXStreet, Euro edges lower as British pound gains following UK retail sales data, 18 Dec 2026","https://www.fxstreet.com/news/euro-edges-lower-as-british-pound-gains-following-uk-retail-sales-data-202612180727"],
 nq21dec:["Newsquawk, Week in Focus: 21st–24th December 2026, 18 Dec 2026","https://www.newsquawk.com/headlines/week-in-focus--21st-24th-december-2026-highlights-include-us-pce-chinese-lpr-tokyo-cpi-minutes-from-rba-and-boc"],
 te18decweek:["Trading Economics, Week Ahead – Dec 21st, 18 Dec 2026","https://tradingeconomics.com/articles/12182026183700.htm"],
 ams20dec:["Asia Market Sense, Data impacting Asia December 21–25 and comments on Friday's close, 20 Dec 2026","https://asianmarketsense.substack.com/p/asia-market-sense-data-impacting-112"],
 n4j22dec:["AP via News4JAX, Asian shares mostly fall after US approves chip export controls on China, 22 Dec 2026","https://www.news4jax.com/business/2026/12/22/asian-shares-mostly-fall-after-us-approves-chip-exports-controls-on-china/"],
 bs22dec:["Reuters via Business Standard, Asian shares drift as US chip curbs revive concerns over AI trade, 22 Dec 2026","https://www.business-standard.com/markets/news/asian-shares-drift-as-us-chip-curbs-revive-concerns-over-ai-trade-126122200074_1.html"],
 saxo22dec:["Saxo, Asia Market Quick Take, 22 Dec 2026","https://www.home.saxo/en-sg/content/articles/macro/asia-market-quick-take--22-december-2026-22122026"],
 jbiz22dec:["JBizNews, Japan and South Korea stocks fall as Australia rises, 22 Dec 2026","https://jbiznews.com/japan-south-korea-stocks-fall-australia-rises-december-22-2026/"],
 kitco21dec:["Kitco, Gold and silver prices ease as Treasury yields breach 5%, investors await PCE, 21 Dec 2026","https://www.kitco.com/news/article/2026-12-21/gold-and-silver-prices-ease-treasury-yields-breach-5-investors-await-pce"],
 kt22dec:["Reuters via The Korea Times, Gold slips to near three-week low as rate-hike bets lift yields, 22 Dec 2026","https://www.koreatimes.co.kr/world/20261222/gold-slips-to-near-three-week-low-as-rate-hike-bets-lift-yields"],
 fxl22dec:["FX Leaders, Gold price forecast: XAU/USD falls as Treasury yields cross 5% ahead of PCE data, 22 Dec 2026","https://www.fxleaders.com/news/2026/12/22/gold-price-forecast-xauusd-treasury-yields-pce-inflation/"],
 ak22dec:["Aktiencheck, British GDP: final Q3 figures arrive with a weak pound, 22 Dec 2026","https://aktiencheck.de/en/artikel/britisches-bip-q3-2026-endgueltig-vorbericht"],
 n4j23dec:["AP via News4JAX, Asian shares are mixed after chip stocks sank on Wall Street, 23 Dec 2026","https://www.news4jax.com/business/2026/12/23/asian-shares-are-mixed-after-chip-stocks-sank-on-wall-street/"],
 xin23dec:["Xinhua, U.S. stocks close lower following weak consumer confidence report, 23 Dec 2026","https://english.news.cn/northamerica/20261223/61ca983e9d3845b9bd493ece4668c210/c.html"],
 mit23dec:["Mitrade, Market news today Australia: gold falls below $3,600, oil jumps 3%, 23 Dec 2026","https://www.mitrade.com/au/insights/daily-market-outlook/news-today/market-news-today-australia-december-23-2026"],
 fxs23dec:["FXStreet, Gold falls to three-week low near $3,600 ahead of US PCE inflation data, 22 Dec 2026","https://www.fxstreet.com/news/gold-falls-to-three-week-low-near-3-600-ahead-us-pce-inflation-data-202612222312"],
 brec23dec:["Reuters via Business Recorder, Japan's Nikkei falls as US chip stock rout hits tech shares, 23 Dec 2026","https://www.brecorder.com/news/40454950/japans-nikkei-falls-as-us-chip-stock-rout-hits-tech-shares"],
 piq23dec:["PiQ, Asia-Pacific shares gain 0.36% as Trump withholds chip bill backing, 23 Dec 2026","https://piqmarkets.com/story/asia-pacific-shares-gain-0-36-as-trump-withholds-chip-bill-backing"],
 adm23dec:["Admirals, US PCE and GDP preview 23 December 2026: bank forecasts, 17 Dec 2026","https://admiralmarkets.com/analytics/traders-blog/us-pce-and-gdp-preview-23-december-2026"],
 fredpipe:["FRED and Coinbase daily data, via the site's data pipeline", "https://fred.stlouisfed.org/"],
 ceo22dec:["CEO Economy, NYSE market close, 22 Dec 2026", "https://ceoeconomy.com/article/nyse-market-close-2026-12-22"],
 univ22dec:["Univest, Sensex and Nifty close lower, 22 Dec 2026", "https://univest.in/blogs/sensex-today-22-december-2026-sensex-nifty-close-lower-airtel-financials-drag"],
 xin22dec:["Xinhua, Tokyo stocks close, 22 Dec 2026", "https://english.news.cn/20261222/afbf7668cc2f4f33922e4152e5f10f4d/c.html"],
 mlq22dec:["MLQ, European stocks rise for a fourth day, 22 Dec 2026", "https://mlq.ai/news/reckitt-sinks-77-and-bkw-11-as-european-stocks-rise-for-a-fourth-day"],
 adhoc22dec:["ad-hoc-news, DAX closes 0.64% higher at 25,951.22, 22 Dec 2026", "https://www.ad-hoc-news.de/boerse/news/marktberichte/dax-closes-0-64-prozent-higher-at-25-951-22-amid-sector-rotation/70695873"],
 adhocftse:["ad-hoc-news, FTSE 100 closes 0.45% higher, 22 Dec 2026", "https://www.ad-hoc-news.de/boerse/news/marktberichte/ftse-100-closes-0-45-prozent-higher-as-energy-stocks-lead-gains/70695607"],
 tegilt:["Trading Economics, UK 10-year gilt yield, 23 Dec 2026", "https://tradingeconomics.com/united-kingdom/government-bond-yield"],
 rio22dec:["Rio Times, gold, silver and precious metals, 22 Dec 2026", "https://www.riotimesonline.com/gold-silver-precious-metals-tuesday-december-22-2026/"],
 admcu22dec:["Admirals, copper price today, 22 Dec 2026", "https://admiralmarkets.com/analytics/traders-blog/copper-price-today-december-2026"],
 nation23dec:["The Nation, oil settles higher on Gulf tanker attacks, 23 Dec 2026", "https://www.nationthailand.com/news/world/40074950"],
 fed9dec:["Advisor Perspectives, Fed's rate decision, 9 Dec 2026", "https://www.advisorperspectives.com/dshort/updates/2026/12/09/feds-interest-rate-decision-december-9-2026"],
 h15:["Federal Reserve, H.15 selected interest rates, 22 Dec 2026", "https://www.federalreserve.gov/releases/h15/"],
 ecb17dec:["ECB, monetary policy decisions, 17 Dec 2026", "https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.mp261217~97b834c192.en.html"],
 boe17dec:["IG, Bank of England holds base rate at 4%, 17 Dec 2026", "https://www.ig.com/uk/news/base-rate-held-4-percent-bank-of-england-december-261218"],
 boe17b:["Khaleej Times, Bank of England wrong-foots investors by holding rates, 17 Dec 2026", "https://www.khaleejtimes.com/business/bank-of-england-wrong-foots-investors-by-holding-rates-but-could-move-in-february-2"],
 boj18dec:["Stock Analysis, BoJ raises rates to 1.50%, 18 Dec 2026", "https://stockanalysis.com/news/boj-raises-rates-december-2026/"],
 rba8dec:["Babypips, RBA holds rates at 4.85%, 8 Dec 2026", "https://www.babypips.com/news/headline-rba-held-rates-485-bullock-tightening-hopes-alive-2026-12-08"],
 rbi4dec:["Univest, RBI raises repo rate 50 bp to 6%, 4 Dec 2026", "https://univest.in/blogs/rbi-policy-highlights-december-2026-repo-rate-hike-50-bps-6-percent-gdp-inflation"],
 rbnz9dec:["RBNZ, OCR increased by 25 basis points to 3%, 9 Dec 2026", "https://www.rbnz.govt.nz/news-and-events/news/2026/12/ocr-increased-by-25-basis-points-to-3-percent"],
 boc9dec:["Bank of Canada, rate decision, 9 Dec 2026", "https://www.bankofcanada.ca/2026/12/fad-press-release-2026-12-09/"],
 snb10dec:["Babypips, SNB holds at 0%, 10 Dec 2026", "https://www.babypips.com/news/headline-snb-rate-decision-december-2026-hold-0-percent-watchful-inflation"],
 riks16dec:["Sveriges Riksbank, policy rate unchanged at 2 per cent, 16 Dec 2026", "https://www.riksbank.se/en-gb/press-and-published/notices-and-press-releases/press-releases/2026/policy-rate-unchanged-at-2-per-cent"],
 norges17dec:["Norges Bank, monetary policy meeting, December 2026", "https://www.norges-bank.no/en/topics/monetary-policy/Monetary-policy-meetings/2026/december-2026/"],
 nfp4dec:["Babypips, US November jobs report: payrolls fall 6,000, 4 Dec 2026", "https://www.babypips.com/news/headline-us-jobs-report-november-2026-payrolls-fall-6000-fed"],
 cpi10dec:["Economy Facts, US CPI November 2026", "https://economyfacts.us/releases/cpi/2026-11"],
 claims17dec:["Stock Analysis, jobless claims, 17 Dec 2026", "https://stockanalysis.com/news/jobless-claims-december-17-2026/"],
 cb22dec:["Stock Analysis, Conference Board consumer confidence, December 2026", "https://stockanalysis.com/news/conference-board-consumer-confidence-december-2026/"],
 umich18dec:["Stock Analysis, Michigan consumer sentiment final, December 2026", "https://stockanalysis.com/news/michigan-consumer-sentiment-final-december-2026/"],
 pce22dec:["The Boston Report, November PCE and Q3 GDP preview, 22 Dec 2026", "https://thebostonreport.com/2026/12/22/november-pce-q3-gdp-preview/"],
 ukcpi16dec:["ONS, consumer price inflation, UK: November 2026", "https://www.ons.gov.uk/economy/inflationandpriceindices/bulletins/consumerpriceinflation/november2026"],
 uklm15dec:["ONS, employment in the UK: December 2026", "https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/bulletins/employmentintheuk/december2026"],
 ezhicp17dec:["FinScans, euro-area November inflation finalised at 3.7%, 17 Dec 2026", "https://finscans.com/news/2026/12/17/eurozone-november-cpi-finalized-at-37-as-core-inflation"],
 ezu3dec:["Fibre2Fashion, euro-area unemployment 6.6% in October, 3 Dec 2026", "https://www.fibre2fashion.com/news/textile-news/euro-area-unemployment-rate-rises-to-6-6-in-october-315536-newsdetails.htm"],
 jpcpi18dec:["FinScans, Japan national CPI rises 2.5% in November, 18 Dec 2026", "https://finscans.com/news/2026/12/18/japan-national-cpi-rises-25-in-november-matching-market"],
 incpi14dec:["The Tribune, India CPI inflation 6.17% in November, 14 Dec 2026", "https://www.tribuneindia.com/news/business/cpi-inflation-climbs-to-6-17-in-november-highest-since-october-2024"],
 cajobs4dec:["Statistics Canada, Labour Force Survey, November 2026", "https://www150.statcan.gc.ca/n1/daily-quotidien/261204/dq261204a-eng.htm"],
 aulf17dec:["ABS, Labour Force, Australia, November 2026", "https://www.abs.gov.au/statistics/labour/employment-and-unemployment/labour-force-australia/latest-release"],
 aucpi:["ABS, Consumer Price Index, Australia, October 2026", "https://www.abs.gov.au/statistics/economy/price-indexes-and-inflation/consumer-price-index-australia/latest-release"],
 chcpi2dec:["Swiss Federal Statistical Office, CPI November 2026", "https://www.admin.ch/en/newnsb/ahdpI2kd9Lw7"],
 nzcpi:["Stats NZ, CPI September 2026 quarter", "https://www.stats.govt.nz/information-releases/consumers-price-index-september-2026-quarter/"],
 kalk16dec:["Kalkine, best-performing sectors of 2026, 16 Dec 2026", "https://kalkine.com/news/financial/what-are-the-best-performing-sectors-of-2026-after-tuesdays-rout-with-energy-up-299"],
 jpm18dec:["Stock Titan, JPMorgan to host Q4 2026 earnings call, 18 Dec 2026", "https://www.stocktitan.net/news/JPM/jp-morgan-chase-to-host-fourth-quarter-and-full-year-2026-earnings-e15pffp7qw7h.html"],
 jorgai:["Jorgai, Q4 2026 earnings season starts 14 January 2027, 10 Dec 2026", "https://jorgai.com/blog/q4-2026-earnings-season-january-14-2027"],
 btcdec:["BeforePump, bitcoin crash December 2026, updated 15 Dec 2026", "https://beforepump.com/blog/bitcoin-crash-december-2026/"],
 bitget21dec:["Bitget, why is bitcoin down today, 21 Dec 2026", "https://www.bitget.com/academy/why-is-bitcoin-down-today-december-21-2026-btc-price-analysis-market-fear-outlook"],
 mkthrs:["Markets Unpacked, market hours over Christmas and New Year 2026", "https://www.marketsunpacked.com/2026/12/market-hours-christmas-new-year-2026.html"],
 blscal:["BLS, release schedule January 2027", "https://www.bls.gov/schedule/2027/01_sched_list.htm"],
 beacal:["BEA, release schedule", "https://www.bea.gov/news/schedule/next-year"],
 cibcwk:["CIBC, The Week Ahead, 21 Dec 2026 – 8 Jan 2027", "https://woodgundyadvisors.cibc.com/documents/10180/5475163/The-Week-Ahead.pdf"],
 fomccal:["Federal Reserve, FOMC meeting calendar", "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm"],
 onscal:["ONS, UK CPI December 2026 release date", "https://www.ons.gov.uk/releases/consumerpriceinflationukdecember2026"],
 ratep:["Rate Probability, Fed funds futures, 23 Dec 2026", "https://rateprobability.com/fed"],
 inv22dec:["investingLive, European stock market open, 22 Dec 2026", "https://investinglive.com/stocks/european-stock-market-open-guileful-gains-in-europe-as-us-futures-come-under-pressure/"]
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

const CURVE = [["1M",4.31],["3M",4.45],["1Y",4.76],["2Y",4.86],["5Y",4.86],["10Y",5.02],["30Y",5.41]]; // 21 Dec, FRED via the data pipeline (the site overlays newer pipeline data)

const CENTRAL_BANKS = [
 {cb:"Federal Reserve",ccy:"USD",rate:"4.00–4.25%",mid:4.125,last:"9 Dec: +25 bp, 12–0 (second rise of 2026)",next:"27 Jan",lean:"About 83% priced for +25 bp in January; median projection 4.6% for end-2027",src:"fed9dec",nd:"2027-01-27",dir:"hike",region:"Americas"},
 {cb:"European Central Bank",ccy:"EUR",rate:"2.75% (deposit)",mid:2.75,last:"17 Dec: +25 bp",next:"4 Feb",lean:"Meeting by meeting; sources say March is the first chance for another rise",src:"ecb17dec",nd:"2027-02-04",dir:"hike",region:"Europe"},
 {cb:"Bank of England",ccy:"GBP",rate:"4.00%",mid:4.0,last:"17 Dec: hold, 5–4 (four voted for 4.25%)",next:"4 Feb",lean:"About 60% priced for a February rise; CPI now seen near 4% by mid-2027",src:"boe17dec",nd:"2027-02-04",dir:"hold",region:"Europe"},
 {cb:"Bank of Japan",ccy:"JPY",rate:"1.50%",mid:1.5,last:"18 Dec: +25 bp, 7–2",next:"22 Jan",lean:"Will keep raising rates if its outlook is realised; Danske expects one more rise in the first half of 2027",src:"boj18dec",nd:"2027-01-22",dir:"hike",region:"Asia-Pacific"},
 {cb:"Reserve Bank of Australia",ccy:"AUD",rate:"4.85%",mid:4.85,last:"8 Dec: hold, unanimous (after five rises in 2026)",next:"9 Feb",lean:"Bullock is not sure 4.85% is high enough; inflation seen above 3% for most of 2027",src:"rba8dec",nd:"2027-02-09",dir:"hold",region:"Asia-Pacific"},
 {cb:"Norges Bank",ccy:"NOK",rate:"4.50%",mid:4.5,last:"17 Dec: hold",next:"21 Jan",lean:"'It may become necessary to raise the policy rate'; rate path slightly higher than in September",src:"norges17dec",nd:"2027-01-21",dir:"hold",region:"Europe"},
 {cb:"Reserve Bank of India",ccy:"INR",rate:"6.00% (repo)",mid:6.0,last:"4 Dec: +50 bp, 5–1",next:"5 Feb",lean:"Stance still 'calibrated tightening'; CPI inflation 6.17% in November",src:"rbi4dec",nd:"2027-02-05",dir:"hike",region:"Asia-Pacific"},
 {cb:"Reserve Bank of New Zealand",ccy:"NZD",rate:"3.00%",mid:3.0,last:"9 Dec: +25 bp (third rise)",next:"10 Feb",lean:"'Further increases in the OCR are likely to be required'; about 50% priced for February",src:"rbnz9dec",nd:"2027-02-10",dir:"hike",region:"Asia-Pacific"},
 {cb:"Bank of Canada",ccy:"CAD",rate:"2.75%",mid:2.75,last:"9 Dec: +25 bp",next:"27 Jan",lean:"The rise 'removes the monetary policy stimulus'; TD expects a hold from here",src:"boc9dec",nd:"2027-01-27",dir:"hike",region:"Americas"},
 {cb:"Sveriges Riksbank",ccy:"SEK",rate:"2.00%",mid:2.0,last:"16 Dec: hold (hiked 4 Nov)",next:"3 Feb",lean:"Next rise expected 'some time into 2027'; an early-2027 move is less likely",src:"riks16dec",nd:"2027-02-03",dir:"hold",region:"Europe"},
 {cb:"Swiss National Bank",ccy:"CHF",rate:"0.00%",mid:0,last:"10 Dec: hold (sixth meeting at zero)",next:"18 Mar",lean:"Sees 'initial signs of broader inflation dynamics'; inflation 1.4% in November",src:"snb10dec",nd:"2027-03-18",dir:"hold",region:"Europe"}
];

const CALENDAR = [
 {d:"Wed 23 Dec",t:"08:30 ET",what:"US PCE inflation, personal income and spending (November)",prev:"3.8% y/y; core 3.3%",cons:"Core +0.2% m/m, 3.3% y/y",tag:"Macro"},
 {d:"Wed 23 Dec",t:"08:30 ET",what:"US final Q3 GDP; durable goods (November)",prev:"4.3% (second estimate)",cons:"4.3%",tag:"Macro"},
 {d:"Wed 23 Dec",t:"08:30 ET",what:"US initial jobless claims (moved from Thursday)",prev:"181k",cons:"190k",tag:"Macro"},
 {d:"Thu 24 Dec",t:"",what:"Early closes: New York 13:00 ET, London 12:30 UK; Frankfurt closed",prev:"",cons:"",tag:"Markets"},
 {d:"Fri 25 Dec",t:"08:30 JST",what:"Tokyo CPI (December)",prev:"Core 2.9%",cons:"Core 3.2%",tag:"Macro"},
 {d:"Fri 25 Dec",t:"",what:"Christmas Day: US, UK and European markets closed",prev:"",cons:"",tag:"Markets"},
 {d:"Mon 28 Dec",t:"",what:"London closed (Boxing Day holiday); US 2- and 5-year auctions",prev:"",cons:"",tag:"Markets"},
 {d:"Wed 30 Dec",t:"14:00 ET",what:"FOMC minutes (8–9 December meeting)",prev:"",cons:"",tag:"Central bank"},
 {d:"Thu 31 Dec",t:"09:30 CST",what:"China official PMIs (December)",prev:"Manufacturing 49.4",cons:"",tag:"Macro"},
 {d:"Fri 1 Jan",t:"",what:"New Year's Day: US, UK, European and Japanese markets closed",prev:"",cons:"",tag:"Markets"},
 {d:"Tue 5 Jan",t:"10:00 ET",what:"US ISM manufacturing (December)",prev:"55.4",cons:"",tag:"Macro"},
 {d:"Wed 6 Jan",t:"11:00 CET",what:"Euro-area flash inflation (December)",prev:"3.7%",cons:"",tag:"Macro"},
 {d:"Thu 7 Jan",t:"10:00 ET",what:"US ISM services (December)",prev:"55.8",cons:"",tag:"Macro"},
 {d:"Fri 8 Jan",t:"08:30 ET",what:"US jobs report (December)",prev:"−6k, 4.0%",cons:"CIBC forecast +80k, 4.0%",tag:"Macro"},
 {d:"Wed 13 Jan",t:"08:30 ET",what:"US CPI (December)",prev:"3.7%; core 2.9%",cons:"",tag:"Macro"},
 {d:"Thu 14 Jan",t:"",what:"JPMorgan, Wells Fargo and Citigroup Q4 results",prev:"",cons:"",tag:"Earnings"},
 {d:"Fri 15 Jan",t:"",what:"Bank of America Q4 results",prev:"",cons:"",tag:"Earnings"},
 {d:"Mon 18 Jan",t:"10:00 CST",what:"China Q4 GDP and December activity; US markets closed (Martin Luther King Day)",prev:"4.5% y/y (Q3)",cons:"",tag:"Macro"},
 {d:"Wed 20 Jan",t:"07:00 UK",what:"UK CPI (December)",prev:"3.6%",cons:"",tag:"Macro"},
 {d:"Thu 21 Jan",t:"",what:"Norges Bank decision",prev:"4.50%",cons:"",tag:"Central bank"},
 {d:"Fri 22 Jan",t:"",what:"Bank of Japan decision and Outlook Report",prev:"1.50%",cons:"",tag:"Central bank"},
 {d:"Wed 27 Jan",t:"09:45 ET",what:"Bank of Canada decision and Monetary Policy Report",prev:"2.75%",cons:"",tag:"Central bank"},
 {d:"Wed 27 Jan",t:"14:00 ET",what:"FOMC decision",prev:"4.00–4.25%",cons:"+25 bp about 83% priced",tag:"Central bank"},
 {d:"Thu 28 Jan",t:"08:30 ET",what:"US Q4 GDP (advance) and December PCE",prev:"",cons:"",tag:"Macro"}
];

const MACRO = [
 ["US payrolls, Nov", "−6,000", "consensus about +82–90k; September and October revised down 78k", "nfp4dec"],
 ["US unemployment rate, Nov", "4.0%", "down from 4.1% in October", "nfp4dec"],
 ["US CPI inflation, Nov", "3.7%", "core 2.9%; headline −0.1% m/m", "cpi10dec"],
 ["US core PCE inflation, Oct", "3.3%", "November due 23 Dec, 13:30 UK", "pce22dec"],
 ["Initial jobless claims, wk to 12 Dec", "181,000", "four-week average 187,000", "claims17dec"],
 ["Conference Board confidence, Dec", "92.2", "down from 102.4 in November", "cb22dec"],
 ["UK CPI inflation, Nov", "3.6%", "core 2.8%, services 3.7%", "ukcpi16dec"],
 ["Euro-area inflation, Nov", "3.7%", "core 2.4%; down from 4.0% in October", "ezhicp17dec"]
];

/* World exchanges: local session times (regular hours) */
const EXCH = [
 {n:"New York (NYSE, Nasdaq)",tz:"America/New_York",o:"09:30",c:"16:00",lat:40.7,lon:-74,idx:"spx"},
 {n:"Toronto (TSX)",tz:"America/Toronto",o:"09:30",c:"16:00",lat:43.7,lon:-79.4},
 {n:"São Paulo (B3)",tz:"America/Sao_Paulo",o:"10:00",c:"17:00",lat:-23.5,lon:-46.6},
 {n:"London (LSE)",tz:"Europe/London",o:"08:00",c:"16:30",lat:51.5,lon:-0.1},
 {n:"Frankfurt (Xetra)",tz:"Europe/Berlin",o:"09:00",c:"17:30",lat:50.1,lon:8.7,idx:"dax"},
 {n:"Paris (Euronext)",tz:"Europe/Paris",o:"09:00",c:"17:30",lat:48.9,lon:2.35,idx:"cac"},
 {n:"Zurich (SIX)",tz:"Europe/Zurich",o:"09:00",c:"17:30",lat:47.4,lon:8.5},
 {n:"Johannesburg (JSE)",tz:"Africa/Johannesburg",o:"09:00",c:"17:00",lat:-26.2,lon:28},
 {n:"Riyadh (Tadawul)",tz:"Asia/Riyadh",o:"10:00",c:"15:00",lat:24.7,lon:46.7,days:[0,1,2,3,4]},
 {n:"Mumbai (NSE, BSE)",tz:"Asia/Kolkata",o:"09:15",c:"15:30",lat:19.1,lon:72.9,idx:"nifty"},
 {n:"Hong Kong (HKEX)",tz:"Asia/Hong_Kong",o:"09:30",c:"16:00",lat:22.3,lon:114.2},
 {n:"Shanghai (SSE)",tz:"Asia/Shanghai",o:"09:30",c:"15:00",lat:31.2,lon:121.5},
 {n:"Tokyo (TSE)",tz:"Asia/Tokyo",o:"09:00",c:"15:30",lat:35.7,lon:139.7,idx:"nikkei"},
 {n:"Seoul (KRX)",tz:"Asia/Seoul",o:"09:00",c:"15:30",lat:37.6,lon:127},
 {n:"Singapore (SGX)",tz:"Asia/Singapore",o:"09:00",c:"17:00",lat:1.3,lon:103.8},
 {n:"Sydney (ASX)",tz:"Australia/Sydney",o:"10:00",c:"16:00",lat:-33.9,lon:151.2}
];

/* Companies: reference list (no prices are published here) */
const COMPANIES = {
 "Technology":[["NVDA","Nvidia","Chips for AI data centres; cut to AA− by S&P Global on 22 December as China chip-export curbs advanced"],["MSFT","Microsoft","Cloud, software, AI partner"],["AAPL","Apple","Devices and services"],["GOOGL","Alphabet","Search, YouTube, cloud"],["META","Meta Platforms","Social apps and advertising"],["AVGO","Broadcom","Networking chips and software"],["TSM","TSMC","Contract chipmaking"],["ASML","ASML","Lithography machines"]],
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
 {"sec": "Equities", "t": "Chips carry the index, both ways", "d": "23 Dec 2026", "b": ["On 22 December the S&P 500 fell 0.42% to 7,318.07 even though nine of its 11 sectors rose: technology fell 2.06% and the semiconductor index 4.57% after Congress sent a China chip-export bill to the White House and S&P Global cut Nvidia's credit rating.", "December so far: the S&P 500 is down 0.36% and the Nasdaq up 1.09%. Europe has done better, with the STOXX 600 up about 1% after four straight gains and the DAX up about 2.3%.", "What to watch: the President's decision on the chip bill. A veto or a long delay would take pressure off the chip names; a signature followed by Chinese countermeasures would extend it."]},
 {"sec": "Rates", "t": "The 10-year is back above 5%, and the curve has flattened", "d": "23 Dec 2026", "b": ["The 10-year Treasury yield was about 5.02% on 22 December, back above 5% for the first time since 9 December, with the 2-year at 4.85%. The Fed's hike to 4.00–4.25% lifted the front end, so 10Y−2Y is about +16 bp and 10Y−3M about +57 bp, both flatter than at the end of November.", "Real yields did the work again: the 10-year TIPS yield rose to 2.87% from 2.78%, while the ten-year breakeven stayed at about 2.16%.", "What to watch: November PCE today, the FOMC minutes on 30 December and the 2-, 5- and 7-year auctions on 28–29 December, a test of demand with yields near 5%."]},
 {"sec": "FX", "t": "Two hikes, no relief for the yen", "d": "23 Dec 2026", "b": ["The dollar index was about 106.1 on 22 December, just below a 21-month high, after the Fed raised rates on 9 December. The euro was about $1.068 and sterling about $1.28.", "The Bank of Japan's rise to 1.50% on 18 December did not lift the yen: USD/JPY was about 161.6 on 23 December, because the Fed moved by the same amount and the rate gap that drives the carry trade is unchanged.", "In Europe the divergence went the other way: the ECB hiked to 2.75% while the Bank of England held at 4.00% by 5–4, narrowing sterling's rate advantage to 1.25 points."]},
 {"sec": "Macro", "t": "Inflation sticky, jobs softening, confidence slumping", "d": "23 Dec 2026", "b": ["US payrolls fell by 6,000 in November, with 78,000 of downward revisions, though unemployment slipped to 4.0%. CPI inflation was 3.7% (core 2.9%), and core PCE was 3.3% in October.", "Consumers feel it: the Conference Board's confidence index fell to 92.2 in December from 102.4, with expectations at 73.8. Michigan sentiment, at 56.4, is up from 51.5 in November but still low.", "Central banks are still tightening: six of 11 hiked in December and none cut. November PCE is out today at 13:30 UK."]},
 {"sec": "Credit", "t": "Spreads followed stocks back in", "d": "23 Dec 2026", "b": ["High-yield spreads were 3.57% on 21 December, down from 3.77% in late November; investment grade was 0.96%. The gap between them narrowed to 261 bp.", "That is a market pricing a soft landing despite another Fed hike. Floating-rate borrowers still face higher interest bills with each rise, which is why the bottom of the ladder is where stress would show first.", "Watch the FOMC minutes on 30 December and whether high-yield spreads move back above 4%."]}
];



/* ===== Site settings ===== */
const SITE = {name:"Sharp Markets", email:(typeof CONTACT_EMAIL!=="undefined"?CONTACT_EMAIL:""), tagline:"Every market, explained as it moves."};
const MONTH_LABEL = "Dec";   /* the month the 'mon' changes cover */
const SECTOR_LABEL = "November";   /* the period of SECTORS[1] */

/* ===== Page copy: dated sentences the site's pages show; rewritten with the data each weekday morning. ===== */
const COPY = {"cbHead": "Central banks: who decides next", "cbDek": "After December's round of six rises and five holds, Norges Bank (21 January) and the Bank of Japan (22 January) decide first, then the Bank of Canada and the Fed (both 27 January); the ECB and Bank of England follow on 4 February.", "cbSummary": "Six of the 11 banks raised rates at their latest meeting, all in December: the Fed, ECB, Bank of Japan, Reserve Bank of India, Reserve Bank of New Zealand and Bank of Canada. The Bank of England (by 5–4), RBA, Riksbank and Norges Bank held after rising earlier in the year, and the Swiss National Bank is still at zero. None cut.", "cbSummarySrc": ["fed9dec", "ecb17dec", "boe17dec", "boj18dec"], "calHead": "The next five weeks", "calSrc": ["blscal", "beacal", "fomccal", "mkthrs", "cibcwk"], "mhDek": "Every US bear market since 1929, and how 2026's pullbacks compare.", "mhNote": "November 2026's correction, at a little over 10%, would be a short bar on this scale; the S&P 500 was up about 6.9% for 2026 at the 22 December close.", "globalNote": "On 22 December European shares rose for a fourth day while India slipped and Japan was split by the US chip-export bill; the Nikkei is on course for a gain of about 20% in 2026.", "hyNote": "377 bp on 26 Nov was the widest since May 2025"};

/* ===== Daily notes, newest first. A scheduled task adds one after each New York close. ===== */
const NOTES = [
 {date:"22 Dec 2026", asof:"Tuesday 22 December 2026", title:"Chip curbs end a four-day rally as confidence slumps",
  points:[["Chips sank, most stocks rose", "The S&P 500 fell 0.42% and the Nasdaq 1.08% after Congress sent a China chip-export bill to the White House, yet nine of the 11 S&P 500 sectors rose."], ["Confidence slumped", "The Conference Board index fell 10.2 points to 92.2 in December, well below expectations, with its expectations gauge down to 73.8."], ["Oil jumped, yields held", "Brent settled 3.6% higher at $93.90 after more attacks on Gulf shipping; the 10-year Treasury yield held near 5.02%."]],
  body:[["The close", "The S&P 500 fell 0.42% to 7,318.07, ending a four-day winning run, the Nasdaq Composite 1.08% to 24,745.98 and the Dow 0.04% to 49,781.23. The damage was narrow: technology fell 2.06% and the Philadelphia semiconductor index 4.57% to 9,662.63, while energy rose 1.51% and nine of the 11 sectors gained. The Russell 2000 fell 0.70% to 2,676.87."], ["Why it moved", "The House passed legislation by 331 votes to 0 to tighten controls on exports of advanced AI chips and chipmaking equipment to China and sent it to President Trump, who said of signing it: \"We'll see.\" S&P Global cut Nvidia's credit rating to AA− from AA, and the stock fell 4.6%; AMD lost 5.8%. China's Commerce Ministry warned of countermeasures."], ["The consumer", "The Conference Board's confidence index fell to 92.2 in December from 102.4, with expectations at 73.8 and the present situation at 119.9. Its economist pointed to equity losses, higher interest rates, persistent inflation and weaker views of the job market."], ["Rates, oil, gold", "The 10-year Treasury yield held about 5.02% and the 2-year 4.85%; futures price about an 83% chance of another Fed rise on 27 January. Brent settled at $93.90 (+3.6%) and WTI at $84.34 (+3.3%) after attacks on shipping in the Gulf. Spot gold slipped 0.5% to about $3,606, near a three-week low."], ["Europe", "European shares rose for a fourth day: the STOXX 600 gained 0.53% to 650.54, the DAX 0.64% to 25,951.22, the CAC 40 0.54% to 8,266.13 and the FTSE 100 0.45% to 10,802.32."], ["What to watch", "November PCE inflation, personal spending, final Q3 GDP, durable goods and weekly jobless claims all land at 08:30 ET (13:30 UK) on Wednesday. Thursday has early closes in New York and London; Tokyo's December inflation follows on Friday."]],
  sources:["xin23dec", "ceo22dec", "piq23dec", "cb22dec", "fxs23dec", "nation23dec", "rio22dec", "mlq22dec", "adhoc22dec", "adhocftse"]},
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
const COTD = {date:"23 Dec 2026",title:"December's round: six central banks hiked, none cut",kind:"bar",unit:" bp",
 x:["Fed","ECB","BoE","BoJ","RBA","RBI","RBNZ","BoC","SNB","Riksbank","Norges"],data:[25,25,0,25,0,50,25,25,0,0,0],legend:"Change at the December 2026 meeting (bp)",
 text:"Six of the 11 central banks tracked here raised rates in December and none cut. The Reserve Bank of India moved most, by 50 bp to 6.00%. The Bank of England held at 4.00% by five votes to four, and the RBA, Swiss National Bank, Riksbank and Norges Bank also held, most of them saying further rises are possible.",
 note:"Decisions 4–18 December 2026, from each bank's announcement; see the central banks page for every source.",src:"fed9dec"};

/* ===== Fed & rates ===== */
const FED = {range:"4.00–4.25%",text:"Federal funds target range. The Fed raised rates by 25 bp on 9 December, its second rise of 2026, by 12 votes to 0; the median projection sees 4.6% at the end of 2027. The effective rate is 4.14%.",
 next:"Wednesday 27 January 2027, 14:00 ET",nextISO:"2027-01-27T19:00:00Z",nextNote:"Meeting 26–27 January. Minutes of the December meeting are due on 30 December; new projections come in March.",
 odds:[["Hold at 4.00–4.25%",17],["+25 bp to 4.25–4.50%",83],["+50 bp to 4.50–4.75%",0]],
 oddsNote:"CME FedWatch on 22 December: 82.7% for a 25 bp rise in January, and about 59% for a rise by March.",src:"fxs23dec"};
const SPREADS = [["10Y − 2Y","+16 bp"],["10Y − 3M","+57 bp"],["10Y real","2.87%"],["Breakeven (10Y)","2.15%"]];

/* ===== Recession watch ===== */
const RW = [["Curve 10Y−3M","+57 bp","Positive: no inversion (21 Dec)","up"],["Sahm rule","~0.0 pp","Unemployment fell to 4.0% in November","up"],["Initial claims","181k","Week to 12 Dec; four-week average 187k","up"],["High-yield spread","357 bp","21 Dec","dn"]];

/* ===== Recession watch text (each section's paragraph; plain text) ===== */
const RW_TEXT = {
 curve:"An inverted curve (3-month above 10-year) has come before most US recessions, typically by 6 to 18 months. On 21 December the 10Y−3M spread was +57 bp and 10Y−2Y +16 bp: still upward sloping, though flatter than in November as the Fed keeps raising short rates.", curveSrc:"fredpipe",
 sahm:"The rule triggers when the three-month average unemployment rate rises 0.5 points above its low of the previous year. Unemployment fell to 4.0% in November from 4.1% in October and has stayed in a narrow band all year, so the indicator sits near zero, even though payrolls fell by 6,000 in November.", sahmVal:0.03, sahmSrc:"nfp4dec",
 claims:"Initial claims fell to 181,000 in the week to 12 December from 195,000, with the four-week average at 187,000; continuing claims rose to 1.683 million. Sustained readings above about 300,000 have accompanied past recessions.", claimsSrc:"claims17dec",
 credit:"US high-yield spreads were 3.57 points over Treasuries on 21 December, narrower than the 3.77 points of late November, the widest since May 2025; investment-grade spreads were 0.96 points. Credit has eased with the equity recovery, but conditions are still tightening through rates: the Fed raised again on 9 December and the 10-year real yield is near 2.9%.", creditSrc:"fredpipe"};

/* CENTRAL_BANKS fields: nd = next decision (ISO date), dir = what the latest meeting did (hike / hold / cut), region. */

/* ===== Morning call: a 60-second read before the European open, rewritten each weekday morning.
   bullets: 4–6 one-sentence points; today: [time, event, note]; levels: [market, level, why it matters];
   focus: {id: one of IDEAS, text}; sources: SOURCES keys. ===== */
const MORNING = {
 date:"Wednesday 23 December 2026", asof:"06:55 London, before the European open",
 headline:"Chip stocks dragged Tokyo and Taiwan lower and gold slipped to a three-week low near $3,590, below Sachin's entry, as markets wait for US PCE inflation at 13:30",
 bullets:[
  "Asia was mixed early on Wednesday: the Nikkei fell 0.9% to 60,446 and Taiwan's Taiex 3% (TSMC −3.5%) on the US chip-export bill, while the Hang Seng rose 2.2% to 22,716, the Kospi 0.9% to 5,218 and Shanghai slipped 0.3% to 3,592; the Sensex was about 82,779 in early trade.",
  "On Tuesday the S&P 500 fell 0.42% to 7,318.07, ending a four-day run, the Nasdaq 1.08% to 24,745.98 and the Dow 0.04% to 49,781.23, as Nvidia lost 4.6% after an S&P downgrade to AA− and Conference Board confidence fell to 92.2 from 102.4; US futures edged lower in Asia and Trump said only \"we'll see\" on signing the chip bill.",
  "The 10-year Treasury yield held about 5.02%, and futures priced roughly an 83% chance of a Fed rise in January and 59% in March (Tuesday into Wednesday).",
  "Gold fell to about $3,589 in Asian trade, its lowest in three weeks; WTI settled 3.3% higher at $84.34 and Brent 3.6% higher at $93.90 on Tuesday after attacks on shipping in the Gulf, and WTI eased to $84.15 early Wednesday after Trump said there were no plans to attack Iran.",
  "The dollar index was 106.16, the euro $1.0684, the yen 161.64 per dollar and bitcoin about $48,300 after a rebound of more than 7% (early Wednesday, Asian time)."],
 today:[["Wed 23 Dec, 13:30 UK","US PCE inflation, personal income and spending (November); final Q3 GDP; durable goods; weekly jobless claims (moved from Thursday)","Headline PCE expected at 3.7% y/y after 3.8%; bank forecasts for core +0.2–0.26% m/m (about 3.3% y/y); Q3 GDP second estimate was 4.3%; claims seen at 190k after 181k"],["Thu 24 Dec","Tokyo CPI (December); early closes","London closes from 12:30 UK; New York at 13:00 ET (18:00 UK)"],["Fri 25 Dec","Christmas Day","UK, US and European markets closed"],["Mon 28 Dec","Boxing Day holiday (UK)","London closed"]],
 levels:[["Gold","About $3,589 (Wednesday, Asian trade)","About 0.2R below the $3,635.40 long entry; the stop is $3,420, target $3,950"],["US 10-year","About 5.02% (Tuesday)","Breakeven pitch entry 2.16%, stop 1.95%, last marked 2.15% on 21 Dec; PCE at 13:30 is the next test"],["HY over IG","261 bp (21 Dec mark)","Decompression pitch entry 278 bp, stop 250 bp: about −0.6R and 11 bp from the stop"],["5s30s curve","55 bp (21 Dec mark)","Steepener entry 58 bp, stop 45 bp, target 85 bp"],["USD/JPY","161.64 (Wednesday, Asian trade)","Inside the 160/163 call spread, last marked +0.64R on 18 Dec"],["EUR/GBP","0.8362 (18 Dec mark)","Below the 0.8385 short entry (+0.30R); stop 0.8460, target 0.8250"]],
 focus:{id:"gold",text:"Sachin's long gold carries the largest share of risk among the live pitches (about 16% of the book's VaR) and at about $3,589 sits roughly 0.2R below the $3,635.40 entry, with the stop at $3,420. His case is that gold turns once real-yield pressure peaks; with the 10-year near 5% and a January rise about 83% priced, today's 13:30 PCE is the next read on whether that peak is close."},
 method:"Compiled from overnight news and the site's data for a 60-second read; rewritten automatically each weekday morning.",
 sources:["n4j23dec","xin23dec","brec23dec","piq23dec","mit23dec","fxs23dec","adm23dec"]
};

/* ===== World economy table: [economy, policy rate, inflation, unemployment] ===== */
const WORLD_ECON = [["United States", "4.00–4.25%", "CPI 3.7% (Nov); core PCE 3.3% (Oct)", "4.0% (Nov)"], ["United Kingdom", "4.00%", "CPI 3.6% (Nov)", "4.7% (Aug–Oct)"], ["Euro area", "2.75% (deposit)", "HICP 3.7% (Nov)", "6.6% (Oct)"], ["Japan", "1.50%", "CPI 2.5%, core 2.6% (Nov)", "—"], ["India", "6.00% (repo)", "CPI 6.17% (Nov)", "—"], ["Australia", "4.85%", "CPI 4.9% (Oct)", "4.8% (Nov)"], ["Canada", "2.75%", "—", "6.4% (Nov)"], ["New Zealand", "3.00%", "CPI 3.7% (Q3)", "—"], ["Norway", "4.50%", "Above target", "—"], ["Sweden", "2.00%", "—", "—"], ["Switzerland", "0.00%", "1.4% (Nov)", "—"]];
const WORLD_ECON_SRC = ["cpi10dec","nfp4dec","ukcpi16dec","uklm15dec","ezhicp17dec","ezu3dec","jpcpi18dec","incpi14dec","aucpi","aulf17dec","cajobs4dec","nzcpi","chcpi2dec"];

/* ===== Bitcoin log: notable recorded prices [date, price, what happened], oldest first ===== */
const BTC_LOG = [["10 Nov","$74,600","Ahead of US consumer prices"],["14 Nov","$63,500","Breaks lower"],["20 Nov","$61,400","Lowest since July"],["21 Nov","$55,100","The trough"],["26 Nov","$60,510","Holds above $60,000 over Thanksgiving"],["30 Nov","$59,404","November ends about 23.5% lower"],["3 Dec","$50,800","Breaks the $58,000 floor"],["5 Dec","$40,800","December low after about $3.67bn of liquidations"],["9 Dec","$51,000","High on the day of the Fed hike"],["16 Dec","$42,500","Low as US spot ETFs see outflows"],["19 Dec","$47,000","Short squeeze"],["23 Dec","$47,100","Coinbase, early morning"]];
const BTC_LOG_SRC = ["btcdec","bitget21dec","fredpipe"];

const EARNINGS_TEXT = "The fourth-quarter season opens on Thursday 14 January with JPMorgan, Wells Fargo and Citigroup, followed by Bank of America on Friday 15 January. Dates are confirmed by companies about a month ahead; check each investor-relations page.";
const FX_DEK = "The dollar index is about 106, just below a 21-month high, with the Fed still raising rates.";

/* ===== Trade ideas: what I think is mispriced, and why. Each idea is dated at its entry level and tracked against the latest recorded level.
   level(): how to read the current level from the recorded data, in the idea's units. ===== */
const IDEAS = [
 {id:"breakevens",title:"Inflation is underpriced: long US 10-year breakevens",short:"Long 10Y breakeven",dir:"Long",asset:"Rates / inflation",conv:"High",horizon:"3–6 months",date:"30 Nov 2026",
  entry:2.16,target:2.50,stop:1.95,unit:"%",dp:2,pnlUnit:"bp",pnlMult:100,levelKey:"breakeven",
  instrument:"Long 10-year TIPS against short 10-year nominal Treasuries, duration-matched (or long a breakeven ETF pair). Profit if the gap between nominal and real yields widens.",
  oneLine:"Ten-year breakevens are still about 2.16% while US headline inflation runs at 3.7–3.8% and the Fed is still raising rates.",
  mispriced:"Ten-year breakeven inflation was 2.16% on 22 December, where it was at entry, while US headline CPI is 3.7% and core PCE 3.3%. The Fed raised rates again on 9 December and its median projection sees 4.6% at the end of 2027: the market reads that as a credible path back to 2%, but the inflation data are not yet showing one. November's core CPI was softer, at 2.9%, so today's PCE release matters for the case.",
  why:["Realised inflation is still well above the breakeven, and TIPS accrue that inflation in their principal for as long as it lasts.", "Inflation abroad is easing only slowly: euro-area HICP was 3.7% and UK CPI 3.6% in November, and the ECB and Bank of Japan both raised rates in December.", "Breakevens are cheap insurance: if inflation surprises up they reprice fast; if it falls, the move is slow because the Fed is already restrictive."],
  catalysts:["November PCE, 23 December", "December CPI, 13 January", "FOMC decision, 27 January", "December PCE, 28 January"],
  risks:["The Fed's higher path keeps buying credibility and compresses breakevens even while inflation stays high.", "A recession or an oil collapse pulls inflation expectations down quickly.", "Softer core prints: November core CPI was 2.9%."],
  wrong:"Two consecutive core PCE prints below 0.2% month on month, or the 10-year breakeven closing below 1.95%.",
  sizing:"Size to 1% of capital at risk to the stop: about 21 bp of breakeven move.",
  live:"DGS10",src:["street","miyano","mitrade"]},
 {id:"steepener",title:"Supply isn't priced: 5s30s Treasury curve steepener",short:"5s30s steepener",dir:"Steepener",asset:"Rates / curve",conv:"Medium",horizon:"3–9 months",date:"30 Nov 2026",
  entry:58,target:85,stop:45,unit:" bp",dp:0,pnlUnit:"bp",pnlMult:1,levelKey:"s5s30",
  instrument:"Receive 5-year, pay 30-year in DV01-neutral size (long 5-year notes, short 30-year bonds). Profit if 30-year yields rise relative to 5-year.",
  oneLine:"The 30-year pays only about 55 bp more than the 5-year, even after another Fed hike and with heavy long-end supply still to come.",
  mispriced:"The 5s30s spread was 55 bp on 21 December (5-year 4.86%, 30-year 5.41%), a little flatter than the 58 bp at entry: 5- and 30-year yields have both risen about 10 bp in December. Federal debt was above $40.8tn at the end of November and is still growing by about $2.4tn a year, so the long end keeps absorbing more supply for little extra yield.",
  why:["Hiking cycles flatten the front of the curve (10Y−2Y is about +16 bp), but 5s30s is driven more by term premium, which rises with deficits and inflation uncertainty.", "The Treasury's growing interest bill means more coupon issuance; the long end has to clear that supply, with 2-, 5- and 7-year auctions on 28–29 December and 10- and 30-year reopenings in mid-January.", "Real yields have kept rising, to 2.87% on 21 December: investors are asking for more compensation for duration."],
  catalysts:["FOMC minutes, 30 December", "Treasury auctions, 28–29 December and 11–13 January", "Quarterly refunding announcement, 3 February"],
  risks:["Recession fears: a growth scare rallies the long end and flattens the curve.", "A dovish Fed pivot steepens via the 5-year instead, which still helps but changes the risk profile.", "Pension and insurer demand for long bonds at year-end."],
  wrong:"5s30s closes below 45 bp, or the Fed signals rate cuts within six months.",
  sizing:"DV01-neutral; risk 13 bp of spread to the stop. Target is 2:1 reward to risk.",
  live:"DGS30",src:["street","treasury"]},
 {id:"gold",title:"Positioning is washed out: long gold",short:"Long gold",dir:"Long",asset:"Commodities",conv:"Medium",horizon:"1–3 months",date:"30 Nov 2026",
  entry:3635.40,target:3950,stop:3420,unit:"",dp:0,pnlUnit:"%",levelKey:"gold",
  instrument:"Long spot gold (or a gold ETF / micro futures). Stop below the 15-month low.",
  oneLine:"Gold is near a three-week low just under $3,600 as the Fed keeps raising rates; positioning was washed out at entry.",
  mispriced:"Gold was about $3,589 in Asian trade on 23 December, about 1.3% below the $3,635.40 entry and $169 above the stop. The Fed delivered its hike on 9 December but signalled more (a 4.6% median for end-2027), futures price about an 83% chance of another rise in January, and the 10-year real yield has risen to 2.87%. The case is unchanged: the selling came from real yields and the dollar, and gold turns once that pressure peaks. That peak has not yet come.",
  why:["Speculative positioning was near the bottom of its one-year range at entry, so there are fewer forced sellers left.", "Inflation is still high (US CPI 3.7%), the classic support for gold once real-yield pressure eases.", "The dollar index is about 106, just below a 21-month high: a turn lower would help gold directly."],
  catalysts:["November PCE, 23 December", "December jobs report, 8 January", "December CPI, 13 January", "FOMC decision, 27 January"],
  risks:["The Fed signals more hikes into 2027 and real yields keep rising.", "The dollar breaks to new highs.", "Central-bank buying slows."],
  wrong:"A close below $3,420 (below the 15-month low near $3,426).",
  sizing:"Risk is about 5.9% to the stop, so position at roughly one sixth of normal notional for a 1% capital risk.",
  live:"OANDA:XAUUSD",src:["rio22dec", "n4j23dec", "fed9dec", "fxs23dec", "kitco", "miyano", "mitrade"]},
 {id:"usdjpy",title:"Two hikes, same gap: USD/JPY call spread",short:"USD/JPY 160/163 call spread",dir:"Long (capped)",asset:"FX",conv:"Medium",horizon:"1 month",date:"30 Nov 2026",
  entry:159.51,target:163,stop:null,unit:"",dp:2,pnlUnit:"%",levelKey:"usdjpy",option:{K1:160,K2:163,T:1/12,vol:10,rd:1.25,rf:3.9},
  instrument:"Buy a one-month USD/JPY 160 call and sell a 163 call. Maximum loss is the premium; maximum gain is the 3-yen width less the premium.",
  oneLine:"Both central banks hiked as expected and the rate gap did not narrow; USD/JPY sits inside the 160/163 spread near expiry.",
  mispriced:"This has played out as pitched so far. The Fed raised rates by 25 bp on 9 December and the Bank of Japan by 25 bp to 1.50% on 18 December, so the interest-rate gap that drives the carry trade is unchanged. USD/JPY was 161.67 on 18 December and 161.64 in Asian trade on 23 December, inside the 160/163 call spread. With the one-month spread close to expiry, the main question is whether Tokyo intervenes first.",
  why:["Carry still pays: US policy rates are about 2.6 points above Japan's.", "The BoJ hiked with guidance that it will keep raising only as its outlook is realised, and two members voted to hold: not the hawkish signal that would rescue the yen.", "Intervention risk near 162–163 is why the structure is capped: the spread does not pay for the part of the move intervention would take back."],
  catalysts:["Governor Ueda at Keidanren, 24 December", "Tokyo CPI, 25 December", "Ministry of Finance comments on intervention", "Option expiry around the end of December"],
  risks:["Actual intervention: Tokyo sells dollars and USD/JPY drops several yen in minutes.","A hawkish BoJ that signals more hikes.","A US growth scare that pulls US yields down sharply."],
  wrong:"The BoJ signals consecutive hikes into early 2027, or Japan intervenes and USD/JPY closes below 155.",
  sizing:"Premium at risk only; size so the full premium is about 0.5% of capital.",
  live:"FX:USDJPY",src:["miyano","cbcal"]},
 {id:"basis",title:"Fear without capitulation: bitcoin cash-and-carry",short:"BTC basis carry",dir:"Market-neutral",asset:"Crypto",conv:"Medium",horizon:"Ongoing, reviewed weekly",date:"30 Nov 2026",
  entry:11.0,target:null,stop:4,unit:"% a year",dp:1,pnlUnit:"",levelKey:"funding",
  instrument:"Buy spot bitcoin and short the same amount of the bitcoin perpetual future. Collect the funding that leveraged longs pay, with no net exposure to the price.",
  oneLine:"The leverage flush came on 4–5 December; the trade now depends on funding staying above cash.",
  mispriced:"At entry, funding on bitcoin perpetuals was about +11% a year while one-month bills yielded around 4%: leveraged longs were paying a large premium to stay long in 'Extreme Fear'. The washout the pitch said had not yet happened came in early December, when bitcoin broke $50,000 with about $3.67bn of liquidations and bottomed near $40,800 on 5 December. The premium that remains is shown live on this page; the trade earns it only while funding stays above the 4% stop.",
  why:["The trade is delta-neutral: if bitcoin falls, the short perpetual gains what the spot loses.", "A leverage flush usually resets funding lower; if funding stays above cash after one, the premium is persistent.", "One-month Treasury bills yield about 4.3%: that is the hurdle the funding rate has to clear."],
  catalysts:["Funding rate (live on this page)", "Open interest after the December flush", "US spot-ETF flows: about $902m out over 14–18 December"],
  risks:["Funding turns negative and the trade starts to cost money.","Exchange or counterparty failure on the derivatives leg.","A sharp rally forces margin calls on the short leg; keep it well collateralised."],
  wrong:"Seven-day average funding below 4% a year, at which point cash pays the same with less risk.",
  sizing:"Capital-intensive but low-volatility; keep the short leg at no more than 2x leverage.",
  live:"funding",src:["btcdec", "bitget21dec", "pillows", "fortune"]}
];

/* ===== Deep dives: long-form research. Each section is [heading, paragraph]. ===== */
const DEEP = [
 {id:"inflation",t:"Inflation is still running hot, and the bond market is still not pricing it",d:"23 Dec 2026 (first published 30 Nov)",read:"7 min",tag:"Macro",idea:"breakevens",src:["cpi10dec", "pce22dec", "fed9dec", "nfp4dec", "claims17dec", "cb22dec", "ezhicp17dec", "ecb17dec", "ukcpi16dec", "boe17dec", "jpcpi18dec", "boj18dec", "fxs23dec", "fredpipe"],
  key:[["US CPI (Nov)", "3.7%"], ["Core PCE (Oct)", "3.3%"], ["10Y breakeven", "2.16%"], ["Jan Fed hike priced", "~83%"]],
  s:[["Update, 23 December", "Rewritten after the Fed's December hike, November's CPI and jobs reports and the December round of central-bank decisions. November PCE is due at 13:30 UK today."],
     ["The data", "US consumer prices rose 3.7% in the year to November, though they fell 0.1% on the month; core CPI rose 2.9%. The Fed's preferred gauge, core PCE, was 3.3% in October, with headline PCE at 3.8%. For November PCE, economists expect core at about +0.2% on the month and 3.3% on the year."],
     ["What the market prices", "The ten-year breakeven was 2.16% on 22 December, the same as at the end of November. Nominal 10-year yields have risen to about 5.02% and real yields to 2.87%, so the extra yield has come through real rates, not inflation compensation. The market still prices inflation averaging about 2.2% for a decade from a run rate above 3%."],
     ["What the Fed did", "The FOMC raised its range by 25 bp to 4.00–4.25% on 9 December, by 12 votes to 0, its second rise of 2026, and its median projection puts the rate at 4.6% at the end of 2027. Futures give about an 83% chance of another quarter point on 27 January. A Fed that keeps tightening while inflation stays above 3% is buying credibility, the main reason breakevens have not moved."],
     ["Jobs softening, not collapsing", "Payrolls fell by 6,000 in November and earlier months were revised down by 78,000, but unemployment slipped to 4.0% and weekly claims were 181,000 in mid-December. Consumers feel it: the Conference Board's confidence index fell to 92.2 in December from 102.4."],
     ["The international picture", "Euro-area inflation eased to 3.7% in November (core 2.4%) and the ECB raised its deposit rate to 2.75%. UK CPI held at 3.6%; the Bank of England held at 4.00% by five votes to four and now sees inflation near 4% by mid-2027, not 5%. Japan's national core inflation was 2.6% and the BoJ hiked to 1.50%."],
     ["What to watch", "November PCE today; December CPI on 13 January; the Fed on 27 January; December PCE on 28 January. Two core PCE prints below 0.2% a month would weaken the case for breakevens; more at 0.3% would make 2.16% hard to defend."]]},
 {id:"yen",t:"Fed versus BoJ: two hikes, and the yen is no stronger",d:"23 Dec 2026 (first published 30 Nov)",read:"6 min",tag:"FX",idea:"usdjpy",src:["fed9dec", "boj18dec", "fredpipe", "n4j23dec", "jpcpi18dec", "fxs23dec", "yen"],
  key:[["USD/JPY (23 Dec)", "161.6"], ["BoJ rate", "1.50%"], ["Fed range", "4.00–4.25%"], ["Japan core CPI (Nov)", "2.6%"]],
  s:[["Update, 23 December", "Rewritten after both decisions: the Fed hiked on 9 December and the Bank of Japan on 18 December."],
     ["What happened", "The Fed raised rates by 25 bp on 9 December and the Bank of Japan by 25 bp to 1.50% on 18 December, by seven votes to two. Both moves were expected, and the gap between US and Japanese policy rates, about 2.6 points, is where it was at the end of November."],
     ["The market's verdict", "USD/JPY was 161.67 on 18 December and 161.64 in Asian trade on 23 December, up from about 159.5 at the end of November. The BoJ said it would keep raising rates only as its outlook is realised, and two members wanted to hold: the market read a slow path."],
     ["Why the gap matters more than the hike", "Borrowing yen to hold dollars still earns the rate difference, and as long as the Fed moves in step with the BoJ, that difference does not shrink. Futures put about an 83% chance on another Fed rise in January; the BoJ meets next on 22 January."],
     ["The intervention ceiling", "Tokyo has intervened near these levels before, and the higher USD/JPY goes, the more likely it acts. That is why a capped call spread, not an outright long, is the structure: it profits from a grind higher without paying for the part of the move intervention would take back."],
     ["What would change the view", "A BoJ that signals consecutive hikes, Tokyo inflation surprising up (December figures are due on 25 December), or a US growth scare that pulls Treasury yields sharply lower would narrow the rate gap and support the yen."]]},
 {id:"nvidia",t:"Nvidia: from a governance shock to export curbs",d:"23 Dec 2026 (first published 30 Nov)",read:"5 min",tag:"Equities",idea:null,src:["nvda", "nvda2", "xin23dec", "piq23dec", "ceo22dec", "n4j23dec", "brec23dec"],
  key:[["Credit rating (22 Dec)", "AA−"], ["Stock, 22 Dec", "−4.6%"], ["SOX, 22 Dec", "−4.57%"], ["SOX, 2026", "about +36%"]],
  s:[["Update, 23 December", "Rewritten after S&P Global's downgrade and the House vote on China chip exports on 22 December."],
     ["November's shock", "Nvidia's chief executive, Jensen Huang, resigned on 13 November amid investigations into his personal conduct; the stock fell about 33% before the board reinstated him on 23 November, when it rose about 31% in a day and lifted the Nasdaq about 6.5%. The investigations continue."],
     ["December's two blows", "On 22 December S&P Global cut Nvidia's long-term credit rating one notch to AA− from AA, citing management oversight failures. The same day the House passed, by 331 votes to 0, a bill to tighten controls on exports of advanced AI chips and chipmaking equipment to China and sent it to the President. Nvidia fell 4.6%, AMD 5.8% and the Philadelphia semiconductor index 4.57%."],
     ["The policy question", "President Trump told the Wall Street Journal the bill could harm the US chip industry and, asked whether he would sign it, said: \"We'll see.\" China's Commerce Ministry warned of countermeasures. Whether the bill becomes law is now the swing factor for the sector."],
     ["Why one stock still moves the market", "On 22 December nine of the 11 S&P 500 sectors rose, yet the index fell 0.42% because technology fell 2.06%. Index exposure is heavily single-name exposure, and the chip names carry it. Japan felt it too: chip-equipment makers led the Nikkei lower on 23 December."],
     ["What to watch", "The President's decision on the chip bill, any Chinese countermeasures, and whether the semiconductor index, up about 36% in 2026 but some 34% below its June high, holds its December gains."]]},
 {id:"ipo",t:"Record supply: what Anthropic's IPO tells us about AI valuations",d:"23 Dec 2026 (first published 30 Nov)",read:"5 min",tag:"Equities",idea:null,src:["ant", "ant2", "inv22dec", "ceo22dec"],
  key:[["Raised", "$81.3bn"], ["IPO price", "$83"], ["First-day close", "$97.17"], ["Opening trade", "$111.50"]],
  s:[["Update, 23 December", "December added export curbs and an Nvidia downgrade to the pressure on AI valuations."],
     ["The deal", "Anthropic priced its IPO at $83 a share on 18 November, selling 980 million shares and raising $81.3bn, the largest IPO on record, ahead of SpaceX's $75bn earlier in the year. Bloomberg reported the book was about six times oversubscribed."],
     ["The first weeks", "The shares opened at $111.50, valuing the company at roughly $2 trillion, then faded to close the first day at $97.17, up 17%. Within three trading days they slipped below the IPO price in a wider tech sell-off, before rebounding on 30 November on revenue forecasts and index inclusion."],
     ["December", "The AI complex has stayed under pressure. On 22 December US chip-export curbs and a credit downgrade for Nvidia hit the sector; Anthropic's shares were down close to 2% before the New York open and the semiconductor index fell 4.57% on the day."],
     ["Why supply matters", "A record $81bn of new stock, alongside SpaceX's listing, has to be bought by someone. Large issuance soaks up money that would otherwise go into existing shares, one reason AI stocks struggled in November even before the Nvidia news."],
     ["The takeaway", "Appetite for AI is still strong enough to absorb record deals, but the fade from the opening price and December's policy risk show that valuations and politics, not access to capital, are now the constraints."]]},
 {id:"crypto",t:"Crypto: the capitulation came",d:"23 Dec 2026 (first published 30 Nov)",read:"5 min",tag:"Crypto",idea:"basis",src:["btcdec", "bitget21dec", "fredpipe", "fed9dec"],
  key:[["December low", "~$40,800 (5 Dec)"], ["Bitcoin, 23 Dec", "~$47,100"], ["Liquidations, 4 Dec", "~$3.67bn"], ["Fear & greed (21 Dec)", "14"]],
  s:[["Update, 23 December", "Rewritten after December's leverage flush: the capitulation this piece said had not happened came on 4–5 December."],
     ["The flush", "Bitcoin broke the $58,000 floor on 3 December, fell below $50,000 on 4 December with about $3.67bn of liquidations, mostly longs, and bottomed near $40,800 on 5 December, about 68% below its October 2025 high of about $126,000."],
     ["Since then", "Bitcoin rebounded to about $51,000 on 9 December, the day of the Fed's hike, slid to about $42,500 on 16 December as US spot ETFs saw about $902m of outflows over 14–18 December, and squeezed back to about $47,000 on 19 December. It was about $47,100 on Coinbase early on 23 December; ether was about $1,519."],
     ["The mood", "The crypto fear and greed index was 14 on 21 December, deep in 'Extreme Fear'. Readings this low have often come near local lows, but they describe mood rather than time a turn."],
     ["Macro links", "The Fed's December hike, real yields near 2.9% and a dollar index near 106 all weigh on assets that pay no income. A turn in real yields or the dollar would matter more for bitcoin than crypto-specific news."],
     ["What it means for the carry trade", "A flush usually resets perpetual funding lower. The basis-carry pitch earns the funding premium only while it stays above its 4% stop; the live funding rate is on the Signals desk and the pitch page."]]}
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
/* each deep dive carries its own src */
IDEAS.find(x=>x.id==="steepener").src=["fredpipe","street","treasury"];IDEAS.find(x=>x.id==="breakevens").src=["cpi10dec","pce22dec","fed9dec","fredpipe","pce","boe"];IDEAS.find(x=>x.id==="usdjpy").src=["fed9dec","boj18dec","fredpipe","n4j23dec","yen"];

/* ===== More trade ideas (same structure as IDEAS above) ===== */
IDEAS.push(
 {id:"oil",title:"The war premium is leaving: short Brent crude",short:"Short Brent",dir:"Short",asset:"Commodities",conv:"Medium",horizon:"3–6 months",date:"30 Nov 2026",theme:"oil",
  entry:90.60,target:80,stop:97,unit:"",dp:2,pnlUnit:"%",levelKey:"brent",
  instrument:"Short Brent futures (a deferred contract such as June 2027 reduces roll exposure). A bear put spread caps the risk if you prefer options.",
  oneLine:"Stopped out on 1 December, when Brent closed at $98.28 above the $97 stop. Kept here as the record of the call.",
  mispriced:"At entry Brent was $90.60, down from $117.64 in early November, and the case was that the war premium was leaving as Gulf supply recovered and a 2027 surplus built. The $97 stop was hit the next day. Brent later fell to $83.33 on 15 December, below the entry, but the pitch was already closed; on 22 December it jumped 3.6% to $93.90 after more attacks on Gulf shipping.",
  why:["Supply is coming back: Gulf exports are recovering via bypass pipelines, ship-to-ship transfers and new capacity due in 2027.",
       "Demand is slowing as central banks hike into a weaker global economy.",
       "OPEC+ has frozen targets rather than cut: it has no appetite to defend price while members are already under quota."],
  catalysts:["Closed: stopped out on 1 December", "For the record: EIA Short-Term Energy Outlook and OPEC+ 2027 framework", "Gulf shipping attacks"],
  risks:["Escalation around the Strait of Hormuz: Iran has widened its list of targeted vessels.","A coordinated OPEC+ cut.","A weaker dollar lifting all commodities."],
  wrong:"Brent closes above $97, or Gulf shut-ins rise back above 5 million barrels a day.",
  sizing:"Risk is about 7% to the stop; size so a stop-out costs 1% of capital.",
  live:"TVC:UKOIL",src:["nation23dec", "fredpipe", "oil", "eia", "opec"]},
 {id:"credit",title:"Stress starts at the bottom: long investment grade, short high yield",short:"HY over IG decompression",dir:"Long spread",asset:"Credit",conv:"Medium",horizon:"3–6 months",date:"30 Nov 2026",theme:"credit",
  entry:278,target:340,stop:250,unit:" bp",dp:0,pnlUnit:"bp",pnlMult:1,levelKey:"hyig",
  instrument:"Buy protection on the CDX High Yield index and sell protection on CDX Investment Grade, sized to equal spread duration (or short HYG against long LQD, duration-hedged). Profit if the gap between high-yield and investment-grade spreads widens.",
  oneLine:"The HY–IG gap has narrowed to 261 bp, 11 bp above the stop, as stocks recovered.",
  mispriced:"The gap between high-yield and investment-grade spreads was 261 bp on 21 December (3.57% against 0.96%), down from 278 bp at entry and 11 bp above the 250 bp stop. High-yield spreads have come in from 3.77% as equities recovered. The case remains that the Fed's hikes (another on 9 December, with more signalled) land first on floating-rate, lower-rated borrowers, but so far the market has moved against it.",
  why:["Lower-rated companies borrow more at floating rates: around 40% of small-cap debt floats, against under 10% for large companies, so each Fed hike lands on them first.", "The Fed is still tightening: futures price about an 83% chance of another rise in January.", "Investment grade is supported by strong balance sheets and buyers seeking yields near 6%, so the pair isolates the part of the market most exposed to tighter money."],
  catalysts:["FOMC minutes, 30 December", "December jobs report, 8 January", "Default and downgrade data"],
  risks:["A dovish Fed or a soft landing compresses high-yield spreads.","Investment-grade supply widens IG spreads and hurts the long leg.","Index roll and basis effects."],
  wrong:"The HY–IG gap closes below 250 bp, or high-yield spreads fall back under 3.2% (their 12 November level).",
  sizing:"Duration-matched legs; risk 28 bp of the gap to the stop.",
  live:null,src:["fredpipe", "fed9dec", "hy", "hy2", "ccc", "smallrate", "alloc"]},
 {id:"india",title:"The oil hedge with momentum: long Indian equities",short:"Long Nifty 50",dir:"Long",asset:"Equities / EM",conv:"Medium",horizon:"3–6 months",date:"30 Nov 2026",theme:"oil",
  entry:26150.55,target:28000,stop:24900,unit:"",dp:0,pnlUnit:"%",levelKey:"nifty",
  instrument:"Long Nifty 50 futures (or an India ETF in US dollars, which adds rupee exposure).",
  oneLine:"The Nifty has slipped to about 25,450 as the RBI hiked by 50 bp and inflation rose to 6.17%.",
  mispriced:"The Nifty closed at 25,446.30 on 22 December, about 2.7% below the 26,150.55 entry and 546 points above the stop. December brought a 50 bp rise in the RBI's repo rate to 6.00% on 4 December, November CPI inflation of 6.17%, and Brent back at $93.90 on 22 December. The case is still that foreign investors, net sellers for 2026 even after November's record buying, have room to rebuild positions in the large market least exposed to AI.",
  why:["The rupee has held its November gain: about 92.3 per dollar on 18 December against 92.4 at entry.", "Global money rotating out of AI-heavy markets is looking for domestic growth stories, and India has the least AI exposure among large markets.", "Momentum after a long underperformance tends to persist while foreign ownership is rebuilding."],
  catalysts:["RBI decision, 5 February", "Monthly foreign portfolio flow data", "Oil prices after the Gulf attacks"],
  risks:["Oil spikes again on a Hormuz escalation.","A strong dollar and Fed hikes pull money back out of emerging markets.","Valuations are not cheap after the rally."],
  wrong:"A close below 24,900, or foreign flows turning to sustained net selling.",
  sizing:"Risk is about 4.8% to the stop.",
  live:"NSE:NIFTY",src:["univ22dec", "rbi4dec", "incpi14dec", "nifty", "fpi", "fpi2"]},
 {id:"japan",title:"The index is not the market: long Topix, short Nikkei 225",short:"Topix over Nikkei (short NT ratio)",dir:"Short ratio",asset:"Equities / Japan",conv:"Medium",horizon:"1–3 months",date:"30 Nov 2026",theme:"crowd",
  entry:15.49,target:14.60,stop:15.95,unit:"",dp:2,pnlUnit:"%",levelKey:"nt",
  instrument:"Long Topix futures, short Nikkei 225 futures in equal value (the 'NT ratio' trade). Profit if broad Japanese stocks beat the chip-heavy Nikkei.",
  oneLine:"The BoJ hiked as expected; the NT ratio is about 15.5, close to entry, with chip stocks under pressure again.",
  mispriced:"The Bank of Japan raised rates to 1.50% on 18 December, which helps the banks that weigh more in the Topix. The NT ratio was about 15.56 on 22 December (Nikkei 61,013.60, Topix 3,921.51), slightly above the 15.49 entry, and about 15.5 in morning trade on 23 December, when chip names fell after the US chip-export bill. The price-weighted Nikkei still carries the AI-hardware risk the pitch is short.",
  why:["BoJ hikes widen bank lending margins; banks are a large part of the Topix and a small part of the Nikkei, and the BoJ says it will keep raising rates if its outlook holds.", "US curbs on chip exports to China hit Japan's chip-equipment makers, such as Advantest and Tokyo Electron, which dominate the Nikkei.", "The pair is close to market-neutral, so it isolates the concentration call from the direction of Japanese stocks."],
  catalysts:["BoJ decision and Outlook Report, 22 January", "The US chip-export bill: President Trump's decision", "Japanese bank results"],
  risks:["A renewed AI rally (for example on Nvidia or SoftBank news) lifts the Nikkei's chip names.","A dovish BoJ that skips the hike.","Yen moves affect exporters in both indices differently."],
  wrong:"The NT ratio closes above 15.95.",
  sizing:"Equal notional legs; risk about 3% of the ratio to the stop.",
  live:"INDEX:NKY",src:["xin22dec", "brec23dec", "boj18dec", "cnbc", "nkyfall", "nky2", "boj", "alloc"]},
 {id:"eurgbp",title:"Two central banks, two speeds: short EUR/GBP",short:"Short EUR/GBP",dir:"Short",asset:"FX",conv:"Medium",horizon:"1–3 months",date:"30 Nov 2026",theme:"inflation",
  entry:0.8385,target:0.8250,stop:0.8460,unit:"",dp:4,pnlUnit:"%",levelKey:"eurgbp",
  instrument:"Short EUR/GBP spot or forwards (sell euros, buy sterling). Earn the interest-rate difference while you wait.",
  oneLine:"The ECB hiked and the Bank of England held, narrowing the rate gap; the pair is still below entry.",
  mispriced:"The rate gap narrowed in December rather than widening: the ECB raised its deposit rate to 2.75% on 17 December, while the Bank of England held at 4.00% by five votes to four, with four members wanting 4.25%. Sterling's advantage is now 1.25 points, not 1.5. EUR/GBP was 0.8362 on 18 December, below the 0.8385 entry. The case still rests on the BoE having further to go: futures price about a 60% chance of a February rise, while ECB sources point to March at the earliest.",
  why:["UK inflation is 3.6% with services at 3.7%, and the BoE still sees it near 4% by mid-2027.", "Euro-area inflation is easing (3.7% in November, core 2.4%), giving the ECB less reason to keep pace.", "Carry: the rate difference still pays the position about 1.25% a year."],
  catalysts:["Euro-area flash inflation, 6 January", "UK CPI, 20 January", "ECB and Bank of England decisions, 4 February"],
  risks:["A UK fiscal scare pushes gilt yields up for the wrong reasons and weakens sterling.","The ECB hikes aggressively.","A global risk-off move favours the euro."],
  wrong:"A close above 0.8460, or the Bank of England signalling a pause.",
  sizing:"Risk about 0.9% to the stop.",
  live:"FX:EURGBP",src:["ecb17dec", "boe17dec", "boe17b", "ukcpi16dec", "ezhicp17dec", "boe", "kpmg", "gilt", "ecb", "tvq"]},
 {id:"copper",title:"The AI-demand scare in copper went too far: copper call spread",short:"Copper 12,500/13,500 call spread",dir:"Long (capped)",asset:"Commodities",conv:"Low",horizon:"2 months",date:"30 Nov 2026",theme:"crowd",
  entry:12297,target:13500,stop:null,unit:"",dp:0,pnlUnit:"%",levelKey:"copper",option:{K1:12500,K2:13500,T:2/12,vol:25,rd:3.9,rf:3.9},
  instrument:"Buy a two-month LME copper 12,500 call and sell a 13,500 call (or the COMEX equivalent). Maximum loss is the premium.",
  oneLine:"Copper is near $12,000, below the 12,500 strike, with about five weeks left on the call spread.",
  mispriced:"LME copper traded around $11,900–12,040 on 22 December, below the 12,297 entry and the 12,500 lower strike, and above the $11,571 November low that would prove the pitch wrong. The case is unchanged: physical demand from China and grid spending looked firmer than November's AI-demand scare implied. The two-month spread runs to about the end of January, so copper needs to rise about 4% for it to start paying.",
  why:["Physical tightness in China: very low Shanghai stocks and record import premiums.",
       "Structural demand from power grids, electrification and data centres has not changed.",
       "A call spread keeps the cost low in a market that is still volatile."],
  catalysts:["China official PMIs, 31 December", "China Q4 GDP and December activity, 18 January", "LME and COMEX inventory data"],
  risks:["Rising LME stocks suggest the bounce was sentiment, not demand.","US stocks of about 800,000 short tons accumulated ahead of tariffs could flow back.","Higher rates and a strong dollar."],
  wrong:"Copper back below $11,571 (the November low).",
  sizing:"Premium at risk only; low conviction, so half the usual size.",
  live:"CAPITALCOM:COPPER",src:["admcu22dec", "copper", "copper2"]}
);
IDEAS.find(x=>x.id==="breakevens").theme="inflation";IDEAS.find(x=>x.id==="steepener").theme="inflation";IDEAS.find(x=>x.id==="gold").theme="crowd";IDEAS.find(x=>x.id==="usdjpy").theme="crowd";IDEAS.find(x=>x.id==="basis").theme="crowd";

/* Themes that connect the ideas */
const THEMES = [
 {id:"inflation",t:"Inflation is sticky, and central banks are still hiking",d:"Six of 11 central banks hiked in December, including the Fed, ECB and Bank of Japan; US CPI is 3.7% and core PCE 3.3%. Ten-year breakevens are still about 2.16%."},
 {id:"oil",t:"The war premium is leaving oil",d:"The short-Brent pitch was stopped out on 1 December. Brent then fell to $83 by mid-December before jumping to $93.90 on 22 December on Gulf shipping attacks; India is the importer most exposed to that swing."},
 {id:"crowd",t:"Fade the crowd where positioning is extreme",d:"Gold near a three-week low, the yen carry gap unchanged after both hikes, crypto's leverage flush in early December, and chip names leading the Nikkei down again."},
 {id:"credit",t:"Late-cycle stress shows up at the bottom first",d:"High-yield spreads have narrowed to 3.57% from 3.77% and the HY–IG gap to 261 bp, close to the stop, even as the Fed keeps hiking."}];

/* Cross-asset house view. View: OW overweight, N neutral, UW underweight. */
const HOUSE = [
 ["US equities","N","Index risk is still concentrated: on 22 December the semiconductor index fell 4.6% while nine of 11 sectors rose. Prefer breadth to the cap-weighted index.",[]],
 ["European equities","N","The STOXX 600 is up about 1% in December, at 650.54 after four straight gains, but the ECB raised rates again on 17 December.",[]],
 ["Japanese equities","OW","Own the broad market, not the chip-heavy Nikkei; the BoJ's rise to 1.50% on 18 December helps the banks.",["japan"]],
 ["Emerging markets: India","OW","A soft December after a record November: the RBI hiked 50 bp to 6.00% and CPI rose to 6.17%. Light foreign positioning is still the case.",["india"]],
 ["US Treasuries","UW","Underweight the long end: the 30-year yields 5.41% and supply keeps coming. Curve steepener rather than outright duration.",["steepener"]],
 ["Inflation-linked bonds","OW","Breakevens about 2.16% while US CPI runs at 3.7% and core PCE at 3.3%.",["breakevens"]],
 ["Investment-grade credit","N","Spreads about 0.96%: strong balance sheets, but little room to tighten further.",["credit"]],
 ["High-yield credit","UW","Spreads have narrowed to 3.57%, but floating-rate borrowers take each Fed hike first.",["credit"]],
 ["US dollar","N","The dollar index is about 106, just below a 21-month high, and the Fed is still hiking. Long only against the yen, with capped risk.",["usdjpy"]],
 ["Sterling","OW","The Bank of England held at 4.00% by 5–4, with a February rise about 60% priced; short EUR/GBP.",["eurgbp"]],
 ["Gold","OW","Near a three-week low below $3,600; waiting for real-yield pressure to peak.",["gold"]],
 ["Oil","UW","The short-Brent pitch was stopped out on 1 December; Brent rose to $93.90 on 22 December after attacks on Gulf shipping.",["oil"]],
 ["Industrial metals","N","Copper near $12,000, below the call-spread strikes; capped exposure only.",["copper"]],
 ["Crypto","N","Bitcoin about $47,000 after a December low near $40,800; harvest funding rather than take a direction.",["basis"]],
 ["Volatility","N","VIX at 17.35 on 22 December, down from about 24 at the end of November; thin holiday trading can exaggerate moves.",[]]];

/* S&P 500 sector views: [sector, November %, year to date %, view, why] (null = not on the record) */
const SECTORS = [
 ["Energy",-11.8,29.9,"UW","Still the best sector of 2026, though its lead has shrunk; oil's swing back to $94 on Gulf attacks is the risk to the view."],
 ["Information technology",-9.7,6.0,"N","Chip-export curbs and Nvidia's credit downgrade hit the group on 22 December, when tech fell 2.06%."],
 ["Consumer staples",null,15.3,"N","A crowded defensive: good in a slowdown, but expensive after a strong year."],
 ["Health care",null,15.0,"OW","Among the year's leaders; earnings less tied to rates or AI."],
 ["Financials",null,-2.4,"OW","Lagging in 2026, but large banks gain from higher rates; fourth-quarter results start on 14 January."],
 ["Industrials",null,3.4,"N","Grid and defence spending support, but sensitive to tariffs and a slowdown."],
 ["Materials",null,7.2,"N","Copper is near $12,000; see the copper idea for a capped way in."],
 ["Utilities",null,0.2,"N","AI power demand against 5% bond yields: roughly flat for the year."],
 ["Communication services",null,-7.4,"N","Worst sector of the year; platform names have de-rated."],
 ["Consumer discretionary",null,-4.2,"UW","Consumer confidence fell to 92.2 in December; rate hikes squeeze households."],
 ["Real estate",null,10.4,"UW","Up about 10% in 2026, but real yields near 2.9% keep pressure on valuations."]];
const SECTOR_SRC = ["sectors","kalk16dec","alloc"];   /* November column from sectors; 2026 to date is sector-fund total return to 15 Dec (kalk16dec) */

/* More deep dives */
DEEP.push(
 {id:"oil",t:"Oil: the glut case meets the Gulf",d:"23 Dec 2026 (first published 30 Nov)",read:"6 min",tag:"Commodities",idea:"oil",src:["oil", "eia", "opec", "nation23dec", "fredpipe", "brec23dec"],
  key:[["Brent, 22 Dec", "$93.90"], ["Brent, 15 Dec", "$83.33"], ["Short-Brent pitch", "Stopped 1 Dec"], ["Early-Nov peak", "$117.64"]],
  s:[["Update, 23 December", "Rewritten after Brent's swing from $83 to $94 in December and the stop-out of the short-Brent pitch."],
     ["How we got here", "The Iran war shut in Middle East supply, peaking at 10.9 million barrels a day in May. In early November Brent settled at $117.64 with OPEC+ producing 4.2 million barrels a day below its quotas, because barrels could not get out. Shut-ins fell to about 2.5 million barrels a day by October, and Brent ended November at $90.60."],
     ["What happened to the pitch", "The short-Brent pitch, entered at $90.60 on 30 November, was stopped out the next day when Brent closed at $98.28, above its $97 stop. Brent then did what the pitch expected, falling to $83.33 by 15 December as Gulf supply kept recovering, but the position was closed: right on direction, wrong on timing, and the stop still cost a full R."],
     ["The Gulf is not done", "On 22 December Brent settled 3.6% higher at $93.90 and WTI 3.3% higher at $84.34 after more attacks on tankers in the Gulf and Houthi-claimed strikes on Saudi energy facilities. Oil eased early on 23 December after President Trump said there were no plans to attack Iran."],
     ["What forecasters saw", "In November the US Energy Information Administration expected global inventories to build by 3.5 million barrels a day in the first half of 2027, taking Brent below $90 in the second quarter. December's swings show how quickly security events can overwhelm that supply picture."],
     ["Who wins", "Importers, when prices fall. India is the clearest case: lower oil narrows its trade deficit and supports the rupee, which is why the short-oil and long-India ideas sat together. The jump back above $90 is a headwind for that pairing."]]},
 {id:"credit",t:"Credit is cracking at the bottom, not yet at the top",d:"23 Dec 2026 (first published 30 Nov)",read:"5 min",tag:"Credit",idea:"credit",src:["fredpipe", "hy", "hy2", "ccc", "smallrate", "fed9dec", "fxs23dec"],
  key:[["HY spread (21 Dec)", "3.57%"], ["IG spread (21 Dec)", "0.96%"], ["HY–IG gap", "261 bp"], ["Late-Nov HY peak", "3.77%"]],
  s:[["Update, 23 December", "Rewritten after December's tightening in spreads, which has taken the decompression pitch close to its stop."],
     ["The numbers", "The ICE BofA US high-yield spread was 3.57% on 21 December, narrower than the 3.77% of late November, the widest since May 2025. Investment-grade spreads were 0.96%. The gap between them, 261 bp, has narrowed from 278 bp at the end of November."],
     ["Credit followed stocks back", "As equities recovered in December, high-yield spreads came in with them. That weakens the argument that credit was signalling trouble ahead of stocks; it may instead have been pricing the Fed's December hike."],
     ["Why the bottom cracks first", "Smaller and weaker companies borrow at floating rates: about 40% of Russell 2000 companies' debt floats, against under 10% for large companies. Each Fed hike passes straight into their interest bill, while large companies locked in fixed rates years ago."],
     ["The Fed is not done", "The Fed raised rates again on 9 December and futures price about an 83% chance of another rise in January. That is the pressure the decompression pitch is built on; it stands 11 bp above its 250 bp stop."],
     ["What to watch", "The FOMC minutes on 30 December, the December jobs report on 8 January, and whether high-yield spreads move back above 4% for several days."]]},
 {id:"india",t:"India after its record month",d:"23 Dec 2026 (first published 30 Nov)",read:"5 min",tag:"Emerging markets",idea:"india",src:["univ22dec", "rbi4dec", "incpi14dec", "nifty", "fpi", "fpi2", "nation23dec", "fredpipe"],
  key:[["Nifty, 22 Dec", "25,446.30"], ["Nifty, December", "about −2.7%"], ["RBI repo rate", "6.00%"], ["CPI (Nov)", "6.17%"]],
  s:[["Update, 23 December", "Rewritten after the RBI's 50 bp hike, November's inflation print and a softer December for Indian stocks."],
     ["November", "The Nifty 50 rose about 13% in November, its best month in over six years, to 26,150.55, on a record ₹1.54 lakh crore of foreign buying; foreign investors were still about ₹1.41 lakh crore net sellers for the year."],
     ["December", "The Nifty closed at 25,446.30 on 22 December, about 2.7% lower for the month, and the Sensex at 82,806.55. The Reserve Bank of India raised its repo rate by 50 bp to 6.00% on 4 December, by five votes to one, keeping its stance at 'calibrated tightening', and November CPI inflation rose to 6.17%, with food inflation at 9.04%."],
     ["Oil cuts both ways", "India imports most of its oil. Brent's fall to $83 in mid-December helped; its jump to $93.90 on 22 December after Gulf attacks does not. The rupee was about 92.3 per dollar on 18 December, holding November's gain."],
     ["Why it matters globally", "Money leaving the AI trade looks for growth that does not depend on it. India's domestic earnings story fits, and its low weight in global portfolios after two years of outflows leaves room to rebuild."],
     ["What to watch", "Foreign portfolio flows, oil, and the RBI's next decision on 5 February."]]},
 {id:"sectors",t:"The year energy beat technology",d:"23 Dec 2026 (first published 30 Nov)",read:"4 min",tag:"Equities",idea:null,src:["kalk16dec", "sectors", "alloc", "ceo22dec", "xin23dec"],
  key:[["Energy, 2026", "+29.9%"], ["Staples, 2026", "+15.3%"], ["Tech, 2026", "+6.0%"], ["Comm. services, 2026", "−7.4%"]],
  s:[["Update, 23 December", "Rewritten with year-to-date sector returns to 15 December and December's moves so far."],
     ["The scoreboard", "Through 15 December, sector funds show energy as the best S&P 500 sector of 2026 at +29.9% (total return), followed by consumer staples (+15.3%), health care (+15.0%) and real estate (+10.4%). Communication services (−7.4%), consumer discretionary (−4.2%) and financials (−2.4%) lag; technology is up 6.0%."],
     ["November reversed the leaders", "Both of the year's engines stalled in November: energy fell 11.8% as oil dropped, and technology fell 9.7% on AI doubts and the Nvidia shock. Yet 54% of S&P 500 stocks rose during the month: the damage was concentrated, not broad."],
     ["December so far", "The S&P 500 was down 0.36% for December at the 22 December close, while the Nasdaq Composite was up 1.09%. On 22 December technology fell 2.06% and energy rose 1.51% as chip curbs and Gulf attacks pulled in opposite directions, and nine of 11 sectors rose."],
     ["What it tells us", "The index has become a bet on a few themes. When those themes wobble, cap-weighted indices fall while the typical stock is fine. That argues for breadth, equal weighting and sector views rather than a single market call."]]}
);
DEEP.forEach(d=>{if(!d.src)d.src=[]});
