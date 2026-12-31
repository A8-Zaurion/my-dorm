import {reader} from './mesh.js';
import * as T from 'three';
import {createActions} from './actions.js';
import {player} from './hero.js';
const $=id=>document.getElementById(id),V=(...p)=>new T.Vector3(...p),{max,min,abs,sin,cos,PI,atan2,exp,hypot,sqrt}=Math,clamp=T.MathUtils.clamp;
const touch=matchMedia('(pointer:coarse)').matches;const scene=new T.Scene(),camera=new T.PerspectiveCamera(53,1,.02,65),view=$('view'),gl=new T.WebGLRenderer({canvas:view,antialias:!matchMedia('(pointer:coarse)').matches,powerPreference:'high-performance',alpha:false});
scene.background=new T.Color(0x253245);scene.fog=new T.FogExp2(0xbdc9da,.022);
const hemi=new T.HemisphereLight(0xfff8ef,0xe6e5ff,1.72);scene.add(hemi);
function light(x,y,z,i,c){let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
light(2,4,3,1.38,0xfff3e2);light(-3,2,-3,1.74,0xb9dfff);light(-1,0,4,.62,0xffeade);
const textures={},loader=new T.TextureLoader(),loading=[];
function map(n){
 if(!textures[n]){
  let x;loading.push(new Promise((ok,fail)=>{x=loader.load(assets[n],ok,undefined,fail)}));x.colorSpace=T.SRGBColorSpace;
  if(!n.endsWith('jpg'))x.wrapS=x.wrapT=T.MirroredRepeatWrapping;
  x.anisotropy=4;textures[n]=x
 }
 return textures[n]
}
function radial(color,r0,r1){
 let c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,r0,64,64,r1);
 g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}
function shadow(x,d,w,h,a,top=.003){
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:shade,color:0x161527,transparent:true,opacity:a,depthWrite:false}));
 o.rotation.x=-PI/2;o.position.set(x,top,-d);scene.add(o);return o
}
const shade=radial('black',4,64),sh=shadow(1,1,.51,.39,.48);
for(let [x,d] of [[2.1,1.63],[2.098,2.717],[2.14,3.76],[2.094,4.806],[1.22,4.88],[2.29,.35],[1.51,5.21]])shadow(x,d,.93,.81,.12);
for(let i=0;i<4;i++){shadow(.64,1.66+i*.97,1.54,2,.19);shadow(2.87,1.79+i*.95,1.36,1.91,.15)}
const cut={value:0},fr={value:1},ey={value:new T.Vector3()};
const automaticDoor=[],washLine=[],mirrors=[];
const reflected={value:0};
let slide=0,frames=0;
function mirrorGlass(mesh,tag){
 const wash=tag==='镜子';
 const center=wash?V(3.068,1.519,-5.992):V(1.56,1.16,-.0255);
 const axis=wash?V(-1,0,0):V(0,0,-1),right=V().crossVectors(axis,V(0,1,0));
 const width=wash?1.213:.295,height=wash?.993:1.28;
 let tex=new T.WebGLRenderTarget(wash?544:136,448,{depthBuffer:true,stencilBuffer:false});
 let lens=new T.PerspectiveCamera();
 const geo=mesh.geometry,xyz=geo.attributes.position,uv=new Float32Array(2*xyz.count);
 for(let i=0;i<xyz.count;i++){
  const p=V().fromBufferAttribute(xyz,i).sub(center);uv[i*2]=.5+p.dot(right)/width;uv[i*2+1]=.5+p.y/height;
 }
 geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 const mat=new T.MeshBasicMaterial({map:tex.texture,color:0xe6eef0,side:T.DoubleSide});
 mat.onBeforeCompile=sh=>{
  sh.uniforms.u_cut=cut;
  sh.vertexShader='varying float distToEye;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ndistToEye=-mvPosition.z;');
  sh.fragmentShader='uniform float u_cut; varying float distToEye;\n'+sh.fragmentShader.replace('#include <color_fragment>','if(distToEye<u_cut) discard; diffuseColor.rgb+=vec3(.014,.018,.018);');
 };
 mesh.material=mat;
 mirrors.push({mesh,tex,lens,width,height,center,right,axis,wash,seen:false});
}
function refreshMirrors(){
 frames++;
 let pass=0;
 for(const m of mirrors){
  const {mesh,lens,center,right,axis,width,height,tex,wash}=m;
  const vec=V().subVectors(camera.position,center),dist=vec.dot(axis);
  if(dist<.04||!frustum.intersectsObject(mesh)){m.seen=false;continue}
  const frequency=touch?6:vec.lengthSq()<6?1:vec.lengthSq()<15?3:7;
  if(m.seen&&frames%frequency!==0)continue;
  const hor=-vec.dot(right),up=-vec.y;
  lens.position.copy(camera.position).addScaledVector(axis,-2*dist);
  lens.lookAt(lens.position.clone().add(axis));lens.updateMatrixWorld();
  lens.projectionMatrix.makePerspective(hor-width/2,hor+width/2,up+height/2,up-height/2,dist,54);
  lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();
  if(!pass){for(const t of mirrors)t.mesh.visible=false;reflected.value=1}
  pass++;
  const mf=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse));
  for(const a of sectors)a.obj.visible=mf.intersectsBox(a.box);
  gl.setRenderTarget(tex);gl.render(scene,lens);m.seen=true;
 }
 if(pass){
  gl.setRenderTarget(null);reflected.value=0;for(const t of mirrors)t.mesh.visible=true;
 }
}
function doors(dt){
 const dist=Math.abs(d-6.995);
 const shut=sun||dist<1.26?0:.655;
 slide=damp(slide,shut,10,dt);
 for(const o of automaticDoor)o.position.x=slide;
 for(const o of washLine)o.visible=dayMix.value>.45;
}


