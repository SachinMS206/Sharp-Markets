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
 {id:"sensex",name:"BSE Sensex",cls:"Equities",last:85021,day:2.0,mon:null,dp:0,src:"nifty"},
 {id:"nifty",name:"Nifty 50",cls:"Equities",last:26150.55,day:2.1,mon:13,dp:2,src:"nifty",note:"Best month in over six years on record foreign buying; back above 26,000."},
 {id:"nikkei",name:"Nikkei 225",cls:"Equities",last:60070.75,day:2.32,mon:null,dp:2,src:"cnbc",note:"Price-weighted, so a few AI-chip names dominate; record 72,354 in June."},
 {id:"topix",name:"Topix",cls:"Equities",last:3878.66,day:1.66,mon:null,dp:2,src:"cnbc"},
 {id:"stoxx",name:"STOXX Europe 600",cls:"Equities",last:643.92,day:0.01,mon:-0.4,dp:2,src:"stoxx",note:"Fell far less than Wall Street in November: less AI exposure."},
 {id:"dax",name:"DAX",cls:"Equities",last:25373.68,day:-0.27,mon:null,dp:2,src:"stoxx"},
 {id:"cac",name:"CAC 40",cls:"Equities",last:8150.11,day:-0.07,mon:null,dp:2,src:"stoxx"},
 {id:"rut",name:"Russell 2000 (27 Nov)",cls:"Equities",last:2750.30,day:null,mon:null,dp:2,src:"rut",note:"Up 6.5% in Thanksgiving week; Citi flags crowded, profitable shorts."},
 {id:"us2y",name:"US 2-year (27 Nov)",cls:"Rates",last:4.69,unit:"%",day:null,mon:null,dp:2,src:"etft"},
 {id:"us10y",name:"US 10-year (27 Nov)",cls:"Rates",last:4.94,unit:"%",day:null,mon:0.005,bp:true,dp:2,src:"etft",note:"Round trip: 4.934% on 30 Oct, 5.12% on 16 Nov, 4.939% on 27 Nov."},
 {id:"us30y",name:"US 30-year (27 Nov)",cls:"Rates",last:5.33,unit:"%",day:null,mon:null,dp:2,src:"street"},
 {id:"uk10y",name:"UK 10-year gilt (27 Nov)",cls:"Rates",last:5.18,unit:"%",day:null,mon:null,dp:2,src:"gilt"},
 {id:"hy",name:"US high-yield spread (26 Nov)",cls:"Credit",last:3.77,unit:"%",day:null,mon:null,dp:2,src:"hy",note:"On 26 Nov it hit 3.77%, the widest since May 2025, with CCC spreads at 14.17%."},
 {id:"ig",name:"US investment-grade spread (26 Nov)",cls:"Credit",last:0.99,unit:"%",day:null,mon:null,dp:2,src:"hy2"},
 {id:"tips10",name:"US 10-year real (TIPS)",cls:"Rates",last:2.78,unit:"%",day:null,mon:0.118,bp:true,dp:2,src:"miyano"},
 {id:"dxy",name:"Dollar index (27 Nov)",cls:"FX",last:104.006,day:null,mon:2.09,dp:2,src:"miyano",note:"Highest in about 22 months; fifth weekly gain."},
 {id:"eurusd",name:"EUR/USD (27 Nov)",cls:"FX",last:1.09358,day:null,mon:-1.99,dp:4,src:"miyano"},
 {id:"usdjpy",name:"USD/JPY (27 Nov)",cls:"FX",last:159.513,day:null,mon:1.24,dp:2,src:"miyano"},
 {id:"usdinr",name:"USD/INR",cls:"FX",last:92.42,day:null,mon:null,dp:2,src:"goodret",note:"Rupee up 2.8% in November, its best month since 2018."},
 {id:"gbpusd",name:"GBP/USD",cls:"FX",last:1.3043,day:null,mon:null,dp:4,src:"tvq"},
 {id:"gold",name:"Gold, spot",cls:"Commodities",last:3635.40,day:-0.48,mon:-6.2,dp:2,unit:"$",src:"kitco"},
 {id:"silver",name:"Silver (27 Nov)",cls:"Commodities",last:43.738,day:null,mon:-10.56,dp:2,unit:"$",src:"miyano"},
 {id:"copper",name:"Copper, LME 3-month (27 Nov)",cls:"Commodities",last:12297,day:null,mon:-14.56,dp:0,unit:"$",src:"copper",note:"Fell about 17% to an 11-month low of $11,571 on 25 Nov before rebounding."},
 {id:"brent",name:"Brent crude",cls:"Commodities",last:90.60,day:-0.14,mon:null,dp:2,unit:"$",src:"oil",note:"First monthly fall since June as Gulf exports recover; peaked at $117.64 in early November."},
 {id:"wti",name:"WTI crude",cls:"Commodities",last:82.51,day:-0.98,mon:null,dp:2,unit:"$",src:"oil"},
 {id:"btc",name:"Bitcoin",cls:"Crypto",last:59404,day:0.6,mon:-23.5,dp:0,unit:"$",src:"pillows",note:"Eighth straight weekly loss; worst month of 2026."},
 {id:"eth",name:"Ether",cls:"Crypto",last:1655.57,day:1.38,mon:-25.36,dp:2,unit:"$",src:"fortune"},
 {id:"sol",name:"Solana (26 Nov)",cls:"Crypto",last:71.2,day:null,mon:null,dp:2,unit:"$",src:"toobit"},
 {id:"xrp",name:"XRP (26 Nov)",cls:"Crypto",last:0.945,day:null,mon:null,dp:3,unit:"$",src:"toobit"},
 {id:"bnb",name:"BNB (26 Nov)",cls:"Crypto",last:555,day:null,mon:null,dp:0,unit:"$",src:"toobit"}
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
 adm23dec:["Admirals, US PCE and GDP preview 23 December 2026: bank forecasts, 17 Dec 2026","https://admiralmarkets.com/analytics/traders-blog/us-pce-and-gdp-preview-23-december-2026"]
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
 {cb:"Federal Reserve",ccy:"USD",rate:"3.75–4.00%",mid:3.875,last:"28 Oct: hold (hiked in September)",next:"9 Dec",lean:"Hike priced: 25 bp about 85–89%, 50 bp 11–15%",src:"fed",nd:"2026-12-09",dir:"hold",region:"Americas"},
 {cb:"European Central Bank",ccy:"EUR",rate:"2.50% (deposit)",mid:2.5,last:"29 Oct: hold (hiked 10 Sep)",next:"17 Dec",lean:"Hawkish hold; a December hike needs second-round inflation",src:"kpmg",nd:"2026-12-17",dir:"hold",region:"Europe"},
 {cb:"Bank of England",ccy:"GBP",rate:"4.00%",mid:4.0,last:"5 Nov: +25 bp, 8–1 vote",next:"17 Dec",lean:"Survey median sees 4.25% in February",src:"boe",nd:"2026-12-17",dir:"hike",region:"Europe"},
 {cb:"Bank of Japan",ccy:"JPY",rate:"1.25%",mid:1.25,last:"30 Oct: hold, 8–1 (hiked 18 Sep)",next:"18 Dec",lean:"One dissent for 1.50%",src:"cbcal",nd:"2026-12-18",dir:"hold",region:"Asia-Pacific"},
 {cb:"Reserve Bank of Australia",ccy:"AUD",rate:"4.85%",mid:4.85,last:"3 Nov: +25 bp, 6–3 vote (fifth hike of 2026)",next:"8 Dec",lean:"Three members wanted to hold; CommBank expects 4.85% to stay, February still live",src:"cba",nd:"2026-12-08",dir:"hike",region:"Asia-Pacific"},
 {cb:"Norges Bank",ccy:"NOK",rate:"4.50%",mid:4.5,last:"5 Nov: hold (hiked 23 Sep)",next:"17 Dec",lean:"Prepared to raise further; new forecasts in December",src:"norges",nd:"2026-12-17",dir:"hold",region:"Europe"},
 {cb:"Reserve Bank of India",ccy:"INR",rate:"5.50% (repo)",mid:5.5,last:"7 Oct: +25 bp; stance to calibrated tightening",next:"4 Dec",lean:"Cuts off the table near term; next move a hike or a pause",src:"rbi2",nd:"2026-12-04",dir:"hike",region:"Asia-Pacific"},
 {cb:"Reserve Bank of New Zealand",ccy:"NZD",rate:"2.75%",mid:2.75,last:"28 Oct: hold, 4–3 vote",next:"9 Dec",lean:"Tighter policy 'likely to be required'; inflation seen at 4.4% in Q4",src:"rbnz",nd:"2026-12-09",dir:"hold",region:"Asia-Pacific"},
 {cb:"Bank of Canada",ccy:"CAD",rate:"2.50%",mid:2.5,last:"28 Oct: +25 bp, first hike in over three years",next:"9 Dec",lean:"May need to go further but will proceed carefully; still below 2.75% neutral",src:"boc",nd:"2026-12-09",dir:"hike",region:"Americas"},
 {cb:"Sveriges Riksbank",ccy:"SEK",rate:"2.00%",mid:2.0,last:"4 Nov: +25 bp, first hike since 2023",next:"16 Dec",lean:"Further hikes signalled; next fully priced by March 2027",src:"reuterscb",nd:"2026-12-16",dir:"hike",region:"Europe"},
 {cb:"Swiss National Bank",ccy:"CHF",rate:"0.00%",mid:0,last:"24 Sep: hold",next:"10 Dec",lean:"Expected to stay at 0%; October inflation 1.5%",src:"reuterscb",nd:"2026-12-10",dir:"hold",region:"Europe"}
];

