import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const {PI,sin,cos,abs,exp,min,max}=Math;
const V=(...args)=>new T.Vector3(...args);
const clamp=T.MathUtils.clamp, smooth=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
const ink=0x141c28, brass=0xecad55, metal=0x5b6874, pale=0xe6dfc8;
const solid=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.47,...extra});
const bright=color=>new T.MeshBasicMaterial({color});
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function mesh(p,g,m,...at){return add(p,new T.Mesh(g,m.isMaterial?m:solid(m)),...at)}
function box(p,m,x,y,z,w,h,d,r=0){
 return mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z);
}
function tube(p,m,y,r,l,r2=r){return mesh(p,new T.CylinderGeometry(r,r2,l,24),m,0,y,0)}
function lamp(p,color,amount,distance){return add(p,new T.PointLight(color,amount,distance,1.65))}
function consolePhone(p){
 const shell=solid(0x51616d,{metalness:.3});
 box(p,shell,0,0,0,.169,.084,.011,.005);
 box(p,0x142d33,0,0,.004,.163,.079,.006,.003);
 box(p,0x0b121b,.054,.009,.009,.037,.048,.008,.004);
 for(const [x,y] of [[.061,.02],[.05,-.001]]){
  const ring=add(p,new T.Group(),x,y,.013);ring.rotation.x=PI/2;
  tube(ring,metal,0,.009,.003);tube(ring,0x102334,.002,.007,.003);
  tube(ring,0x5a8099,.004,.0035,.001);
 }
 box(p,bright(0x79ddce),-.079,.04,-.001,.021,.003,.003);
 const screen=document.createElement('canvas');screen.width=320;screen.height=144;
 const c=screen.getContext('2d'),tex=new T.CanvasTexture(screen);tex.colorSpace=T.SRGBColorSpace;
 tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
 const lcd=mesh(p,new T.PlaneGeometry(.159,.074),new T.MeshBasicMaterial({map:tex}),0,0,-.0063);
 lcd.rotation.y=PI;
 let previous=-1;
 return t=>{
  const frame=Math.floor(t*24);if(frame===previous)return;previous=frame;
  c.fillStyle='#11304c';c.fillRect(0,0,320,144);
  c.fillStyle='#56aac5';for(let i=0;i<22;i++)c.fillRect((332+i*89-frame*2%332)%332,i*41%91,4,4);
  for(let i=0;i<14;i++){
   const x=332-(i*26+frame*2)%364;c.fillStyle='#285271';c.fillRect(x,63+25*sin(i*5),23,91);
  }
  c.fillStyle='#18cda0';c.fillRect(0,121,320,23);
  c.fillStyle='#fff2ca';for(let i=0;i<12;i++)c.fillRect((332+i*31-frame*5%332)%332,122,22,4);
  const k=t%1.6/1.6,py=97-58*sin(k*PI);
  c.fillStyle='#fa9259';c.fillRect(320-460*k,101,18,20);c.fillStyle='#ffd662';c.fillRect(84,py,22,22);
  c.fillStyle='#162731';c.fillRect(99,py+5,4,6);c.fillStyle='white';c.font='bold 20px monospace';c.fillText(String(Math.floor(t*12)).padStart(5,'0'),239,24);tex.needsUpdate=true;
 }
}
function cigarette(p){
 tube(p,0xe6ab6e,.011,.0049,.022);tube(p,pale,.053,.00465,.062);
 tube(p,0xbdb4a4,.084,.00484,.005);
 return tube(p,bright(0xff7333),.081,.0052,.006)
}
function drink(p){
 const amber=solid(0x804109,{roughness:.16,metalness:.12});
 const pts=[[0,-.227],[.031,-.227],[.035,-.221],[.035,-.086],[.032,-.077],[.019,-.062],[.014,-.046],[.012,-.013],[.015,-.011],[.015,-.004],[.012,0],[.009,-.002],[.009,-.028]];
 mesh(p,new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),32),amber);
 tube(p,brass,-.028,.0146,.029,.015);
 tube(p,0xf3e6be,-.146,.0357,.083);
 for(const y of [-.184,-.11])tube(p,0x225e50,y,.036,.006);
 const cv=document.createElement('canvas');cv.width=256;cv.height=128;
 const c=cv.getContext('2d');c.fillStyle='#e6d5a7';c.fillRect(0,0,256,128);
 c.fillStyle='#164c3c';c.fillRect(0,10,256,108);c.fillStyle='#f9e9ba';c.font='bold 36px serif';c.textAlign='center';
 c.fillText('麦 啤',64,67);c.fillText('麦 啤',192,67);c.font='16px serif';c.fillText('LAGER',64,90);c.fillText('LAGER',192,90);
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
 const label=mesh(p,new T.CylinderGeometry(.0362,.0362,.064,40,1,true),solid(0xffffff,{map:tex}),0,-.145,0);
 label.rotation.y=-PI*.5;
 // Curl fingertips around the side opposite the palm.
 const skin=solid(0xc88b72);
 for(let j=0;j<4;j++){
  const finger=mesh(p,new T.SphereGeometry(1,12,9),skin,-.024,-.086-.013*j,.026);
  finger.scale.set(.023-.001*j,.007,.009);finger.rotation.y=-.75;
 }
}
function sidearm(p){
 const frame=solid(0x263643,{roughness:.31,metalness:.34});
 const slide=add(p,new T.Group());
 p.userData.slide=slide;
 // Keep a clear silhouette from the side, with a warm inlay and dark grip.
 box(p,0x12191e,0,-.037,-.008,.039,.014,.054,.004);
 box(p,0x252f33,0,.035,.073,.036,.018,.141,.004);
 const trim=solid(0xd59347,{roughness:.34,metalness:.36});
 for(const s of [-1,1]){
  box(slide,trim,s*.0208,.058,.079,.002,.005,.093,.001);
  box(p,0x47515a,s*.016,.002,-.003,.005,.058,.037,.002).rotation.x=.19;
 }
 const skin=solid(0xc88b72);
 for(let j=0;j<3;j++){
  const digit=mesh(p,new T.SphereGeometry(1,12,8),skin,.005,.003-.012*j,.024-.002*j);
  digit.scale.set(.019,.0065,.007);digit.rotation.z=-.12;
 }
 box(p,ink,0,.009,0,.034,.098,.049,.007).rotation.x=.19;
 box(slide,frame,0,.054,.058,.041,.045,.186,.006);
 box(slide,0x637683,0,.072,.058,.037,.012,.18,.003);
 box(p,0xe37932,0,.056,.144,.043,.043,.023,.004);
 box(p,ink,0,.024,.047,.01,.038,.009);
 box(p,ink,0,.006,.029,.012,.007,.043);
 box(slide,ink,0,.082,.115,.009,.012,.011);
 box(slide,bright(0x81f3cc),0,.083,.108,.006,.006,.002);
 for(let i=0;i<5;i++)box(slide,ink,0,.052,-.021+.007*i,.042,.027,.003);
 const port=add(p,new T.Group(),0,.055,.156);port.rotation.x=PI/2;
 tube(port,ink,0,.011,.01);tube(port,metal,.005,.006,.001);
 return port;
}

