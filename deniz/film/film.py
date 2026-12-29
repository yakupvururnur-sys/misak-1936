"""Deniz filmi: tek kare ya da kare aralığı çizer.
python film.py --deneme --t 13.1 --gen 960            deneme karesi
python film.py --bas 0 --son 600                       filmin kareleri (kaldığı yerden sürer)"""
import ctypes as C,numpy as np,math,time,os,sys,argparse,glob
from scipy.ndimage import gaussian_filter,map_coordinates,zoom,gaussian_filter1d
from scipy.spatial import cKDTree
from dalga import *
f3=C.c_float*3
class Ayar(C.Structure):
    _fields_=[(a,f3) for a in('G','G2','hed','hed2')]+[(a,C.c_float) for a in('tanx','tany','odak','mercek')]+[('S',f3)]+[(a,C.c_float) for a in('R','t','zemin')]+[('L',f3),('Lac',C.c_float)]+[(a,f3) for a in('sa','ss','Lk','Lg')]+[(a,C.c_int) for a in('n','m','W','H','ornek','su_ornek','dw')]+[('tohum',C.c_uint32),('gz',C.c_float),('gg',C.c_float)]
iz=C.CDLL('/opt/bl/iz.so');p_=lambda a:a.ctypes.data_as(C.c_void_p)
def normal(X,Y,Z):
    a=np.stack(np.gradient(X,axis=1)[None].tolist() if 0 else [np.gradient(q,axis=1) for q in(X,Y,Z)],-1);b=np.stack([np.gradient(q,axis=0) for q in(X,Y,Z)],-1)
    n=np.cross(b,a);n/=np.linalg.norm(n,axis=-1,keepdims=True);return n.astype(np.float32)
def dokular():
    y='/opt/bl/doku.npz'
    if os.path.exists(y): d=np.load(y);return d['l'],d['d']
    r=np.random.default_rng(3);N=2048;l=0
    for s,w in((1.2,.5),(3,.7),(9,.8),(30,.6)): q=gaussian_filter(r.standard_normal((N,N),np.float32),(s,s*7),mode='wrap');l=l+w*q/q.std()
    k=0
    for s,w in((1.1,.8),(2.6,.8),(8,.5),(40,.4)): q=gaussian_filter(r.standard_normal((N,N),np.float32),s,mode='wrap');k=k+w*q/q.std()
    l=np.stack([l/l.std(),k/k.std()],-1).clip(-2.6,2.6).astype(np.float32)
    def dantel(adet,ks):
        # döşenebilir hücre duvarı uzaklığı, hafifçe eğrilmiş
        p=r.random((adet,2));e=np.concatenate([p+[i,j] for i in(-1,0,1) for j in(-1,0,1)]);t=cKDTree(e);g=(np.arange(N)+.5)/N;x,z=np.meshgrid(g,g)
        for s,a in((90,.030),(26,.012),(8,.004)): 
            q=[gaussian_filter(r.standard_normal((N,N)),s,mode='wrap') for _ in(0,1)];x=x+a*q[0]/q[0].std()*1.0;z=z+a*q[1]/q[1].std()
        d,_=t.query(np.stack([x.ravel()%1,z.ravel()%1],-1),k=2,workers=4);u=(d[:,1]-d[:,0]).reshape(N,N)*math.sqrt(adet);return np.exp(-(u/ks)**1.3)
    d=np.stack([dantel(260,.16),dantel(900,.20)],-1).astype(np.float32);np.savez(y,l=l,d=d);return l,d
class Temizle:
    def __init__(s,W,H):
        o=s.o=C.CDLL('/opt/bl/v/lib/python3.13/site-packages/bpy/lib/libOpenImageDenoise.so.2')
        for f in('oidnNewDevice','oidnNewFilter'):getattr(o,f).restype=C.c_void_p
        s.d=C.c_void_p(o.oidnNewDevice(0));o.oidnCommitDevice(s.d);s.W,s.H=W,H
    def f(s,g,c,**b):
        o=s.o;f=C.c_void_p(o.oidnNewFilter(s.d,b'RT'))
        for k,a in list(g.items())+[('output',c)]:o.oidnSetSharedFilterImage(f,k.encode(),p_(a),3,C.c_size_t(s.W),C.c_size_t(s.H),C.c_size_t(0),C.c_size_t(0),C.c_size_t(0))
        for k,v in b.items():o.oidnSetFilterBool(f,k.encode(),C.c_bool(v))
        o.oidnCommitFilter(f);o.oidnExecuteFilter(f);o.oidnReleaseFilter(f)
        m=C.c_char_p();e=o.oidnGetDeviceError(s.d,C.byref(m))
        if e:raise RuntimeError(m.value)
    def __call__(s,im,nr,ab):
        n,a,c=(np.empty_like(im) for _ in range(3));s.f({'normal':nr},n);s.f({'albedo':ab},a);s.f({'color':im,'normal':n,'albedo':a},c,hdr=True,cleanAux=True);return c
