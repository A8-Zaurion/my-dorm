import json,os,numpy as np,subprocess,gzip,io
from pathlib import Path
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh
os.chdir('cache')
info=json.loads(Path('raw.json').read_text('utf8'))
raw=np.load('raw.npz')
def uniq(a,t):
 _,j,k=np.unique(a.view('V32').ravel(),return_index=True,return_inverse=True)
 return a[j],k.ravel()[t].astype('i')
if not Path('reduced').exists() or Path('raw.npz').stat().st_mtime>Path('reduced').stat().st_mtime:
 for i,(n,m) in enumerate(info):
  a,t=uniq(raw['a%d'%i],raw['t%d'%i])
  a.tofile('g%d'%i);t.tofile('i%d'%i)
 subprocess.run(['node','reduce.mjs'],check=True)
 Path('reduced').touch()
s=EmbreeScene(); meshes=[];data=[]
for i,(n,m) in enumerate(info):
 a=np.fromfile('g%d'%i,'f').reshape(-1,8);t=np.fromfile('i%d'%i,'i').reshape(-1,3)
 _,idx=np.unique(t,return_inverse=True);a=a[_];t=idx.reshape(-1,3).astype('i')
 if len(t) and m.get('alpha',1)>.65 and not m.get('outside') and n not in ['阳台单层玻璃','纱网','玻璃','透明瓶身','透明包装膜','回用桶 · 透明 PET','薄壁聚酯 · 桶肩']:
  meshes.append(TriangleMesh(s,a[:,:3].copy(),t.copy()))
 # refine long triangles to sample light falloff
 for z in range(0 if m.get('outside') else 14):
  lengths=sum((a[t,q]-a[np.roll(t,-1,axis=1),q])**2 for q in range(3))
  need=lengths.max(axis=1)>(.187 if i not in [0,1] else .143)**2
  if not need.any():break
  sel=t[need];pairs=lengths[need].argmax(axis=1);u,v,w=sel[np.arange(len(sel))[:,None],(np.arange(3)+pairs[:,None])%3].T
  mid=(a[u]+a[v])*.5;I=np.arange(len(mid))+len(a)
  t=np.vstack((t[~need],np.stack([u,I,w],1),np.stack([I,v,w],1))).astype('i')
  a=np.vstack((a,mid))
 a,t=uniq(a,t);data.append((a,t))
print('vertices, triangles',sum(len(a) for a,t in data),sum(len(t) for a,t in data),flush=True)
np.random.seed(37)
exec(Path('contact.py').read_text('utf-8-sig'))
np.random.seed(37)
def lighting(a):
 x=a[:,:3];n=a[:,3:6]
 n=n/np.maximum(.001,np.linalg.norm(n,axis=1,keepdims=True))
 origin=(x+n*.0019).copy()
 ao=0
 for j in range(32):
  d=np.random.normal(size=x.shape).astype('f');d/=np.linalg.norm(d,axis=1,keepdims=True)
  d+=n;d/=np.maximum(.000001,np.linalg.norm(d,axis=1,keepdims=True))
  hit=s.run(origin,d.copy(),np.full(len(d),.48,'f'),query='DISTANCE')
  ao+=np.sqrt(np.maximum(0,hit)/.48)/32
 light=.085+.577*ao
 for c,amount in [([1.7,1.36,2.73],1.05),([1.7,3.88,2.73],1.06),([1.99,6.09,2.306],.71),([.51,6.13,2.35],.48),([1.61,7.99,2.32],.29)]:
  diff=np.array(c,'f')-x;D=np.linalg.norm(diff,axis=1)
  dot=np.sum(diff*n,axis=1)/np.maximum(D,.001)
  sel=(dot>0)&(D<4.15);v=diff[sel];visible=0
  if not len(v):continue
  for i in range(8):
   v1=v+np.random.uniform(-1,1,v.shape).astype('f')*np.array([.17,.52 if c[1]<5 else .12,.035],'f')
   l=np.linalg.norm(v1,axis=1)
   r=s.run(origin[sel].copy(),(v1/l[:,None]).copy(),l.copy(),query='DISTANCE')
   visible+=(r>=l-.008)*.125
  light[sel]+=amount*(.15+.85*visible)*dot[sel]/(.93+.29*D[sel]**2)
 return light
alllight=np.concatenate([lighting(x) for x in np.array_split(np.vstack([a for a,t in data]),7)])
out=io.BytesIO();k=0
for (a,t),(n,m) in zip(data,info):
 light=alllight[k:k+len(a)];k+=len(a)
 if m.get('outside'):
  light=1.08+.29*a[:,5]-.12*a[:,3]+.16*np.sin(a[:,1]*2.73+a[:,2]*1.4)
 m['scale']=800 if m.get('outside') else 3500
 m['v']=len(a);m['l']=t.size
 for arr in [np.round(a[:,:3]*m['scale']).astype('<i2'),np.round(a[:,3:6]*126).astype('i1'),np.clip(light*120,1,255).astype('u1'),a[:,6:8].astype('<f2'),t.astype('<u4' if len(a)>65535 else '<u2')]:out.write(arr.tobytes())
Path('room.gz').write_bytes(gzip.compress(out.getvalue(),5));Path('mats.json').write_text(json.dumps(info,ensure_ascii=False),'utf8')
print(len(out.getvalue()),os.stat('room.gz').st_size)