const CALENDAR = [
 {d:"Thu 3 Dec",t:"08:30 ET",what:"US initial jobless claims (week to 28 Nov)",prev:"189k",cons:"about 195k",tag:"Macro"},
 {d:"Fri 4 Dec",t:"08:30 ET",what:"US jobs report, November",prev:"+165k, 4.1%",cons:"+90k, 4.1%",tag:"Macro"},
 {d:"Fri 4 Dec",t:"10:00 IST",what:"Reserve Bank of India decision",prev:"5.50%",cons:"",tag:"Central bank"},
 {d:"Tue 8 Dec",t:"14:30 AEDT",what:"Reserve Bank of Australia decision",prev:"4.85%",cons:"",tag:"Central bank"},
 {d:"Tue 8 Dec",t:"",what:"FOMC meeting begins",prev:"",cons:"",tag:"Central bank"},
 {d:"Wed 9 Dec",t:"14:00 ET",what:"FOMC decision, projections; Chair Warsh speaks 14:30",prev:"3.75–4.00%",cons:"+25 bp to 4.00–4.25%",tag:"Central bank"},
 {d:"Wed 9 Dec",t:"14:00 NZ",what:"Reserve Bank of New Zealand decision and statement",prev:"2.75%",cons:"",tag:"Central bank"},
 {d:"Wed 9 Dec",t:"09:45 ET",what:"Bank of Canada decision",prev:"2.50%",cons:"",tag:"Central bank"},
 {d:"Thu 10 Dec",t:"09:30 CET",what:"Swiss National Bank decision",prev:"0.00%",cons:"",tag:"Central bank"},
 {d:"Wed 16 Dec",t:"",what:"Riksbank decision",prev:"2.00%",cons:"",tag:"Central bank"},
 {d:"Thu 17 Dec",t:"10:00 CET",what:"Norges Bank decision and forecasts",prev:"4.50%",cons:"",tag:"Central bank"},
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
const SITE = {name:"Sharp Markets", email:(typeof CONTACT_EMAIL!=="undefined"?CONTACT_EMAIL:""), tagline:"Every market, explained as it moves."};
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
const RW = [["Curve 10Y−3M","+67 bp","Positive: no inversion","up"],["Sahm rule","~0.0–0.1 pp","Trigger is 0.5 pp","up"],["Initial claims","189k","Lowest since mid-Oct","up"],["High-yield spread","377 bp","Widest since May 2025","dn"]];

/* ===== Recession watch text (each section's paragraph; plain text) ===== */
const RW_TEXT = {
 curve:"An inverted curve (3-month above 10-year) has come before most US recessions, typically by 6 to 18 months. On 27 November the 10Y−3M spread was +67 bp and 10Y−2Y +22 bp: upward sloping.", curveSrc:"street",
 sahm:"The rule triggers when the three-month average unemployment rate rises 0.5 points above its low of the previous year. Unemployment has stayed in a narrow 4.1–4.2% band (4.1% in October), so the indicator sits near zero.", sahmVal:0.07, sahmSrc:"bls",
 claims:"Initial claims fell to 189,000 in the week to 21 November, below the 200,000 expected and the lowest since mid-October; continuing claims fell to 1.697 million. Sustained readings above about 300,000 have accompanied past recessions.", claimsSrc:"claims",
 credit:"US high-yield spreads were 3.77 points over Treasuries on 26 November, the widest since May 2025, with CCC-rated spreads at 14.17%; investment-grade spreads were 0.99 points, still tight. Stress is building at the bottom of the credit ladder first, which is where it showed up before past downturns. With real yields near 2.8% and the dollar at a 22-month high, conditions have also tightened through rates and currency.", creditSrc:"hy2"};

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
 today:[["Wed 23 Dec, 13:30 UK","US PCE inflation, personal income and spending (November); final Q3 GDP; durable goods","Headline PCE expected at 3.7% y/y after 3.8%; bank forecasts for core +0.2–0.26% m/m (about 3.3% y/y); Q3 GDP second estimate was 4.3%"],["Thu 24 Dec","Tokyo CPI (December); early closes","London closes from 12:30 UK; New York at 13:00 ET (18:00 UK)"],["Fri 25 Dec","Christmas Day","UK, US and European markets closed"],["Mon 28 Dec","Boxing Day holiday (UK)","London closed"]],
 levels:[["Gold","About $3,589 (Wednesday, Asian trade)","About 0.2R below the $3,635.40 long entry; the stop is $3,420, target $3,950"],["US 10-year","About 5.02% (Tuesday)","Breakeven pitch entry 2.16%, stop 1.95%, last marked 2.15% on 21 Dec; PCE at 13:30 is the next test"],["HY over IG","261 bp (21 Dec mark)","Decompression pitch entry 278 bp, stop 250 bp: about −0.6R and 11 bp from the stop"],["5s30s curve","55 bp (21 Dec mark)","Steepener entry 58 bp, stop 45 bp, target 85 bp"],["USD/JPY","161.64 (Wednesday, Asian trade)","Inside the 160/163 call spread, last marked +0.64R on 18 Dec"],["EUR/GBP","0.8362 (18 Dec mark)","Below the 0.8385 short entry (+0.30R); stop 0.8460, target 0.8250"]],
 focus:{id:"gold",text:"Sachin's long gold carries the largest share of risk among the live pitches (about 16% of the book's VaR) and at about $3,589 sits roughly 0.2R below the $3,635.40 entry, with the stop at $3,420. His case is that gold turns once real-yield pressure peaks; with the 10-year near 5% and a January rise about 83% priced, today's 13:30 PCE is the next read on whether that peak is close."},
 method:"Compiled from overnight news and the site's data for a 60-second read; rewritten automatically each weekday morning.",
 sources:["n4j23dec","xin23dec","brec23dec","piq23dec","mit23dec","fxs23dec","adm23dec"]
};