def isima(a):
    h,w=a.shape[:2];k=max(1,h//540);p=np.minimum(a,8)*sm((a.max(-1,keepdims=True)-.95)/.6);kk=p[:h//k*k,:w//k*k].reshape(h//k,k,w//k,k,3).mean((1,3));t=0
    for s,g in((1.6,.08),(6,.045),(20,.022),(70,.007)):t=t+g*gaussian_filter(kk,(s,s,0))
    return a+zoom(t,(h/t.shape[0],w/t.shape[1],1),order=1)*np.array([1,.5,.4],np.float32)
def sm(x): x=np.clip(x,0,1);return x*x*(3-2*x)
def ton(a):
    x=np.maximum(a-.60,0);y=np.minimum(a,.60)+.40*(1-np.exp(-x/.40));return np.where(y<=.0031308,y*12.92,1.055*np.maximum(y,1e-6)**(1/2.4)-.055)
class Film:
    def __init__(s,n=2560,W=3840,H=2160):
        s.n,s.m=n,n//8;s.W,s.H=W,H;s.d=Deniz(n);s.l,s.dn=dokular();iz.dokular(p_(s.l),2048,p_(s.dn),2048);s.tz=Temizle(W,H)
        N=s.n;k=4*(N-1);a=np.arange(k,dtype=np.uint32);b=np.roll(a,-1);s.yan=np.concatenate([np.stack([a,b,a+k],-1),np.stack([b,b+k,a+k],-1)]).astype(np.uint32).copy(order='C')
        i=np.arange(N*N).reshape(N,N);s.cv=np.r_[i[0,:-1],i[:-1,-1],i[-1,:0:-1],i[:0:-1,0]]
        q=np.linspace(-1,1,s.m,dtype=np.float32);s.ax,s.az=np.meshgrid(q,q)
        y,x=np.mgrid[0:H,0:W].astype(np.float32);s.vin=1-((x/W-.5)**2+(y/H-.5)**2)[...,None]*.20
    def hazirla(s,t,kopuk=None,damla=None):
        n,m=s.n,s.m;X,Y,Z,sade=s.d.yuzey(t);s.top=np.stack([X,Y,Z],-1).astype(np.float32).copy(order='C');s.tn=normal(X,Y,Z).copy(order='C')
        yum=gaussian_filter(Y[::4,::4],n/4*.014,mode='nearest');ax,_,az=kabar(s.ax,s.az,t);c=[(s.az+1)/2*(yum.shape[0]-1),(s.ax+1)/2*(yum.shape[1]-1)]
        kn=np.minimum(1-np.abs(s.ax),1-np.abs(s.az));kal=.016+.164*np.sqrt(sm(kn/.30));s.alt=np.stack([ax,map_coordinates(yum,c,order=1)-kal,az],-1).astype(np.float32).copy(order='C')
        k=np.arange(m*m).reshape(m,m);ce=np.r_[k[0,:-1],k[:-1,-1],k[-1,:0:-1],k[:0:-1,0]];A=s.alt.reshape(-1,3)[ce];A=np.concatenate([A,A[:1]]);u=np.linspace(0,4*(m-1),4*(n-1),endpoint=False)
        B=np.stack([np.interp(u,np.arange(len(A)),A[:,i]) for i in range(3)],-1);s.yp=np.concatenate([s.top.reshape(-1,3)[s.cv],B]).astype(np.float32).copy(order='C')
        s.kp=(np.zeros((1024,1024),np.float32) if kopuk is None else kopuk.astype(np.float32)).copy(order='C');s.dm=(np.zeros((0,4),np.float32) if damla is None else damla.astype(np.float32)).copy(order='C')
        s.S=gunes_yeri(t);s.t=t
    def kamera(s,a,e,z,hed=None):
        yk=max(0,min(1,(1-z)/.5));uz=max((1.07+.5*math.sin(e)**3)/.25,1.76/(.25*16/9))*z
        h=np.array([-.1*yk,-.13+.19*yk,-.1*yk]) if hed is None else np.array(hed);return h+uz*np.array([math.cos(a)*math.cos(e),math.sin(e),math.sin(a)*math.cos(e)]),h
    def ciz(s,k1,k2,ornek,su,tohum=1,ham=False,zN=1024,zo=16,**de):
        (G,h),(G2,h2)=k1,k2;d=(h-G)/np.linalg.norm(h-G);od=float(np.dot(np.array(s.S)-G,d))-R*.5;ty=.25
        p=dict(sa=(30.,7.2,8.2),ss=(.15,2.5,2.2),Lk=(170,165,156),Lg=(24,3.1,.12),Lac=.055,gz=.36,gg=1.1,mercek=.011);p.update(de);L=np.array([-.80,.72,-.18]);L/=np.linalg.norm(L)
        A=Ayar(f3(*G),f3(*G2),f3(*h),f3(*h2),ty*s.W/s.H,ty,od,p['mercek'],f3(*s.S),R,s.t,-.62,f3(*L),p['Lac'],f3(*p['sa']),f3(*p['ss']),f3(*p['Lk']),f3(*p['Lg']),s.n,s.m,s.W,s.H,ornek,su,0,tohum,p['gz'],p['gg'])
        z=[time.time()];iz.sahne(C.byref(A),p_(s.top),p_(s.tn),p_(s.alt),p_(s.yan),len(s.yan),p_(s.yp),len(s.yp),p_(s.kp),p_(s.dm),len(s.dm));z+=[time.time()]
        s.zk=np.zeros((zN,zN,3),np.float32);iz.zemin(zN,p_(s.zk),zo);b=gaussian_filter(s.zk,(1.1,1.1,0));s.zk[:]=b;z+=[time.time()]
        im,nr,ab=(np.zeros((s.H,s.W,3),np.float32) for _ in range(3));s.mas=np.zeros((s.H,s.W),np.uint8);iz.ciz(p_(im),p_(nr),p_(ab),p_(s.mas));z+=[time.time()]
        s.ham=im;c=im if ham else s.tz(im,nr,ab)*.85+im*.15;z+=[time.time()];s.sure=np.round(np.diff(z),1);return c
    def son(s,c,tohum=0,gren=.0045):
        a=isima(c)*s.vin;l=a@np.array([.2126,.7152,.0722],np.float32);a=np.maximum(l[...,None]+(a-l[...,None])*1.07,0);b=ton(a);b=b+.055*np.sin((b-.42)*2*np.pi/1.16)*(b*(1-b)*4);return np.clip(b+np.random.default_rng(tohum).standard_normal((s.H,s.W,1),np.float32)*gren,0,1)

KOPUK='/opt/film/kopuk';KARE='/opt/film/kare';T0=12.;SURE=10.;FPS=60
def yol(u):
    """u: 0..1 film boyunca. Geniş kadrajdan güneşe doğru süzülen tek plan."""
    k=u*u*(3-2*u)*.72+u*.28
    return .42+1.02*k,.655-.265*k**1.15,1.03-.45*k**1.1
def kam(f,u):
    a,e,z=yol(u);G,h=f.kamera(a,e,1.);yk=sm((1.03-z)/.45);hed=np.array([-.10*yk,-.13+.17*yk,-.10*yk]);return f.kamera(a,e,z,hed)
def kare(f,i,ornek,su,**k):
    q=np.load(f'{KOPUK}/{i:04d}.npz');f.hazirla(T0+i/FPS,q['k']/255.,q['p']);N=SURE*FPS
    c=f.ciz(kam(f,i/N),kam(f,(i+.5)/N),ornek,su,tohum=i+1,**k);return f.son(c,i)
if __name__=='__main__':
    ap=argparse.ArgumentParser();A=ap.add_argument;A('--bas',type=int,default=0);A('--son',type=int,default=600);A('--adim',type=int,default=1);A('--gen',type=int,default=3840);A('--n',type=int,default=3072);A('--ornek',type=int,default=4);A('--su',type=int,default=12);A('--yer',default=KARE);A('--dakika',type=float,default=1e9)
    o=ap.parse_args();import cv2;os.makedirs(o.yer,exist_ok=True);f=None;b0=time.time()
    for i in range(o.bas,o.son,o.adim):
        y=f'{o.yer}/{i:04d}.png'
        if os.path.exists(y):continue
        if time.time()-b0>o.dakika*60:break
        if f is None:f=Film(o.n,o.gen,o.gen*9//16)
        a=time.time();g=kare(f,i,o.ornek,o.su);cv2.imwrite(y+'.tmp.png',(g[...,::-1]*65535+.5).astype(np.uint16),[cv2.IMWRITE_PNG_COMPRESSION,1]);os.replace(y+'.tmp.png',y)
        print(i,round(time.time()-a,1),'sn',f.sure,flush=True)
