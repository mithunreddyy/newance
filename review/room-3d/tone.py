import sys,numpy as np,cv2
f,w,ev,out=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]),sys.argv[4];h=round(w*920/2200)
a=np.nan_to_num(np.fromfile(f+'.f32',np.float32).reshape(h,w,3))*ev
# stray bright specks: far brighter than everything around them
l=a.sum(2);m=cv2.medianBlur(l.astype(np.float32),5);bad=cv2.dilate((l>m*1.45+.004).astype(np.uint8),np.ones((2,2)))>0;md=np.dstack([cv2.medianBlur(a[:,:,k].copy(),5) for k in range(3)]);keep=np.zeros_like(bad);
if w>2000:keep[round((1.0)*w*326/2200):round(w*430/2200),round(w*1015/2200):round(w*1185/2200)]=True
a[bad&~keep]=md[bad&~keep]

if len(sys.argv)>5:
    k=w/1100  # a camera’s own glow around something bright
    small=cv2.resize(np.minimum(a,6),(1100,460),interpolation=cv2.INTER_AREA)
    for r,m in((6,.05),(22,.045),(70,.04)):a=a+cv2.resize(cv2.GaussianBlur(small,(0,0),r),(w,h),interpolation=cv2.INTER_CUBIC)*m
x=a;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14)  # filmic
x=np.clip(x,0,1);s=np.where(x<=.0031308,x*12.92,1.055*x**(1/2.4)-.055)
np.save(out+'.npy',s.astype(np.float32));cv2.imwrite(out+'.png',(s[:,:,::-1]*255+np.random.rand(h,w,1)-.5).clip(0,255).astype(np.uint8))