/* ===== World economy table: [economy, policy rate, inflation, unemployment] ===== */
const WORLD_ECON = [["United States","3.75–4.00%","Core PCE 3.3% (Oct)","4.1% (Oct)"],["United Kingdom","4.00%","CPI 3.6% (Oct)","—"],["Euro area","2.50%","HICP 3.8% (Sep)","—"],["Japan","1.25%","Underlying at 2% target","—"],["India","5.50% (repo)","RBI sees FY27 CPI at 5.2%","—"],["Australia","4.85%","—","—"],["Canada","2.50%","—","About 6.5%"],["New Zealand","2.75%","Seen at 4.4% in Q4","—"],["Norway","4.50%","Above target","—"],["Sweden","2.00%","—","—"],["Switzerland","0.00%","1.5% (Oct)","—"]];
const WORLD_ECON_SRC = ["bls","boe","kpmg","mitrade","reuterscb","boc","rbnz","paisa"];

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

/* ===== More trade ideas (same structure as IDEAS above) ===== */
IDEAS.push(
 {id:"oil",title:"The war premium is leaving: short Brent crude",short:"Short Brent",dir:"Short",asset:"Commodities",conv:"Medium",horizon:"3–6 months",date:"30 Nov 2026",theme:"oil",
  entry:90.60,target:80,stop:97,unit:"",dp:2,pnlUnit:"%",levelKey:"brent",
  instrument:"Short Brent futures (a deferred contract such as June 2027 reduces roll exposure). A bear put spread caps the risk if you prefer options.",
  oneLine:"Brent fell from $117.64 to about $90.60 in November, but the market is still pricing a war that is easing while a 2027 glut builds.",
  mispriced:"Brent peaked at $117.64 in early November with OPEC+ output 4.2 million barrels a day below quota, because the Iran war shut in Gulf supply. Shut-ins have since fallen from 10.9 million barrels a day at the May peak to about 2.5 million, and the US Energy Information Administration expects global inventories to build by 3.5 million barrels a day in the first half of 2027, taking Brent below $90 by the second quarter. A price still near $90 leaves room for that surplus to be priced.",
  why:["Supply is coming back: Gulf exports are recovering via bypass pipelines, ship-to-ship transfers and new capacity due in 2027.",
       "Demand is slowing as central banks hike into a weaker global economy.",
       "OPEC+ has frozen targets rather than cut: it has no appetite to defend price while members are already under quota."],
  catalysts:["EIA Short-Term Energy Outlook, 8 December","OPEC+ 2027 production framework","Weekly US inventory data"],
  risks:["Escalation around the Strait of Hormuz: Iran has widened its list of targeted vessels.","A coordinated OPEC+ cut.","A weaker dollar lifting all commodities."],
  wrong:"Brent closes above $97, or Gulf shut-ins rise back above 5 million barrels a day.",
  sizing:"Risk is about 7% to the stop; size so a stop-out costs 1% of capital.",
  live:"TVC:UKOIL",src:["oil","eia","opec"]},
 {id:"credit",title:"Stress starts at the bottom: long investment grade, short high yield",short:"HY over IG decompression",dir:"Long spread",asset:"Credit",conv:"Medium",horizon:"3–6 months",date:"30 Nov 2026",theme:"credit",
  entry:278,target:340,stop:250,unit:" bp",dp:0,pnlUnit:"bp",pnlMult:1,levelKey:"hyig",
  instrument:"Buy protection on the CDX High Yield index and sell protection on CDX Investment Grade, sized to equal spread duration (or short HYG against long LQD, duration-hedged). Profit if the gap between high-yield and investment-grade spreads widens.",
  oneLine:"High-yield spreads are the widest since May 2025 and CCC bonds are at record stress, yet investment grade has barely moved.",
  mispriced:"The US high-yield spread widened 110 bp in two months to 3.77%, the widest since May 2025, and CCC spreads reached 14.17%. Investment-grade spreads are only about 0.99%. The 278 bp gap between them prices stress as contained to the weakest borrowers; I think rate hikes push it up the quality ladder.",
  why:["Lower-rated companies borrow more at floating rates: around 40% of small-cap debt floats, against under 10% for large companies, so each Fed hike lands on them first.",
       "Credit did not join the equity rebound: on the day the S&P 500 rose 4.7%, high-yield spreads narrowed by only about 5 bp.",
       "Investment grade is supported by strong balance sheets and buyers seeking yields near 6%, so the pair isolates the part of the market most exposed to tighter money."],
  catalysts:["Fed decision, 9 December","Default and downgrade data","Leveraged-loan prices and new-issue concessions"],
  risks:["A dovish Fed or a soft landing compresses high-yield spreads.","Investment-grade supply widens IG spreads and hurts the long leg.","Index roll and basis effects."],
  wrong:"The HY–IG gap closes below 250 bp, or high-yield spreads fall back under 3.2% (their 12 November level).",
  sizing:"Duration-matched legs; risk 28 bp of the gap to the stop.",
  live:null,src:["hy","hy2","ccc","smallrate","alloc"]},
 {id:"india",title:"The oil hedge with momentum: long Indian equities",short:"Long Nifty 50",dir:"Long",asset:"Equities / EM",conv:"Medium",horizon:"3–6 months",date:"30 Nov 2026",theme:"oil",
  entry:26150.55,target:28000,stop:24900,unit:"",dp:0,pnlUnit:"%",levelKey:"nifty",
  instrument:"Long Nifty 50 futures (or an India ETF in US dollars, which adds rupee exposure).",
  oneLine:"Foreign investors poured a record ₹1.54 lakh crore into India in November, yet they are still net sellers for 2026.",
  mispriced:"India imports most of its oil, so the fall in crude is a direct tailwind to its trade balance, inflation and the rupee. The Nifty rose about 13% in November, its best month in over six years, on record foreign buying, but foreign investors are still about ₹1.41 lakh crore net sellers for the year. Positioning is still light after months of outflows.",
  why:["Lower oil improves India's current account and lets the rupee strengthen: it rose 2.8% in November, its best month since 2018.",
       "Global money rotating out of AI-heavy markets is looking for domestic growth stories, and India has the least AI exposure among large markets.",
       "Momentum after a long underperformance tends to persist while foreign ownership is rebuilding."],
  catalysts:["Reserve Bank of India policy","Monthly foreign portfolio flow data","Oil prices (see the short Brent idea)"],
  risks:["Oil spikes again on a Hormuz escalation.","A strong dollar and Fed hikes pull money back out of emerging markets.","Valuations are not cheap after the rally."],
  wrong:"A close below 24,900, or foreign flows turning to sustained net selling.",
  sizing:"Risk is about 4.8% to the stop.",
  live:"NSE:NIFTY",src:["nifty","fpi","fpi2"]},
 {id:"japan",title:"The index is not the market: long Topix, short Nikkei 225",short:"Topix over Nikkei (short NT ratio)",dir:"Short ratio",asset:"Equities / Japan",conv:"Medium",horizon:"1–3 months",date:"30 Nov 2026",theme:"crowd",
  entry:15.49,target:14.60,stop:15.95,unit:"",dp:2,pnlUnit:"%",levelKey:"nt",
  instrument:"Long Topix futures, short Nikkei 225 futures in equal value (the 'NT ratio' trade). Profit if broad Japanese stocks beat the chip-heavy Nikkei.",
  oneLine:"The Nikkei is price-weighted, so a handful of AI-chip names drive it; the broad Topix holds the banks that a BoJ hike helps.",
  mispriced:"The NT ratio (Nikkei divided by Topix) is about 15.5. Because the Nikkei is price-weighted, high-priced chip names such as Advantest and Tokyo Electron dominate it: on 5 November the Nikkei fell 1.8% while the Topix rose 1.2%. The ratio still prices continued AI leadership just as the AI trade is being questioned and the Bank of Japan is about to hike, which helps the banks that weigh more heavily in the Topix.",
  why:["A BoJ hike on 18 December (about 86% priced) widens bank lending margins; banks are a large part of the Topix and a small part of the Nikkei.",
       "Hedge funds hold their lowest AI exposure since September 2025: any further AI wobble hits the Nikkei far harder than the Topix.",
       "The pair is close to market-neutral, so it isolates the concentration call from the direction of Japanese stocks."],
  catalysts:["BoJ decision, 18 December","Chip-sector earnings and AI news","Japanese bank results"],
  risks:["A renewed AI rally (for example on Nvidia or SoftBank news) lifts the Nikkei's chip names.","A dovish BoJ that skips the hike.","Yen moves affect exporters in both indices differently."],
  wrong:"The NT ratio closes above 15.95.",
  sizing:"Equal notional legs; risk about 3% of the ratio to the stop.",
  live:"INDEX:NKY",src:["cnbc","nkyfall","nky2","boj","alloc"]},
 {id:"eurgbp",title:"Two central banks, two speeds: short EUR/GBP",short:"Short EUR/GBP",dir:"Short",asset:"FX",conv:"Medium",horizon:"1–3 months",date:"30 Nov 2026",theme:"inflation",
  entry:0.8385,target:0.8250,stop:0.8460,unit:"",dp:4,pnlUnit:"%",levelKey:"eurgbp",
  instrument:"Short EUR/GBP spot or forwards (sell euros, buy sterling). Earn the interest-rate difference while you wait.",
  oneLine:"The Bank of England is at 4% and still hiking towards inflation near 5%; the ECB is at 2.5% and only debating its next move.",
  mispriced:"Sterling pays about 1.5 percentage points more than the euro in policy rates, and the gap is more likely to widen than narrow: the Bank of England hiked to 4% in November and its survey median sees 4.25% in February, while the ECB sits at 2.5% with a December move undecided. UK 10-year gilts yield about 5.18%. Holding sterling against the euro pays carry and benefits if the rate gap widens.",
  why:["UK inflation (3.6%, expected near 5% by mid-2027) leaves the Bank of England little room to stop.",
       "Euro-area growth is weaker and the euro is near a 19-month low against the dollar; the ECB has less reason to keep pace.",
       "Carry: the rate difference pays the position about 1.5% a year."],
  catalysts:["ECB and Bank of England decisions, both 17 December","UK and euro-area inflation prints","UK fiscal news"],
  risks:["A UK fiscal scare pushes gilt yields up for the wrong reasons and weakens sterling.","The ECB hikes aggressively.","A global risk-off move favours the euro."],
  wrong:"A close above 0.8460, or the Bank of England signalling a pause.",
  sizing:"Risk about 0.9% to the stop.",
  live:"FX:EURGBP",src:["boe","kpmg","gilt","ecb","tvq"]},
 {id:"copper",title:"The AI-demand scare in copper went too far: copper call spread",short:"Copper 12,500/13,500 call spread",dir:"Long (capped)",asset:"Commodities",conv:"Low",horizon:"2 months",date:"30 Nov 2026",theme:"crowd",
  entry:12297,target:13500,stop:null,unit:"",dp:0,pnlUnit:"%",levelKey:"copper",option:{K1:12500,K2:13500,T:2/12,vol:25,rd:3.9,rf:3.9},
  instrument:"Buy a two-month LME copper 12,500 call and sell a 13,500 call (or the COMEX equivalent). Maximum loss is the premium.",
  oneLine:"Copper fell about 17% in November on fears for AI demand and higher rates, then bounced 9% in two days on Chinese support.",
  mispriced:"Copper slid to an 11-month low of $11,571 a tonne on 25 November, then recovered about 9% in two sessions after China pledged support for its stock market and industrial profits grew at their fastest pace in five months. Chinese premiums hit records during the sell-off, a sign physical demand stayed firm while speculators sold.",
  why:["Physical tightness in China: very low Shanghai stocks and record import premiums.",
       "Structural demand from power grids, electrification and data centres has not changed.",
       "A call spread keeps the cost low in a market that is still volatile."],
  catalysts:["China's November PMIs and any new stimulus","Fed decision, 9 December","LME and COMEX inventory data"],
  risks:["Rising LME stocks suggest the bounce was sentiment, not demand.","US stocks of about 800,000 short tons accumulated ahead of tariffs could flow back.","Higher rates and a strong dollar."],
  wrong:"Copper back below $11,571 (the November low).",
  sizing:"Premium at risk only; low conviction, so half the usual size.",
  live:"CAPITALCOM:COPPER",src:["copper","copper2"]}
);
IDEAS.find(x=>x.id==="breakevens").theme="inflation";IDEAS.find(x=>x.id==="steepener").theme="inflation";IDEAS.find(x=>x.id==="gold").theme="crowd";IDEAS.find(x=>x.id==="usdjpy").theme="crowd";IDEAS.find(x=>x.id==="basis").theme="crowd";