function cutaway(shader){
 Object.assign(shader.uniforms,{u_reflected:reflected,u_cut:cut,u_focus:fr,u_eye:ey});
 shader.vertexShader='varying vec3 cameraSpace;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ncameraSpace=mvPosition.xyz;');
 shader.fragmentShader='uniform float u_reflected,u_cut,u_focus; uniform vec3 u_eye; varying vec3 cameraSpace;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
 float dep=-cameraSpace.z;
 if(u_reflected<.5&&dep<u_cut)discard;
 if(u_reflected<.5&&dep<u_focus-.145 && vPos.y>.205){
  vec2 uv=cameraSpace.xy/max(.01,dep)*u_focus;
  float dist=length(vec2(uv.x,max(0.,abs(uv.y)-.38)*.9));
  float alpha=smoothstep(.208,.31,dist);
  if(alpha<.99 && fract(dot(floor(gl_FragCoord.xy),vec2(.75487766,.5698403)))>alpha) discard;
 }
 `);
}
const room=new T.Group();scene.add(room);
const sectors=[],cvp=new T.Matrix4(),frustum=new T.Frustum();
// Order static triangles by dorm section. Only visible index spans are submitted.
function section(g,material,name){
 const p=g.attributes.position,ix=g.index.array;
 const bins=Array.from({length:12},()=>({min:V(Infinity,Infinity,Infinity),max:V(-Infinity,-Infinity,-Infinity),indices:[]}));
 const temp=V();
 for(let k=0;k<ix.length;k+=3){
  temp.fromBufferAttribute(p,ix[k]);let n=clamp(Math.floor(-temp.z/1.62),0,5)*2+(temp.x>1.54?1:0),b=bins[n];
  for(let r=k;r<k+3;r++){temp.fromBufferAttribute(p,ix[r]);b.min.min(temp);b.max.max(temp);b.indices.push(ix[r])}
 }
 let off=0;
 for(const b of bins){
  if(!b.indices.length)continue;
  ix.set(b.indices,off);
  const box=new T.Box3(b.min,b.max),chunk=new T.BufferGeometry();
  chunk.setIndex(g.index);for(const k in g.attributes)chunk.setAttribute(k,g.attributes[k]);
  chunk.setDrawRange(off,b.indices.length);off+=b.indices.length;
  const obj=new T.Mesh(chunk,material);obj.frustumCulled=false;obj.name=name;room.add(obj);sectors.push({obj,box})
 }
}
let sun=true;
const dayMix={value:1};
function setSun(){
 sun=!sun;$('day').classList.toggle('on',!sun);$('day').title=sun?'切换夜间  T':'切换日间  T';
 $('day').innerHTML=sun?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/></svg>':'<svg viewBox="0 0 24 24"><path d="M19.9 15.4A8.7 8.7 0 0 1 8.7 4a8.7 8.7 0 1 0 11.2 11.4Z"/></svg>';
}
$('day').onclick=setSun;
const skyA=new T.Color(0xb1d9fa),skyB=new T.Color(0x17243c),fogA=new T.Color(0xb8d7e9),fogB=new T.Color(0x243447);
const contact=map('contact.png');contact.colorSpace=T.NoColorSpace;contact.flipY=false;contact.wrapS=contact.wrapT=T.ClampToEdgeWrapping;
function outdoorMat(sh){
 sh.uniforms.contactMap={value:contact};sh.uniforms.glossWeight={value:this.userData.gloss||0};
 sh.uniforms.finishKind={value:this.userData.finishKind||0};
 cutaway(sh);
 sh.uniforms.sun=dayMix;
 sh.vertexShader='varying vec3 vPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPos=(modelMatrix*vec4(position,1.)).xyz;');
 sh.fragmentShader='uniform float sun, glossWeight, finishKind; uniform sampler2D contactMap; varying vec3 vPos;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float nearDoor=smoothstep(4.8,8.25,-vPos.z);
 vec3 day=vec3(.919,.883,.855)+vec3(.386,.446,.519)*nearDoor;
 float wd=exp(-pow(abs(vPos.x-1.88)*1.33,2.))*smoothstep(2.,7.,-vPos.z);
 day+=vec3(.13,.137,.143)*wd;
 vec3 night=mix(vec3(.821,.799,.761),vec3(.396,.385,.38),nearDoor);
 if(-vPos.z>8.74 || vPos.y<-.28){
   night=vec3(.035,.048,.087);
   if(-vPos.z>23.74 && -vPos.z<25.03 && diffuseColor.b>diffuseColor.r){
     float c=fract(sin(floor(vPos.x*1.17)*43.+floor((vPos.y+8.)*.318)*213.)*1718.);
     if(c>.44)night=vec3(4.7,2.6,1.08);
   }
   day=vec3(1.18,1.21,1.16);
 }

 vec3 nn=normalize(cross(dFdx(vPos),dFdy(vPos)));
 vec3 viewRay=normalize(vPos-cameraPosition);
 vec3 refl=reflect(viewRay,nn);
 float grazing=pow(1.-abs(dot(viewRay,nn)),3.);
 vec2 xy=vec2(vPos.x,-vPos.z);
 float h=vPos.y;
 // Cloth and glaze use the existing normal and view vector. No extra texture fetch.
 if(finishKind==1.){
   float density=1.-clamp(abs(dot(viewRay,nn)),0.,1.);
   diffuseColor.a*=.81+1.14*density*density;
   diffuseColor.rgb+=vec3(.071,.067,.057)*density;
 }else if(finishKind==2.){
   diffuseColor.rgb*=mix(.53,1.,smoothstep(.701,.844,h));
 }else if(finishKind==3.){
   diffuseColor.rgb*=mix(vec3(.61,.72,.81),vec3(1.),sun);
   diffuseColor.a+=min(.31,.075*(1.-sun)+.22*grazing);
 }
 float ao=1.;
 if(abs(nn.y)>.7 && xy.x>0. && xy.x<3.13 && xy.y>0. && xy.y<8.74){
   if(abs(h)<.0006 || (xy.y>7.03 && abs(h+.015)<.0006)){
     vec2 st=vec2(xy.x/3.16*488./684.,xy.y/8.8);
     ao=texture2D(contactMap,st).r;
     float scatter=.5+.25*cos(14.*xy.x+3.*xy.y)*sin(18.*xy.y+2.*sin(xy.x*29.))+.25*sin(99.*xy.x-42.*xy.y);
     vec2 ref=xy+vec2(viewRay.x,-viewRay.z)*(2.75/max(.045,-viewRay.y));
     float windowLight=smoothstep(3.6,7.8,xy.y)*sun*(.037+grazing*.138);
     // Project both 1.22 m fixtures onto the glaze, with a narrow core and a worn edge.
     float gap=max(0.,min(abs(ref.y-1.36),abs(ref.y-3.88))-.61);
     float across=ref.x-1.7;
     float lobe=across*across+.39*gap*gap;
     float strip=.68*exp(-236.*lobe)+.32*exp(-24.*lobe);
     diffuseColor.rgb*=.957+.056*scatter;
     diffuseColor.rgb+=vec3(.91,.956,1.)*(windowLight+strip*(.149+.24*grazing))*(.58+.42*scatter);
   }else if(xy.x>2.46 && xy.y>1.28 && xy.y<6.99 && (abs(h-.76)<.00043||abs(h-.825)<.00045)){
     vec2 st=vec2((488.+196.*(xy.x-2.46)/.66)/684.,(xy.y-1.28)/5.72);
     ao=texture2D(contactMap,st).r;
   }
 }
 // Falloff from the actual shelf edges and 95 cm bays on the desktop wall.
 if(finishKind==4. && xy.x>2.76 && xy.y>1.32 && xy.y<5.12 && h>.76 && h<1.97){
   float bay=abs(mod(xy.y-1.32,.95)-.475);
   float shelf=min(abs(h-1.32),min(abs(h-1.643),abs(h-1.961)));
   float contact=max(smoothstep(.374,.47,bay),1.-smoothstep(.01,.116,shelf));
   diffuseColor.rgb*=1.-.265*contact*smoothstep(2.80,3.10,xy.x);
 }
 if(glossWeight>0.){
   float k=pow(max(0.,dot(refl,normalize(vec3(-.44,.69,-1.)))),24.)*sun*(.17+.35*nearDoor);
   float tube=pow(max(0.,refl.y),12.);
   float seam=pow(abs(refl.x),9.)*.16+pow(abs(refl.z),11.)*.12;
   diffuseColor.rgb+=glossWeight*vec3(.89,.93,1.)*(k+.28*tube+seam+.22*grazing);
 }
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float aoCorner=1.-.108*max(0.,1.-abs(vPos.y)*3.45)*(1.-abs(nn.y));
 diffuseColor.rgb*=aoCorner*(.987+.026*grain);
 float spill=max(0.,1.-distance(vPos,vec3(2.8,1.14,-2.79))*1.068);
 diffuseColor.rgb*=mix(night,day,sun)*ao*(1.+vec3(.024,.074,.156)*spill*spill);
 // Low intensity spill from the existing red night light and the mouse light guide.
 if(xy.x>2.20 && xy.x<2.91 && xy.y>2.4 && xy.y<3.08 && h>.64 && h<.96){
   float deskGlow=max(0.,1.-length((vPos-vec3(2.562,.78,-2.756))*vec3(6.,8.,7.)));
   float rim=max(0.,1.-distance(vPos,vec3(2.36,.688,-2.679))*11.);
   diffuseColor.rgb+=vec3(.46,.052,.028)*deskGlow*deskGlow+vec3(.035,.103,.31)*rim*rim;
 }
 if(xy.y>7.07 && xy.y<8.65 && h<.01){
  vec2 projected=xy+vec2(.21,2.4)*h;
  float offset=(8.604-projected.y)*.412;
  float stripe=smoothstep(.045,.13,abs(fract((offset-.255)*7.5)-.5));
  float penumbra=.5+.27*sin(8.6*xy.x+sin(17.*xy.y))+.2*cos(27.*xy.x-13.*xy.y);
  diffuseColor.rgb*=1.+sun*(.14-.23*stripe)*penumbra;
 }

 `);
}
// Continue the outer shell behind the section so the orbit camera sees the adjacent bays.
function shell(){
 const pieces=[];
 function block(x,d,y,w,depth,h,rgb){
  const geo=new T.BoxGeometry(w,h,depth);
  geo.translate(x,y,-d);
  let pos=geo.attributes.position,normal=geo.attributes.normal,c=new T.Color(rgb);
  for(let i=0;i<geo.index.count;i++){
   let j=geo.index.getX(i),scale=.81+.14*normal.getY(j)-.08*normal.getZ(j);
   pieces.push(pos.getX(j),pos.getY(j),pos.getZ(j),c.r*scale,c.g*scale,c.b*scale);
  }
 }
 block(1.55,4.93,-4.008,24,4.02,7.67,0xafa997);
 block(1.407,7.606,-.248,.854,1.13,.184,0xbfbba8);
 block(2.4,7.84,-.25,1.594,1.747,.19,0xbfbba8);
 for(let dir of [-1,1]){
  let x=dir<0?-.529:4.739;
  block(x,6.22,1.26,3.05,1.548,18.7,0xc0bba7);
  for(let f=-2;f<=2;f++){
   let y=3.01*f;
   block(x,7.67,y-.113,3.07,1.34,.187,0xafab9d);
   block(x,7.049,y+1.24,1.596,.081,2.316,0x364658);
   for(let j=0;j<8;j++)block(x,8.297,y+.24+.132*j,3.03,.034,.028,0x25292b);
   for(let j=-1;j<=1;j++)block(x+1.47*j,8.297,y+.567,.04,.04,1.144,0x242a32)
  }
 }
 for(let f of [-2,-1,1,2]){
  let y=f*3.01;
  block(2.1,7.619,y-.085,2.18,1.228,.175,0xbab5a8);
  block(2.39,8.35,y-.085,1.57,.754,.175,0xbab5a8);
  block(3.16,7.84,y+1.34,.131,1.66,3.019,0xc8c1ae);
  block(1.026,7.59,y+1.34,.116,1.127,3.019,0xc8c1ae);
  for(let j=0;j<8;j++)block(2.36,8.627,y+.241+.134*j,1.45,.03,.024,0x262a2f);
 }
 block(.481,6.922,-3.954,1.02,.183,7.62,0xbcb9aa);block(.481,6.922,6.042,1.02,.183,7.02,0xbcb9aa);

 let g=new T.BufferGeometry(),b=new T.InterleavedBuffer(new Float32Array(pieces),6);
 g.setAttribute('position',new T.InterleavedBufferAttribute(b,3,0));g.setAttribute('color',new T.InterleavedBufferAttribute(b,3,3));
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=outdoorMat;
 room.add(new T.Mesh(g,m))
}
shell();
async function build(){
 const read=await reader(geometry);
 geometry=null;
 for(let [name,m] of mats){
  const {P,N,a,uv,ix}=read(m);
  let n=m.v;
  let g=new T.BufferGeometry(),p=new Float32Array(3*n),C=new Uint8Array(3*n);
  const glass=m.alpha<1||['阳台单层玻璃','纱网','回用桶 · 透明 PET','薄壁聚酯 · 桶肩','净水液面','透明瓶身','玻璃','透明包装膜','深色玻璃'].includes(name);
  const lamp=m.emit>0||name.includes('灯管')||name.includes('主机灯带')||name.includes('暖红')||name.includes('屏幕色')||name.includes('深色桌面');
  let c=new T.Color(...m.color);
  if(name=='镜面')c.setHex(0x85909e);
  if(name=='深色玻璃')c.setHex(0x52728f);
  if(name=='纱网')c.setHex(0xe5e7f1);
  if(name=='日光灯管')c.setHex(0xffffff);
  const neutral=['米灰亮面砖','浅灰防滑砖','白色乳胶漆','顶棚哑光'].includes(name);
  if(name==='阳台 · 浅灰地砖'||name==='米灰亮面砖'||name==='浅灰防滑砖'){
    let canvas=document.createElement('canvas');canvas.width=canvas.height=512;
    let e=canvas.getContext('2d');e.fillStyle='#b3aba1';e.fillRect(0,0,512,512);e.fillStyle='#f3f1ef';e.fillRect(1,1,510,510);
    let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;textures.floor=tex;m.tex='floor'
  }
  for(let j=0;j<n;j++){
   let t=j*3,x=P[t]/m.scale,d=P[t+1]/m.scale,y=P[t+2]/m.scale;p[t]=x;p[t+1]=y;p[t+2]=-d;
   let k=lamp?1.26:(a[j]/120)**.9*.97+.033;
   if(name==='外景_香樟 · 0')k*=1.1+.42*sin(x*24+y*17)+.28*cos(d*3+x*2);
   if(name==='阳台 · 浅灰地砖')k=(.72+k*.253)*(.936+.012*cos(x*212)*sin(d*174));
   if(name.includes('红黑格衬衫'))k*=.68+.326*Math.sign(sin(d*103))*Math.sign(sin(y*101))+.09*sin(d*265);
   if(name==='阳台灯罩')k=1.63;if(name==='涂白顶板')k=.63+.14*k;
   if(name==='镜面')k*=.84+.3*sin(d*4+y*2)+.1*cos(3*y+x);
   if(name==='镀铬'||name==='铝合金')k*=.82+.31*sin(N[t+2]*.075);
   if(name.includes('烧制黑陶')||name==='黑石 · 水渍与矿物沉积')k*=.7+.66*Math.abs(cos(489*x)*sin(377*d));if(name==='白色乳胶漆'||name==='顶棚哑光')k=max(k,.48);
   if(name==='纱网')k=.83;
   if(name.includes('暖白内帘'))k*=1.11;
   if(name.includes('书桌侧墙'))k=max(k,.42);
   if(name.includes('外景_香樟'))k*=1+.074*sin(x*6+d*8+y);
   if(name==='本白棉'&&p[t]>1.55&&p[t]<2.44&&d>2.44&&d<3.24)k*=.88;
   if(name.includes('亮面砖'))k*=.92;
   if(name==='浅木桌面')k*=1.04;
   if(name==='椅面 · 贴皮')k*=1.012;
   if(name.includes('层板芯材'))k*=.875;
   if(name==='白色乳胶漆'||name==='铁门漆'){
     const alongFloor=Math.max(0,1-y/1.3);
     const nearSwitch=Math.max(0,1-Math.hypot(x-2.22,d,y-1.25)*4.8);
     k*=1-alongFloor*(.073+.024*sin(14*x+18*d+5*y))-.094*nearSwitch;
   }
   if(name==='烤漆钢管')k*=.89;
   C[t]=min(255,k*239);C[t+1]=min(255,k*237);C[t+2]=min(255,(k*.943+.04)*236);
  }
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(C,3,true));
  if(m.tex)g.setAttribute('uv',new T.Float16BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingSphere();
  let material=new T.MeshBasicMaterial({color:c,map:m.tex?map(m.tex):null,side:T.DoubleSide,transparent:glass,depthWrite:!glass,opacity:m.alpha<1?m.alpha:!glass?1:name==='阳台单层玻璃'?.154:name==='纱网'?.35:name==='净水液面'?.18:name==='深色玻璃'?.43:.51,vertexColors:true});
  material.userData.finishKind=name.includes('象牙白纱')?1:/旧象牙釉|搪瓷 · 白色旧盆/.test(name)?2:name.includes('阳台单层玻璃')?3:name.includes('书桌侧墙')?4:0;
  material.userData.gloss=name==='椅面 · 贴皮'?.049:/石榴红釉|蓝紫外壳|漱口杯|防水密封胶/.test(name)?.39:/镀铬|铝合金|黄铜/.test(name)?.91:/釉|暖白瓷|透明瓶|水液|纸盒|吹塑|净水|玻璃|桶肩|搪瓷|茶色/.test(name)?.33:/烤漆|黑灰漆|金属|黑石|皮革|仿皮|椅面|浅木桌面|亮面砖|地砖/.test(name)?.112:0;
  material.onBeforeCompile=outdoorMat;
  if(!glass && !m.layer && !m.outside && ix.length>18200){section(g,material,name);continue}
  let mesh=new T.Mesh(g,material);mesh.name=name;room.add(mesh);
  if(m.layer==='slide')automaticDoor.push(mesh);
  if(m.layer==='linen')washLine.push(mesh);
  if(m.layer==='镜子'||m.layer==='穿衣镜')mirrorGlass(mesh,m.layer);
  if(glass){material.forceSinglePass=true;mesh.renderOrder=m.layer==='slide'?4:name.includes('玻璃')?3:2}
  if(name.includes('透明')||name.includes('吹塑')||name.includes('PET')||name.includes('玻璃'))material.userData.gloss=.75;

 }
}
// The source rig is calibrated to one metre. Scale only the playable instance.
const HEIGHT=.84, FOLLOW=.531*HEIGHT;
const hero=player(map);hero.model.scale.multiplyScalar(HEIGHT);scene.add(hero.model);
let launch=null,landPulse=0,camFollow=FOLLOW,focus=0,shoulder=0,present=null;
const feet=[shadow(0,0,.153,.267,.61),shadow(0,0,.153,.267,.61)],solePoint=V();
let queued=-1,contactTime=-1,groundY=0;
let x=1.475,d=2.14,y=0,heading=0,yaw=0,pitch=.186,len=1.72,vy=0,vx=0,vd=0,ground=true,jumps=0,elapsed=0,air=0,speed=0,impact=0,lastJump=-1,secondQueued=false;
let first=false,portrait=false,zoom=0,goal=0,active=false,paused=false;
const rects=[];
function box(x0,x1,d0,d1,top,id){rects.push({x0,x1,d0,d1,top,id})}
box(0,.59,0,1.096,3,'柜');box(2.52,3.1,0,1.11,3,'柜');
box(.58,1.011,.836,1.109,2.338,'衣柜门');
box(.61,.819,.537,.913,1.072,'吉他');
box(2.14,2.45,.10,.56,.71,'行李箱');
box(0,1.003,1.17,5.135,1.605,'上铺');
box(.932,1.127,2.937,3.367,1.568,'床梯');
box(2.48,3.10,1.308,5.116,.766,'书桌');
for(let [cx,cy,id] of [[2.105,1.63,1],[2.098,2.717,2],[2.132,3.767,3],[2.094,4.806,4]]){
 let w=id==2?.237:.196;box(cx-w,cx+w,cy-w,cy+w,id==2?.501:.46,'椅子');box(cx-w-.055,cx-w+.024,cy-w,cy+w,id==2?1.04:.869,'椅背')
}
box(1.864,2.232,2.028,2.376,.34,'纸箱');box(2.284,2.49,2.3,3.19,.721,'抽屉');box(1.056,1.354,4.608,5.153,.326,'整理箱');
for(let [u,v] of [[1.478,4.948],[1.425,5.238],[1.251,5.46],[1.494,5.455],[1.275,5.689]])box(u-.093,u+.093,v-.093,v+.093,.365,'水桶');
box(0,1.085,5.149,5.244,3,'隔墙');box(.984,1.09,5.21,6.024,3,'隔墙');box(.985,1.09,6.639,6.96,3,'隔墙');
box(1.139,1.572,6.288,6.714,.817,'盆架');box(2.53,3.12,5.425,6.94,.843,'盥洗台');box(2.605,3.12,5.14,5.441,1.812,'饮水机');
box(0,1.831,6.942,7.047,3,'阳台门');box(2.462,3.11,6.936,7.05,3,'阳台门');
box(0,1.096,7.036,8.86,3,'实墙');
box(0,1.804,7.948,8.86,3,'短边栏杆');
box(1.609,1.815,7.945,8.74,3,'转角栏杆');
box(1.746,3.124,8.53,8.76,3,'正面栏杆');
box(1.196,1.604,7.144,7.549,.446,'木椅');
box(2.74,3.12,7.341,7.633,.31,'黄桶');
box(2.84,3.14,7.071,7.316,3,'管道');
shadow(2.89,7.5,.51,.5,.38,-.011);
shadow(1.41,7.36,.83,.74,.37,-.011);
box(1.072,1.392,4.335,4.588,.175,'包裹');
box(2.231,2.445,3.05,3.279,.315,'纸篓');box(2.282,2.52,4.743,4.98,.335,'纸篓');
const actions=createActions(hero,scene,camera,rects);
const radius=.119*HEIGHT;
function overlap(b,xx,dd,r=radius){return xx>b.x0-r&&xx<b.x1+r&&dd>b.d0-r&&dd<b.d1+r}
function floor(xx,dd,h){
 let best=xx<1.002&&dd>6.159?.167:dd>7.063?-.015:dd>5.20&&dd<5.424?.024:dd>5.064&&dd<5.2?.006:0;for(let b of rects)if(overlap(b,xx,dd)&&b.top<=h+.009)best=max(best,b.top);if(best===1.605 && xx<1.003){
  const ctr=dd<3.15?2.066:4.186;
  best+=.091*Math.exp(-(((dd-ctr)/.58)**2+((xx-.51)/.39)**2));
 }
 return best
}
function move(dt){
 let nx=clamp(x+vx*dt,(d>1.145&&d<5.155)?.234:.18,2.95),nd=clamp(d+vd*dt,.18,8.384);
 for(let b of rects)if(b.top>y+.014&&overlap(b,nx,d)){nx=vx>0?b.x0-radius:vx<0?b.x1+radius:x;vx=0}
 if(nx>2.595&&nd>1.22&&nd<5.19)nx=2.595;
 for(let b of rects)if(b.top>y+.014&&overlap(b,nx,nd)){nd=vd>0?b.d0-radius:vd<0?b.d1+radius:d;vd=0}
 x=nx;d=nd;
 const old=y,gravity=12.6;
 let ceil=d>7.04?1.47:d>5.1?1.51:1.86;
 if(d>7.08&&x>2.535)ceil=min(ceil,.456);
 if(sun&&d>7.28&&d<8.384)ceil=min(ceil,.39);
 // Ease into both impulses, then coast. Limit speed by remaining headroom.
 if(launch){
  const f=clamp((elapsed-launch.start)/.073,0,1);
  vy=launch.v+(launch.to-launch.v)*f*f*(3-2*f);
  if(f===1)launch=null;
 }else vy-=gravity*dt;
 if(vy>0)vy=min(vy,sqrt(2*gravity*max(0,ceil-y)));
 y+=vy*dt;
 if(y>=ceil){y=ceil;vy=min(0,vy);launch=null}
 let f=floor(x,d,old+.005);
 if(ground&&f>1.59&&old>1.59&&abs(f-old)<.10)y=f;

 if(ground&&((abs(f-old)<.026)||(x<1.13&&d>5.78&&f===.167&&old<.18)))y=f;
 if(y<=f&&vy<=0&&!launch){
  if(!ground&&vy<-.85)landPulse=min(1,-vy/5);
  ground=true;jumps=0;y=f;vy=0;contactTime=elapsed;groundY=f;
  secondQueued=false;if(queued>=elapsed){queued=-1;jump()}
 }else ground=false
}
const keys=new Set();let stickX=0,stickD=0;
function eyes(on){
 first=on;if(on){closeup(false);if(actions.id!==4)actions.cancel()}
 $('eye').classList.toggle('on',first);$('eye').title=first?'回到跟随视角  V':'切换第一人称  V';
 pitch=on?.046:.186
}
$('eye').onclick=()=>eyes(!first);
function closeup(a){if(a&&actions.id===4)actions.cancel();if(a&&first)eyes(false);portrait=a;$('face').classList.toggle('on',a);$('face').title=a?'回到漫游':'看正脸';if(a){goal=heading;keys.clear()}}
function jump(){
 if(paused)return; if(!ground && jumps===1 && elapsed-lastJump<.218){secondQueued=true;return;}
 if(portrait)closeup(false);
 let edge=ground||(!jumps&&elapsed-contactTime<.092&&vy<=0);
 if(edge||jumps<2&&y>.014){
  if(actions.id!==4)actions.cancel();
  launch={start:elapsed,v:edge?0:vy,to:edge?5.34:4.25};
  jumps=edge?1:2;ground=false;lastJump=elapsed;active=true;queued=-1;secondQueued=false
 }else if(vy<0 && y-floor(x,d,y)<.4)queued=elapsed+.13
}
function reset(){clearPointer();eyes(false);actions.stop();launch=present=null;landPulse=focus=shoulder=0;
 x=1.475;d=2.14;y=0;vy=vx=vd=0;heading=yaw=0;pitch=.186;len=1.72;ground=true;jumps=0;air=0;zoom=0;sideShift=0;camY=camFollow=FOLLOW;camD=len;lastJump=-1;secondQueued=false;queued=-1;contactTime=-1;speed=impact=0;active=false;keys.clear();stickX=stickD=0;closeup(false)
}
function useSkill(n){
 if(paused)return;
 if(n!==4&&first)eyes(false);
 if(n===4&&portrait)closeup(false);
 actions.choose(n);
}
for(const [i,btn] of [...document.querySelectorAll('#skills button')].entries()){
 btn.onpointerdown=e=>{
  if(e.button!==0)return;
  e.preventDefault();btn.setPointerCapture(e.pointerId);
  useSkill(i+1);
  if(i===3){
   actions.trigger=true;
   let px=e.clientX,py=e.clientY;
   btn.onpointermove=m=>{
    if(m.pointerId!==e.pointerId||!btn.hasPointerCapture(m.pointerId))return;
    orbit(m.clientX-px,m.clientY-py);px=m.clientX;py=m.clientY;
   }
  }
 };
 btn.onlostpointercapture=btn.onpointerup=btn.onpointercancel=()=>{if(i===3)actions.trigger=false};
 btn.onclick=e=>{if(!e.detail)useSkill(i+1)};
}
function onKey(e){
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.code;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyS','KeyA','KeyD','KeyF','KeyR','Escape'].includes(k))e.preventDefault();
 if(e.repeat)return;
 if(/^(Digit|Numpad)[1-4]$/.test(k)){
  const n=Number(k.slice(-1));useSkill(n);if(n===4)actions.trigger=true;
  return
 }
 if(k==='KeyV')eyes(!first);else if(k==='KeyT')setSun();else if(k==='Space')jump();else if(k==='KeyF')closeup(!portrait);else if(k==='KeyR')reset();else if(k==='Escape'){if(locked())document.exitPointerLock();else{clearPointer();closeup(false);actions.cancel()}}else{keys.add(k);if(k.match(/^Arrow|^Key[WASD]/))closeup(false)}
}
window.addEventListener('keydown',onKey);window.addEventListener('keyup',e=>{keys.delete(e.code);if(/^(Digit|Numpad)4$/.test(e.code))actions.trigger=false});
function stopInput(){clearPointer();actions.trigger=false;keys.clear();stickX=stickD=0;queued=-1;secondQueued=false;pointer=null;ball.style.transform='none'}
window.addEventListener('blur',()=>{
 stopInput();
 if(locked())document.exitPointerLock();
});
document.addEventListener('visibilitychange',()=>{paused=document.hidden;stopInput();last=performance.now()});
$('reset').onclick=reset;$('face').onclick=()=>closeup(!portrait);
$('full').onclick=()=>toggleScreen();
let hideTimer;
function tip(s){let t=$('toast');clearTimeout(hideTimer);t.textContent=s;t.hidden=false;hideTimer=setTimeout(()=>t.hidden=true,4000)}
async function toggleScreen(){
 try{if(document.fullscreenElement){await document.exitFullscreen();return}
 await document.documentElement.requestFullscreen()
 }catch{tip('可转动手机横屏玩，或添加到主屏幕')}
}
let pointer=null,sx=0,sy=0,mouseFiring=false;
const locked=()=>document.pointerLockElement===view;
const canLock=typeof view.requestPointerLock==='function';
let requesting=false;
function orbit(dx,dy){
 if(portrait)goal-=dx*.006;
 else{yaw-=dx*.006;pitch=clamp(pitch+dy*.005,first?-1.3:-.71,first?1.31:1.035)}
}
function clearPointer(){
 if(mouseFiring)actions.trigger=false;
 mouseFiring=false;pointer=null;
}
function updateMouseHint(){
 $('mouseHint').textContent=locked()?'鼠标转向 · 左键开火 · Esc 释放':canLock?'点击画面锁定鼠标':'右键拖动转向 · 左键开火';
}
updateMouseHint();
function lockFailed(){
 if(!requesting)return;
 requesting=false;
 tip('未能锁定鼠标，稍后再点画面重试。可用右键拖动转向、按 4 开火');
}
document.addEventListener('pointerlockerror',lockFailed);
document.addEventListener('pointerlockchange',()=>{
 requesting=false;
 updateMouseHint();
 if(locked()){
  clearPointer();
  $('toast').hidden=true;
  view.focus({preventScroll:true});
 }else{
  stopInput();
  if(actions.id===4)actions.cancel();
 }
});
document.addEventListener('mousemove',e=>{
 if(locked()&&!paused)orbit(e.movementX*.55,e.movementY*.66);
});
view.onmousedown=e=>{
 if(e.button!==0||paused||e.sourceCapabilities?.firesTouchEvents)return;
 e.preventDefault();
 if(!locked()&&canLock){
  // The activating click only enters mouse look. Never fire on this click.
  if(requesting)return;
  requesting=true;
  try{view.requestPointerLock()?.catch(lockFailed)}catch{lockFailed()}
  return;
 }
 if(!portrait&&(!actions.id||actions.id===4)){
  mouseFiring=true;useSkill(4);actions.trigger=true;
 }
};
document.addEventListener('mouseup',e=>{if(e.button===0&&mouseFiring)clearPointer()});
// Keep touch, pen and unlocked right-button drag separate from relative mouse motion.
view.onpointerdown=e=>{
 if(locked()||pointer!==null||(e.pointerType==='mouse'&&e.button===0))return;
 e.preventDefault();
 pointer=e.pointerId;view.setPointerCapture(pointer);sx=e.clientX;sy=e.clientY;
};
view.onpointermove=e=>{
 if(locked()||e.pointerId!==pointer)return;
 orbit(e.clientX-sx,e.clientY-sy);sx=e.clientX;sy=e.clientY;
};
view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{
 if(pointer===e.pointerId)clearPointer()
};
view.oncontextmenu=e=>e.preventDefault();
view.onwheel=e=>{e.preventDefault();len=clamp(len+e.deltaY*.0013,.89,2.85);closeup(false)};
let pad=$('pad'),ball=$('thumb');
function joy(e){
 if(!pad.hasPointerCapture(e.pointerId))return;
 let b=pad.getBoundingClientRect(),a=e.clientX-b.x-b.width*.5,z=e.clientY-b.y-b.height*.5,f=max(36,hypot(a,z));
 stickX=a/f;stickD=-z/f;ball.style.transform='translate('+stickX*31+'px,'+(-stickD*31)+'px)';closeup(false)
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);joy(e)};pad.onpointermove=joy;pad.onlostpointercapture=()=>{stickX=stickD=0;ball.style.transform='none'};
$('jump').onpointerdown=e=>{e.preventDefault();jump()};
const damp=(u,t,v,dt)=>u+(t-u)*(1-exp(-dt*v)),angle=(a,b)=>atan2(sin(b-a),cos(b-a));
let camY=FOLLOW,camD=len,sideShift=0;
const mouseAim=()=>locked()&&!portrait&&(!actions.id||actions.id===4);
function step(dt){
 elapsed+=dt;if(secondQueued && elapsed-lastJump>=.218){secondQueued=false;if(jumps===1&&!ground)jump()}
 const ax=stickX+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),ad=stickD+Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
 let force=min(1,hypot(ax,ad)),maxV=1.69/max(1,hypot(ax,ad));
 if(force>.06)active=true;
 if(force<.075)force=0;let runX=(ax*cos(yaw)-ad*sin(yaw))*maxV,runD=(ad*cos(yaw)+ax*sin(yaw))*maxV;
 if(!force)runX=runD=0;
 if(ground && abs(runX)>1 && abs(runD)<.10 && d>5.84 && d<6.52 && x<2.36 && x>.48 && (runX<0||x<1.63)){
    runD=clamp((6.156-d)*24,-1.49,1.49);
    if((x>1.69&&runX<0||x<.82&&runX>0)&&abs(d-6.156)>.034)runX*=.32;
 }
 // Follow the small bend beside the box and the last chair on a straight walk.
 if(ground && runD>1 && abs(runX)<.09 && d>3.52 && d<7.06 && x>1.31 && x<2.37){
   const bend=d<5.15?min(1.716,1.477+.283*(d-3.52)):min(2.125,1.716+.78*(d-5.15));
   if(x<bend && (d>5.15||x<1.73))runX=min(1.36,(bend-x)*16);
 }
 if(ground && runD< -1 && abs(runX)<.09 && d>4.14 && d<6.89 && x>1.34 && x<2.37){
   let bend=d>6.21?2.116:d>5.35?1.716+(d-5.35)*.465:1.716;
   runX=clamp((bend-x)*16,-1.36,1.36);
 }
 vx=damp(vx,runX,ground?21:15,dt);vd=damp(vd,runD,ground?21:15,dt);
 actions.advance(dt,first,pitch);
 if(force>.04||portrait||!actions.id||actions.id===4)present=null;
 // Turn just once when beginning a gesture with the back to the viewer.
 if(!first&&!portrait&&!force&&actions.id>0&&actions.id<4&&actions.time<=dt+.00001&&abs(angle(heading,yaw))>1.55)present=yaw+.52;
 if(present!==null)heading+=angle(heading,present)*(1-exp(-dt*11));
 else if(actions.id===4&&!portrait)heading+=angle(heading,yaw+PI)*(1-exp(-dt*26));
 else if(force>.04)heading+=angle(heading,atan2(runX,-runD))*(1-exp(-dt*16));
 move(dt);
 air=damp(air,ground?0:1,ground?16:12,dt);
 impact=damp(impact,landPulse,27,dt);landPulse*=exp(-dt*10);
 speed=damp(speed,min(1,hypot(vx,vd)*.62)*(1-.82*air),11,dt);
 hero.model.position.set(x,y+.002,-d);hero.model.rotation.y=heading;
 let fy=floor(x,d,y);sh.position.set(x,fy+.004,-d);sh.material.opacity=.54/(1+4*(y-fy));sh.scale.setScalar(HEIGHT*(1+(y-fy)*.4));
 camFollow=damp(camFollow,y+FOLLOW+clamp(vy*.039,-.23,.15),26,dt);
 camY=damp(camY,camFollow,22,dt);
 shoulder=damp(shoulder,(mouseAim()||actions.id===4)&&!first&&!portrait?1:0,14,dt);
 focus=damp(focus,actions.id>0&&actions.id<4&&speed<.2&&ground?1:0,6,dt);
 zoom=damp(zoom,portrait?1:0,9,dt)
}
const zones=['门口','四连桌','床梯','窗边','洗漱区','独卫','阳台'];
let lastZone;
function draw(dt){
 hero.pose(elapsed,speed,air,vy,impact,dt,actions.pose);
 $('aim').hidden=!mouseAim()&&actions.id!==4;
 dayMix.value=damp(dayMix.value,sun?1:0,7,dt);
 scene.background.copy(skyB).lerp(skyA,dayMix.value);scene.fog.color.copy(fogB).lerp(fogA,dayMix.value);
 hemi.intensity=1.44+.33*dayMix.value;
 hero.model.updateMatrixWorld(true);
 hero.limbs.forEach(({foot},i)=>{
   solePoint.set(0,-.057,.026).applyMatrix4(foot.matrixWorld);
   const base=floor(solePoint.x,-solePoint.z,y+.008),dy=max(0,solePoint.y-base);
   const o=feet[i];o.position.set(solePoint.x,base+.005,-(-solePoint.z));o.material.opacity=.53*exp(-dy*18);
   o.rotation.order='YXZ';o.rotation.y=heading;o.scale.setScalar(HEIGHT*(1+min(.26,dy)));
 });

 let a=yaw+angle(yaw,goal)*zoom,b=pitch*(1-zoom)+zoom*.048;
 // clear the wardrobe ends while leaving the user's selected heading intact
 let nearTable=clamp((x-2.075)*2.67,0,1)*clamp((y-.34)*3,0,1);
 let offset=nearTable*(1-zoom)*clamp((sin(a)+.71)*1.55,0,1)*(cos(a)>=0?-1:1);
 sideShift=damp(sideShift,offset,10,dt);
 a+=sideShift*.88;b+=abs(sideShift)*.136;
 const across=shoulder*clamp(.38*innerWidth/innerHeight,.167,.334);
 let tx=clamp(x+across*cos(a),.03,3.07),tz=clamp(-d-across*sin(a),-8.5,-.04);
 let ty=(camY+.063*focus+.161*shoulder)*(1-zoom)+(y+HEIGHT*(.879-.172*focus))*zoom;
 let X=sin(a)*cos(b),Z=cos(a)*cos(b),Y=sin(b);
 let limit=8;
 for(let [p,v,l,r] of [[tx,X,.015,3.085],[tz,Z,-8.603,-.035],[ty,Y,.03,d>5.15?2.415:2.833]]){
  if(abs(v)>.00001)limit=min(limit,max(.005,((v>0?r:l)-p)/v))
 }
 let target=(len+(min(len,1.09)-len)*focus+(locked()?0:min(len,1.22)-len)*shoulder)*(1-zoom)+zoom*(.456+.346*focus)*HEIGHT;
 if(d>5.136&&d<7.08&&x>1.09&&X>.001)limit=min(limit,(2.518-x)/X+.05);
 if(d>7.063&&X<-.001)limit=min(limit,max(.08,(1.12-x)/X));
 if(d>7.063&&Z<-.001)limit=min(limit,max(.12,(8.509-d)/-Z));
 if(d>1.13&&d<5.16&&x<1.1&&y>1.28){
   const wall= d<3.15?[1.235,3.077]:[3.22,5.038];
   let f=Z>.001?(d-wall[0])/Z:Z<-.001?(wall[1]-d)/-Z:9;
   limit=min(limit,max(0,f),X>.001?(1.005-x)/X:9)
 }
 if(d>5.19&&d<6.94&&x<1.01&&X>0)limit=min(limit,max(0,(1.0-x)/X));
 if(d>5.19&&d<6.94&&x>1.09&&X<0)limit=min(limit,max(0,(1.09-x)/X));
 camD=damp(camD,Math.min(target,Math.max(1.25-.92*zoom-.28*(focus+shoulder)*(1-zoom),limit-.066)),15,dt);
 const narrow=innerWidth/innerHeight<.8;
 camera.position.set(tx+camD*X,ty+camD*Y,tz+camD*Z);
 camera.lookAt(tx,ty,tz);
 camera.fov=(narrow?62:53)-zoom*9+max(0,1.48-camD)*24*(1-zoom);camera.updateProjectionMatrix();
 if(d>7.063&&X<-.001)limit=min(limit,max(.08,(1.12-x)/X));
 if(d>7.063&&Z<-.001)limit=min(limit,max(.12,(8.509-d)/-Z));
 let blocker=0;
 for(let k=.24;k<camD;k+=.031){
  let cx=tx+X*k,cd=-tz-Z*k,cy=ty+Y*k;
  if((cx<1.014&&cd>.512&&cd<1.12&&cy<2.31)||(cx>2.49&&cd>=6.906&&cd<7.105)||(cx<1.101&&cd>=7.045)||(cx>2.691&&cd>7.275&&cd<8.135&&cy>1.249)||(cx>2.465&&cd<1.135&&cy<2.49)||(cx<.62&&cd<1.12&&cy<2.49)||
    (cx>2.761&&cd>1.27&&cd<5.13&&cy>1.227)||
    (cx>2.53&&cd>5.13&&cd<5.459&&cy<1.83)||
    (cx<1.044&&cd>1.138&&cd<5.12&&x>1.08&&cy<2.74)||
    (cx<1.12&&cx>.938&&cd>5.126&&cd<6.93&&cd<6.073)||
    (abs(cd-3.154)<.06&&cx<.994&&cy>1.45)){
     blocker=camD-k+.065;break
  }
 }
 cut.value=max(.01,min(camD-.125,max(blocker,camD-limit+.148)));
 if(d<.46&&Z>.08)cut.value=max(cut.value,camD-.112);if(d>7.048&&Z<-.05)cut.value=max(cut.value,camD-.48);if(d>7.12&&Z>.02){let gate=(d-7.081)/Z;let lateral=abs(x+gate*X-2.13);if(gate<camD && lateral>.168)cut.value=max(cut.value,min(camD-.255,camD-gate+.038));}fr.value=camD;
 let zone=d>7.058?'阳台':d>5.1?(x<1.09?'独卫':'洗漱区'):y>1.5&&x<1.13?'上铺':y>.74&&x>2.35?'桌面':d<1.15?'门口':d>4.25?'窗边':abs(d-3.15)<.42?'床梯':'过道';
 if(zone!==lastZone){$('zone').textContent=zone;lastZone=zone}
 if(first){
  const p=V(x,y+.915*HEIGHT,-d);
  camera.position.copy(p);
  camera.lookAt(p.add(V(-sin(yaw)*cos(pitch),-sin(pitch),-cos(yaw)*cos(pitch))));
  camera.fov=narrow?78:68;camera.updateProjectionMatrix();cut.value=.017;fr.value=.01;
 }
 camera.updateMatrixWorld();actions.display(dt);cvp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(cvp);
 doors(dt);refreshMirrors();for(const a of sectors)a.obj.visible=frustum.intersectsBox(a.box);
 hero.model.visible=!first;gl.render(scene,camera);hero.model.visible=true;
}
function resize(){gl.setPixelRatio(min(devicePixelRatio,touch?1.18:1.58,1760/innerWidth,1230/innerHeight));gl.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);window.addEventListener('orientationchange',()=>{stopInput();setTimeout(resize,300)});resize();
let last=0;function loop(ms){
 if(paused){requestAnimationFrame(loop);return}let dt=last?clamp((ms-last)/1000,0,.083):0;last=ms;let n=max(1,Math.ceil(dt*120));for(let i=0;i<n;i++)step(dt/n);draw(dt);requestAnimationFrame(loop)
}
async function main(){
 await build();await Promise.all(loading);Object.values(assets).forEach(u=>URL.revokeObjectURL(u));step(0);draw(0);$('loader').remove();if(touch)tip('左手移动 · 滑动转向 · 连按两次跳得更高');
 else if(canLock)tip('点击画面锁定鼠标 · Esc 释放');
 window.diag=()=>({locked:locked(),armed:actions.armed,lift:actions.lift,height:HEIGHT,radius,skill:actions.id,shots:actions.shots,skillTime:actions.time,impact,x,d,y,heading,yaw,slide,first,ground,vy,jumps,zoom,draw:gl.info.render,angle:pitch,day:sun,camD});

 requestAnimationFrame(loop)
}
main().catch(fail)
