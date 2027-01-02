// İlerleme kaydı: iki kopya, sağlama toplamı ve taşınabilir yedek kodu
import{GOREV}from'../veri/gorevler.js';import{MALIYET,RUTBE,SIRA,SIHASIRA,GUC}from'../veri/tablolar.js';
const A='gokgozu.kayit',B='gokgozu.kayit2',O='gokgozu.oturum',F='gokgozu.foto';
export const AYAR0={has:1,zhas:1,ters:false,yardim:1,solak:false,dugme:1,kilitBasili:false,ok:true,tekrar:true,ipucu:true,kalite:-1,kare:60,gren:1,titresim:1,flas:false,yazi:1,palet:0,ses:.9,muzik:.55,efekt:.9,telsiz:.9,sessizde:false,sesli:false};
const bos=()=>({v:1,ad:'Gökgözü-1',tp:0,top:0,gorev:{},arti:{},yuk:{},zor:'normal',ayar:{...AYAR0},rozet:{},sonsuz:{},gun:{son:0,seri:0,say:0},kap:{},iz:0,ist:{atis:0,isabet:0,imha:0,sure:0,gorev:0},don:{},gor:{},rutbe:0,yil:{}});
const top=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
const al=k=>{try{return localStorage.getItem(k)}catch(e){return null}},koy=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}},sil=k=>{try{localStorage.removeItem(k)}catch(e){}};
const coz=t=>{if(!t)return null;const i=t.indexOf('|');if(i<0||top(t.slice(i+1))!==t.slice(0,i))return null;try{return JSON.parse(t.slice(i+1))}catch(e){return null}};
const tam=k=>{if(!k||typeof k!=='object'||k.v!==1)return null;const b=bos(),s=(x,d)=>Number.isFinite(x)?x:d;const q={...b,...k,ayar:{...b.ayar,...(k.ayar||{})},gun:{...b.gun,...(k.gun||{})},ist:{...b.ist,...(k.ist||{})}};q.tp=Math.max(0,s(q.tp,0));q.top=Math.max(0,s(q.top,0));for(const a of['gorev','arti','yuk','rozet','sonsuz','kap','don','gor','yil'])if(!q[a]||typeof q[a]!=='object')q[a]={};q.ad=String(q.ad||'Gökgözü-1').replace(/[<>&"]/g,'').slice(0,16)||'Gökgözü-1';return q};
export class Kayit{
  constructor(){this.k=tam(coz(al(A)))||tam(coz(al(B)))||bos();this.yazilir=koy('gokgozu.dene','1');sil('gokgozu.dene');try{navigator.storage?.persist?.().catch(()=>{})}catch(e){}}
  yaz(){const j=JSON.stringify(this.k),t=top(j)+'|'+j,e=al(A);if(e&&coz(e))koy(B,e);if(!koy(A,t)){this.fotoSil();koy(A,t)}}
  kod(){const u=new TextEncoder().encode(JSON.stringify(this.k));let s='';for(const b of u)s+=String.fromCharCode(b);const b=btoa(s);return'GG1.'+top(b)+'.'+b}
  kodYukle(m){const p=String(m).replace(/\s+/g,'').split('.');if(p[0]!=='GG1'||p.length!==3||top(p[2])!==p[1])return false;try{const s=atob(p[2]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const k=tam(JSON.parse(new TextDecoder().decode(u)));if(!k)return false;this.k=k;this.yaz();return true}catch(e){return false}}
  sifirla(){const a=this.k.ayar;this.k=bos();this.k.ayar=a;this.yaz();this.oturumSil();this.fotoSil()}
  // oturum: yarıda kalan görev
  oturumYaz(o){return koy(O,JSON.stringify(o))}
  oturum(){try{const o=JSON.parse(al(O));return o&&o.cfg&&Array.isArray(o.log)?o:null}catch(e){return null}}
  oturumSil(){sil(O)}
  foto(){try{return JSON.parse(al(F))||[]}catch(e){return[]}}
  fotoEkle(u,ad){const l=this.foto();l.unshift({u,ad,t:Date.now()});while(l.length>12)l.pop();while(l.length&&!koy(F,JSON.stringify(l)))l.pop();return l.length>0}
  fotoCikar(i){const l=this.foto();l.splice(i,1);koy(F,JSON.stringify(l))}
  fotoSil(){sil(F)}
  // ---------- türetilen bilgiler
  bitti(kod){return!!this.k.gorev[kod]}
  sira(){let i=0;while(i<GOREV.length&&this.bitti(GOREV[i].kod))i++;return i} // sıradaki görev
  acik(i){return i<=this.sira()}
  bolge(){return Math.min(5,Math.floor(Math.min(24,this.sira())/5)+1)}
  silahlar(){const s=this.sira(),l=['kiymik'];if(s>=5)l.push('mizrak');if(s>=10)l.push('gulle');if(s>=15)l.push('kilic');if(s>=20)l.push('matkap');if(this.bitti('5-2'))l.push('kovan');return l}
  modlar(){return{kiymik:this.bitti('1-3')?2:1,mizrak:this.bitti('2-4')?2:1,gulle:this.bitti('3-2')?2:1}}
  sihalar(){return SIHASIRA.slice(0,this.bolge())}
  gucler(){return Object.keys(GUC).filter(g=>this.bitti(GUC[g].gorev))}
  kameralar(){const s=this.sira();return s<4?['gunduz']:s<5?['gunduz','gece']:['gunduz','gece','termal']}
  yildiz(){let n=0;for(const k in this.k.gorev)for(const y of this.k.gorev[k].y)n+=y?1:0;return n}
  puan(){let n=0;for(const k in this.k.gorev)n+=this.k.gorev[k].puan||0;return n}
  rutbe(){let r=0;RUTBE.forEach((q,i)=>{if(this.k.top>=q[1])r=i});return r}
  tpEkle(n){n=Math.round(n);this.k.tp+=n;this.k.top+=n}
  al(id){const s=this.k.yuk[id]||0;if(s>=5||this.k.tp<MALIYET[s])return false;this.k.tp-=MALIYET[s];this.k.yuk[id]=s+1;this.yaz();return true}
  geriVer(id){const s=this.k.yuk[id]||0;if(!s)return false;this.k.tp+=MALIYET[s-1];this.k.yuk[id]=s-1;this.yaz();return true}
}