/* Themes that connect the ideas */
const THEMES = [
 {id:"inflation",t:"Inflation is sticky, and central banks are still hiking",d:"Core PCE at 3.3%, headline at 3.8%, the Fed, BoE, BoJ and possibly the ECB all tightening. The market still prices a fast return to 2%."},
 {id:"oil",t:"The war premium is leaving oil",d:"Brent fell from $117.64 to about $90.60 as Gulf supply recovers and a 2027 surplus builds. Short the barrel, own the biggest beneficiary."},
 {id:"crowd",t:"Fade the crowd where positioning is extreme",d:"Gold positioning near the bottom of its range, speculators long yen at the top of theirs, leveraged crypto longs still paying 11%, AI concentration in the Nikkei."},
 {id:"credit",t:"Late-cycle stress shows up at the bottom first",d:"High-yield spreads at the widest since May 2025 and CCC stress at a record, while investment grade barely moves."}];

/* Cross-asset house view. View: OW overweight, N neutral, UW underweight. */
const HOUSE = [
 ["US equities","N","Index risk is now single-stock risk: one CEO's exit and return moved the whole market. Prefer breadth: 54% of S&P 500 stocks rose in November while the index fell.",[]],
 ["European equities","N","Fell far less than the US in November (STOXX 600 −0.4%) thanks to low AI exposure, but the ECB may hike and tariff talk is live.",[]],
 ["Japanese equities","OW","Own the broad market, not the chip-heavy Nikkei; banks gain from BoJ hikes.",["japan"]],
 ["Emerging markets: India","OW","Falling oil, a recovering rupee and record foreign buying from light positioning.",["india"]],
 ["US Treasuries","UW","Underweight the long end: supply and term premium. Curve steepener rather than outright duration.",["steepener"]],
 ["Inflation-linked bonds","OW","Breakevens at a 2026 low while inflation runs at 3.3–3.8%.",["breakevens"]],
 ["Investment-grade credit","N","Strong balance sheets, ~6% yields; spreads near 1% leave little upside.",["credit"]],
 ["High-yield credit","UW","Floating-rate borrowers take the hikes first; CCC stress already at a record.",["credit"]],
 ["US dollar","N","Supported by the Fed, but already at a 22-month high. Tactically long only against the yen, with capped risk.",["usdjpy"]],
 ["Sterling","OW","The highest policy rate in the G4 (4%) and still rising; short EUR/GBP.",["eurgbp"]],
 ["Gold","OW","Positioning washed out, hike priced, inflation rising.",["gold"]],
 ["Oil","UW","War premium fading into a forecast 2027 surplus.",["oil"]],
 ["Industrial metals","N","Tactical, capped long in copper after the AI-demand scare.",["copper"]],
 ["Crypto","N","No directional view after a 23% fall; harvest the funding premium instead.",["basis"]],
 ["Volatility","N","VIX back to about 24 from 35.9 on 20 November; event risk around the jobs report and the Fed keeps it from falling much further.",[]]];

