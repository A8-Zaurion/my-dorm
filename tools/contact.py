import cv2
from PIL import Image
def layer(W,H,x0,y0,L,D,floor=False):
 yy,xx=np.mgrid[:H,:W].astype('f')
 xx=x0+(xx+.5)*L/W;yy=y0+(yy+.5)*D/H
 if floor:zz=np.where(yy>=7.03,-.015,.0)
 else:zz=np.where(yy<5.25,.76,.825)
 pos=np.stack([xx,yy,zz+.00128],axis=-1).reshape(-1,3).astype('f')
 N=42 if floor else 32
 length=.44 if floor else .182
 occl=np.zeros(len(pos),'f')
 # Cosine-weighted, stratified samples integrate both local and broad shadows
 rot=np.random.uniform(0,6.283,len(pos)).astype('f')
 for i in range(N):
  phi=rot+i*2.399963
  r=np.sqrt((i+.5)/N)
  d=np.stack([np.sin(phi)*r,np.cos(phi)*r,np.full(len(rot),np.sqrt(1-r*r),'f')],1).astype('f')
  t=s.run(pos,d,np.full(len(pos),length,'f'),query='DISTANCE')
  t=np.maximum(t,0)
  occl+=(.53*np.exp(-t/(length*.118))+.47*(1-np.minimum(1,t/length)))/N
 occl=cv2.GaussianBlur(occl.reshape(H,W),(5,5),.85)
 return np.clip(255-occl*(280 if floor else 253),42,255).astype('uint8')
W=488;H=1352
out=np.zeros((H,W),'uint8')
out[:,:]=layer(W,H,0,0,3.16,8.8,True)
desk=layer(196,H,2.46,1.28,.66,5.72)
Image.fromarray(np.hstack([out,desk])).save('contact.png')
print('contact baked',out.min(),out.mean(),desk.min(),flush=True)

