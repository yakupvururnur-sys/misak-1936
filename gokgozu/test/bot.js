// Oyunu gerçek oyuncu eylemleriyle oynayan bot. usta: 0-1
import{Sim,DT}from'../js/sim.js';import{uz,RNG}from'../js/cekirdek.js';import{DUSMAN}from'../veri/tablolar.js';
export class Bot{
  constructor(s,usta=.8,seed=5){this.s=s;this.u=usta;this.R=new RNG(seed);this.bek=0;this.t=null;this.bilinen=new Set();this.i=0;this.gez=0;this.atla=new Map();this.g=1+(1-usta)*1.9;this.goz=new Map()}
  adim(){const s=this.s;if(s.bitti||s.bitis)return;if(s.v.kart){s.act('kart',s.v.kart[0]);return}
    const t=s.tehdit;if(t&&!t.bas){if(t.bot===undefined)t.bot=.95+(this.R.f()-.5)*(this.u>.7?.5:1.6);if(t.T-t.t<=t.bot)s.act('c')}
    if(s.adimNo%6)return;if(s.fuze.some(f=>f.risk&&f.T-f.t>.5&&f.T-f.t<1.4)&&this.R.f()<this.u+.15)s.act('i');
    if(this.bek>0){this.bek-=.1;return}
    const en=s.modlar.includes('termal')?'termal':s.ortam.gun<.35&&s.modlar.includes('gece')?'gece':'gunduz';if(s.mod!==en)s.act('m',en);
    if(s.takip){if(!s.kil)s.act('k');if(s.nisan(.11)!==s.takip&&!s.kil)s.act('g',s.takip.x,s.takip.z);return}
    for(const e of s.ent)if(!this.bilinen.has(e.id)&&s.gorunur(e)&&s.ekranda(e,.03)&&s.los(e)){const k=(this.goz.get(e.id)||0)+(.1/(1.1*this.g))*(e.belli?2:1)*Math.min(1.6,.5+s.gorus(e))*(s.zoom>2?1.4:1);this.goz.set(e.id,k);if(k>=1)this.bilinen.add(e.id)}
    const hedefM=s.hedefM;let T=this.t;if(T&&(T.olu||T.yok||T.taraf==='s'&&T.tanindi||(this.atla.get(T.id)||0)>s.sure)){if(s.kil)s.act('k');T=this.t=null}
    for(const i in s.guc)if(s.guc[i].d>=60){const g=s.guc[i].id;if(g==='ikmal'&&s.slot[s.sec].muh<1)s.act('guc',+i);else if(g==='tarama'&&!T)s.act('guc',+i);else if(g==='keskin'&&s.kalan()>4&&s.dg)s.act('guc',+i)}
    const yolda=e=>s.fuze.filter(f=>f.tg===e||uz(f.x,f.z,e.x,e.z)<4).length;
    if(!T){const l=s.ent.filter(e=>!e.olu&&!e.yok&&e.taraf!=='m'&&e.tip!=='W'&&!(e.taraf==='s'&&e.tanindi)&&!(e.tip==='X'&&e.tanindi)&&!((this.atla.get(e.id)||0)>s.sure)&&(e.belli||this.bilinen.has(e.id))&&!yolda(e)&&!(e.sabit&&e.taraf==='s')&&Math.abs(e.x)<960&&Math.abs(e.z)<960);
      let b=null,m=1e9;for(const e of l){let d=uz(e.x,e.z,s.bx,s.bz);if(!this.bilinen.has(e.id))d+=60;if(hedefM&&e.taraf==='d')d=d*.5+uz(e.x,e.z,hedefM.x,hedefM.z)*1.2-(e.tip==='K'?60:0);if(e.taraf==='s')d+=30;if(s.yasak(e.x,e.z)||s.kur.yasakE&&s.kur.yasakE(s,e))d+=900;if(!this.silah(e))d+=250;if(e.tip==='H')d-=150;if(d<m){m=d;b=e}}
      if(b){T=this.t=b;this.bt=s.sure;this.bek=(.75+Math.min(1.6,m/500))*this.g;s.act('g',b.x,b.z);s.act('z',3.2)}
      else{this.gez-=.1;if(this.gez<=0){this.gez=3.2;const a=s.isaret;s.act('z',1.5);if(a.length){const q=a[this.i++%a.length];s.act('g',q.x+this.R.r(-.5,.5)*q.r,q.z+this.R.r(-.5,.5)*q.r)}else s.act('g',(hedefM?.x||0)+this.R.r(-200,200),(hedefM?.z||0)+this.R.r(-200,200))}return}}
    if(s.sure-this.bt>14){this.atla.set(T.id,s.sure+5);return}
    const sapma=uz(T.x,T.z,s.bx,s.bz);if(!s.kil){if(sapma>s.k.V*.085){s.act('g',T.x+Math.sin(T.a)*(T.hiz||0)*.4,T.z+Math.cos(T.a)*(T.hiz||0)*.4);return}if(s.cfg.deg?.includes('kilityok')){if(!T.tanindi&&!T.belli)return s.act('g',T.x,T.z)}else{if(!this.kb){this.kb=1;this.bek=.3*this.g;return}this.kb=0;s.act('k');if(!s.kil){const q=s.olay.at(-1);this.atla.set(T.id,s.sure+(s.los(T)?2:3))}this.bek=.1;return}}
    if(s.kil&&s.kil.e!==T){T=this.t=s.kil.e;this.bt=s.sure}if(s.kil&&!s.kil.tam)return;if(!T.tanindi){if(s.zoom<2.85)s.act('z',3.2);if(this.u>.3||this.R.f()>.03)return}if(T.taraf==='s'){return}if(T.tip==='X'&&T.tanindi){this.atla.set(T.id,1e9);return}
    if(yolda(T)>0&&s.fuze.some(f=>f.tg===T)){if(!s.fuze.some(f=>f.lazer&&f.tg===T)){if(s.kil)s.act('k');this.t=null}return}
    const w=this.silah(T);if(w===null)return;if(s.sec!==w)s.act('s',w);const sl=s.slot[w],r=sl.r2*(s.cfg.dar?.5:1);if(sl.muh<1||sl.sog>0)return;if(s.ent.some(e=>e.taraf==='s'&&!e.olu&&uz(e.x,e.z,T.x,T.z)<r+e.r+(this.u>.5?5:2)))return;
    if(!this.ab){this.ab=1;this.bek=.35*this.g;return}this.ab=0;const n=s.fuze.length;s.act('a');this.bek=.4*this.g;if(s.fuze.length===n){this.atla.set(T.id,s.sure+4);return}if(s.fuze.at(-1)?.sil==='kiymik'||s.fuze.at(-1)?.sil==='kilic'){if(s.kil)s.act('k');this.t=null}}
  silah(e){const s=this.s,O=e.tip==='S'?['matkap','mizrak','gulle']:e.tip==='T'||e.tip==='C'||e.tip==='R'?['mizrak','gulle','matkap','kiymik']:e.tip==='G'?['kilic','mizrak','gulle']:e.tip==='Z'||e.tip==='H'?['mizrak','kiymik','gulle']:['kiymik','kovan','mizrak'];
    let ilk=null;for(const o of O){const i=s.slot.findIndex(q=>q.id===o);if(i<0)continue;const d=DUSMAN[e.tip];if(d&&s.slot[i].w.pen-d.z<-1)continue;if(o==='mizrak'&&s.slot[i].mod)continue;if(ilk===null)ilk=i;if(s.slot[i].muh>=1)return i}return ilk}
}
