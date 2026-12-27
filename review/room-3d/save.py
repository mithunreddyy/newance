import cv2,numpy as np,os,subprocess
root=os.path.abspath('../../public/room')
from PIL import Image
for f,ev,g,n in(('N',1.8,['glow'],'night'),('D',1.15,[],'day')):
    subprocess.run(['python3','tone.py',f,'3300',str(ev),f,*g],check=True)
    a=cv2.imread(f+'.png');rng=np.random.default_rng(1);b=cv2.fastNlMeansDenoisingColored(a,None,1.3,2.5,5,13);b=np.clip(b+rng.normal(0,1.5,b.shape[:2]+(1,)),0,255).astype(np.uint8);im=Image.fromarray(b[:,:,::-1])
    for w in(3300,1650):im.resize((w,round(w*920/2200)),Image.LANCZOS).save(f'{root}/{n}-{w}.webp',quality=90,method=6)
