// Ortak matematik ve tohumlu rastgelelik
export const TAU=Math.PI*2;
export const kis=(v,a,b)=>v<a?a:v>b?b:v;
export const ara=(a,b,t)=>a+(b-a)*t;
export const yum=(a,b,v)=>{const t=kis((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const uz=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
export const aciFark=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
export class RNG{
  constructor(s){this.s=(s>>>0)||1}
  f(){let t=this.s=(this.s+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
  r(a,b){return a+(b-a)*this.f()}
  i(a,b){return Math.floor(this.r(a,b+1))}
  sec(l){return l[Math.floor(this.f()*l.length)]}
  kar(l){const a=l.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(this.f()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
}
const h2=(x,y,s)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,2147483647)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export function gur(x,y,s=1){const xi=Math.floor(x),yi=Math.floor(y);let fx=x-xi,fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
  return ara(ara(h2(xi,yi,s),h2(xi+1,yi,s),fx),ara(h2(xi,yi+1,s),h2(xi+1,yi+1,s),fx),fy)}
export function fbm(x,y,s=1,o=4){let a=.5,t=0,n=0;for(let i=0;i<o;i++){t+=a*gur(x,y,s+i);n+=a;a*=.5;x*=2.03;y*=2.03}return t/n}
// Çok noktalı yol
export class Yol{
  constructor(p){this.p=p;this.c=[0];for(let i=1;i<p.length;i++)this.c.push(this.c[i-1]+uz(p[i-1][0],p[i-1][1],p[i][0],p[i][1]));this.len=this.c[p.length-1]}
  at(s){const p=this.p,c=this.c;s=kis(s,0,this.len);let i=1;while(i<c.length-1&&c[i]<s)i++;const L=c[i]-c[i-1]||1,t=(s-c[i-1])/L,a=p[i-1],b=p[i],dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
    return{x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,dx,dz}}
  ters(){return new Yol(this.p.slice().reverse())}
  enYakin(x,z){let m=1e9,r=0;const p=this.p;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1,t=kis(((x-a[0])*dx+(z-a[1])*dz)/L,0,1),d=uz(x,z,a[0]+dx*t,a[1]+dz*t);if(d<m){m=d;r=this.c[i-1]+t*Math.sqrt(L)}}return[m,r]}
}
// Keskin köşeleri yumuşatır
export function yumusat(p,n=2){for(let k=0;k<n;k++){const q=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];q.push([ara(a[0],b[0],.25),ara(a[1],b[1],.25)],[ara(a[0],b[0],.75),ara(a[1],b[1],.75)])}q.push(p[p.length-1]);p=q}return p}
export const sayi=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');
export const buyuk=s=>s.toLocaleUpperCase('tr');
