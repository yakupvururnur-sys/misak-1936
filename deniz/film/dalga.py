"""Deniz filmi: dalga simülasyonu. Büyük dalgalar Gerstner, çırpıntı tek parça FFT okyanusu (döşeme yok)."""
import numpy as np, scipy.fft as F
from scipy.ndimage import gaussian_filter, zoom
DALGA=[[.55,2.35,.132,1.70,.95,.4],[2.45,3.0,.106,1.95,.90,2.1],[-.75,4.1,.058,2.30,.85,4.0],
       [1.45,6.1,.022,2.75,.70,1.2],[3.6,8.7,.010,3.1,.5,5.2],[-1.7,11.5,.006,3.6,.5,.9]]
R=.128; GP=(-.10,-.10)
def kabar(x,z,t):
    X=x.copy() if hasattr(x,'copy') else x; Z=z.copy() if hasattr(z,'copy') else z; Y=0.*x
    for a,k,h,w,q,f in DALGA:
        c,s=np.cos(a),np.sin(a); o=k*(c*x+s*z)-w*t+f; so=np.sin(o)
        Y=Y+h*np.cos(o); X=X-q*h*c*so; Z=Z-q*h*s*so
    return X,Y,Z
def gunes_yeri(t):
    x,y,z=kabar(np.float64(GP[0]),np.float64(GP[1]),t); return float(x),float(y)+.075,float(z)
class Deniz:
    """n: kenardaki nokta sayısı. FFT yaması parçanın iki katı (4 birim), noktalar ızgaraya tam oturur."""
    def __init__(s,n=2048,tohum=11):
        s.n=n; s.N=N=2*n; s.Lp=4.*n/(n-1)
        k1=2*np.pi/s.Lp*np.fft.fftfreq(N,1/N).astype(np.float32); kx=k1[None,:]; kz=k1[:,None]
        k=np.sqrt(kx*kx+kz*kz); k[0,0]=1
        s.kx=(kx/k).astype(np.float32); s.kz=(kz/k).astype(np.float32)
        # rastgele dizi çözünürlükten bağımsız: düşük frekanslar her n için aynı dalgayı verir
        M=1024; r=np.random.default_rng(tohum); g=np.zeros((N,N),np.complex64)
        def yay(b): 
            m=b.shape[0]//2; o=np.zeros((N,N),np.complex64); o[:m,:m]=b[:m,:m];o[:m,-m:]=b[:m,-m:];o[-m:,:m]=b[-m:,:m];o[-m:,-m:]=b[-m:,-m:]; return o
        M=min(M,N); a=(r.standard_normal((1024,1024,2),np.float32)@np.array([1,1j],np.complex64)); 
        if M<1024: i=np.r_[0:M//2,1024-M//2:1024]; a=a[np.ix_(i,i)]
        g=yay(a)
        if N>1024:
            b=(np.random.default_rng(tohum+1).standard_normal((N,N,2),np.float32)@np.array([1,1j],np.complex64)); m=512
            b[:m,:m]=0;b[:m,-m:]=0;b[-m:,:m]=0;b[-m:,-m:]=0; g+=b
        d=.62; co=s.kx*np.cos(d)+s.kz*np.sin(d)
        kir=np.clip((np.log(k)-np.log(230))/1.8,0,1) # kısa dalgalar her yöne dağılır
        yon=np.where(co>0,1,.12+.5*kir)*(.10+np.abs(co)**(3-2*kir))
        P=yon/(1+(19/k)**8)/(1+(k/1500)**6)*np.exp(-(k*.0008)**2)/k**4.0
        P*=1/(1+(k/700)**1.2)
        s.h0=(g*np.sqrt(P)).astype(np.complex64)
        e=2*np.sum(np.abs(s.h0)**2*k*k); o=.25/np.sqrt(e); s.h0*=o; s.yr=float(np.sqrt(2*np.sum(np.abs(s.h0)**2)))
        s.w=(.72*np.sqrt(1.2*k+3.3e-6*k**3)).astype(np.float32)
        s.h0m=np.conj(np.roll(s.h0[::-1,::-1],1,(0,1)))
        q=np.linspace(-1,1,n,dtype=np.float32); s.x,s.z=np.meshgrid(q,q)
        # rüzgâr esintisi lekeleri
        rr=np.random.default_rng(5).standard_normal((n//8,n//8),np.float32); b=gaussian_filter(rr,n/8*.09,mode='wrap'); b/=b.std()
        s.esin=np.clip(1+.32*zoom(b,8,order=1)[:n,:n],.35,1.8).astype(np.float32)
    def cirpinti(s,t):
        e=np.exp(1j*(s.w.astype(np.float64)*t)).astype(np.complex64); h=s.h0*e+s.h0m*np.conj(e)
        n=s.n; a=F.fft2(h*(1-s.kx),workers=4,overwrite_x=True)[:n,:n]; b=F.fft2(1j*s.kz*h,workers=4,overwrite_x=True)[:n,:n].real
        return a.real.copy(),a.imag.copy(),b.copy()
    def yuzey(s,t):
        X,Y,Z=kabar(s.x,s.z,t); h,dx,dz=s.cirpinti(t); g=s.esin*(1+1.5*Y)
        sade=Y.astype(np.float32)
        # kütle ile birlikte alçalıp yükselen ince halka dalgalar
        hd=np.hypot(s.x-GP[0],s.z-GP[1]); u=np.clip((hd-.06)/.09,0,1); hl=.006*np.sin(hd*62-t*7.5+1.5*np.sin(t*.9))*np.exp(-hd*6.5)*u*u*(3-2*u)
        return (X+dx*g*1.55).astype(np.float32),(Y+h*g+hl).astype(np.float32),(Z+dz*g*1.55).astype(np.float32),sade
def sikisma(X,Z,n):
    d=(n-1)/2; return np.gradient(X,axis=1)*d*np.gradient(Z,axis=0)*d-np.gradient(X,axis=0)*d*np.gradient(Z,axis=1)*d