/* S&P 500 sector views: [sector, November %, year to date %, view, why] (null = not on the record) */
const SECTORS = [
 ["Energy",-11.8,38.9,"UW","Best sector of 2026 on the war premium; that premium is now unwinding (see short Brent)."],
 ["Information technology",-9.7,3.9,"N","Concentration and AI-return doubts, but hedge funds are already at their lowest AI exposure since September 2025."],
 ["Consumer staples",null,21.1,"N","A crowded defensive: good in a slowdown, but expensive after a strong year."],
 ["Health care",null,20.1,"OW","Held up best in the late-November sell-off; earnings less tied to rates or AI."],
 ["Financials",null,null,"OW","Large banks gain from higher rates and a steeper curve; avoid regional lenders with commercial-property exposure."],
 ["Industrials",null,null,"N","Grid and defence spending support, but sensitive to tariffs and a slowdown."],
 ["Materials",null,8.0,"N","Copper's slide hit miners; see the copper idea for a capped way back in."],
 ["Utilities",null,4.3,"N","AI power demand versus higher bond yields: the two forces roughly cancel."],
 ["Communication services",null,-9.7,"N","Worst sector of the year; advertising and platform names have de-rated."],
 ["Consumer discretionary",null,-1.0,"UW","Rate hikes and mortgage rates above 7% squeeze households."],
 ["Real estate",null,null,"UW","Real yields near 2.8% keep pressure on property valuations."]];
