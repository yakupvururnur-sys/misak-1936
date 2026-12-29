import sys,math,time,json
from film import *
from PIL import Image
S='/tmp/claude-0/s/451379871829/scratchpad/'
W=int(sys.argv[1]);n=int(sys.argv[2]);o,su=map(int,sys.argv[3].split(','));de=json.loads(sys.argv[4]);a=time.time();f=Film(n,W,W*9//16);print('kur',round(time.time()-a,1))
for i,q in enumerate(sys.argv[5:]):
    t,A,e,z=map(float,q.split(','));y=f'/tmp/kp_{t}';
    if not os.path.exists(y+'/0000.npz'):os.system(f'{sys.executable} kopuk.py {y} {t} 1')
    q=np.load(y+'/0000.npz');a=time.time();f.hazirla(t,q['k']/255.,q['p']);b=time.time();k=f.kamera(A,e,z);c=f.ciz(k,k,o,su,**de);r=time.time();g=f.son(c)
    Image.fromarray((g*255+.5).astype(np.uint8)).save(f'{S}f{i}.png');print(i,'hazir',round(b-a,1),'bvh/zemin/ciz/temizle',f.sure,'son',round(time.time()-r,1),'su orani',round((f.mas>0).mean(),2),flush=True)
