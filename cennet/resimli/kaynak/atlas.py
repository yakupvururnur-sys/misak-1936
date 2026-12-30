# Seçilen yeni resimleri d1'e alır, atlasları (derinlik, hareket, küçük) 11x11 olarak yeniden kurar, sira'yı yazar
import json,os,sys,re,numpy as np,onnxruntime as o
from PIL import Image
from scipy import ndimage as nd
B='/tmp/claude-0/s/057071703253/scratchpad/';R=B+'r/';O='/home/user/misak-1936/cennet/resimli/';G=11;H=200
sec=json.load(open(B+'secim.json')) if os.path.exists(B+'secim.json') else {}
for n,k in sec.items(): Image.open(f'{R}yeni/{n}{k}.png').convert('RGB').save(f'{R}d1/{n}.png')
eski=json.load(open(R+'sira.json'));F=eski+[n for n in sorted(sec) if n not in eski]
ED,EM=Image.open(R+'derinlik8.jpg').convert('L'),Image.open(R+'hareket8.jpg').convert('RGB')
D=Image.new('L',(G*H,G*H),128);M=Image.new('RGB',(G*H,G*H));K=Image.new('RGB',(G*160,G*160));ds=ms=None
L={int(k):v for k,v in json.load(open(B+'mdl/seg.json'))['id2label'].items()};C=lambda *w:[k for k,v in L.items() if v in w]
sky,wat,fall,fol=C('sky'),C('water','sea','river','lake','swimming pool','fountain','waterfall'),C('waterfall'),C('tree','plant','grass','flower','palm','field')
for i,n in enumerate(F):
    x,y=i%G*H,i//G*H;im=Image.open(R+'d1/'+n+'.png').convert('RGB')
    if n in eski: k=eski.index(n);bx=(k%8*256,k//8*256,k%8*256+256,k//8*256+256);d,m=ED.crop(bx),EM.crop(bx)
    else:
        if ds is None: so=o.SessionOptions();so.intra_op_num_threads=2;ds=o.InferenceSession(B+'mdl/depth.onnx',so);ms=o.InferenceSession(B+'mdl/seg.onnx',so)
        N=lambda s:((np.asarray(im.resize((s,s),1),np.float32)/255-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype('f4')
        q=ds.run(None,{ds.get_inputs()[0].name:N(518)})[0].squeeze();a,b=np.percentile(q,1),np.percentile(q,99);d=Image.fromarray((((q-a)/(b-a+1e-6)).clip(0,1)*255).astype('uint8'))
        z=ms.run(None,{ms.get_inputs()[0].name:N(512)})[0][0];z=np.exp(z-z.max(0));z/=z.sum(0);g=lambda c:z[c].sum(0);t=np.dstack([g(sky),np.clip(g(wat)*.5+g(fall)*.5,0,1),g(fol)]);m=Image.fromarray((nd.gaussian_filter(t,(.6,.6,0))*255).astype('uint8'));print(n,flush=True)
    if n not in eski:
        t=np.asarray(m).copy()
        if n in ('araba','ay','kelebek','kutup','lunapark','patika','tren','salincak'): t[...,1]=0
        if n=='yunus': t[:int(t.shape[0]*.6),:,1]=0
        m=Image.fromarray(t)
    q=np.asarray(d.resize((H,H),1),np.float32)
    q=nd.gaussian_filter(q,.9) if n in eski else nd.gaussian_filter(nd.maximum_filter(q,3),2.2)
    if n in ('lunapark','yunus','salincak','kelebek','balon'): q=128+(q-128)*.55
    d=Image.fromarray(q.clip(0,255).astype('uint8'));D.paste(d,(x,y));M.paste(m.resize((H,H),2),(x,y));K.paste(im.resize((160,160),1),(i%G*160,i//G*160))
D.save(O+'img/derinlik.jpg',quality=88);M.save(O+'img/hareket.jpg',quality=90,subsampling=0);K.save(O+'img/kucuk.jpg',quality=80)
s=open(O+'hikaye.js').read();s=re.sub(r'(const IZGARA = \d+, SIRA|const SIRA) = \[.*?\];',f'const IZGARA = {G}, SIRA = {json.dumps(F)};',s,count=1);open(O+'hikaye.js','w').write(s);print(len(F))
