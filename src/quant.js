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
