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
