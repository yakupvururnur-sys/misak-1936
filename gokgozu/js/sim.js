// Oyun mantığı. Çizim, ses ve arayüzden bağımsızdır; aynı tohum ve aynı girdilerle her zaman aynı sonucu verir.
import{RNG,Yol,yumusat,kis,ara,uz,aciFark,TAU,yum}from'./cekirdek.js';
import{SILAH,DUSMAN,SIHA,ZORLUK}from'../veri/tablolar.js';
import{dunya}from'./dunya.js';
export const DT=1/60,UZAK=1600,EGIM=1.012,SE=Math.sin(EGIM),CE=Math.cos(EGIM);
const YARIK={kisi:.7};
export class Sim{
  constructor(cfg,kur){
    this.cfg=cfg;this.zor=ZORLUK[cfg.zorluk||'normal'];this.rng=new RNG(cfg.tohum||1);this.D=dunya(cfg.bolge);this.ekPlat=[];
    const S=this.siha=SIHA[cfg.siha],y=cfg.yuk||{},sis=k=>(y[k]||0);
    this.maxZoom=S.zoom+.5*sis('optik');this.tesSure=this.zor.teshis*(1-.08*sis('optik'));this.kilSure=1.2*(cfg.deg?.includes('agirkilit')?2.2:1)*(1-.1*sis('kilit'));this.kilSaglam=sis('kilit')>=3;
    this.zirh=this.zirhM=S.zirh+15*sis('koruma');this.flare=this.flareM=S.flare+(S.flare?((sis('koruma')>=2)+(sis('koruma')>=4)):0);this.flareT=0;
    const dolK=(1-.06*sis('ikmal'))*(cfg.siha==='tugrul'?.9:1)*(cfg.deg?.includes('yarimmuh')?1.6:1);
    this.slot=cfg.silahlar.map(id=>{const w=SILAH[id],l=sis('s_'+id);const sar=Math.max(1,Math.round((w.sar+(l>=5?1:0))*(cfg.deg?.includes('yarimmuh')?.5:1)));return{id,w,mod:0,modK:cfg.modlar?.[id]??w.mod.length,muh:sar,sar,t:0,sog:0,dol:w.dol*dolK,dmg:w.dmg*(1+.08*l),r1:w.r1*(l>=3?1.1:1),r2:w.r2*(l>=3?1.1:1)}});
    this.sec=0;this.guc=cfg.gucler.map(id=>({id,d:30}));this.gucHiz=cfg.deg?.includes('hizliguc')?2:1;
    this.modlar=cfg.kameralar||['gunduz','gece','termal'];this.mod=this.modlar[0];this.palet=0;this.aspect=cfg.aspect||1.333;
    this.bx=0;this.bz=0;this.vx=0;this.vz=0;this.zoom=this.zoomH=1.6;this.az=.6;this.git=null;this.kil=null;this.ofx=0;this.ofz=0;this.yardim=cfg.yardim??1;
    this.ent=[];this.fuze=[];this.ozelV=[];this.iz=[];this.bekle=[];this.olay=[];this.kayit=[];this.id=1;this.adimNo=0;this.sure=0;this.log=[];
    this.puan=0;this.tp=0;this.atis=0;this.isabet=0;this.kombo=0;this.maxKombo=0;this.temiz=true;this.iptalSay=0;this.maketVur=0;this.hasarAldi=0;this.kacan=0;this.oldurulen=0;this.enIyi=null;this.cok=0;
    this.bitti=null;this.bitis=0;this.v={};this.isaret=[];this.ortam={gun:1,sis:0,hava:'acik',saat:'ogle',isiK:1};this.lim=0;this.hedefSure=0;this.atesYasak=null;this.hedefM=null;this.amac='';this.yavas=0;this.tarama=0;this.tehdit=null;this.tehSog=6;this.evreNo=0;
    this.bazZem=.25;this.kur=kur;kur.kur(this);this.zoomH=this.zoom=Math.min(this.zoom,this.maxZoom);this.kamera();
  }
  // ---------- yardımcılar
  h(x,z){for(const p of this.ekPlat){const dx=x-p.x,dz=z-p.z,c=Math.cos(p.r),s=Math.sin(p.r);if(Math.abs(dx*c-dz*s)<p.w/2&&Math.abs(dx*s+dz*c)<p.d/2)return p.y}return this.D.h(x,z)}
  ol(t,o={}){o.t=t;this.olay.push(o)}
  telsiz(kim,m){this.ol('telsiz',{kim,m})}
  sonra(sn,f){this.bekle.push([this.sure+sn,f])}
  ekle(tip,x,z,o={}){const d=DUSMAN[tip],e={id:this.id++,tip,taraf:'d',x,z,y:0,a:this.rng.r(0,TAU),hp:d.hp,mh:d.hp,zr:d.z,r:d.r,v:d.v,isi:d.isi,isiH:d.isi,tp:d.tp,ad:d.ad,yol:null,s:0,yan:0,yanH:0,hk:1,durS:0,zik:0,tani:0,tanindi:false,olu:false,kisi:tip==='P',gizli:false,motor:true,yas:0,kor:0,far:tip!=='P'&&tip!=='S'&&tip!=='X'&&tip!=='R',...o};
    if(tip==='P'&&!e.uye){const n=e.kac||4;e.uye=[];for(let i=0;i<n;i++)e.uye.push({x:(i%2?1:-1)*this.rng.r(.8,2.1),z:(i<2?1:-1)*this.rng.r(.6,2),hp:30,f:this.rng.r(0,6)});e.yay=e.yayH=e.kac===1?0.01:1;e.mh=e.hp=30*n;e.uhp=30}
    if(tip==='H'){e.rt=this.rng.r(0,8);e.rad=false;e.ry=0}
    e.y=e.sabitY??this.h(x,z);this.ent.push(e);return e}
  sivil(tip,x,z,o={}){const P={yaya:['Sivil',1,1.3,.7,1],traktor:['Traktör',2.4,4,.8,0],araba:['Sivil araç',2.4,9,.82,0],kayik:['Balıkçı teknesi',3,2.2,.55,0],rehine:['Rehine',1,0,.7,1],kervan:['Kervan',1.2,1.2,.68,1]}[tip];
    const e={id:this.id++,tip,taraf:'s',x,z,y:0,a:this.rng.r(0,TAU),hp:1,mh:1,zr:0,r:P[1],v:P[2],isi:P[3],isiH:P[3],ad:P[0],yol:null,s:0,yan:0,yanH:0,hk:1,durS:this.rng.r(0,6),zik:0,tani:0,tanindi:false,olu:false,kisi:!!P[4],motor:true,yas:0,kor:0,far:tip==='araba',ev:[x,z],gez:o.gez??30,...o};e.y=e.sabitY??this.h(x,z);this.ent.push(e);return e}
  dost(tip,x,z,o={}){const P={tim:['Çınar timi',3,3.2,.7,100],karakol:['Karakol',16,0,.4,190],yardim:['Yardım kamyonu',3,8,.8,100],gemi:['Yük gemisi',14,6,.6,150],cati:['Çatıdaki siviller',18,0,.5,160],heli:['Tahliye helikopteri',6,0,.9,100],cikarma:['Çıkarma botu',4,7,.85,100],kule:['Savunulan nokta',14,0,.4,100]}[tip];const c=P[4]*(['karakol','tim','gemi','cati','kule'].includes(tip)?this.zor.can:1);
    const e={id:this.id++,tip,taraf:'m',x,z,y:0,a:0,hp:c,mh:c,zr:0,r:P[1],v:P[2],isi:P[3],isiH:P[3],ad:P[0],yol:null,s:0,yan:0,yanH:0,hk:1,durS:0,zik:0,tani:1,tanindi:true,olu:false,kisi:tip==='tim',motor:true,yas:0,kor:0,far:false,...o};if(tip==='tim'){e.uye=[];for(let i=0;i<6;i++)e.uye.push({x:(i%2?1.3:-1.3),z:i*2.2-5,hp:30,f:i});e.yay=e.yayH=1}e.y=e.sabitY??this.h(x,z);this.ent.push(e);return e}
  yolaKoy(e,yol,s=0,o={}){e.yol=yol;e.s=s;Object.assign(e,o);const p=yol.at(s);e.x=p.x;e.z=p.z;e.a=Math.atan2(p.dx,p.dz);e.y=e.sabitY??this.h(e.x,e.z);return e}
  konvoy(l,yol,v,s0,ar=24,o={}){const K={u:[]};l.forEach((t,i)=>{const e=this.ekle(t,0,0,{v,belli:true,...o});this.yolaKoy(e,yol,s0-i*ar,{son:'kac'});e.kon=K;K.u.push(e)});return K}
  saldir(tip,x,z,hedef,o={}){const e=this.ekle(tip,x,z,{hedef,belli:true,...o});if(!hedef.v||tip==='B'&&!hedef.yol)this.yolaKoy(e,tip==='B'?new Yol([[x,z],[hedef.x,hedef.z]]):this.D.rota([x,z],[hedef.x,hedef.z],this.rng),0,{son:'dur'});else e.kovala=true;return e}
  dus(f){return this.ent.filter(e=>e.taraf==='d'&&!e.olu&&e.tip!=='X'&&e.tip!=='W'&&(!f||f(e)))}
  kalan(){let n=0;for(const e of this.ent)if(e.taraf==='d'&&!e.olu&&e.tip!=='X'&&e.tip!=='W')n++;return n}
  dalgalar(l,ar=45){this.dg={l,i:0,t:0,ar,yeni:true}}
  araKayit(){this.kayit.push(this.adimNo);this.evreNo++;if(this.adimNo>5)this.ol('ara')}
  kazan(){if(!this.bitti&&!this.bitis){this.bitis=2.4;this.sonuc={kazandi:true}}}
  kaybet(n,ip,t='genel'){if(!this.bitti&&!(this.bitis&&this.sonuc.kazandi)){if(this.bitis)return;this.bitis=t==='sivil'?1.2:1.8;this.sonuc={kazandi:false,neden:n,ipucu:ip,tur:t};this.ol('kayip',{tur:t})}}
  // ---------- kamera
  kamera(){const a=this.az,sa=Math.sin(a),ca=Math.cos(a),c=this.k||(this.k={});c.R=[ca,0,-sa];c.U=[-SE*sa,CE,-SE*ca];c.F=[-CE*sa,-SE,-CE*ca];c.V=450/this.zoom;c.tan=c.V/2/UZAK;c.by=this.h(this.bx,this.bz);this.sv=(this.sv??c.by)+(c.by-(this.sv??c.by))*.15;c.by=this.sv;c.yx=sa;c.yz=ca;return c}
  ekran(x,y,z){const k=this.k,a=x-this.bx,b=y-k.by,c=z-this.bz,d=UZAK+a*k.F[0]+b*k.F[1]+c*k.F[2],u=(a*k.R[0]+c*k.R[2])/(d*k.tan),v=(a*k.U[0]+b*k.U[1]+c*k.U[2])/(d*k.tan);return[u/2,-v/2]} // yükseklik biriminde, merkez 0
  ekranda(e,m=0){const[u,v]=this.ekran(e.x,e.y,e.z);return Math.abs(u)<this.aspect/2-m&&Math.abs(v)<.5-m}
  yer(u,v){const k=this.k;let x=this.bx+k.R[0]*u*k.V-k.yx*(-v)*k.V/SE,z=this.bz+k.R[2]*u*k.V-k.yz*(-v)*k.V/SE;for(let i=0;i<4;i++){const d=this.h(x,z)-k.by,s=this.ekran(x,k.by+d,z);x+=(u-s[0])*k.V*k.R[0]+(-(v-s[1]))*k.V/SE*-k.yx;z+=(u-s[0])*k.V*k.R[2]+(-(v-s[1]))*k.V/SE*-k.yz}return[x,z]}
  // Hedefin seçili kamerada ne kadar belli olduğu (0-1)
  gorus(e){if(e.yok)return 0;const o=this.ortam,sis=o.sis*(this.cfg.siha==='denizhan'?.6:1);if(this.tarama>0&&e.taraf!=='m')return 1;
    if(this.mod==='termal'){if(e.derin)return 0;const k=Math.abs(e.isiH-this.bazZem)*o.isiK*(this.cfg.siha==='poyraz'?1.15:1)*(1-sis*.35);return kis(k*1.7+(e.tip==='X'?.25:0),0,1)}
    if(e.gizli||e.derin)return 0;let g;if(this.mod==='gunduz'){g=o.gun*(1-sis*.92);if(e.far&&e.motor&&o.gun<.5)g=Math.max(g,.4*(1-sis*.6))}else{g=(o.gun>.6?.4:e.kisi?.34:.62)*(1-sis*.9);if(e.far&&e.motor&&o.gun<.5)g=Math.max(g,.85*(1-sis*.5))}
    if(o.sehir)g=Math.max(g,.45*(1-sis*.6));return kis(g,0,1)}
  gorunur(e){return!e.olu&&!e.yok&&this.gorus(e)>.2}
  los(e){return this.D.acik(e.x,e.y+2,e.z,this.k.yx,this.k.yz,SE/CE)}
  // ---------- oyuncu eylemleri (hepsi kayda girer)
  act(ad,...a){if(this.bitti)return;this.log.push([this.adimNo,ad,...a]);this['e_'+ad](...a)}
  e_p(dx,dy){if(this.kil&&this.kil.tam){this.ofx-=dx;this.ofz+=dy;if(Math.hypot(this.ofx,this.ofz)>.2)this.kilitBirak();return}const k=this.k;this.git=null;this.bx+=-k.R[0]*dx*k.V-k.yx*dy*k.V/SE;this.bz+=-k.R[2]*dx*k.V-k.yz*dy*k.V/SE;this.vx=this.vz=0;this.surukle=6;this.sinir()}
  e_b(vx,vy){const k=this.k;this.vx=(-k.R[0]*vx-k.yx*vy/SE)*k.V;this.vz=(-k.R[2]*vx-k.yz*vy/SE)*k.V}
  e_z(z){this.zoomH=kis(z,1,this.maxZoom)}
  e_t(u,v){if(this.kil)this.kilitBirak();const[x,z]=this.yer(u,v);let b=null,m=.05;for(const e of this.ent)if(this.gorunur(e)){const s=this.ekran(e.x,e.y+1,e.z),d=Math.hypot(s[0]-u,s[1]-v);if(d<m){m=d;b=e}}this.git=b?[b.x,b.z]:[x,z];this.sinirG()}
  e_g(x,z){if(this.kil)this.kilitBirak();this.git=[x,z];this.sinirG()}
  e_m(m){if(this.cfg.deg?.includes('yalniztermal')&&m!=='termal')return;if(this.modlar.includes(m))this.mod=m}
  e_pal(p){this.palet=p}
  e_s(i){if(!this.slot[i])return;if(this.sec===i){const s=this.slot[i];if(s.modK>1){s.mod=(s.mod+1)%s.modK;this.ol('silahmod')}}else this.sec=i}
  e_k(){if(this.kil){this.kilitBirak();return}const e=this.nisan(.11);if(!e||!this.los(e)){this.ol('uyari',{m:'HEDEF YOK'});return}this.kil={e,t:0,tam:false,gor:0};this.ofx=this.ofz=0;this.ol('kilitbas')}
  kilitBirak(){if(this.kil){if(this.kil.tam)this.ol('kilitgit');this.kil=null;this.ofx=this.ofz=0}}
  e_a(){this.ates()}
  e_i(){let n=0;for(const f of this.fuze)if(!f.iptal&&f.T-f.t>.35&&!f.yagmur){f.iptal=true;f.tg=null;n++;const k=this.iptalYer(f);f.hx=k[0];f.hz=k[1]}if(n){this.iptalSay++;this.kombo=this.kombo>=10?6:this.kombo>=6?3:0;this.ol('iptal')}}
  iptalYer(f){let b=null,bm=-1;for(let i=0;i<16;i++){const a=i/16*TAU,d=45+(i%3)*12,x=f.x+Math.cos(a)*d,z=f.z+Math.sin(a)*d;let m=1e9;for(const e of this.ent)if(!e.olu&&e.taraf!=='d')m=Math.min(m,uz(x,z,e.x,e.z)-e.r);if(this.D.binaYakin(x,z,10))m-=25;if(m>bm){bm=m;b=[x,z]}}return b}
  e_c(){const t=this.tehdit;if(!t||t.bas)return;const k=t.T-t.t,g=this.flare>0?.5:.25,o=.95;t.bas=true;t.ok=Math.abs(k-o)<=g;if(t.ok&&this.flare>0)this.flare--;this.ol(t.ok?'kacindi':'gec')}
  e_guc(i){const g=this.guc[i];if(!g||g.d<60)return;
    if(g.id==='ikmal'){const s=this.slot[this.sec];s.muh=s.sar;s.t=0;s.sog=0}
    else if(g.id==='tarama')this.tarama=8;else if(g.id==='keskin')this.yavas=6;
    else if(g.id==='yagmur'){const p=this.nokta();if(this.ent.some(e=>e.taraf!=='d'&&!e.olu&&uz(e.x,e.z,p.x,p.z)<32+e.r)){this.ol('uyari',{m:'SİVİL VAR'});return}if(!this.atesOlur(p.x,p.z,25))return;const sv={n:1,bek:8,vur:0,old:0};for(let i=0;i<8;i++){const a=this.rng.r(0,TAU),d=Math.sqrt(this.rng.f())*20;this.fuze.push({id:this.id++,sil:'yagmur',ad:'Çelik Yağmur',yagmur:true,x:p.x+Math.cos(a)*d,z:p.z+Math.sin(a)*d,tg:null,t:0,T:1.6+i*.36,sv,dmg:60,pen:1,r1:8,r2:11,mod:0})}}
    g.d=0;this.ol('guc',{id:g.id})}
  e_gd(i,id){if(this.guc[i]&&!this.gucDegis){this.guc[i]={id,d:0};this.gucDegis=true}}
  e_kart(i,f){this.v.kart=null;this.kartF&&this.kartF[i](this)}
  e_asp(a){this.aspect=a}
  sinir(){this.bx=kis(this.bx,-960,960);this.bz=kis(this.bz,-960,960)}
  sinirG(){this.git[0]=kis(this.git[0],-960,960);this.git[1]=kis(this.git[1],-960,960)}
  nisan(r){let b=null,m=r;for(const e of this.ent){if(e.olu||e.yok||e.taraf==='m'||!this.gorunur(e))continue;const s=this.ekran(e.x,e.y+1,e.z),d=Math.hypot(s[0],s[1])-(e.tip==='W'?.01:0);if(d<m){m=d;b=e}}return b}
  nokta(){if(this.kil?.tam)return this.kil.e;return{x:this.bx,z:this.bz}}
  atesOlur(x,z,r){if(this.atesYasak){this.ol('uyari',{m:this.atesYasak});return false}const y=this.yasak(x,z);if(y){this.ol('uyari',{m:'ATIŞ YASAĞI: '+y.ad});return false}if(this.kur.yasakE)for(const e of this.ent)if(!e.olu&&uz(x,z,e.x,e.z)<r+4&&this.kur.yasakE(this,e)){this.ol('uyari',{m:'PUSULA ŞEHİRDE'});return false}for(const e of this.ent)if(e.taraf==='m'&&!e.olu&&uz(x,z,e.x,e.z)<15+e.r){this.ol('uyari',{m:'DOST YAKIN'});return false}return true}
  yasak(x,z){return this.D.yasakMi(x,z)}
  ates(){const s=this.slot[this.sec],w=s.w;if(this.bitis)return;if(s.sog>0)return;if(s.muh<1){this.ol('bos');return}
    const L=this.kil?.tam?this.kil.e:null,p=L||{x:this.bx,z:this.bz};
    if(s.id==='kovan')return this.kovan(s);
    if(s.id==='kilic'){const su=this.D.su!==null&&this.D.hz(p.x,p.z)<this.D.su-.5;if(!su){this.ol('uyari',{m:'YALNIZ DENİZDE'});return}}
    if(!this.atesOlur(p.x,p.z,s.r2))return;
    let n=1,tgs=[L];if(s.id==='kiymik'&&s.mod===1&&s.muh>=2){n=2;let b=null,m=this.k.V*.5;for(const e of this.ent)if(e!==L&&e.taraf==='d'&&e.tip!=='W'&&e.tanindi&&this.gorunur(e)&&this.ekranda(e)){const d=uz(e.x,e.z,p.x,p.z);if(d<m&&!this.yasak(e.x,e.z)){m=d;b=e}}tgs=[L,b||L]}
    const sv={n,bek:n,vur:0,old:0,tan:L?L.tanindi:false};
    for(let i=0;i<n;i++){const g=tgs[i],q=g||p;s.muh--;this.fuzeAt(s,g,q.x,q.z,sv,i*.3)}
    s.sog=w.sog;if(s.t<=0)s.t=s.dol;this.ol('ates',{id:s.id});this.sisAt(L)}
  sisAt(e){if(e&&e.tip==='Z'&&!e.sisVar){e.sisVar=true;e.sis=6;this.ol('sis',{x:e.x,z:e.z});if(!this.kilSaglam){for(const f of this.fuze)if(f.tg===e&&f.lazer)f.tgBek=1.5}}}
  fuzeAt(s,tg,x,z,sv,gec=0){const w=s.w,hava=s.id==='gulle'&&s.mod===1,rk=this.cfg.dar?.5:1;
    this.fuze.push({id:this.id++,sil:s.id,ad:w.ad,tg,x,z,t:-gec,T:w.uc*this.rng.r(.96,1.06),sv,dmg:s.dmg,pen:w.pen,r1:s.r1*rk*(hava?1.4:1),r2:s.r2*rk*(hava?1.4:1),mod:s.mod,hava,lazer:s.id==='mizrak'&&s.mod===0,sabit:s.id==='mizrak'&&s.mod===1,bas:[x,z]})}
  kovan(s){let l=this.ent.filter(e=>e.taraf==='d'&&e.tip!=='W'&&!e.derin&&e.tip!=='S'&&this.gorunur(e)&&this.ekranda(e,.02)&&!this.yasak(e.x,e.z)&&!this.ent.some(c=>c.taraf!=='d'&&!c.olu&&uz(c.x,c.z,e.x,e.z)<12+c.r));if(this.atesYasak){this.ol('uyari',{m:this.atesYasak});return}if(!l.length){this.ol('uyari',{m:'UYGUN HEDEF YOK'});return}
    l.sort((a,b)=>uz(a.x,a.z,this.bx,this.bz)-uz(b.x,b.z,this.bx,this.bz));const sv={n:6,bek:6,vur:0,old:0,tan:false},d=s.dmg,ih=new Map();const sec=[];for(let i=0;i<6;i++){let e=l.find(q=>(ih.get(q)??q.hp)>0&&(q.tip!=='P'||!ih.has(q)))||l[i%l.length];ih.set(e,(ih.get(e)??e.hp)-d*(s.w.pen>=e.zr?1:.5));sec.push(e)}
    s.muh--;sec.forEach((e,i)=>this.fuzeAt(s,e,e.x,e.z,sv,i*.14));s.sog=s.w.sog;if(s.t<=0)s.t=s.dol;this.ol('ates',{id:'kovan'})}
  // Ateş edilirse sivil risk altında mı?
  risk(){const s=this.slot[this.sec],p=this.nokta(),r=s.r2*(this.cfg.dar?.5:1)*(s.id==='gulle'&&s.mod?1.4:1);for(const e of this.ent)if(e.taraf==='s'&&!e.olu&&e.tanindi&&uz(e.x,e.z,p.x,p.z)<r+e.r+1.5)return true;return false}
  // ---------- adım
  adim(){
    if(this.bitti)return;this.adimNo++;const dt=DT,o=this.ortam;if(!this.bitis)this.sure+=dt;const wdt=this.yavas>0?dt*.35:dt;if(this.yavas>0)this.yavas-=dt;if(this.tarama>0)this.tarama-=dt;
    this.az=(this.az+this.siha.don*Math.PI/180*wdt)%TAU;
    // kamera hareketi
    if(this.git){const k=1-Math.pow(.002,dt);this.bx+=(this.git[0]-this.bx)*k;this.bz+=(this.git[1]-this.bz)*k;if(uz(this.bx,this.bz,...this.git)<.4)this.git=null}
    else if(!this.kil?.tam&&(this.vx||this.vz)){this.bx+=this.vx*dt;this.bz+=this.vz*dt;const s=Math.pow(.03,dt);this.vx*=s;this.vz*=s;if(Math.hypot(this.vx,this.vz)<.4)this.vx=this.vz=0;this.sinir()}
    this.zoom+=(this.zoomH-this.zoom)*(1-Math.pow(.0008,dt));this.kamera();
    if(this.surukle>0)this.surukle--;
    // yardımcı nişan
    if(this.yardim&&!this.kil&&!this.git){const e=this.nisan(.03*this.yardim+.004);if(e&&Math.hypot(this.vx,this.vz)<this.k.V*.15){const k=(this.surukle?1.2:3)*this.yardim*dt;this.bx+=(e.x-this.bx)*k;this.bz+=(e.z-this.bz)*k;this.yapis=e.id}else this.yapis=0}
    // kilit
    if(this.kil){const k=this.kil,e=k.e;if(e.olu||e.yok){this.kil=null;this.ofx=this.ofz=0}else{const g=this.gorunur(e)&&this.los(e)&&(!(e.sis>0)||this.kilSaglam||this.mod==='termal');k.gor=g?0:k.gor+dt;if(k.gor>2.6)this.kilitBirak();else{k.t+=dt;if(!k.tam&&k.t>=this.kilSure){k.tam=true;this.ol('kilit')}
      const V=this.k.V,ox=(this.k.R[0]*this.ofx-this.k.yx*this.ofz/SE)*V,oz=(this.k.R[2]*this.ofx-this.k.yz*this.ofz/SE)*V,q=k.tam?1-Math.pow(1e-5,dt):1-Math.pow(.02,dt);this.bx+=(e.x+ox-this.bx)*q;this.bz+=(e.z+oz-this.bz)*q;this.ofx*=Math.pow(.25,dt);this.ofz*=Math.pow(.25,dt);this.kamera()}}}
    // teşhis
    {const e=this.kil?this.kil.e:this.nisan(.055);this.teh=e;if(e&&!e.tanindi){if(this.zoom>=2.85&&this.los(e)){e.tani+=dt/this.tesSure;if(e.tani>=1){e.tanindi=true;e.belli=true;this.ol('teshis',{e})}}}for(const q of this.ent)if(q!==e&&!q.tanindi&&q.tani>0)q.tani=Math.max(0,q.tani-dt*.5)}
    // mühimmat ve güçler
    for(const s of this.slot){if(s.sog>0)s.sog-=dt;if(s.muh<s.sar){s.t-=dt;if(s.t<=0){s.muh++;s.t=s.muh<s.sar?s.dol:0;this.ol('doldu',{id:s.id})}}}
    for(const g of this.guc)if(g.d<60){g.d=Math.min(60,g.d+dt*this.gucHiz);if(g.d>=60)this.ol('guchazir',{id:g.id})}
    if(this.flare<this.flareM){this.flareT+=dt;if(this.flareT>30){this.flareT=0;this.flare++}}
    // zamanlı işler
    if(this.bekle.length){const b=this.bekle;this.bekle=[];for(const q of b)if(this.sure>=q[0])q[1](this);else this.bekle.push(q)}
    for(const e of this.ent)this.birim(e,wdt);
    this.fuzeler(dt,wdt);this.savunma(wdt);
    if(!this.bitis){if(this.dg)this.dalgaAdim(dt);this.kur.adim&&this.kur.adim(this,dt);
      if(this.hedefM&&this.hedefM.hp<=0&&!this.bitis)this.kaybet(this.hedefM.ad+' düştü.','Önce en yakındaki saldırganı vur. Kenar okları yönü gösterir.');
      if(this.zirh<=0)this.kaybet("SİHA'n ağır hasar aldı ve üsse döndü.",'Halka yeşile gelince KAÇIN düğmesine bas. Radar kapalıyken saldır.');
      if(this.lim&&this.sure>=this.lim&&!this.bitis){if(this.kur.sureKazan)this.kazan();else this.kaybet(this.kur.sureNeden||'Süre doldu.','Önce haritadaki işarete git, sonra yakınlaş.','sure')}}
    else{this.bitis-=dt;if(this.bitis<=0){this.bitti=this.sonuc;this.ol('bitti')}}
    if(this.adimNo%60===0&&!this.sonsuz){if(this.sonOl!==this.oldurulen){this.sonOl=this.oldurulen;this.sonT=this.sure}const k=this.dus(e=>!e.yok);if(this.sure-this.sonT>32&&k.length&&k.length<=3&&k.some(e=>!e.belli&&!e.derin)){for(const e of k)e.belli=true;this.telsiz('Merkez',k.length>1?'Kalanların yerini işaretledim, oklara bak.':'Son hedefin yerini işaretledim, oku izle.')}}
    if(this.adimNo%30===0){this.ent=this.ent.filter(e=>!(e.sil||e.olu&&e.oluT>60));if(this.iz.length>260)this.iz.splice(0,this.iz.length-260)}
  }
  dalgaAdim(dt){const g=this.dg;g.t+=dt;if(g.i<g.l.length){if(g.yeni||(g.t>3&&this.kalan()===0)||g.t>=g.ar){if(!g.yeni||g.t>=(g.ilk??4)){g.yeni=false;g.t=0;const d=g.l[g.i++];d.f(this);this.ol('dalga',{n:g.i,top:g.l.length,yon:d.yon});if(g.l.length>=4&&g.i>1)this.araKayit();if(d.m)this.telsiz(...d.m)}}}else if(this.kalan()===0&&!g.bitti){g.bitti=true;g.son?g.son(this):this.kazan()}}
  birim(e,dt){e.yas+=dt;if(e.olu){e.oluT=(e.oluT||0)+dt;e.isiH=Math.max(.25,e.isiH-dt*.035);return}if(e.yok&&!e.tun)return;
    if(e.sis>0)e.sis-=dt;if(e.kor>0)e.kor-=dt;
    if(!e.motor)e.isiH=Math.max(.42,e.isiH-dt*.43/90);else if(e.nefes)e.isiH=.34+.42*Math.pow(Math.max(0,Math.sin(e.yas*TAU/4)),2);
    if(e.kur){e.kur(this,e,dt)}
    if(e.taraf==='s')this.sivilA(e,dt);
    if(e.uye)for(const u of e.uye)u.f+=dt*e.v*(e.hizN||0);
    if(e.yay!==undefined)e.yay+=((e.kor>0?e.yayH*3.1:e.yayH)-e.yay)*dt*1.1;
    let hz=0;const Z=e.taraf==='d'?this.zor.hiz*(this.cfg.deg?.includes('hizlidusman')?1.2:1):1;
    if(e.durS>0)e.durS-=dt;
    else if(e.kovala){const t=e.hedef;if(t&&!t.olu){const d=uz(e.x,e.z,t.x,t.z),m=this.menzil(e)+t.r;if(d>m){hz=e.v*e.hk*Z;const a=Math.atan2(t.x-e.x,t.z-e.z)+(e.zik>0?Math.sin(e.yas*3)*.5:0);e.a+=aciFark(e.a,a)*Math.min(1,dt*3);e.x+=Math.sin(e.a)*hz*dt;e.z+=Math.cos(e.a)*hz*dt}else this.vurus(e,t,dt)}}
    else if(e.yol){const t=e.hedef;let git=true;if(t&&!t.olu&&e.tip!=='B'){if(uz(e.x,e.z,t.x,t.z)<this.menzil(e)+t.r){git=false;this.vurus(e,t,dt)}}
      if(git){hz=e.v*e.hk*Z*(e.zik>0?1.25:1)*(e.kisi&&e.kor>0&&e.taraf==='d'?1.35:1);e.s+=hz*dt;if(e.zik>0){e.zik-=dt;e.yanH=Math.sin(e.yas*1.6+e.id)*(this.D.b===5?2.5:7)}else if(e.zig)e.yanH=Math.sin(e.yas*(e.tip==='B'?.9:1.3)+e.id*2)*e.zig;
        e.yan+=(e.yanH-e.yan)*Math.min(1,dt*1.8);const p=e.yol.at(e.s),nx=p.dz,nz=-p.dx,ox=e.x,oz=e.z;e.x=p.x+nx*e.yan;e.z=p.z+nz*e.yan;const mx=e.x-ox,mz=e.z-oz;if(mx*mx+mz*mz>1e-7)e.a+=aciFark(e.a,Math.atan2(mx,mz))*Math.min(1,dt*(e.kisi?8:5));
        if(e.s<0)e.gor0=true;
        if(e.s>=e.yol.len){if(e.dongu)e.s=0;else if(e.son==='kac'){e.olu=e.sil=true;e.kactiMi=true;this.kacan++;this.ol('kacti',{e})}else if(e.tip==='B'&&t){t.hp-=30;e.olu=e.sil=true;this.ol('boom',{x:e.x,y:e.y,z:e.z,r:10,tur:'bot'});this.ol('hasar',{e:t})}else if(e.son==='geri'){e.yol=e.yol.ters();e.s=0}else{e.yol=null}}}}
    e.hizN=hz/(e.v||1);e.hiz=hz;
    e.y=e.sabitY??this.h(e.x,e.z)+(e.ucus||0);
    if(hz>1&&!e.kisi&&!e.ucus){e.izT=(e.izT||0)+hz*dt;if(e.izT>(this.D.su!==null&&'BGkayikgemicikarma'.includes(e.tip)?5:7)){e.izT=0;this.iz.push({x:e.x,z:e.z,a:e.a,t:this.sure,w:e.r})}}
  }
  menzil(e){return{P:42,K:50,Z:60,T:75,H:80,B:-20}[e.tip]||40}
  bos(x,z,a,m){for(let d=4;d<m;d+=5)if(this.D.binaYakin(x+Math.sin(a)*d,z+Math.cos(a)*d,8))return false;return true}
  vurus(e,t,dt){if(e.isle===undefined){e.isle=0;this.ol('saldiri',{e})}if(t.hp>0){t.hp-=DUSMAN[e.tip].dps*dt*this.zor.hasar*(e.uye?e.uye.filter(u=>u.hp>0).length/4:1)*(t.tip==='yardim'?1:1);e.a+=aciFark(e.a,Math.atan2(t.x-e.x,t.z-e.z))*dt*4;e.atesEd=.2;if(t.hp<=0&&t!==this.hedefM){t.olu=true;this.ol('dostgitti',{e:t});this.ol('boom',{x:t.x,y:t.y,z:t.z,r:9,tur:'arac'})}}}
  sivilA(e,dt){if(e.sabit||e.v===0)return;if(!e.yol&&e.durS<=0){const R=this.rng;for(let i=0;i<6;i++){const a=R.r(0,TAU),d=R.r(.3,1)*e.gez,x=e.ev[0]+Math.cos(a)*d,z=e.ev[1]+Math.sin(a)*d;if(this.D.binaYakin(x,z,2)||Math.abs(this.D.hz(x,z)-this.D.hz(e.x,e.z))>14||(e.tip==='kayik')!==(this.D.su===0&&this.D.hz(x,z)<-4))continue;e.yol=new Yol([[e.x,e.z],[x,z]]);e.s=0;e.yan=e.yanH=0;e.hk=1;break}e.durS=e.yol?0:2;e.son='bek'}else if(!e.yol&&e.durS>0){}if(e.yol&&e.son==='bek'&&e.s>=e.yol.len-.1){e.yol=null;e.durS=this.rng.r(1,e.tip==='kayik'?14:7);e.hk=1}}
  kork(x,z,r,gec){const R=this.rng,ses=this.cfg.siha==='kerkenez';if(ses&&!gec)this.sonra(2,()=>this.kork(x,z,r,1));for(const e of this.ent){if(e.olu||e.yok||ses&&(e.taraf==='d')!==!!gec)continue;const d=uz(x,z,e.x,e.z);
    if(e.taraf==='d'){if(e.tip==='P'&&d<60){e.kor=e.hedef?9:16;if(!e.hedef&&!e.yol&&!e.nobet&&!e.gizli){const a=Math.atan2(e.x-x,e.z-z);if(this.bos(e.x,e.z,a,38))this.yolaKoy(e,new Yol([[e.x,e.z],[e.x+Math.sin(a)*34,e.z+Math.cos(a)*34]]),0,{son:'dur'})}}else if(e.tip==='K'&&d<80&&!e.korktu){e.korktu=true;if(R.f()<.7)e.zik=8;else e.durS=4}else if(e.tip==='K'&&!e.yol&&!e.kovala&&d<80&&!e.kacis&&!e.tun){e.kacis=true;const a=Math.atan2(e.x-x,e.z-z);if(this.bos(e.x,e.z,a,150)&&this.bos(e.x,e.z,a+.5,75))this.yolaKoy(e,new Yol(yumusat([[e.x,e.z],[e.x+Math.sin(a+.5)*70,e.z+Math.cos(a+.5)*70],[e.x+Math.sin(a)*140,e.z+Math.cos(a)*140]])),0,{son:'dur'})}}
    else if(e.taraf==='s'&&d<110&&!e.sabit&&e.v>0&&e.son!=='kacs'){const a=Math.atan2(e.x-x,e.z-z)+R.r(-.5,.5),k=e.kisi?70:110;let bx=e.x+Math.sin(a)*k,bz=e.z+Math.cos(a)*k;if(e.tip==='kayik'&&this.D.hz(bx,bz)>-4)continue;if(e.sabitYol)continue;e.yol=new Yol([[e.x,e.z],[bx,bz]]);e.s=0;e.yan=e.yanH=0;e.hk=e.kisi?2.6:1.5;e.durS=0;e.son='bek';e.ev=[bx,bz]}}}
  fuzeler(dt,wdt){const F=this.fuze;for(let i=F.length-1;i>=0;i--){const f=F[i];f.t+=dt;const k=f.T-f.t;
      if(f.iptal){const q=1-Math.pow(.02,dt);f.x+=(f.hx-f.x)*q;f.z+=(f.hz-f.z)*q}
      else if(f.tg){const e=f.tg;if(f.tgBek>0)f.tgBek-=dt;else if(e.olu||e.yok){f.tg=null}else{let iz=true;if(f.lazer){iz=this.ekranda(e)}else if(f.sabit)iz=false;else if(f.sil==='kiymik')iz=k>.45;else if(f.sil==='gulle')iz=k>1;else if(f.sil==='matkap')iz=false;if(iz){f.x=e.x;f.z=e.z}else if(f.lazer)f.tg=null}}
      f.risk=!f.iptal&&this.ent.some(e=>e.taraf==='s'&&!e.olu&&uz(e.x,e.z,f.x,f.z)<f.r2+e.r+2);
      if(f.t>=f.T){F.splice(i,1);this.vur(f)}}}
  vur(f){const y=this.h(f.x,f.z),su=this.D.su!==null&&this.D.hz(f.x,f.z)<this.D.su-.5&&y<=this.D.su+.01;this.ol('boom',{x:f.x,y:y+(f.hava?6:0),z:f.z,r:f.r1,tur:f.yagmur?'kucuk':f.sil,su});
    let v=0,old=0,sek=false,mak=false;const M={K:1,M:1,Z:1,T:1,H:1,C:1};
    for(const e of this.ent){if(e.olu||e.yok)continue;const d=Math.max(0,uz(e.x,e.z,f.x,f.z)-(e.uye?0:e.r*.8));
      if(e.sabitY>8&&!(e.taraf==='d'))continue;
      if(e.taraf==='s'){if(d<f.r2){e.olu=true;this.sivilK=true;this.kaybet('Etki alanında sivil vardı.','Füze yoldayken İPTAL düğmesi mühimmatı boş araziye yönlendirir.','sivil')}continue}
      if(e.taraf==='m'){if(d<f.r2)e.hp-=18;continue}
      let ç=1;if(e.derin&&f.sil!=='matkap'&&f.pen<2)ç=0;const pf=f.pen-e.zr,zk=pf>=0?1:pf===-1?.5:0,hv=f.hava&&M[e.tip]?.5:1;
      if(e.uye){let n=0;for(const u of e.uye){if(u.hp<=0)continue;const ux=e.x+u.x*e.yay,uzz=e.z+u.z*e.yay,du=uz(ux,uzz,f.x,f.z);if(du>=f.r2)continue;const kk=du<=f.r1?1:ara(1,.3,(du-f.r1)/(f.r2-f.r1));u.hp-=f.dmg*kk;n++;if(u.hp<=0)e.hp-=30}if(n){v++;if(e.uye.every(u=>u.hp<=0)){this.oldur(e,f);old++}}}
      else if(d<f.r2){const kk=d<=f.r1?1:ara(1,.25,(d-f.r1)/(f.r2-f.r1)),h=f.dmg*kk*zk*hv*ç;if(e.tip==='X'){if(h>0){mak=true;if(f.tg===e||d<f.r1){e.hp-=h;if(e.hp<=0){e.olu=true;this.maketVur++}}}continue}if(h<=0){sek=true;continue}e.hp-=h;v++;if(e.hp<=0){this.oldur(e,f);old++}}}
    this.kork(f.x,f.z,f.r1);
    if(!f.iptal)for(const q of this.D.binalar){if(!q.sivil||q.vurul===this||Math.abs(q.x-f.x)>70||Math.abs(q.z-f.z)>70)continue;const dx=f.x-q.x,dz=f.z-q.z,c=Math.cos(q.r),s=Math.sin(q.r),m=f.r1*.5;if(Math.abs(dx*c-dz*s)<q.w/2+m&&Math.abs(dx*s+dz*c)<q.d/2+m){q.vurul=this;this.temiz=false;this.puan-=150;this.ol('yapi',{m:q.t+' '+[q.x,q.z,q.w,q.d].map(Math.round)+' f'+[f.x,f.z].map(Math.round)})}}
    if(this.kur.vur)this.kur.vur(this,f,v);
    const sv=f.sv;sv.vur+=v;sv.old+=old;sv.sek=sv.sek||sek;sv.mak=sv.mak||mak;sv.ip=sv.ip||f.iptal;if(--sv.bek===0){if(sv.ip&&!sv.vur)this.ol('sonuc',{r:'iptal',f});else{this.atis++;if(sv.vur){this.isabet++;this.kombo++;this.maxKombo=Math.max(this.maxKombo,this.kombo);for(const g of this.guc)g.d=Math.min(60,g.d+(sv.tan?6:4));if(sv.old>1){const b=Math.round(sv.pu*(sv.old>2?.5:.25));this.puan+=b;this.cok=Math.max(this.cok,sv.old)}this.ol('sonuc',{r:sv.old?'imha':'kismi',n:sv.old,f});if(!f.yagmur&&(!this.enIyi||sv.old*100+(sv.pu||0)>this.enIyi.p))this.enIyi={p:sv.old*100+(sv.pu||0),a:this.adimNo,x:f.x,z:f.z}}else{this.kombo=0;this.ol('sonuc',{r:sv.mak?'maket':sv.sek?'sekti':'iska',f})}}}}
  carpan(){const k=this.kombo;return k>=10?5:k>=6?3:k>=3?2:1}
  oldur(e,f){e.olu=true;e.hp=0;e.oluT=0;e.isiH=1;e.oA=this.rng.r(-.4,.4);if(e.tip==='W'){this.ol('zayif',{e});e.ana.hp-=150;if(e.olunca)e.olunca(this);if(e.ana.hp<=0&&!e.ana.olu)this.oldur(e.ana,f);return}
    this.oldurulen++;this.tp+=e.tp*this.zor.tp*(this.sonsuz?.25:1);const p=Math.round(e.tp*10*this.carpan()*(e.tanindi?1.2:1));this.puan+=p;if(f&&f.sv)f.sv.pu=(f.sv.pu||0)+p;this.ol('imha',{e,p});
    if(e.tip!=='P')this.ol('boom',{x:e.x,y:e.y,z:e.z,r:e.r*2.6,tur:'arac',gec:.25,su:e.tip==='B'||e.tip==='G'});
    if(e.kon){const i=e.kon.u.indexOf(e);e.kon.u.forEach((q,j)=>{if(q.olu)return;if(j>i){if(!q.kd){q.kd=true;q.durS=6}q.yanH=(j%2?1:-1)*this.rng.r(6,12)}else q.hk=1.2})}
    if(e.olunca)e.olunca(this,e)}
  savunma(dt){if(this.cfg.deg?.includes('radar')&&!this.radarEk){this.radarEk=true}
    let acik=null;for(const e of this.ent){if(e.tip!=='H'||e.olu||e.yok)continue;e.rt+=dt;const c=e.cev||14,a=e.acS||8;e.rad=!e.uyku&&(e.rt+(e.faz||0))%c<a;e.ry+=dt*(e.rad?1.6:.2);if(e.rad)acik=acik||e;
      if(!e.rad&&!e.hedef&&!e.yol&&!e.sabit&&!e.tasindi&&(e.rt+(e.faz||0))%c>a+.5&&this.adimNo>600){e.tasindi=true;const q=this.rng.r(0,TAU),x=e.x+Math.cos(q)*40,z=e.z+Math.sin(q)*40;if(!this.D.binaYakin(x,z,6)&&!this.yasak(x,z)&&this.D.hz(x,z)>(this.D.su??-99)+1)this.yolaKoy(e,new Yol([[e.x,e.z],[x,z]]),0,{son:'dur'})}if(e.rad)e.tasindi=false}
    this.radarAcik=acik;this.tehSog-=dt;
    if(acik&&!this.tehdit&&this.tehSog<=0&&!this.bitis){this.tehdit={t:0,T:this.tehSure||5,e:acik};this.ol('tehdit')}
    if(this.cfg.deg?.includes('radar')&&!acik&&!this.tehdit&&this.tehSog<=-14&&!this.bitis){this.tehdit={t:0,T:5,e:null};this.ol('tehdit')}
    const t=this.tehdit;if(t){t.t+=dt;if(t.t>=t.T){if(!(t.bas&&t.ok)){const h=t.bas?40:60;this.zirh-=h*this.zor.hasar;this.hasarAldi+=h;this.ol('vuruldu')}this.tehdit=null;this.tehSog=10}}}
}
// Kayıttan ileri sarma: görüntü kopması, ara kayıt ve vuruş tekrarı bunu kullanır.
export function ileriSar(cfg,kur,log,adim){const s=new Sim(cfg,kur);let i=0;while(s.adimNo<adim&&!s.bitti){while(i<log.length&&log[i][0]<=s.adimNo){const q=log[i++];s.act(q[1],...q.slice(2))}s.adim();s.olay.length=0}while(i<log.length&&log[i][0]<=s.adimNo&&log[i][0]<adim){const q=log[i++];s.act(q[1],...q.slice(2))}return s}
