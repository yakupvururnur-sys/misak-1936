// Denizin sesi: kayıt yok, her şey o anki dalgadan üretilir.
// Beş nokta dinlenir; dalga hangisinde kabarırsa ses orada yükselir, sırt geçince köpük fısıldar.
"use strict";
window.DenizSesi={kur(ctx,kabar){
const sr=ctx.sampleRate,simdi=()=>ctx.currentTime,sik=(x,a,b)=>Math.max(a,Math.min(b,x)),yum=(a,b,x)=>{x=sik((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const kazanc=(v,h)=>{const g=ctx.createGain();g.gain.value=v;g.connect(h);return g};
const suzgec=(tip,f,q,h)=>{const s=ctx.createBiquadFilter();s.type=tip;s.frequency.value=f;s.Q.value=q;s.connect(h);return s};
const yon=h=>{if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.connect(h);return[p,p.pan]}return[kazanc(1,h),null]};
const git=(p,v,s)=>{if(p)p.setTargetAtTime(v,simdi(),s)};

/* çıkış: deniz ve ezgi ayrı yollardan gelir, dalga donunca deniz suyun altına iner */
const sinir=ctx.createDynamicsCompressor();sinir.threshold.value=-10;sinir.knee.value=8;sinir.ratio.value=8;sinir.attack.value=.005;sinir.release.value=.25;sinir.connect(ctx.destination);
const ana=kazanc(0,sinir);ana.gain.setTargetAtTime(1,simdi(),1.1);
const yanki=ctx.createConvolver();{const n=Math.floor(sr*4),b=ctx.createBuffer(2,n,sr);
 for(let c=0;c<2;c++){const d=b.getChannelData(c);let y=0;for(let i=0;i<n;i++){const k=i/n;y+=((Math.random()*2-1)-y)*(.55-.47*k);d[i]=y*Math.pow(1-k,2.6)*Math.min(1,i/(sr*.018))}}
 yanki.buffer=b}
yanki.connect(kazanc(.8,ana));
const perde=suzgec("lowpass",16000,.3,ana),deniz=kazanc(1,perde),denizY=kazanc(.10,yanki);deniz.connect(denizY);
const ezgi=kazanc(1,ana),ezgiY=kazanc(.75,yanki);ezgi.connect(ezgiY);

/* gürültü: dikişsiz dönen uzun pembe ve kahverengi parçalar */
function gurultu(kahve){const n=Math.floor(sr*11),e=Math.floor(sr*1),a=new Float32Array(n+e);let b0=0,b1=0,b2=0,k=0,top=0;
 for(let i=0;i<n+e;i++){const w=Math.random()*2-1;if(kahve){k=k*.996+w*.06;a[i]=k}else{b0=.99765*b0+w*.099046;b1=.963*b1+w*.2965164;b2=.57*b2+w*1.0526913;a[i]=(b0+b1+b2+w*.1848)*.2}}
 const b=ctx.createBuffer(1,n,sr),d=b.getChannelData(0);
 for(let i=0;i<n;i++){d[i]=i<e?a[i]*Math.sqrt(i/e)+a[n+i]*Math.sqrt(1-i/e):a[i];top+=d[i]*d[i]}
 const o=.22/Math.sqrt(top/n);for(let i=0;i<n;i++)d[i]*=o;return b}
const pembe=gurultu(false),kahve=gurultu(true);
const cal=(b,hiz,h)=>{const s=ctx.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=hiz;s.connect(h);s.start(0,Math.random()*10)};

/* derin uğultu */
const ugultuF=suzgec("lowpass",130,.4,suzgec("highpass",38,.5,deniz)),ugultuG=kazanc(.5,ugultuF);cal(kahve,.8,ugultuG);

/* dinlenen noktalar: dört köşe ve güneşin önü */
const NOTA=[293.66,369.99,440,493.88,659.26]; // re fa# la si mi
const K=[[.72,.72],[-.72,.72],[-.72,-.72],[.72,-.72],[.12,.12]].map(([x,z],i)=>{
 const[p,pan]=yon(deniz);
 const dalgaF=suzgec("lowpass",400,.35,p),dalgaG=kazanc(0,dalgaF);cal(pembe,.82+.07*i,dalgaG);
 const kopukF=suzgec("highpass",2600,.3,suzgec("lowpass",8500,.3,p)),kopukG=kazanc(0,kopukF);cal(pembe,1.03+.05*i,kopukG);
 return{x,z,pan,dalgaF,dalgaG,kopukF,kopukG,kopuk:0,hiz:0,y:0,son:-9,nota:NOTA[i]}});

/* güneş: iki akor arasında ağır ağır gidip gelen sıcak bir tını */
const gunesF=suzgec("lowpass",420,.5,ezgi);
const akor=[[73.42,110,146.83,185],[61.74,92.5,146.83,220]].map(a=>{const g=kazanc(0,gunesF);
 a.forEach((f,i)=>{for(const k of[-1,1]){const o=ctx.createOscillator();o.type=i?"triangle":"sine";o.frequency.value=f;o.detune.value=k*(3+i);
  const[p,pan]=yon(g);if(pan)pan.value=k*.45;o.connect(kazanc([.13,.17,.16,.11][i],p));o.start()}});return g});

function cin(f,siddet,pn){ // sırt geçerken duyulan yumuşak cam sesi
 const t=simdi(),[p,pan]=yon(ezgi);if(pan)pan.value=pn;const oo=[];
 for(const[k,g,s]of[[1,1,2.6],[2.003,.22,1.5],[3.01,.06,.7]]){const o=ctx.createOscillator(),z=kazanc(0,p);o.frequency.value=f*k;o.connect(z);
  z.gain.setValueAtTime(0,t);z.gain.linearRampToValueAtTime(siddet*g,t+.045);z.gain.exponentialRampToValueAtTime(siddet*g*.001,t+s*1.6);o.start(t);o.stop(t+s*1.6+.05);oo.push(o)}
 oo[0].onended=()=>p.disconnect()}
function damla(siddet,pn){ // güneşin çevresinde suyun şıpırtısı
 const t=simdi(),[p,pan]=yon(deniz);if(pan)pan.value=pn;const o=ctx.createOscillator(),z=kazanc(0,p),f=380+Math.random()*520,s=.05+Math.random()*.06;
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*(1.5+Math.random()*.6),t+s);o.connect(z);
 z.gain.setValueAtTime(0,t);z.gain.linearRampToValueAtTime(siddet,t+.006);z.gain.exponentialRampToValueAtTime(siddet*.002,t+s*1.7);o.start(t);o.stop(t+s*1.8);o.onended=()=>p.disconnect()}

let onceT=null,sonCin=-9,gy=0;
return{ctx,
kisik(k){git(ana.gain,k?0:1,.15)},
guncelle({t,akis,a,z}){
 const n=simdi(),dt=onceT===null?0:t-onceT;onceT=t;const canli=dt>1e-5;
 // yakınlık: yaklaştıkça ayrıntı artar, uzaklaştıkça yankı
 const yakin=yum(1.6,.35,z),sx=Math.sin(a),sz=-Math.cos(a),ox=Math.cos(a),oz=Math.sin(a);
 git(perde.frequency,300+15700*akis*akis,.12);git(deniz.gain,(.16+.84*akis)*(.72+.5*yakin),.12);git(denizY.gain,.16-.10*yakin,.3);
 let ort=0;
 for(const k of K){
  const[,y]=kabar(k.x,k.z,t),hiz=canli?(y-k.y)/dt:0;
  const sag=k.x*sx+k.z*sz,on=k.x*ox+k.z*oz; // ekranda sağ-sol ve ön-arka
  const kab=yum(-.17,.24,y),cik=sik(hiz*2.2,0,1);ort+=kab/5;
  if(canli){const hedef=yum(.05,.24,y)*yum(.25,-.25,hiz);k.kopuk+=(hedef-k.kopuk)*(1-Math.exp(-dt/(hedef>k.kopuk?.12:.9)))}
  const pay=1+.35*on;
  git(k.dalgaG.gain,(.07+.72*kab*kab+.20*cik*kab)*pay,.09);
  git(k.dalgaF.frequency,(320+1900*kab*kab+600*cik)*(1+.25*on)*(.8+.5*yakin),.09);
  git(k.kopukG.gain,(.010+.30*k.kopuk)*pay*(.6+.7*yakin),.06);
  git(k.kopukF.frequency,3400-1500*k.kopuk,.1);
  if(k.pan)git(k.pan,sik(sag*.85,-.9,.9),.08);
  // tepe noktası: yükselirken inmeye döndüğü an
  if(canli&&k.hiz>0&&hiz<=0&&y>.13&&n-k.son>3&&n-sonCin>1.3){k.son=sonCin=n;cin(k.nota,.040+.10*yum(.1,.3,y),sik(sag*.7,-.8,.8))}
  if(canli){k.hiz=hiz}k.y=y}
 git(ugultuG.gain,.12+.24*ort,.2);git(ugultuF.frequency,95+110*ort,.2);
 // güneş yükseldikçe tını açılır
 const[,g]=kabar(-.1,-.1,t),gh=canli?(g-gy)/dt:0;gy=g;const yk=yum(-.2,.24,g),c=.5+.5*Math.sin(t*.16);
 git(gunesF.frequency,230+720*yk+260*yakin,.25);
 const s=(.13+.11*yk)*(.8+.4*yakin);git(akor[0].gain,s*Math.sqrt(1-c),.4);git(akor[1].gain,s*Math.sqrt(c),.4);
 if(canli&&dt<.2&&Math.random()<dt*(.4+5*Math.abs(gh))*(.5+yakin))damla((.010+.022*Math.random())*(.6+yakin),sik((-.1*sx-.1*sz)+(Math.random()-.5)*.5,-1,1));
}}}};
