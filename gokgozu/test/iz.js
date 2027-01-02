import{Sim}from'../js/sim.js';import{gorevKur}from'../js/gorev.js';import{GOREV}from'../veri/gorevler.js';import{Bot}from'./bot.js';import{cfgYap}from'./oyna.js';
const[,,k,t='77',u='.85']=process.argv;const s=new Sim(cfgYap(GOREV.find(g=>g.kod===k),'normal',+t),gorevKur(k)),b=new Bot(s,+u,+t);let l=0;
while(!s.bitti){b.adim();const n=s.log.length;s.adim();for(const o of s.olay)if(!['doldu','guchazir'].includes(o.t))console.log(s.sure.toFixed(1),o.t,o.m||o.r||o.id||o.yon||o.e?.tip||'',o.f?`${o.f.sil} ${o.f.x|0},${o.f.z|0}`:'');s.olay.length=0;if(s.sure-l>15){l=s.sure;console.log('   ---',s.sure|0,'hedef',b.t?.tip,b.t&&`${b.t.x|0},${b.t.z|0} s${b.t.s|0}`,'kalan',s.dus().map(e=>e.tip+Math.round(e.hp)).join(' '),'hp',s.hedefM?.hp?.toFixed(0))}}
console.log(s.bitti);