// Two bone IK in spine coordinates. The pole points down and out, keeping
// elbows away from the ribs. The same bend drives the knitted sleeves.
function reach(limb,target,weight){
 const {s,arm,hand}=limb;
 const axis=target.clone().sub(arm.position);
 const r=clamp(axis.length(),.087,.2885),u=.135*.95,l=.171*.95;
 axis.normalize();
 const pole=V(s*.73,-1,-.22);
 pole.addScaledVector(axis,-pole.dot(axis)).normalize();
 const c=clamp((r*r+u*u-l*l)/(2*u*r),-1,1);
 const Y=axis.clone().multiplyScalar(-c).addScaledVector(pole,-Math.sqrt(max(0,1-c*c)));
 const X=V().crossVectors(axis,pole).normalize();
 const Z=V().crossVectors(X,Y);
 const goal=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));
 arm.quaternion.slerp(goal,weight);
 hand.rotation.x+=weight*(-Math.acos(clamp((r*r-u*u-l*l)/(2*u*l),-1,1))-hand.rotation.x);
}
function palm({arm,hand}){
 return V(0,-.171,0).applyQuaternion(hand.quaternion).add(hand.position)
  .multiply(arm.scale).applyQuaternion(arm.quaternion).add(arm.position);
}
function puffTexture(){
 const e=document.createElement('canvas');e.width=e.height=96;const ctx=e.getContext('2d');
 const g=ctx.createRadialGradient(48,48,1,48,48,48);
 g.addColorStop(0,'#ffffffff');g.addColorStop(.42,'#ffffffa0');g.addColorStop(1,'#ffffff00');
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96);return new T.CanvasTexture(e);
}
export function createActions(hero,scene,camera,rects){
 const spine=hero.h.parent;
 const props=Array.from({length:5},()=>{const obj=add(spine,new T.Group());obj.visible=false;return obj});
 const play=consolePhone(props[1]),ember=cigarette(props[2]);drink(props[3]);
 const muzzle=sidearm(props[4]);
 const fps=add(camera,new T.Group());fps.visible=false;scene.add(camera);
 const fpsMuzzle=sidearm(fps);fps.rotation.y=PI;
 const skin=solid(0xc48a70,{roughness:.83});
 function rounded(x,y,z,w,h,d,tilt){
  const part=mesh(fps,new T.SphereGeometry(1,20,14),skin,x,y,z);
  part.scale.set(w,h,d);part.rotation.x=tilt;
 }
 rounded(-.012,-.019,-.014,.029,.04,.038,.35);
 rounded(.008,-.014,-.029,.023,.032,.024,.5);
 rounded(.023,.005,-.003,.011,.013,.041,-.22);
 for(let j=0;j<3;j++)rounded(-.009,-.002-j*.012,.019-.003*j,.022,.008,.012,.14);
 const sleeve=add(fps,new T.Group(),-.01,-.053,-.04);
 sleeve.rotation.x=.93;
 tube(sleeve,0x14191f,-.007,.037,.026,.033);
 tube(sleeve,0x2b3039,-.089,.049,.142,.038);
 for(let j=0;j<3;j++)tube(sleeve,0x252d32,-.006-.004*j,.037,.002);
 const flash=add(scene,new T.Group());flash.visible=false;
 const haze=puffTexture();
 for(const [r,color,depth] of [[.254,0xff781a,.046],[.129,0xffb12a,.038],[.062,0xfff5c6,.045]]){
  const halo=add(flash,new T.Sprite(new T.SpriteMaterial({map:haze,color,opacity:.92,
   transparent:true,blending:T.AdditiveBlending,depthWrite:false})),0,0,depth);
  halo.scale.set(r,r,1);
 }
 for(let k=0;k<7;k++){
  const ray=mesh(flash,new T.OctahedronGeometry(1),new T.MeshBasicMaterial({
   color:k?0xffca63:0xfffee2,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),0,0,.051);
  ray.scale.set(k?.004:.012,k?.006:.013,k?.037+.023*sin(k*17):.085);
  ray.rotation.set(k?.62:0,0,k*PI/3,'ZXY');
 }
 const glow=lamp(scene,0xffbb62,0,.76);
 const trace=mesh(scene,new T.CylinderGeometry(.002,.004,1,6),new T.MeshBasicMaterial({color:0xffdd8a,transparent:true,depthWrite:false}));trace.visible=false;
 const marks=Array.from({length:10},()=>{let a=mesh(scene,new T.OctahedronGeometry(.006),bright(0xffc765));a.visible=false;return a});
 const smokeMap=haze,cloud=Array.from({length:26},()=>{
  const o=add(scene,new T.Sprite(new T.SpriteMaterial({map:smokeMap,depthWrite:false,color:0xd7dfeb,transparent:true})));o.visible=false;return o});
 const blockers=rects.map(b=>new T.Box3(V(b.x0,-.15,-b.d1),V(b.x1,b.top,-b.d0)));
 const room=new T.Box3(V(.01,0,-8.55),V(3.09,2.81,-.015));
 const hitPoint=V(),from=V(),to=V();
 fps.traverse(obj=>obj.layers.set(1));camera.layers.enable(1);
 let lift=0,kick=0,bob=0,sweep=0;
 let id=0,time=0,retire=-1,pending=0,shot=-1,fire=false,life=2;
 let smokeClock=0,puff=0,pressed=false,shots=0,fp=false,aim=0;
 const buttons=[...document.querySelectorAll('#skills button')];
 function indicate(n){
  buttons.forEach((b,i)=>{b.classList.toggle('selected',n===i+1);b.setAttribute('aria-pressed',String(n===i+1))});
 }
 function start(n){
  id=n;time=0;retire=-1;pending=0;shot=n===4?(fp?.095:.215):-1;indicate(n)
 }
 function cancel(){
  pending=0;shot=-1;pressed=false;
  if(id&&retire<0)retire=time;
  indicate(0)
 }
 function choose(n){
  if(id===4&&n===4&&retire<0){
   if(shot<0)shot=time+max(0,.17-life);
   return;
  }
  if(!id){start(n);return}
  if(id===n&&retire<0){cancel();return}
  cancel();pending=n;indicate(n)
 }
 function stop(){
  lift=kick=smokeClock=0;
  props.forEach(o=>o.visible=false);fps.visible=trace.visible=flash.visible=false;
  for(const obj of [...cloud,...marks])obj.visible=false;
  start(0);pressed=fire=false;life=2;
 }
 function shoot(){
  const port=fp?fpsMuzzle:muzzle;
  port.getWorldPosition(from);
  const dir=camera.getWorldDirection(V());
  const ray=new T.Ray(camera.getWorldPosition(V()),dir);
  if(!fp){
   // Start the query at the avatar so that cut-away walls behind it cannot intercept the trace.
   const chest=hero.model.localToWorld(V(0,.68,0));
   ray.origin.addScaledVector(dir,chest.clone().sub(ray.origin).dot(dir));
  }
  let dist=ray.intersectBox(room,to)?to.distanceTo(ray.origin):7;
  for(const b of blockers){
   if(!b.containsPoint(ray.origin)&&ray.intersectBox(b,to))dist=min(dist,to.distanceTo(ray.origin));
  }
  ray.at(max(.1,dist-.018),hitPoint);
  const path=hitPoint.clone().sub(from);
  trace.position.lerpVectors(from,hitPoint,.5);trace.scale.y=path.length();
  trace.quaternion.setFromUnitVectors(V(0,1,0),path.normalize());
  flash.position.copy(from);flash.quaternion.setFromUnitVectors(V(0,0,1),path);flash.rotateZ(shots*2.4);
  life=0;shots++;
 }
 function advance(dt,isFirst,pitch){
  fp=isFirst;aim=pitch;life+=dt;
  if(!id)return;
  time+=dt;
  if(retire>=0&&time-retire>=.21){props[id].visible=false;start(pending);return}
  if(id===4&&retire<0&&shot>=0&&time>=shot){fire=true;shot=-1}
  if(id===4&&retire<0&&pressed&&life>.27&&shot<0&&time>.29)fire=true;
  if(retire<0&&((id===2&&time>3.75)||(id===3&&time>2.78)||(id===4&&!pressed&&life>1.05&&shot<0&&!fire)))cancel();
 }
 // Carry is the resting pose. Only the three other props occupy the right
 // hand temporarily. Lift, recoil and the return to rest share one continuous rig.
 function pose(t,spd,air,rise,fall,impact,wave){
  const release=retire<0?1:1-smooth(0,.21,time-retire);
  const weight=id?smooth(0,id===4?(fp?.089:.195):.36,time)*release:0;
  lift=id===4?weight:0;
  const prop=id>0&&id<4?weight:0;
  const carry=1-prop;
  const [main,other]=hero.limbs;
  const gun=props[4];
  const idle=(1-spd)*(1-air),breath=sin(t*2.62),stride=wave*spd;
  kick=lift*(exp(-life*11)*sin(min(PI,life*27))*1.84
          -.16*exp(-((life-.166)**2)/.002));
  // Shift the weight to one hip, with a staggered stance and a free left hand.
  bob=.0018*breath+.004*abs(stride)-.009*impact+.006*rise-.004*fall;
  sweep=.006*stride+.002*sin(1.5*t);
  const turn=carry*(.245*idle+.12*air)+lift*(.52-.15*idle+.14*stride);
  hero.root.position.x+=carry*(.017*idle-.024*lift);
  hero.root.rotation.y+=carry*(-.085*idle+.16*lift);
  spine.rotation.y+=turn;
  spine.rotation.z+=carry*(.038*idle-.032*rise-.06*lift+.023*kick);
  spine.rotation.x+=carry*(-.04*idle+.108*lift-.058*kick);
  hero.h.rotation.y-=turn*.9+carry*(-.09*idle+.135*lift);
  hero.h.rotation.x+=carry*(.04*idle+lift*(.56*aim-.115)+.02*kick);
  hero.h.rotation.z+=carry*(-.063*idle+.018*lift);
  for(const {s,leg,shin,foot} of hero.limbs){
   const plant=carry*idle;
   leg.rotation.z+=s*plant*(.066+.082*lift);
   leg.rotation.x+=plant*(.124*s-.063-.029*lift);
   shin.rotation.x+=plant*(.116+.048*s+.06*lift);
   foot.rotation.x-=plant*(.172*s+.053+.031*lift);
   foot.rotation.y=plant*(s*.185-.058);
  }
  const loose=carry*idle;
  // Left hand rests at the pocket. During motion it swings for balance.
  // It never targets the gun or the shooting wrist.
  reach(other,V(.087+.057*lift,-.002+.013*lift,.086-.053*lift),loose);
  other.arm.rotation.z-=carry*air*.29;
  other.hand.rotation.x-=carry*(spd*.35+air*.26);
  const hand=V(-.193-.024*air,-.056+.074*spd+.086*rise+.035*fall+.004*breath,
               .109+.059*spd+.048*stride+.068*air);
  const pitch=clamp(aim-.042+.036*spd,-1.15,1.21);
  const extend=.278-.043*kick;
  const bearing=-hero.root.rotation.y-spine.rotation.y-.072;
  hand.lerp(V(-.123+extend*sin(bearing)*cos(pitch),
                .183-.19*sin(pitch)+.038*kick+.002*breath,
                extend*cos(bearing)*cos(pitch)),lift);
  reach(main,hand,carry);
  gun.position.copy(palm(main));
  const low=.807-.31*spd-.49*rise-.19*fall+.093*impact-.07*stride+.023*breath;
  gun.rotation.set(low*(1-lift)+(pitch*.77-.23*kick)*lift,
                   (-1.32+.51*spd+.29*air)*(1-lift)+bearing*lift,
                   -.14-.12*lift-.08*kick,'YXZ');
  const size=1-smooth(.035,.50,prop);
  gun.visible=size>.001;
  gun.scale.set(size,.82*size,size);
  gun.userData.slide.position.z=fps.userData.slide.position.z=-.027*max(0,kick);
  if(!id||id===4)return;
  const hold=props[id];hold.visible=prop>.01;
  const sip=smooth(.36,1.03,time)*(1-smooth(1.85,2.52,time));
  const draw=smooth(.48,1.26,time)*(1-smooth(1.99,2.71,time));
  hero.h.rotation.x+=weight*(id===1?.43+.04*sin(2.4*t):id===2?.103*draw-.077*max(0,1-abs(time-2.65)*2):-.39*sip);
  hero.h.rotation.y+=weight*(id===2?-.117:0);
  const lips=V(0,-.057,.083).multiply(hero.h.scale).applyQuaternion(hero.h.quaternion).add(hero.h.position);
  const target=V(),basis=new T.Euler(),offset=V();
  if(id===1){
   target.set(0,.155+.006*sin(3*t),.238);basis.set(.53,.06*sin(2.83*t),.061*sin(4.3*t));
   for(const limb of hero.limbs){
    reach(limb,target.clone().add(V(limb.s*.094,.004*sin(t*17+limb.s),0).applyEuler(basis)),weight)
   }
   hold.position.lerpVectors(palm(main),palm(other),.5);play(time)
  }else{
   if(id===2){
    basis.set(PI*.5+.32-.10*draw, -.87+.18*draw,0,'YXZ');
    const filter=V(-.172,.064,.164).lerp(lips,draw);
    offset.set(.015,-.049,-.01);
    target.copy(filter).sub(offset.clone().applyEuler(basis));
    ember.material.color.setHex(time>1.2&&time<2?0xffff95:0xf96b2a)
   }
   if(id===3){
    basis.set(-.18-1.68*sip,-.56*sip,.084,'YXZ');
    const rim=V(-.149,.205,.188).lerp(lips,sip);
    offset.set(.035,.107,0);
    target.copy(rim).sub(offset.clone().applyEuler(basis));
   }
   reach(main,target,weight);
   hold.position.copy(palm(main)).add(offset.applyEuler(basis))
  }
  hold.rotation.copy(basis);
  hold.scale.setScalar(smooth(.42,.86,weight));
 }
 function display(dt){
  fps.visible=fp&&props[4].visible;
  const rest=1-lift;
  fps.position.set(min(.085+.052*rest,.126*camera.aspect)+sweep,-.104-.025*rest+.01*kick+bob,-.185-.035*rest+.019*kick);
  fps.rotation.set(.18*rest-.245*kick,PI+.15*rest,.11+.1*rest+.068*kick,'YXZ');
  fps.scale.setScalar(.68*props[4].scale.x);
  if(fire){shoot();fire=false}
  trace.visible=life<.103;flash.visible=life<.078;
  if(trace.visible)trace.material.opacity=.89*(1-life/.103);
  glow.intensity=0;
  // Reuse one light so a new action does not recompile all room shaders.
  if(flash.visible){
   glow.color.setHex(0xffbb62);glow.distance=.76;glow.position.copy(from);
   flash.scale.setScalar(1-life/.091);glow.intensity=.13*(1-life/.08)
  }else if(id===1&&props[1].visible){
   glow.color.setHex(0x7adfff);glow.distance=.26;glow.intensity=.006*props[1].scale.x;
   props[1].localToWorld(glow.position.set(0,.047,-.024))
  }
  marks.forEach((o,i)=>{
   o.visible=life<.27;
   if(!o.visible)return;
   const k=i*2.4;
   o.position.copy(hitPoint).addScaledVector(V(cos(k),sin(k)+.58,sin(3*k)),life*(.29+.04*i));o.position.y-=life*life*2.7;
   o.scale.setScalar(1.4-life*5);
  });
  if(id===2&&time>.36&&retire<0){
   const exhale=time>2.16&&time<3.1;
   smokeClock+=dt;
   if(smokeClock>(exhale?.041:.103)){
    smokeClock=0;
    const o=cloud[puff++%cloud.length];o.userData.age=0;o.userData.breath=exhale;
    if(exhale)hero.h.localToWorld(o.position.set(0,-.057,.109));
    else ember.getWorldPosition(o.position);
    o.userData.vel=exhale?V(.03,.107,.24).applyQuaternion(hero.model.quaternion):V(.036,.139,.004);
    o.visible=true
   }
  }
  for(let i=0;i<cloud.length;i++){
   const o=cloud[i];if(!o.visible)continue;
   const a=o.userData.age+=dt;
   o.position.addScaledVector(o.userData.vel,dt);
   o.position.x+=.036*sin(i+a*6)*dt;o.position.y+=a*.036*dt;
   o.scale.setScalar((.02+.129*a)*(o.userData.breath?1.35:.78));
   o.material.opacity=.47*(1-a/.985);if(a>.97)o.visible=false
  }
 }
 return {choose,cancel,stop,advance,pose,display,get armed(){return props[4].visible},get lift(){return lift},get id(){return id},get time(){return time},get shots(){return shots},set trigger(b){pressed=b}};
}
