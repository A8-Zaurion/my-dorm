import bpy, numpy as np, json
from pathlib import Path
from collections import defaultdict
S=bpy.context.scene
root=Path('cache')
src=list(S.objects)
for o in src:
 if o.type=='CURVE':
  o.data.resolution_u=2;o.data.bevel_resolution=int(o.data.bevel_depth>.009)
 for m in o.modifiers:
  if m.type=='BEVEL':m.segments=2 if m.width>.018 else 1
  if m.type=='SUBSURF':m.levels=int(o.name.startswith(('陶瓷盆 · ','晾晒','衣料背片','蓬松棉被','棉被 ','枕芯')))
  if m.type=='SOLIDIFY' and abs(m.thickness)<.003:m.show_viewport=False
dg=bpy.context.evaluated_depsgraph_get()
groups=defaultdict(list)
mats={}
def props(m):
 if m.name in mats:return mats[m.name]
 ns=list(m.node_tree.nodes) if m.node_tree else []
 image=next((t.image for t in ns if t.type=='TEX_IMAGE'),None)
 scale=next((tuple(t.inputs['Scale'].default_value) for t in ns if t.type=='MAPPING'),(1,1,1))
 c=tuple(m.diffuse_color[:3])
 if image:
  assert Path(image.name).name == image.name
  c=(1,1,1)
 alpha={'V19 · 琥珀翻盖':.48,'PET · 空桶透亮':.153,'吹塑环 · 高光':.21,'饮水机 · 水体':.23,'空桶 · 印字膜':.16,'卫浴 · 层板玻璃':.27,'画框 · 薄玻璃':.075,'搁板 · 深色玻璃边':.53,'薄包装 · 透明折光':.245,'购物袋 · 半透乳白':.69,'购物袋 · 黄绿印刷':.84,'透明防溅罩':.23,'饮水机 · 指示灯透明罩':.32,'瓶口 · 半透盖':.48,'透明瓶身':.31,'纱网':.32,'象牙白纱 · 窗侧上铺':.188,'聚乙烯 · 发白的折痕':.76,'阳台单层玻璃':.116,'净水液面':.25}.get(m.name.split('.')[0],1.)
 emit=max([k.inputs['Emission Strength'].default_value for k in ns if k.type=='BSDF_PRINCIPLED'] or [0])
 mats[m.name]=dict(color=c,tex=image.name if image else '',s=scale,alpha=alpha,emit=emit)
 return mats[m.name]
def arr(coll,attr,d,typ=np.float32):
 a=np.empty(len(coll)*d,dtype=typ);coll.foreach_get(attr,a);return a.reshape(-1,d)
traces=[]
for o in src:
 if o.type not in {'MESH','CURVE'} or o.hide_render or o.active_material is None:continue
 c=next((c.name[:2] for c in o.users_collection if c.name[:2].isdigit()),'00')
 if o.name.startswith(('文竹 · 羽状','镜面防滑扣','挂袋 · 包缝')):continue
 e=o.evaluated_get(dg);m=e.to_mesh()
 if not m or not m.polygons:e.to_mesh_clear();continue
 if c=='74' and o.name.startswith(('楼下 · 灌木','楼下 · 碎石')):e.to_mesh_clear();continue
 m.calc_loop_triangles()
 w=np.array(o.matrix_world,dtype=np.float32);mat=o.active_material;prop=props(mat)
 
 pos=arr(m.vertices,'co',3)@w[:3,:3].T+w[:3,3]
 idx=arr(m.loops,'vertex_index',1,np.int32).ravel()
 no=arr(m.corner_normals,'vector',3)@np.linalg.inv(w[:3,:3]);no/=np.maximum(.00001,np.linalg.norm(no,axis=1,keepdims=True))
 uv=np.zeros((len(idx),2),np.float32)
 if prop['tex'] and m.uv_layers.active:uv=arr(m.uv_layers.active.data,'uv',2)*np.array(prop['s'][:2],np.float32)
 tr=arr(m.loop_triangles,'loops',3,np.int32)
 if o.name.startswith(('主寝室地面','洗漱区底板','阳台底板')):uv=pos[idx,:2]/(.6 if c=='01' and o.name.startswith('主') else .30)
 if o.name.startswith('文竹细茎'):pass
 a=np.concatenate([pos[idx],no,uv],axis=1)
 name=mat.name
 if c=='57' or (c=='72' and not o.name.startswith(('不锈钢晾衣杆','顶吊','吊杆法兰','弯头帽','侧向挂钩','弯钩','墙侧抹布'))) or o.name in ['镜子','穿衣镜']:
  layer=('slide' if c=='57' else 'linen' if c=='72' else o.name)
  name=layer+'_'+name
  mats[name]=dict(prop,layer=layer)
 # Separate thin wire meshes so the general furniture simplifier cannot
 # collapse the grille or break the charging lead into disconnected pieces.
 if o.name.startswith(('风扇网罩','风扇外圈','扇叶','V15 · 夹扇','V15 · 转轴','V15 · 手机','V15 · 键盘','游戏鼠标 · V15','V15 · 水笔','V15 · 显示器','V16 · ','V17 · 风衣','V17 · 锁芯','V17 · 柜底','V17 · 椅面','V18 · 内帘','V18 · 盆托','V19 · ','沿口线迹','帐门包芯滚条')):
  name='细件_'+name
  mats[name]=dict(prop,fine=True)
 if c=='74':
  name='外景_'+name
  mats[name]=dict(prop,outside=True)
 if o.name.startswith('树冠 · 香樟叶片'):
  ids=arr(m.polygons,'material_index',1,np.int32).ravel()
  ind=ids[arr(m.loop_triangles,'polygon_index',1,np.int32).ravel()]
  for z,leaf in enumerate(m.materials):
   nm='外景_'+leaf.name;mats[nm]=dict(props(leaf),outside=True)
   tt=tr[(ind==z)&((arr(m.loop_triangles,'polygon_index',1,np.int32).ravel()//2)%3==0)];jj,kk=np.unique(tt,return_inverse=True)
   groups[nm].append((a[jj],kk.reshape((-1,3)).astype('i')))
 else:groups[name].append((a,tr))
 traces.append((len(tr),o.name))
 e.to_mesh_clear()
# keep fern shape at game density
for o in src:
 if not o.name.startswith('文竹 · 羽状'):continue
 m=o.data;m.calc_loop_triangles();tr=arr(m.loop_triangles,'vertices',3,np.int32)[::9]
 w=np.array(o.matrix_world,dtype=np.float32);pos=arr(m.vertices,'co',3)@w[:3,:3].T+w[:3,3];a=np.zeros((len(pos),8),np.float32);a[:,:3]=pos;a[:,5]=1;props(o.active_material);groups[o.active_material.name].append((a,tr))
out={}
for i,(name,lst) in enumerate(groups.items()):
 starts=np.cumsum([0]+[len(a) for a,t in lst])
 a=np.vstack([a for a,t in lst]);tr=np.vstack([t+starts[j] for j,(a,t) in enumerate(lst)])
 out['a%d'%i]=a;out['t%d'%i]=tr
np.savez(root/'raw.npz',**out)
(root/'raw.json').write_text(json.dumps([[n,mats[n]] for n in groups],ensure_ascii=False),'utf8')
print(sum(t for t,n in traces),len(traces),len(groups),sorted(traces,reverse=True)[:12])
