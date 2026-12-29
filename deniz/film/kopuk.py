"""Köpük ve damla benzetimi: kare kare ilerler, sonucu kopuk/ altına yazar (çizim her kareden bağımsız başlayabilsin diye)."""
import numpy as np,sys,os
from scipy.ndimage import gaussian_filter,map_coordinates
from dalga import *
def benzet(d,t0,kare,fps=60,isinma=3.5,cik=None,on=14):
    n=d.n;r=np.random.default_rng(9);A=np.zeros((n,n),np.float32);B=A.copy();P=np.zeros((0,7),np.float32) # x y z vx vy vz r
    b=gaussian_filter(r.standard_normal((n,n),np.float32),n*.012,mode='wrap');b/=b.std();son=None
    ad=[(t0-isinma+i/on,1/on,None) for i in range(int(isinma*on))]+[(t0+i/fps,1/fps,i) for i in range(kare)]
    for t,dt,i in ad:
        X,Y,Z,_=d.yuzey(t);J=gaussian_filter(sikisma(X,Z,n),n*.004);k=np.clip((.10+.05*b-J)/.22,0,1);k=k*k*(3-2*k)*np.clip((Y+.06)/.14,0,1)
        A=np.maximum(A-dt*(.35+1.3*A),k);B=np.maximum(gaussian_filter(B,n*.0011*np.sqrt(dt*60/2))-dt*(.09+.38*B),k*.85)
        if son is not None:
            q=np.stack([X,Y,Z],-1);hiz=(q-son)/dt;w=k*np.clip(hiz[...,1]+.12,0,1);w[:8]=w[-8:]=0;w[:,:8]=w[:,-8:]=0;top=w.sum()/n**2
            m=r.poisson(min(top*150000*dt,60))
            if m:
                c=r.choice(n*n,m,p=(w/w.sum()).ravel());g=r.standard_normal((m,3))*[.13,.09,.13];v=hiz.reshape(-1,3)[c]*1.05+g+[0,.20,0]+np.abs(r.standard_normal((m,1)))*[0,.17,0]
                P=np.concatenate([P,np.concatenate([q.reshape(-1,3)[c]+[0,.004,0],v,np.clip(np.exp(r.normal(-6.35,.42,(m,1))),.0008,.0052)],-1).astype(np.float32)])
            P[:,4]-=1.7*dt;P[:,3:6]*=1-.35*dt;P[:,:3]+=P[:,3:6]*dt
            if len(P):
                # parametre uzayında yaklaşık yer: yüzeyin altına inen damla suya karışır
                u=(P[:,[2,0]]+1)/2*(n-1);y=map_coordinates(Y,u.T,order=1,mode='constant',cval=-9);P=P[(P[:,1]>y-.004)&(P[:,1]>-.615)]
            son=q
        else: son=np.stack([X,Y,Z],-1)
        if i is not None or (t,dt,i)==ad[-1]: cik(i,A,B,P)
    return A,B,P
if __name__=='__main__':
    y=sys.argv[1];t0=float(sys.argv[2]);N=int(sys.argv[3]);os.makedirs(y,exist_ok=True)
    def yaz(i,A,B,P):
        k=np.clip(np.maximum(A,B*.62),0,1);np.savez(f'{y}/{i:04d}.npz',k=(k[::1,::1]*255).astype(np.uint8),p=P[:,[0,1,2,6]])
        if i%30==0:print(i,len(P),round(float((k>.1).mean()),4),flush=True)
    benzet(Deniz(1024),t0,N,cik=yaz)
