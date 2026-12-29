"""EXR karesini son görüntüye çevirir: ışıma, yumuşak omuzlu ton eğrisi, hafif gren."""
import numpy as np,OpenEXR,sys
from scipy.ndimage import gaussian_filter
from PIL import Image
def oku(y):
    with OpenEXR.File(y) as f:
        k=f.channels();
        if 'RGB' in k or 'RGBA' in k: return (k.get('RGB') or k['RGBA']).pixels[...,:3].astype(np.float32)
        return np.stack([k[c].pixels for c in 'RGB'],-1).astype(np.float32)
def isima(a):
    h=a.shape[0];p=np.minimum(a,6)*np.clip((a.max(-1,keepdims=True)-.92)/.5,0,1);k=max(1,h//540)
    kk=p[:h//k*k,:a.shape[1]//k*k].reshape(h//k,k,a.shape[1]//k,k,3).mean((1,3));t=0
    for s,w in((3,.10),(10,.07),(34,.05),(90,.03)): t=t+w*gaussian_filter(kk,(s,s,0))
    from scipy.ndimage import zoom
    t=zoom(t,(h/t.shape[0],a.shape[1]/t.shape[1],1),order=1);return a+t*np.array([1,.55,.45],np.float32)
def ton(a):
    x=np.maximum(a-.62,0);y=np.minimum(a,.62)+.38*(1-np.exp(-x/.38));return np.where(y<=.0031308,y*12.92,1.055*np.maximum(y,1e-6)**(1/2.4)-.055)
def son(yol,tohum=0,gren=.006):
    a=isima(oku(yol));h,w,_=a.shape;y,x=np.mgrid[0:h,0:w].astype(np.float32);v=((x/w-.5)**2+(y/h-.5)**2)*.18
    b=ton(a*(1-v)[...,None]);return np.clip(b+np.random.default_rng(tohum).standard_normal((h,w,1),np.float32)*gren,0,1)
if __name__=='__main__': Image.fromarray((son(sys.argv[1])*255+.5).astype(np.uint8)).save(sys.argv[2])