const SECTOR_SRC = ["sectors","sectorsytd","alloc"];

/* More deep dives */
DEEP.push(
 {id:"oil",t:"Oil: from war premium to 2027 glut",d:"30 Nov 2026",read:"6 min",tag:"Commodities",idea:"oil",src:["oil","eia","opec"],
  key:[["Brent, 30 Nov","$90.60"],["Early-Nov peak","$117.64"],["Gulf shut-ins","~2.5m b/d"],["H1 2027 stock build","3.5m b/d"]],
  s:[["How we got here","The Iran war shut in Middle East supply, peaking at 10.9 million barrels a day in May. In early November Brent settled at $117.64 with OPEC+ producing 4.2 million barrels a day below its own quotas, not by choice but because barrels could not get out."],
     ["The turn","Shut-ins fell to about 2.5 million barrels a day in October as producers used bypass pipelines, overland routes and ship-to-ship transfers. Brent fell through November and posted its first monthly decline since June, ending at $90.60; WTI ended at $82.51."],
     ["What forecasters see","The US Energy Information Administration expects Brent to average around $100 in November and December, then sees global inventories building by 3.5 million barrels a day in the first half of 2027, pushing Brent below $90 in the second quarter. Analysts at PVM expect a $87–97 range for now."],
     ["The risk that never goes away","Iran has widened its list of 'offending vessels' in the Strait of Hormuz to include tugboats used for ship-to-ship transfers, and the US is blockading Iranian loading ports. Any escalation can add $10–20 in days."],
     ["Who wins","Importers. India is the clearest beneficiary: lower oil narrows its trade deficit, lowers inflation and supports the rupee. That is why the short-oil and long-India ideas sit together."]]},
 {id:"credit",t:"Credit is cracking at the bottom, not the top",d:"30 Nov 2026",read:"5 min",tag:"Credit",idea:"credit",src:["hy","hy2","ccc","smallrate","alloc"],
  key:[["HY spread","3.77%"],["Widening, 2 months","+110 bp"],["CCC spread","14.17%"],["IG spread","~0.99%"]],
  s:[["The numbers","The ICE BofA US high-yield spread closed at 3.77% on 25 and 26 November, the widest since May 2025 and about 110 bp wider than in late September. CCC-rated bonds, the riskiest part of the market, reached 14.17%. Investment-grade spreads moved far less, to about 0.99%."],
     ["Equities rallied, credit did not","Stocks rose about 5.6% in Thanksgiving week, but on the day the S&P 500 jumped 4.7% the high-yield spread narrowed by only about 5 bp. When credit refuses to follow equities up, it is usually credit that is right about the economy."],
     ["Why the bottom cracks first","Smaller and weaker companies borrow at floating rates: about 40% of Russell 2000 companies' debt floats, against under 10% for large companies. Each Fed hike passes straight into their interest bill, while large companies locked in fixed rates years ago."],
     ["What to watch","High-yield spreads holding above 4% for several days, investment-grade spreads widening past their 2026 range, and new-issue concessions in leveraged loans."]]},
 {id:"india",t:"India's record month, and why it can continue",d:"30 Nov 2026",read:"5 min",tag:"Emerging markets",idea:"india",src:["nifty","fpi","fpi2"],
  key:[["Nifty, 30 Nov","26,150.55"],["Nifty, November","about +13%"],["FPI inflow, Nov","₹1.54 lakh crore"],["Rupee, November","+2.8%"]],
  s:[["The month","The Nifty 50 closed at 26,150.55 on 30 November, back above 26,000 for the first time since January and positive for 2026, after rising about 13% in November, its best month in over six years. It had fallen to 22,231.80 in October."],
     ["The money","Foreign portfolio investors bought a record ₹1.54 lakh crore of Indian equities in November, far above the previous monthly record of about ₹60,000 crore from November 2020. Even so, they remain net sellers of about ₹1.41 lakh crore for the year."],
     ["Three tailwinds at once","Foreign buying, a stronger rupee (its best month since 2018) and falling crude oil all moved in India's favour together, improving its standing among emerging markets."],
     ["Why it matters globally","Money leaving the AI trade is looking for growth that does not depend on it. India's domestic earnings story fits, and its low weight in global portfolios after two years of outflows leaves room to rebuild."]]},
 {id:"sectors",t:"The year energy beat technology",d:"30 Nov 2026",read:"4 min",tag:"Equities",idea:null,src:["sectors","sectorsytd","alloc"],
  key:[["Energy, YTD","+38.9%"],["Energy, November","−11.8%"],["Tech, November","−9.7%"],["Comm. services, YTD","−9.7%"]],
  s:[["The scoreboard","Energy has been the best S&P 500 sector of 2026, up about 39% this year on the war in the Gulf, followed by consumer staples and health care, each up around 20%. Communication services is the worst, down about 10%."],
     ["November reversed the leaders","Both of the year's engines stalled in November: energy fell 11.8% as oil dropped, and technology fell 9.7% on AI doubts and the Nvidia shock. Yet 54% of S&P 500 stocks rose during the month: the damage was concentrated, not broad."],
     ["What it tells us","The index has become a bet on a few themes. When those themes wobble together, cap-weighted indices fall while the typical stock is fine. That argues for breadth, equal weighting and sector views rather than a single market call."],
     ["Positioning","Hedge funds now hold their lowest AI exposure since September 2025, while US equity funds took in about $150bn in a month. Professionals are cautious; retail money is still arriving."]]}
);
DEEP.forEach(d=>{if(!d.src)d.src=[]});
