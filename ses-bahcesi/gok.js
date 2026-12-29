/* Gökyüzü: yıldız, hilal, ufuk rengi ve kuzey ışıkları (WebGL). */
(function () {
  const KOD = `precision highp float;
uniform vec2 b; uniform float t,isik,buyu,ses,dalga; uniform vec3 renk;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
float yildiz(vec2 p,float k,float e){vec2 g=floor(p*k),f=fract(p*k)-.5;float r=h(g);
 vec2 o=(vec2(h(g+3.1),h(g+7.7))-.5)*.7;float d=length(f-o);
 return step(e,r)*smoothstep(.09*(.4+r*.6),0.,d)*(.6+.4*sin(t*(1.+r*2.5)+r*40.));}
void main(){
 vec2 u=gl_FragCoord.xy/b;float o=b.x/b.y;vec2 p=vec2(u.x*o,u.y);float y=u.y;
 vec3 g1=mix(vec3(.055,.125,.185),vec3(.022,.045,.095),smoothstep(.15,.95,y));
 vec3 ufuk=vec3(.96,.56,.36),orta=vec3(.47,.25,.43),ust=vec3(.07,.10,.27);
 vec3 g2=mix(ufuk,orta,smoothstep(.17,.47,y));g2=mix(g2,ust,smoothstep(.38,.92,y));
 vec3 g3=mix(vec3(.16,.40,.45),vec3(.055,.10,.25),smoothstep(.15,.62,y));g3=mix(g3,vec3(.03,.035,.12),smoothstep(.55,1.,y));
 vec3 c=mix(g1,g2,isik);c=mix(c,g3,buyu*(.62-.40*isik));c*=.62+.50*buyu;
 c+=renk*ses*.07*exp(-abs(y-.22)*5.);
 float bul=fb(vec2(p.x*1.6-t*.012,y*5.));c+=mix(vec3(.02,.035,.05),vec3(.30,.13,.10),isik*(1.-buyu))*smoothstep(.5,.85,bul)*(1.-smoothstep(.3,.85,y));
 float ys=yildiz(p,26.,.80)+yildiz(p+3.3,48.,.84)*.6+yildiz(p+9.1,85.,.86)*.35;
 c+=ys*vec3(.85,.92,1.)*smoothstep(.3,.7,y)*(1.-.55*isik);
 vec2 m=p-vec2(o-.24,.84);float d=length(m),d2=length(m-vec2(.0185,.010));
 float ay=smoothstep(.0365,.0350,d)*smoothstep(.0300,.0320,d2);
 c+=vec3(1.,.93,.78)*(ay*.95+.10*exp(-d*9.)+.18*exp(-d*30.));
 if(buyu>.004){vec3 a=vec3(0.);
  for(int i=0;i<3;i++){float f=float(i);
   float x=p.x*(.9+f*.25)+f*3.7;
   float kv=.60-.12*buyu+f*.085+.10*sin(x*1.7+t*.11+f*2.)+.13*(fb(vec2(x*1.1+t*.035,f*5.+t*.02))-.5);
   float q=y-kv;
   float isn=.40+.60*n(vec2(x*15.+t*.35+q*3.,f*9.+t*.12));isn*=.55+.45*n(vec2(x*46.-t*.5,f));
   float s=smoothstep(-.022,.012,q)*exp(-max(q,0.)*(6.2-f*.8));
   vec3 k=mix(vec3(.10,.95,.62),vec3(.22,.55,.98),smoothstep(0.,.20,q));k=mix(k,vec3(.92,.28,.62),smoothstep(.14,.42,q));
   k=mix(k,renk*1.15,.45);a+=k*s*isn*(.80-f*.16);}
  c+=a*buyu*(.55+.70*ses);}
 c+=dalga*vec3(1.,.82,.6)*.22*exp(-pow((length(vec2((u.x-.6)*o,y-.2))-(1.-dalga)*1.7)*4.,2.));
 c+=(h(gl_FragCoord.xy+fract(t))-.5)/170.;
 gl_FragColor=vec4(c,1.);}`;

  class Gok {
    constructor(tuval) {
      this.tuval = tuval;
      const g = this.g = tuval.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false });
      this.t = 0;
      tuval.addEventListener('webglcontextlost', e => { e.preventDefault(); this.bozuk = true; });
      tuval.addEventListener('webglcontextrestored', () => { this.bozuk = false; this.kur(); });
      if (g) this.kur();
    }
    kur() {
      const g = this.g, y = (tur, k) => { const s = g.createShader(tur); g.shaderSource(s, k); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); return s; };
      const p = g.createProgram();
      g.attachShader(p, y(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
      g.attachShader(p, y(g.FRAGMENT_SHADER, KOD));
      g.linkProgram(p); g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
      this.u = {}; for (const k of ['b', 't', 'isik', 'buyu', 'ses', 'dalga', 'renk']) this.u[k] = g.getUniformLocation(p, k);
    }
    boyut(w, h) { this.tuval.width = Math.round(w); this.tuval.height = Math.round(h); }
    ciz(d) {
      const g = this.g, u = this.u; if (!g || this.bozuk) return false;
      g.viewport(0, 0, this.tuval.width, this.tuval.height);
      g.uniform2f(u.b, this.tuval.width, this.tuval.height);
      g.uniform1f(u.t, d.t % 3600); g.uniform1f(u.isik, d.isik); g.uniform1f(u.buyu, d.buyu); g.uniform1f(u.ses, d.ses); g.uniform1f(u.dalga, d.dalga || 0);
      g.uniform3f(u.renk, d.renk[0] / 255, d.renk[1] / 255, d.renk[2] / 255);
      g.drawArrays(g.TRIANGLES, 0, 3);
      return true;
    }
  }
  window.Gok = Gok;
})();
