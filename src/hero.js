import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const {sin,cos,PI,abs,exp,sqrt,max,min,pow}=Math, V=(...p)=>new T.Vector3(...p),tau=2*PI;
export function player(map) {
 const model=new T.Group();model.name='QJW_01';
 const mat=(color,props)=>new T.MeshStandardMaterial({color,roughness:.81,side:T.DoubleSide,...props});
 const face=mat(0xffffff,{map:map('skin.jpg'),roughness:1});
 const clothes=mat(0x24292f),cuff=mat(0x191e24),coal=mat(0x10151b),denim=mat(0x7e807d),seam=mat(0x727374),skin=mat(0xb57d68),ear=mat(0xc88b72),shoe=mat(0xc5bfb1),sole=mat(0x6c6b69),shirt=mat(0xffffff,{map:map('jersey.jpg')});
 const hair=[0x231e1d,0x302929,0x382f2c,0x423730,0x524038].map(c=>mat(c,{roughness:.69}));
 let serial=0,rng=147;function random(){rng=rng*16807%2147483647;return rng/2147483647}
 function joint(p,n,x=0,y=0,z=0){let o=new T.Group();o.name=n;o.position.set(x,y,z);p.add(o);return o}
 function put(p,g,m,n){let o=new T.Mesh(g,m);o.name=n||'detail_'+serial++;p.add(o);return o}
 function egg(p,m,x,y,z,w,h,d,n){const g=new T.SphereGeometry(1,24,18);g.scale(w,h,d);g.translate(x,y,z);return put(p,g,m,n)}
 function line(p,m,a,r){return put(p,new T.TubeGeometry(new T.CatmullRomCurve3(a.map(x=>V(...x))),16,r,7,false),m)}
 function grid(p,m,name,nu,nv,fn,wrap=true){
  let P=[],U=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   let u=i/nu,v=j/nv,[x,y,z,s=u,t=v]=fn(u,v);P.push(x,y,z);U.push(s,t);
   let a=j*(nu+1)+i,b=a+nu+1;if(i<nu&&j<nv)ix.push(a,a+1,b,b,a+1,b+1)
  }
  let g=new T.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();
  if(wrap){let N=g.attributes.normal;for(let j=0;j<=nv;j++){let i=j*(nu+1),k=i+nu,s=V().fromBufferAttribute(N,i).add(V().fromBufferAttribute(N,k)).normalize();N.setXYZ(i,s.x,s.y,s.z);N.setXYZ(k,s.x,s.y,s.z)}}
  return put(p,g,m,name)
 }
 function loft(p,m,n,rows,amp=.002,phase=1,uv=false){
  return grid(p,m,n,44,rows.length-1,(u,v)=>{
   let [y,w,d,z=0,x=0]=rows[Math.round(v*(rows.length-1))],a=tau*(u-.5),f=amp*sin(PI*v)*(sin(7*a+v*4+phase)+.45*sin(12*a-v*8)+.4*sin(4*a+20*v));
   return [x+(w+f)*sin(a),y+.66*f,z+(d+f)*cos(a),uv?.5+.495*Math.min(1,max(-1,a/1.13)):u,uv?(y+.068)/.292:v]
  })
 }
 const root=joint(model,'body',0,.43),upper=joint(root,'spine'),h=joint(upper,'head',0,.392,.003);
 model.scale.setScalar(1);
 upper.scale.set(.90,1.254,.889);
 h.position.set(.0004,.331,.003);
 h.scale.set(.587/.90,.563/1.254,.567/.889);
 const rows=[[105,4,-20,-10],[160,142,122,-183],[240,195,179,-226],[310,210,198,-242],[395,215,205,-240],[464,215,200,-236],[510,218,201,-222],[565,216,197,-211],[623,207,197,-183],[683,186,197,-142],[737,162,190,-104],[785,132,181,-58],[822,96,166,5],[839,67,152,43],[851,30,133,75],[854,1,110,110]];
 function cross(py){let i=1;while(rows[i][0]<py&&i<rows.length-1)i++;const a=rows[i-1],b=rows[i],t=(py-a[0])/(b[0]-a[0]);return a.map((e,j)=>e+(b[j]-e)*t)}
 const k=.000391,yy=p=>(532-p)*.000366,gauss=(x,y,s,t)=>exp(-(x*x/(s*s)+y*y/(t*t)));
 const portrait=grid(h,face,'portrait',198,186,(u,v)=>{
  let py=854-v*749,a=(u-.5)*tau,[_,w,f,b]=cross(py),x=sin(a)*w,z=(f+b)*.5+cos(a)*(f-b)*.5;
  let X=abs(x),A=abs(a);
  let delta=26*gauss(x,py-522,32,96)+41*gauss(x,py-577,39,34)+19*gauss(X-49,py-593,22,22)-10*gauss(x,py-621,43,12)
    -11*gauss(X-103,py-465,52,30)+12*gauss(X-95,py-413,83,25)+11*gauss(X-126,py-550,55,47)
    +10*gauss(x,py-676,81,20)+11*gauss(x,py-706,74,16)-5*gauss(x,py-691,70,5)+11*gauss(x,py-778,70,46);
  z+=delta*max(0,cos(a));
  let sx=342+x+(py<620?2:1),sy=py;
  if(A>1.23){let t=min(1,(A-1.23)/.56);t=t*t*(3-2*t);sx=(1-t)*sx+t*(342+Math.sign(x)*168);sy=(1-t)*sy+t*617}
  z+=max(0,cos(a))*(7.5*gauss(X-105,py-468,38,14)-4*gauss(x,py-625,22,18)+4*gauss(X-67,py-674,24,18));
  return [x*k,yy(py),z*.000426,(sx-104)/476,1-(sy-112)/748]
 });

 for(let s of [-1,1]){
  egg(h,ear,s*.083,-.003,-.002,.016,.028,.016,'ear');
  egg(h,mat(0x9a594e),s*.094,.004,.002,.005,.017,.009);
  line(h,ear,[[.094*s,-.008,.01],[.098*s,.011,.008],[.094*s,.021,.002],[.094*s,.007,-.01]],.0026);
 }
 // The closed-lid shape compresses the iris region and draws the brow-side skin downward.
 const meshFace=portrait.geometry,base=meshFace.attributes.position,closed=base.clone();
 for(let i=0;i<base.count;i++){
  const px=base.getX(i)/k,py=532-base.getY(i)/.000366;
  if(base.getZ(i)<.035)continue;
  const dx=abs(px)-(px<0?106:104),c=(px<0?466:471)+dx*.033;
  const fall=exp(-pow(abs(dx)/52,4)),dy=py-c,scale=abs(dy)<16?1:max(0,1-(abs(dy)-16)/(dy<0?38:26));
  const q=fall*scale;
  closed.setY(i,base.getY(i)+q*(max(-16,min(16,dy))*.993-7)*.000366);
  closed.setZ(i,base.getZ(i)-q*.0009);
 }
 closed.name='Blink';meshFace.morphAttributes.position=[closed];portrait.updateMorphTargets();
 // voluminous crown and directionally swept tapered locks
 function cap(a,t){
  const q=abs(a),end=1.14+.64*Math.min(1,q/1.41)+.49*Math.max(0,(q-1.35)/1.8)-.18*exp(-((a+.18)**2)/.058);
  let phi=end*t,f=1+.017*sin(13*a+4*t)+.012*sin(19*a-8*t);
  return [.102*sin(phi)*sin(a)*f,.036+.126*cos(phi)*f,-.009+.114*sin(phi)*cos(a)*f]
 }
 grid(h,hair[0],'hair',84,35,(u,v)=>cap((u-.5)*tau,1-v));
 function lock(path,w,d,m,tw=0){
  let curve=new T.CatmullRomCurve3(path.map(a=>V(...a))),v=[],uv=[],idx=[],last;
  for(let j=0;j<=14;j++){
   let t=j/14,p=curve.getPoint(t),a=curve.getTangent(t),N=p.clone().sub(V(0,.026,-.014)).normalize(),B=N.clone().cross(a).normalize();if(last&&B.dot(last)<0)B.multiplyScalar(-1);last=B;
   N=a.clone().cross(B).normalize();let r=pow(max(.002,sin(PI*(.061+.938*t))),.61)*(1.11-.32*t);
   for(let l=0;l<8;l++){
    let angle=tau*l/8+tw*t,b=p.clone().addScaledVector(B,r*w*cos(angle)).addScaledVector(N,r*d*sin(angle));v.push(...b.toArray());uv.push(t,l/8);
    let g=j*8+l,Q=j*8+(l+1)%8;if(j<14)idx.push(g,Q,g+8,g+8,Q,Q+8)
   }
  }
  let g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g
 }
 function crown(obj){
  let p=obj.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   let q=Math.min(1,max(0,(y-.015)/.135));
   let arch=q*(.008-.026*(x/.105)**2-.011*((z+.005)/.116)**2+.0016*sin(89*x+21*z)+.0021*sin(x*135+z*92))-.0061*q*q*exp(-((x+.021)**2)/.00025)+.004*sin(44*x)*q;
   arch-=.017*q*exp(-pow((x-.013)/.036,2))*Math.max(0.,1.-abs(z-.053)*9);
   arch+=.009*q*exp(-pow((x+.052)/.027,2));
   p.setXYZ(i,x*(.989-.032*q),y+arch,z*(1-.022*q))
  }
  obj.geometry.computeVertexNormals();
 }
 const bundles=hair.map(()=>[]);
 for(let i=0;i<132;i++){
  let a=(i/132-.5)*tau,s=a>-.15?1:-1,offset=(random()-.5)*.1,lt=.95+random()*.16;
  let pts=[.05,.28,.58,.85,lt].map((t,j)=>cap(a+offset+.34*s*(t-.66),t));
  bundles[i%4].push(lock(pts,.0041+random()*.0051,.0015+random()*.0026,hair[0],.22))
 }
 for(let s of [-1,1])for(let i=0;i<51;i++){
  let f=i/51,r=random(),endX=-.018+s*(.027+f*(s>0?.098:.069)),endY=.054+.024*r-.064*f**3+.014*sin(i*.46)+.012*(s<0?1:0);
  let pts=[[-.017+s*.009*r,.139,.013],[-.017+s*(.016+.04*f),.142+.013*r,.054-.02*f],[endX*.47-.011,.115+.008*r,.094-.03*f*f],[endX-.021*s,.079+.02*r,.104-.051*f**3],[endX,endY,.096-.069*f**3]];
  bundles[i%4].push(lock(pts,.0015+r*.0023,.0012+r*.0019,hair[1],.28));
  if(i%3===1)bundles[4].push(lock(pts.map(([x,y,z])=>[x+.001,y+.003,z+.004]),.0009,.0012,hair[4]))
 }
 for(let i=0;i<183;i++){
  let r=random(),s=i%2?1:-1,f=random(),t=-.018+.013*r;
  let p=[[t,.14,.021],[t+s*(.02+.048*f),.153+.008*r,.054-.021*f],[t+s*(.042+.041*f),.119-.007*r,.097-.038*f*f],[t+s*(.055+.052*f),.088+.014*r-.026*f,.107-.061*f*f],[t+s*(.088+.027*f),.045+.026*r-.038*f,.071-.05*f*f]];
  bundles[1+i%4].push(lock(p,.00029+r*.00084,.00054,hair[1]));
 }
 for(let i=0;i<94;i++){
  const z=random(),j=random(),x=-.034+.014*z,w=.026+.073*j;
  const p=[[x,.145,.019],[x+.012,.151+.008*z,.048],[-.012+.4*w,.13+.014*z,.079],[.006+.49*w,.095+.017*z,.104-.033*j],[.009+w*.67,.072+.026*z-.035*j,.101-.02*j],[.019+w*.71,.046+.027*z-.016*j,.094-.039*j]];
  bundles[i%5].push(lock(p,.00042+.00164*z,.00074+.00087*j,hair[1],.18));
 }
 for(let i=0;i<168;i++){
  let a=random()*tau-PI,s=a>-.19?1:-1,t=random(),w=.00023+.0004*random();
  let path=[.06,.33,.5,.74,.94,.98+.149*t].map((v,j)=>{
   let q=cap(a+s*(.53+.05*sin(i))*(v-.63),v);
   return [q[0]*1.053+.0025*sin(i+v*5),q[1]*1.046+sin(v*PI)*.006*t,q[2]*1.067+.004*t];
  });
  bundles[i%5].push(lock(path,w,w*.7,hair[3]));
 }
 for(let i=0;i<16;i++){
  const s=i%4?1:-1,r=random();
  bundles[i%4].push(lock([[-.022,.15,.031],[-.008,.13,.082],[.013*s-.019,.093,.111],[.041*s*r-.02,.063,.108],[.072*s*r-.021,.047-.015*r,.091]],.00031+r*.00037,.00033,hair[1]));
 }
 bundles.forEach((gs,i)=>put(h,mergeGeometries(gs),hair[i],'locks_'+i));
 const neckTone=face.clone();neckTone.vertexColors=true;
 const neckRGB=[];
 let neck=grid(upper,neckTone,'neck',56,22,(u,v)=>{
  let a=tau*(u-.5),t=sin(a),z=cos(a),y=.237+.108*v;
  let w=.035+.017*pow(1-v,4)+.003*v*v+.002*cos(3*a)*sin(PI*v);
  let f=.73-.24*cos(a)*exp(-pow((v-.58)/.23,2))+.105*sin(2*a)-.153*pow(1-v,3);
  neckRGB.push(f*1.18,f,f*.932);
  return [w*t,y,-.005+(.037+.014*(1-v)**3+.003*v)*z,.502+t*.121,.116+.025*sin(a*3+v*4)]
 });
 neck.geometry.setAttribute('color',new T.Float32BufferAttribute(neckRGB,3));
 loft(upper,shirt,'hoodie',[[-.071,.108,.068],[-.066,.122,.084],[-.055,.136,.098],[-.041,.135,.099],[-.014,.13,.095],[.018,.122,.089],[.052,.115,.087],[.09,.113,.083],[.129,.121,.085],[.168,.127,.084],[.19,.129,.079],[.215,.115,.068],[.233,.077,.047],[.237,.012,.012]],.0028,1,true);
 loft(upper,cuff,'hem',[[-.068,.127,.091],[-.061,.132,.095],[-.047,.135,.097]],.001);
 egg(upper,clothes,0,.198,-.069,.094,.079,.059,'hood');
 for(let obj of h.children)if(obj.name.startsWith('locks_')||obj.name==='hair')crown(obj);
 egg(upper,coal,0,.244,0,.065,.025,.067,'collar');
 const hoodPts=[[-.001,.195,.091],[-.076,.235,.058],[-.094,.255,-.009],[-.069,.264,-.078],[0,.263,-.101],[.069,.264,-.078],[.094,.255,-.009],[.076,.235,.058],[.001,.195,.091]];
 line(upper,clothes,hoodPts,.0215);line(upper,cuff,hoodPts.map(([x,y,z])=>[x*.91,y+.014,z*.92]),.006);
 for(let s of [-1,1]){
  line(upper,cuff,[[.013*s,.205,.093],[.017*s,.168,.091],[.015*s,.123,.09],[.021*s,.099,.087]],.0019);
  line(upper,cuff,[[.054*s,.041,.078],[.072*s,.008,.071],[.085*s,-.017,.063]],.0021)
 }
 const thread=mat(0x33373a),stitch=mat(0xa3a1a0),eyelet=mat(0x5f6261,{metalness:.62}),cord=mat(0x272b2c);
 line(upper,thread,[[-.06,.043,.077],[-.029,.042,.085],[0,.043,.09],[.029,.042,.085],[.06,.043,.077]],.00168);
 for(let s of [-1,1]){
  egg(upper,eyelet,s*.013,.205,.094,.0048,.0048,.0022);
  line(upper,cord,[[s*.013,.205,.102],[s*.016,.164,.098],[s*.014,.113,.098],[s*.02,.087+.008*s,.095]],.0025);
  egg(upper,eyelet,.02*s,.084+.008*s,.093,.0025,.0064,.0025);
  line(upper,cuff,[[.075*s,.221,.04],[.114*s,.203,.047],[.125*s,.19,.018],[.122*s,.187,-.04]],.0023);
 }
 loft(root,denim,'waist',[[-.092,.037,.044],[-.081,.067,.051],[-.065,.094,.053],[-.043,.099,.059],[-.012,.098,.057],[.001,.093,.056]],.0016);
 const limbs=[];
 for(let s of [-1,1]){
  let arm=joint(upper,'shoulder_'+s,s*.123,.18);let hand=joint(arm,'elbow_'+s,0,-.135);
  loft(arm,clothes,'sleeve',[[-.164,.027,.028],[-.151,.044,.046],[-.119,.045,.047],[-.078,.047,.055],[-.028,.051,.057],[.003,.045,.049],[.026,.033,.036],[.036,.003,.002]],.0027,3*s);
  loft(hand,clothes,'lowerSleeve',[[-.135,.031,.032],[-.124,.039,.042],[-.115,.043,.046],[-.098,.04,.044],[-.07,.042,.044],[-.036,.043,.048],[0,.044,.048],[.023,.036,.039]],.003);
  loft(hand,cuff,'ribbing',[[-.15,.032,.032],[-.12,.037,.04]],.0009);
  egg(hand,ear,0,-.161,.002,.022,.032,.025,'hand');
  for(let j=0;j<4;j++)egg(hand,ear,.004*s,-.18+abs(j-1.5)*.003,(j-1.5)*.0104,.013,.018,.0062);
  egg(hand,ear,-.014*s,-.169,.018,.012,.018,.011);
  let leg=joint(root,'hip_'+s,s*.052,-.028),shin=joint(leg,'knee_'+s,0,-.179),foot=joint(shin,'ankle_'+s,0,-.168);
  loft(leg,denim,'jeans',[[-.205,.047,.047],[-.178,.046,.052],[-.150,.048,.057],[-.119,.05,.058],[-.084,.053,.063],[-.036,.057,.061],[.015,.05,.058],[.04,.036,.047]],.0028,s*2);
  loft(shin,denim,'denim',[[-.185,.055,.061],[-.173,.062,.067],[-.16,.057,.068],[-.143,.053,.055],[-.106,.05,.051],[-.07,.048,.051],[-.04,.046,.054],[-.025,.051,.056],[-.009,.048,.055],[.009,.046,.052],[.021,.042,.045]],.0033,s*2);
  line(shin,seam,[[.047*s,.001,0],[.047*s,-.049,.006],[.05*s,-.11,0],[.059*s,-.164,0]],.0014);
  loft(foot,sole,'outsole',[[-.06,.001,.001,.031],[-.059,.045,.094,.031],[-.051,.053,.104,.029],[-.037,.054,.103,.031],[-.032,.051,.097,.032]],.0004);
  loft(foot,shoe,'slippers',[[-.037,.053,.1,.033],[-.026,.052,.098,.032],[-.001,.048,.09,.029],[.011,.041,.065,.012],[.014,.002,.002]],.001);
  line(foot,seam,[[.05*s,-.018,.05],[.041*s,.001,.059],[.019*s,.008,.061]],.006);
  for(let j=-1;j<=1;j+=2){
   line(foot,sole,[[.048*j,-.033,.076],[.041*j,-.031,.099],[.02*j,-.027,.127],[0,-.027,.132]],.0017);
   line(shin,stitch,[[.041*j,-.159,.048],[.03*j,-.167,.06],[0,-.172,.067]],.0011)
  }
  for(let j=0;j<6;j++){
   let x=.023+.002*j;
   line(foot,seam,[[s*x,.003,.089-j*.003],[s*(x+.009),.005,.073-j*.003],[s*(x+.009),.006,.065-j*.003]],.00135)
  }
  arm.scale.set(.927,.951,.95);
  leg.scale.set(.893,1.151,.911);
  foot.scale.set(.91,.812,.83);
  limbs.push({s,arm,hand,leg,shin,foot})
 }

 // Knit two sections into a single garment surface with gradual flex across the joint.
 const bodyKnits=['hoodie','hem','hood'];
 for(const m of [...upper.children,...root.children]){
  if(!m.isMesh||!bodyKnits.includes(m.name))continue;
  const p=m.geometry.attributes.position,cols=[];
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=exp(-pow((y-.008)/.082,2));
   let fold=k*(.0039*sin(74*x+31*y+2*sin(17*y))+.002*sin(116*x-67*y))+ .002*cos(53*x+51*z+9*y);
   let shade=(.987+.028*cos(91*y+7*z))*(1+fold*27);
   cols.push(shade,shade,shade);
   p.setXYZ(i,x*(1.023+fold*2),y+fold*.77+.003*sin(8*x)*cos(36*y),z+fold);
  }
  m.material=m.material.clone();m.material.vertexColors=true;
  m.geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3));m.geometry.computeVertexNormals()
 }
 // Pin the hem to the hips, fading to the chest rotation above the waist.
 // This keeps the back of the jeans inside the hoodie during the shoulder turn.
 const hemMeshes=['hoodie','hem'].map(name=>{
  const g=upper.getObjectByName(name).geometry;
  const pos=g.attributes.position;
  return {g,pos,rest:pos.clone()};
 });
 const undo=new T.Matrix4(),lap=V(),rib=V();
 function settleHem(){
  upper.updateMatrix();undo.copy(upper.matrix).invert();
  for(const {g,pos,rest} of hemMeshes){
   for(let i=0;i<rest.count;i++){
    rib.fromBufferAttribute(rest,i);
    if(rib.y>.086)continue;
    const pin=1-T.MathUtils.smoothstep(rib.y,-.032,.086);
    lap.copy(rib).multiply(upper.scale).applyMatrix4(undo);
    rib.lerp(lap,pin);
    pos.setXYZ(i,rib.x,rib.y,rib.z);
   }
   pos.needsUpdate=true;g.computeVertexNormals();
  }
 }
 const bendables=[];
 function clothTube(parent,material,name,s,rows,pivot,span,sign,ref){
  const m=material.clone();m.vertexColors=true;
  const rgb=[],segments=rows.length*3,nu=40;
  function shape(u,t){
   let j=t*(rows.length-1),l=min(rows.length-2,Math.floor(j)),k=j-l;
   let [y,rx,rz,z=0]=rows[l].map((q,i)=>q*(1-k)+rows[l+1][i]*k);
   const a=tau*(u-.5),denim=sign>0,st=sin(a),ct=cos(a),hf=denim?.91:.73;
   const nip=exp(-pow((y-pivot)/.046,2)),ankle=exp(-pow((t-.87)/.145,2));
   const ridge=(.0009+.0022*nip+.0023*ankle)*sin(y*185+3.3*st+cos(3*a+2*t)+s);
   const noise=.0014*sin(8*a+2*cos(9*t+s))+.00077*sin(19*a+6*t*s);
   const pleat=ridge+noise,fade=.946+.047*Math.sin(12*a+6*t)+.11*sin(3*a-y*17+s)*cos(23*t+cos(a*2))+.047*sin(29*a+y*54);
   const shade=fade*(1-.135*ankle-.12*max(0,ct)*nip+.35*ridge/.005);
   rgb.push(shade,shade,shade);
   return [(rx+pleat)*st,y+.0026*sin(t*19+2*a)+.005*st*ankle,z+(rz+pleat)*ct];
  }
  let piece=grid(parent,m,name,nu,segments,shape);
  const g=piece.geometry,P=g.attributes.position;
  for(let i=0;i<g.index.count;i+=3){let j=g.index.array[i];g.index.array[i]=g.index.array[i+1];g.index.array[i+1]=j}
  g.computeVertexNormals();
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.morphAttributes.position=[];g.morphAttributes.normal=[];
  for(let j=1;j<=(sign<0?8:5);j++){
   const geom=new T.BufferGeometry(),moved=P.clone();geom.setAttribute('position',moved);geom.setIndex(g.index);
   for(let i=0;i<P.count;i++){
    const y=P.getY(i)-pivot,z=P.getZ(i);
    let f=min(1,max(0,.5-.5*y/span));f=f*f*(3-2*f);let phi=f*sign*j*.32;
    moved.setY(i,pivot+y*cos(phi)-z*sin(phi));moved.setZ(i,y*sin(phi)+z*cos(phi))
   }
   geom.computeVertexNormals();moved.name='Bend_'+j;
   g.morphAttributes.position.push(moved);g.morphAttributes.normal.push(geom.attributes.normal);
  }
  piece.updateMorphTargets();
  bendables.push({piece,ref,sign});
 }
 function animateCloth(){
  for(const {piece,ref,sign} of bendables){
   const f=Math.min(piece.morphTargetInfluences.length,max(0,ref.rotation.x*sign/.32));
   for(let j=0;j<piece.morphTargetInfluences.length;j++)piece.morphTargetInfluences[j]=max(0,1-abs(f-(1+j)));
  }
 }
 for(const {s,arm,hand,leg,shin,foot} of limbs){
  for(let obj of [leg,shin,arm,hand]){
   for(let child of [...obj.children]){
    if(!child.isMesh)continue;
    if(['jeans','denim','lowerSleeve','sleeve'].includes(child.name)||obj===shin)child.removeFromParent();
   }
  }
  clothTube(leg,denim,'trousers_'+s,s,[
    [.032,.038,.034,0],[.018,.043,.046,0],[-.011,.049,.048,0],[-.046,.052,.052,0],
    [-.08,.055,.059,0],[-.123,.052,.054,0],[-.149,.05,.05,.002],[-.166,.047,.051,.005],[-.18,.046,.052,.003],
    [-.193,.048,.048,.001],[-.209,.046,.05,-.002],[-.248,.047,.053,-.002],[-.273,.049,.053,0],[-.301,.051,.054,.002],
    [-.319,.053,.058,.003],[-.328,.052,.053,.003],[-.344,.056,.058,.008],[-.351,.053,.059,.009],[-.355,.05,.055,.009]],-.179,.058,1,shin);
  clothTube(arm,clothes,'armKnit_'+s,s,[
    [.042,.003,.003,0],[.039,.019,.019,0],[.029,.033,.034,0],[.014,.044,.047,0],[-.006,.048,.052,0],
    [-.028,.05,.053,0],[-.073,.047,.052,0],[-.119,.044,.048,0],[-.139,.044,.046,-.002],[-.151,.042,.044,-.002],[-.167,.042,.044,0],[-.195,.041,.043,0],[-.219,.04,.041,0],[-.238,.04,.041,0],[-.247,.041,.041,0],[-.253,.039,.041,0],[-.264,.035,.035,0],[-.27,.032,.034,0]],-.135,.046,-1,hand);
  foot.getObjectByName('outsole').geometry.computeBoundingBox();
 }
 const down=V(),toRoot=new T.Matrix4(),shoemat=new T.Matrix4();
 function contactFloor(){
  root.updateWorldMatrix(true,true);
  toRoot.copy(model.matrixWorld).invert();
  let height=1;
  for(const {foot} of limbs){
   const attr=foot.getObjectByName('outsole').geometry.attributes.position;
   shoemat.multiplyMatrices(toRoot,foot.matrixWorld);
   for(let i=0;i<attr.count;i++)height=min(height,down.fromBufferAttribute(attr,i).applyMatrix4(shoemat).y)
  }
  root.position.y-=height;
 }

 let phase=0;
 function pose(t,spd,air,vy,impact,dt=0,gesture=null){
  phase+=spd*9.55*dt;
  const wave=sin(phase),sk=abs(wave),rise=air*T.MathUtils.smoothstep(vy,-4.2,4.2),fall=air-rise;
  const idle=(1-spd)*(1-air),sway=sin(t*1.52),breath=sin(t*2.62);
  const blink=t%7.63;
  portrait.morphTargetInfluences[0]=max(...[2.33,5.68,6.045].map(c=>exp(-pow((blink-c)/.069,2))));
  root.position.y=.483-.025*sk*spd-.041*impact+.006*air;
  root.position.x=.009*cos(phase)*spd+.003*sway*idle;
  root.rotation.y=.083*wave*spd;
  upper.rotation.x=spd*.112+rise*.087+fall*.167+.175*impact;
  upper.rotation.z=-.033*cos(phase)*spd+.012*sway*idle;
  upper.rotation.y=-.19*wave*spd;
  upper.position.y=.0028*breath;
  h.rotation.x=-upper.rotation.x*.72+.014*breath-.015-.063*rise+.106*fall;
  h.rotation.y=.047*sway*idle+wave*spd*.12;
  h.rotation.z=-upper.rotation.z*.65+idle*.014*cos(t*1.27);
  for(const {s,arm,hand,leg,shin,foot} of limbs){
   let w=s*wave*spd,sw=max(0,s*cos(phase))*spd;
   arm.rotation.y=0;
   arm.rotation.z=s*(.268+.034*sk+.014*idle*breath+.57*rise+(.79+.085*s)*fall+.12*impact);
   arm.rotation.x=.508*w+s*.68*rise+(.31*s-.20)*fall-.15*impact;
   hand.rotation.x=-.151-.17*spd-.19*max(0,-w)-.59*rise-.31*fall;
   leg.rotation.z=s*(.071+.037*air);
   leg.rotation.x=-.605*w-.43*sw-rise*(s>0?1.01:.29)-fall*(s>0?.36:.14)-impact*.48;
   shin.rotation.x=.049+sw*.94+rise*(s>0?.72:1.23)+fall*(s>0?.36:.64)+impact*.94;
   foot.rotation.y=0;
   foot.rotation.x=-.05+.48*w-.29*sw+.21*rise+.08*fall-.45*impact;
  }
  if(gesture)gesture(t,spd,air,rise,fall,impact,wave);
  settleHem();animateCloth();contactFloor();
 }
 pose(0,0,0,0,0);model.updateMatrixWorld(true);
 const topPoint=V();let highest=0;
 h.traverse(o=>{if(o.isMesh){
  const p=o.geometry.attributes.position;
  for(let i=0;i<p.count;i++)highest=max(highest,topPoint.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).y);
 }});
 model.scale.setScalar(1/highest);
 return {model,pose,root,h,limbs,bendables}
}
