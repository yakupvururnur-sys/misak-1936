// Beş bölgenin arazisi. Çizimden bağımsızdır, tohumdan her seferinde aynı üretilir.
import{RNG,Yol,yumusat,fbm,gur,kis,ara,yum,uz}from'./cekirdek.js';
export const N=201,ADIM=10,YARI=1000;
const onbellek={};
export function dunya(b){return onbellek[b]||(onbellek[b]=new Dunya(b))}
export function dunyaBosalt(tut){for(const k in onbellek)if(+k!==tut)delete onbellek[k]}
class Dunya{
  constructor(b){
    this.b=b;this.rng=new RNG(b*7919+13);this.yol={};this.yollar=[];this.binalar=[];this.agac=[];this.kaya=[];this.yasak=[];this.nokta={};this.plat=[];this.su=null;this.tarla=[];this.direk=[];
    [0,bozkir,dag,col,deniz,sehir][b](this);
    this.izgara={};for(const q of this.binalar){const k=Math.floor(q.x/60)+','+Math.floor(q.z/60);(this.izgara[k]=this.izgara[k]||[]).push(q)}
  }
  yolEkle(ad,p,g,tip='toprak',yum_=2){const y=new Yol(yumusat(p,yum_));y.g=g;y.tip=tip;y.ad=ad;this.yol[ad]=y;if(tip!=='gizli')this.yollar.push(y);return y}
  yolUzak(x,z){let m=1e9;for(const y of this.yollar){const d=y.enYakin(x,z)[0]-y.g/2;if(d<m)m=d}return m}
  araziKur(f){const H=this.H=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*ADIM-YARI,z=j*ADIM-YARI;H[j*N+i]=f(x,z,this.yolUzak(x,z))}}
  hz(x,z){const H=this.H,u=kis((x+YARI)/ADIM,0,N-1.001),v=kis((z+YARI)/ADIM,0,N-1.001),i=u|0,j=v|0,fx=u-i,fz=v-j,k=j*N+i;return(H[k]*(1-fx)+H[k+1]*fx)*(1-fz)+(H[k+N]*(1-fx)+H[k+N+1]*fx)*fz}
  h(x,z){for(const p of this.plat){const dx=x-p.x,dz=z-p.z,c=Math.cos(p.r),s=Math.sin(p.r);if(Math.abs(dx*c-dz*s)<p.w/2&&Math.abs(dx*s+dz*c)<p.d/2)return p.y}return this.su!==null?Math.max(this.su,this.hz(x,z)):this.hz(x,z)}
  bina(x,z,w,d,h,r=0,t='ev',o={}){const q={x,z,w,d,h,r,t,sivil:true,y:0,...o};this.binalar.push(q);return q}
  binaYakin(x,z,m=0){const a=Math.floor(x/60),b=Math.floor(z/60);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=this.izgara[(a+i)+','+(b+j)];if(l)for(const q of l){const dx=x-q.x,dz=z-q.z,c=Math.cos(q.r),s=Math.sin(q.r);if(Math.abs(dx*c-dz*s)<q.w/2+m&&Math.abs(dx*s+dz*c)<q.d/2+m)return q}}return null}
  // Kamera yönündeki (dx,dz: yatay, dy: dikey eğim) binalar görüşü kapatıyor mu?
  acik(x,y,z,kx,kz,egim){if(this.b!==5)return true;for(let t=3;t<46;t+=3){const px=x+kx*t,pz=z+kz*t,py=y+egim*t,q=this.binaYakin(px,pz);if(q&&q.y+q.h>py)return false}return true}
  yasakMi(x,z){for(const y of this.yasak)if(uz(x,z,y.x,y.z)<y.r)return y;return null}
  koy(cx,cz,r,n,o={}){const R=this.rng;let k=0;for(let t=0;t<n*8&&k<n;t++){const a=R.r(0,6.28),d=Math.sqrt(R.f())*r,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;if(this.yolUzak(x,z)<9||this.binalar.some(q=>uz(q.x,q.z,x,z)<17))continue;this.bina(x,z,R.r(8,12),R.r(7,10),R.r(3.2,6),R.r(0,3.14),'ev',o);k++}}
  orman(n,f,t='cam'){const R=this.rng;for(let i=0;i<n;i++){const x=R.r(-980,980),z=R.r(-980,980);if(f(x,z)<R.f()||this.yolUzak(x,z)<5||this.binalar.some(q=>Math.abs(q.x-x)<q.w&&Math.abs(q.z-z)<q.w))continue;this.agac.push([x,z,R.r(.75,1.35),t])}}
  kayalar(n,f){const R=this.rng;for(let i=0;i<n;i++){const x=R.r(-980,980),z=R.r(-980,980);if(f(x,z)<R.f()||this.yolUzak(x,z)<5)continue;this.kaya.push([x,z,R.r(.6,2.6),R.r(0,6)])}}
  // Şehirde cadde üzerinden, diğer yerlerde hafif kavisle giden yol
  rota(a,b,R){if(this.b===5){const q=v=>kis(Math.round(v/100)*100,-600,400),p=[a];let x=q(a[0]),z=q(a[1]);const X=q(b[0]),Z=q(b[1]);p.push([x,a[1]],[x,z]);if((R?R.f():0)<.5){p.push([X,z],[X,Z])}else p.push([x,Z],[X,Z]);p.push([X,b[1]],b);return new Yol(p.filter((v,i)=>!i||uz(v[0],v[1],p[i-1][0],p[i-1][1])>1))}
    const dx=b[0]-a[0],dz=b[1]-a[1],k=R?R.r(-.16,.16):0;return new Yol(yumusat([a,[a[0]+dx*.5-dz*k,a[1]+dz*.5+dx*k],b],3))}
}
function bozkir(D){
  D.yolEkle('ana',[[-1000,-300],[-700,-310],[-400,-230],[-100,-60],[200,60],[330,240],[420,420],[560,680],[700,1000]],9);
  D.yolEkle('koy',[[-1000,430],[-650,400],[-400,360],[-230,150],[-160,-60],[-150,-200],[-40,-400],[100,-620],[200,-1000]],6);
  D.yolEkle('karakol',[[200,60],[330,-90],[430,-300],[520,-400]],6);
  D.yolEkle('ocak',[[-400,360],[-520,500],[-600,640]],6);
  D.yolEkle('donus',[[420,420],[200,520],[-60,480],[-400,360]],6);
  D.yolEkle('tur',[[-400,360],[-230,150],[-160,-60],[-150,-200],[-120,-90],[-60,-30],[200,60],[330,240],[420,420],[200,520],[-60,480],[-400,360]],6,'gizli');
  Object.assign(D.nokta,{koy:[-150,-210],karakol:[520,-430],ocak:[-610,650],kopru:[330,240],park:[-400,360]});
  const dere=x=>250+70*Math.sin(x/170)-0.10*x;
  D.dere=dere;
  D.araziKur((x,z,u)=>{let h=fbm(x/420,z/420,3,2)*26;const e=yum(4,70,u);h+=e*(fbm(x/90,z/90,8,3)-.5)*12;
    const dd=Math.abs(z-dere(x));h-=7*(1-yum(7,26,dd));
    const o=uz(x,z,-610,650);h-=14*(1-yum(40,75,o));
    const k=uz(x,z,520,-430);h=ara(20,h,yum(50,110,k));return h});
  const kx=330,kz=240,a=D.yol.ana.enYakin(kx,kz)[1],p=D.yol.ana.at(a);const br=Math.atan2(p.dx,p.dz);
  // köprü: yolun dereyi kestiği yer
  let best=0,bm=1e9;for(let s=0;s<D.yol.ana.len;s+=2){const q=D.yol.ana.at(s),m=Math.abs(q.z-dere(q.x));if(m<bm){bm=m;best=s}}
  const q=D.yol.ana.at(best),y=Math.max(D.hz(q.x-q.dx*34,q.z-q.dz*34),D.hz(q.x+q.dx*34,q.z+q.dz*34))+.4;D.nokta.kopru=[q.x,q.z];D.kopruS=best;
  D.plat.push({x:q.x,z:q.z,w:11,d:66,y,r:Math.atan2(q.dx,q.dz),t:'kopru'});
  D.koy(-160,-205,105,24);D.bina(-205,-150,14,14,8,.4,'cami');D.bina(-85,-255,22,10,6,.2,'okul');
  D.yasak.push({x:-155,z:-205,r:118,ad:'KÖY'});
  // karakol
  const K=D.nokta.karakol;D.bina(K[0],K[1],18,12,7,0,'karakol',{sivil:false});D.bina(K[0]-24,K[1]+18,7,7,11,0,'kule',{sivil:false});D.bina(K[0]+24,K[1]-18,7,7,11,0,'kule',{sivil:false});D.bina(K[0]+18,K[1]+16,12,8,4,0,'depo',{sivil:false});D.direk.push([K[0]-4,K[1]+15,11]);
  D.sur={x:K[0],z:K[1],r:42};
  D.bina(-455,415,16,10,5,.3,'depo',{sivil:false});D.bina(-475,385,10,8,4,.3,'depo',{sivil:false});
  for(let i=0;i<22;i++){const x=D.rng.r(-520,220),z=D.rng.r(-560,90);if(uz(x,z,-155,-205)>140)D.tarla.push([x,z,D.rng.r(40,90),D.rng.r(25,60),D.rng.r(0,3),D.rng.i(0,3)])}
  D.orman(5200,(x,z)=>.035+.8*yum(30,8,Math.abs(z-dere(x)))+.25*yum(.6,.75,fbm(x/160,z/160,21,2)),'mese');D.orman(1500,()=>.6,'cali');D.kayalar(700,(x,z)=>.15+.8*yum(90,50,uz(x,z,-610,650)));
  D.zemin='bozkir';
}
function dag(D){
  D.yolEkle('vadi',[[-1000,100],[-780,120],[-560,150],[-380,110],[-200,50],[0,70],[150,120],[330,90],[500,60],[760,-40],[1000,-100]],8);
  D.yolEkle('mezra',[[150,120],[190,260],[220,400],[400,520],[520,700],[600,1000]],6);
  D.yolEkle('patika',[[-200,50],[-240,-60],[-210,-160],[-120,-240],[-90,-340],[-20,-430],[10,-520],[0,-600]],3.5,'patika');
  D.yolEkle('depo',[[-560,150],[-600,0],[-640,-140],[-650,-240]],5);
  D.yolEkle('dogu',[[500,60],[600,180],[690,290]],5);D.yolEkle('kuzey',[[330,90],[350,-60],[310,-200],[300,-290]],5);
  Object.assign(D.nokta,{mezra:[400,545],ev:[-440,330],zirve:[0,-620],A:[-650,-262],B:[300,-312],C:[705,308],tunel:[[-470,60],[-290,175],[-60,-10],[260,20],[330,190]]});
  D.araziKur((x,z,u)=>{const al=fbm(x/700,z/700,5,2)*46;let s=1-Math.abs(fbm(x/260,z/260,11,4)*2-1);s=s*s*150;s+=fbm(x/60,z/60,31,2)*10;
    let e=yum(6,170,u);for(const[a,b,r]of[[400,545,70],[-440,330,45],[-650,-262,40],[300,-312,40],[705,308,40]])e*=yum(r*.6,r*2,uz(x,z,a,b));
    return al+s*e*e});
  const R=D.rng;D.koy(400,545,55,9);D.yasak.push({x:400,z:545,r:70,ad:'MEZRA'});D.bina(-440,330,11,9,5,.4,'ev',{baca:1});
  for(const k of['A','B','C']){const[x,z]=D.nokta[k];D.bina(x,z-10,20,11,5,0,'depo',{sivil:false,ad:k})}
  D.nokta.tunel.forEach(([x,z],i)=>{const y=D.yol.vadi.enYakin(x,z)[1],p=D.yol.vadi.at(y);D.bina(x,z,10,9,7,Math.atan2(p.x-x,p.z-z),'tunel',{sivil:false,no:i})});
  D.orman(5200,(x,z)=>.28+.62*yum(.42,.6,fbm(x/190,z/190,41,3)),'cam');D.kayalar(500,(x,z)=>.5);
  D.zemin='kar';
}
function col(D){
  D.yolEkle('bati',[[-1000,30],[-700,40],[-400,-20],[-200,-10],[0,0]],9,'asfalt');D.yolEkle('dogu',[[0,0],[250,20],[500,-30],[760,0],[1000,0]],9,'asfalt');
  D.yolEkle('kuzey',[[0,0],[10,-220],[-40,-480],[20,-760],[0,-1000]],8,'asfalt');D.yolEkle('guney',[[0,0],[20,260],[-20,520],[40,1000]],7);
  D.yolEkle('vaha',[[-200,-10],[-330,180],[-480,400]],5);
  D.yolEkle('batidogu',[...[[-1000,30],[-700,40],[-400,-20],[-200,-10],[0,0]],...[[250,20],[500,-30],[760,0],[1000,0]]],9,'gizli');
  D.yolEkle('batikuzey',[[-1000,30],[-700,40],[-400,-20],[-200,-10],[0,0],[10,-220],[-40,-480],[20,-760],[0,-1000]],9,'gizli');
  Object.assign(D.nokta,{kavsak:[0,0],vaha:[-500,430],han:[450,-430],sehir:[880,40],mevzi:[280,-620]});
  D.araziKur((x,z,u)=>{const w=x*.8+z*.35+40*fbm(x/200,z/200,2,2);let d=Math.abs(Math.sin(w/95+2*fbm(x/300,z/300,5,2)));d=Math.pow(1-d,1.6)*17;const k=yum(.58,.72,fbm(x/330,z/330,77,2));
    let e=yum(6,90,u);e*=yum(40,110,uz(x,z,-500,430))*yum(40,100,uz(x,z,450,-430));
    return fbm(x/600,z/600,9,2)*14+e*(d*(1-k)+k*(16+fbm(x/70,z/70,15,3)*26))});
  D.bina(450,-430,44,44,7,.1,'han');D.bina(-470,470,9,8,4,.2,'ev');D.bina(-530,470,9,8,4,1.2,'ev');D.bina(-540,400,9,8,4,.7,'ev');
  for(let i=0;i<26;i++){const x=D.rng.r(800,985),z=D.rng.r(-190,230);if(D.yolUzak(x,z)>10&&!D.binalar.some(q=>uz(q.x,q.z,x,z)<22))D.bina(x,z,D.rng.r(10,16),D.rng.r(10,15),D.rng.r(5,13),0,'apt')}
  D.yasak.push({x:890,z:20,r:170,ad:'ŞEHİR'});
  D.vahaSu=[-505,425,32];
  for(let i=0;i<90;i++){const a=D.rng.r(0,6.28),d=D.rng.r(34,78);D.agac.push([-505+Math.cos(a)*d,425+Math.sin(a)*d,D.rng.r(.8,1.3),'hurma'])}
  D.kayalar(700,(x,z)=>.08+.9*yum(.58,.7,fbm(x/330,z/330,77,2)));D.orman(900,()=>.5,'cali');D.zemin='col';
}
function deniz(D){
  D.su=0;const bk=z=>-560+50*Math.sin(z/210)+30*Math.sin(z/83),dk=z=>610+55*Math.sin(z/190+1);
  D.yolEkle('bati',[[-720,-1000],[-700,-600],[-690,-300],[-720,0],[-700,300],[-730,620],[-710,1000]],8,'asfalt');D.yolEkle('dogu',[[760,-1000],[740,-500],[760,-100],[750,300],[770,1000]],8,'asfalt');
  D.yolEkle('ada',[[40,-250],[90,-300],[150,-290],[170,-220],[110,-190],[40,-250]],5);
  Object.assign(D.nokta,{koy:[-650,300],fener:[-585,-480],iskele:[590,190],ada:[105,-245],kumsal:[-20,-225]});
  D.araziKur((x,z,u)=>{const b=x-bk(z),d=dk(z)-x,is=uz(x*1+0,z*1.25,105,-245*1.25);let h=-26;
    const ka=(t,y)=>t<0?ara(1.2,y,yum(0,-90,t)):ara(1.2,-26,yum(0,70,t));const t1=ka(b,16+fbm(x/90,z/90,4,3)*22*yum(8,80,u)),t2=ka(d,18+fbm(x/90,z/90,14,3)*26*yum(8,80,u));
    h=Math.max(h,t1,t2);if(is<190)h=Math.max(h,ara(ara(9,20,fbm(x/40,z/40,6,2)*yum(4,30,u)),-26,yum(70,175,is)));return h});
  D.bk=bk;D.dk=dk;
  D.koy(-655,300,90,20);D.bina(-690,215,14,14,8,.3,'cami');D.yasak.push({x:-655,z:300,r:112,ad:'BALIKÇI KÖYÜ'});
  D.bina(-585,-480,7,7,24,0,'fener');D.bina(655,190,26,12,6,0,'depo');D.bina(655,225,26,12,6,0,'depo');
  D.bina(110,-240,14,10,5,.3,'depo',{sivil:false});D.bina(85,-215,8,8,4,.3,'depo',{sivil:false});
  const kara=(x,z)=>D.hz(x,z)>2.5;D.orman(4200,(x,z)=>kara(x,z)?.42:0,'mese');D.kayalar(520,(x,z)=>D.hz(x,z)>.6?.5:0);D.zemin='kiyi';
}
function sehir(D){
  for(let i=-6;i<=4;i++){const v=i*100;D.yolEkle('x'+i,[[v,-640],[v,440]],13,'cadde',0);D.yolEkle('z'+i,[[i===0?-1000:-640,v],[i===0?1000:440,v]],i===0?16:13,'cadde',0)}
  D.yolEkle('cikis',[[0,0],[200,0],[400,0],[600,0],[1000,0]],16,'gizli',0);
  Object.assign(D.nokta,{hastane:[150,150],park:[-250,250],stad:[-350,-350],cati:[-50,-50],kopru:[590,0]});
  D.araziKur((x,z,u)=>{const k=Math.max(Math.abs(x+100)-560,Math.abs(z+100)-560);let h=yum(20,300,k)*(fbm(x/220,z/220,3,3))*40*yum(8,70,u);const d=Math.abs(x-590-20*Math.sin(z/160));h=ara(-9,h,yum(42,62,d));return h});
  D.su=-4;D.plat.push({x:590,z:0,w:18,d:150,y:.6,r:Math.PI/2,t:'asma'});
  const R=D.rng;for(let i=-6;i<4;i++)for(let j=-6;j<4;j++){const cx=i*100+50,cz=j*100+50;
    if(uz(cx,cz,-250,250)<75||uz(cx,cz,-350,-350)<75||uz(cx,cz,150,150)<20)continue;
    if(cx===-50&&cz===-50){D.bina(cx,cz,46,40,26,0,'cati',{sivil:true});continue}
    const t=R.f();if(t<.25){D.bina(cx,cz,R.r(44,66),R.r(40,64),R.r(12,24),0,'apt')}
    else if(t<.62)for(const[a,b]of[[-21,-21],[21,-21],[-21,21],[21,21]])D.bina(cx+a,cz+b,R.r(26,34),R.r(26,34),R.r(9,34),0,'apt');
    else for(const a of[-22,22])D.bina(cx+a,cz,R.r(24,34),R.r(56,76),R.r(10,30),0,'apt')}
  D.bina(150,150,60,44,20,0,'hastane');D.yasak.push({x:150,z:150,r:62,ad:'HASTANE'});D.bina(-250,350,0,0,0,0,'bos');D.binalar.pop();
  D.bina(-350,-350,120,90,13,0,'stad');D.bina(-150,-550,16,16,9,0,'cami');D.binalar=D.binalar.filter(q=>q.t==='cami'||uz(q.x,q.z,-150,-550)>42||q.t==='hastane');D.yasak.push({x:-150,z:-550,r:34,ad:'CAMİ'});
  D.metro=[[-112,112],[212,-88],[-412,12]];D.siginak=[[-262,232],[262,-262],[-462,-162],[62,338],[-238,268]];
  D.binalar=D.binalar.filter(q=>!D.siginak.slice(1).some(s=>uz(s[0],s[1],q.x,q.z)<46)||q.t==='hastane');
  for(let i=0;i<150;i++)D.agac.push([-250+R.r(-46,46),250+R.r(-46,46),R.r(.8,1.3),'mese']);
  for(let i=-6;i<=4;i++)for(let z=-600;z<400;z+=25)if(Math.abs(z%100)>12&&R.f()<.5)D.agac.push([i*100+9.5*(R.f()<.5?-1:1),z,R.r(.5,.75),'mese']);
  D.orman(1600,(x,z)=>Math.max(Math.abs(x+100),Math.abs(z+100))>600&&Math.abs(x-590)>75?.55:0,'mese');
  D.zemin='sehir';
}
