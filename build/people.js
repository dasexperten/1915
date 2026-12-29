// Realistic figures with real motion. One set of clips is retargeted onto every skeleton; arms are solved so hands hold the weapon.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {patch,tex} from './mat.js';
const Q=THREE.Quaternion,V=THREE.Vector3,gl=new GLTFLoader();
export const b64=async u=>gl.parseAsync(Uint8Array.from(atob((await import(u)).default),c=>c.charCodeAt(0)).buffer,'');
let RAW,SRC,FACE;
// A living face: large portrait on the front of the head, jaw and lips that open, eyelids that close. Works in the rest pose, so it follows any skeleton.
function living(src,n){const f=FACE[n],m=src.clone();m.onBeforeCompile=src.onBeforeCompile;patch(m);const o=m.onBeforeCompile,u={uTalk:{value:0},uWide:{value:0},uBlink:{value:0},uBrow:{value:0}};m.face=u;const ph={value:Math.random()*9},skirt=/^w_|anahit|m_priest|m_dervish|m_coffee/.test(n)?1:0;
  const U={...u,uPh:ph,uFace:{value:src.userData.face||null},uC:{value:new V(...f.c)},uE0:{value:new THREE.Vector4(...f.e[0])},uE1:{value:new THREE.Vector4(...f.e[1])},uM:{value:new THREE.Vector4(...f.m)},uJ:{value:new THREE.Vector4(f.j[0],f.j[1],f.z,f.b)}};
  m.onBeforeCompile=s=>{o(s);Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
     uniform vec3 uC;uniform vec4 uM,uJ;uniform float uTalk,uWide,uBrow,uT,uPh;varying vec3 vB;varying float vFr;`).replace('#include <begin_vertex>',`#include <begin_vertex>
     vB=position;vFr=normal.z;${/^w_|anahit|m_priest|m_dervish|m_coffee/.test(n)?`{float H=uC.z/.21,w=smoothstep(.46*H,.1*H,position.y)*smoothstep(.03*H,.09*H,position.y)*smoothstep(.0,.05*H,length(position.xz)),t=uT*2.1+uPh;transformed.xz+=vec2(sin(t+position.y*6./H+position.z*9./H),cos(t*.83+position.y*5./H+position.x*9./H))*w*.0135*H;}`:''}{float k=uC.z/.36,z=smoothstep(uJ.z,uJ.z+.03*k,position.z);vec2 p=position.xy;float dx=(p.x-uM.x)/uM.z,ly=uM.y+uM.w*min(dx*dx,1.4);
      float side=1.-smoothstep(.75,1.25,abs(p.x-uM.x)/uJ.y),low=smoothstep(ly+.002*k,ly-.004*k,p.y)*smoothstep(uJ.x-.055*k,uJ.x-.006*k,p.y),mid=max(0.,1.-dx*dx*.55);
      transformed.y-=uTalk*k*z*side*low*(.011+.007*mid);transformed.z-=uTalk*k*z*side*low*.004;
      float up=smoothstep(ly-.001*k,ly+.004*k,p.y)*(1.-smoothstep(ly+.006*k,ly+.022*k,p.y))*mid*step(abs(dx),1.3);transformed.y+=uTalk*k*z*up*.0028;
      float lips=exp(-pow((p.y-ly)/(.013*k),2.))*exp(-dx*dx*.6);transformed.x+=uWide*k*z*lips*dx*.0032;transformed.z+=max(-uWide,0.)*k*z*lips*.0035;
      transformed.y+=uBrow*k*z*.0045*smoothstep(uJ.w-.012*k,uJ.w,p.y)*(1.-smoothstep(uJ.w+.012*k,uJ.w+.05*k,p.y));}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
     uniform sampler2D uFace;uniform vec3 uC;uniform vec4 uM,uJ,uE0,uE1;uniform float uTalk,uBlink;varying vec3 vB;varying float vFr;float vSkin;
     vec4 fc(vec2 p,float b){return texture2D(uFace,(p-uC.xy)/uC.z+.5,b);}
     void lid(inout vec3 c,vec4 e,float k){vec2 q=(vB.xy-e.xy)/vec2(e.z*1.12,e.w*1.5+.0015*k);float in0=1.-smoothstep(.8,1.,q.x*q.x+q.y*q.y);if(in0<=0.)return;float a=1.-q.x*q.x,top=e.w*1.25*sqrt(max(a,0.)),line=mix(top,-top*.75,uBlink),y=vB.y-e.y;
       if(uBlink>.02){vec3 s=${src.userData.face?`fc(vec2(mix(e.x,vB.x,.8),e.y-e.w*1.75-.0045*k-(y-line)*.25),2.).rgb`:'c*1.15'};float d=smoothstep(line-.0005*k,line+.0004*k,y);vec3 l=mix(s*mix(.88,.66,smoothstep(0.,e.w*2.2,y-line)),vec3(.05,.03,.025),smoothstep(.0016*k,.0,abs(y-line))*.8);c=mix(c,l,d*in0);}}`)
    .replace('#include <map_fragment>',`diffuseColor*=texture2D(map,vMapUv,-1.2);vSkin=0.;
     if(vB.z>uJ.z){float k=uC.z/.36,fr=smoothstep(.12,.42,vFr);vec3 c=diffuseColor.rgb;${src.userData.face?'vec4 f=fc(vB.xy,-.5);c=mix(c,f.rgb,f.a*fr);vSkin=f.a*fr;':''}
      if(fr>0.){lid(c,uE0,k);lid(c,uE1,k);float dx=(vB.x-uM.x)/uM.z,ly=uM.y+uM.w*min(dx*dx,1.4),h=.0032*k*uTalk*max(0.,1.-dx*dx*1.1),y=vB.y-ly;
       if(h>.0001*k){float inn=smoothstep(h,h*.55,abs(y+h*.25));vec3 mo=mix(vec3(.045,.012,.012),vec3(.42,.38,.33),smoothstep(h*.05,h*.45,y+h*.2)*.55*(1.-dx*dx));c=mix(c,mo,inn);vSkin*=1.-inn;}}
      diffuseColor.rgb=c;}`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.52,vSkin);')
    .replace('#include <normal_fragment_maps>','vec3 geoN=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,geoN,vSkin*.75));')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.10,.035,.02)*vSkin;')};
  m.customProgramCacheKey=()=>'face'+(src.userData.face?1:0)+skirt;return m}
export const cast={};
const bones=o=>{let s;o.traverse(q=>{if(q.isSkinnedMesh)s=q});return s};
function rest(sk){const R={},m=new THREE.Matrix4(),p=new V,s=new V;sk.bones.forEach((b,i)=>{const q=new Q;m.copy(sk.boneInverses[i]).invert().decompose(p,q,s);R[b.name]={q,p:p.clone(),par:b.parent?.isBone?b.parent.name:null}});return R}
function retarget(T,root){ // global rotation offsets from the source rest pose, applied to this body's own rest pose
  const out={},order=Object.keys(SRC),k=T.Hips.p.y/SRC.Hips.p.y,hip=root.getObjectByName('Hips').position.clone();
  for(const n in RAW){const c=RAW[n],tr={},g={},h={},q=new Q,l=new Q;order.forEach(b=>tr[b]=new Float32Array(c.n*4));
    for(let i=0;i<c.n;i++){for(const b of order){const s=SRC[b],a=c.q[b],pq=s.par?g[s.par]:null;if(a)l.set(a[i*4],a[i*4+1],a[i*4+2],a[i*4+3]);else l.copy(s.loc);
        g[b]=(pq?pq.clone():new Q).multiply(l);const t=T[b];if(!t)continue;const w=g[b].clone().multiply(q.copy(s.q).invert()).multiply(t.q);h[b]=w;const x=(t.par?h[t.par].clone().invert():new Q).multiply(w);tr[b].set([x.x,x.y,x.z,x.w],i*4)}}
    const tm=Float32Array.from({length:c.n},(_,i)=>i/20),K=order.filter(b=>T[b]).map(b=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',tm,tr[b]));
    const u=hip.y/T.Hips.p.y;const hp=new Float32Array(c.n*3);for(let i=0;i<c.n;i++)hp.set([hip.x+(c.h[i*3]-c.h[0])*k*u,c.h[i*3+1]*k*u,hip.z+(c.h[i*3+2]-c.h[2])*k*u],i*3);K.push(new THREE.VectorKeyframeTrack('Hips.position',tm,hp));out[n]=new THREE.AnimationClip(n,c.d,K)}
  return out}
export async function loadCast(names,tick){if(!RAW)[RAW,FACE]=await Promise.all(['clips.json','faces.json'].map(async u=>(await fetch(u)).json()));
  for(const n of names){const g=(await b64(`./c_${n}.js`)).scene,m=bones(g);const T=rest(m.skeleton);
    if(!SRC){SRC=T;for(const b in T)T[b].loc=T[b].par?T[T[b].par].q.clone().invert().multiply(T[b].q):T[b].q.clone()}
    m.frustumCulled=false;m.castShadow=m.receiveShadow=true;const M=m.material;M.metalnessMap=null;M.metalness=0;M.roughness=.82;M.envMapIntensity=1.25;M.normalScale?.set(1.25,1.25);for(const k of['map','normalMap'])if(M[k])M[k].anisotropy=8;M.side=2;M.shadowSide=2;if(FACE[n].f){const t=M.userData.face=tex(`tex/f/${n}.webp`,1,0);t.anisotropy=8}
  cast[n]={g,clips:retarget(T,g)};tick?.(n)}}
const A=new V,B=new V,C=new V,D=new V,q1=new Q,q2=new Q,q3=new Q;
function swing(b,from,to){q1.setFromUnitVectors(from,to);b.getWorldQuaternion(q2);b.parent.getWorldQuaternion(q3).invert();b.quaternion.copy(q3.multiply(q1.multiply(q2)));b.updateMatrixWorld(true)}
function reach(u,f,h,t,pole,w){ // two bone solve
  if(w<=.01)return;const o=[u.quaternion.clone(),f.quaternion.clone()];u.getWorldPosition(A);f.getWorldPosition(B);h.getWorldPosition(C);const a=A.distanceTo(B),b=B.distanceTo(C);D.copy(t).sub(A);const d=Math.min(D.length(),(a+b)*.995);D.normalize();
  const x=(a*a-b*b+d*d)/(2*d),y=Math.sqrt(Math.max(0,a*a-x*x)),p=pole.clone().addScaledVector(D,-pole.dot(D)).normalize(),E=A.clone().addScaledVector(D,x).addScaledVector(p,y);
  swing(u,B.clone().sub(A).normalize(),E.clone().sub(A).normalize());f.getWorldPosition(B);h.getWorldPosition(C);const T2=A.clone().addScaledVector(D,d);swing(f,C.clone().sub(B).normalize(),T2.sub(B).normalize());
  if(w<1){o[0].slerp(u.quaternion,w);o[1].slerp(f.quaternion,w);u.quaternion.copy(o[0]);f.quaternion.copy(o[1]);u.updateMatrixWorld(true)}}
export function makeRig(scene,name,weapon,makeGun){const c=cast[name],body=clone(c.g),root=new THREE.Group();root.add(body);scene.add(root);const mx=new THREE.AnimationMixer(body),r={root,name,a:0,sp:0,ph:Math.random()*9,mx,act:{},b:{},w:{idle:1}};
  body.traverse(o=>{if(o.isBone)r.b[o.name]=o;if(o.isSkinnedMesh){o.material=living(o.material,name);r.face=o.material.face}});r.bl=1+Math.random()*4;r.say=null;const off=Math.random()*3;
  for(const n of['idle','walk','run','crouch']){const a=r.act[n]=mx.clipAction(c.clips[n]);a.play();a.time=off%c.clips[n].duration;a.setEffectiveWeight(n==='idle'?1:0)}
  r.once=(n,fade=.12,hold=1)=>{const a=mx.clipAction(c.clips[n]);a.reset();a.setLoop(THREE.LoopOnce);a.clampWhenFinished=!!hold;for(const k in r.act)r.act[k].fadeOut(fade);a.fadeIn(fade).play();r.busy=n;return a};
  r.loop=n=>{if(r.busy===n)return;const a=mx.clipAction(c.clips[n]);for(const k in r.act)r.act[k].stop();a.reset().play();r.busy=n};
  r.setGun=w=>{r.gun?.removeFromParent();r.gun=null;r.weapon=w;if(w){r.gun=makeGun(w);scene.add(r.gun);const g=r.gun,rm=root.removeFromParent;root.removeFromParent=function(){g.removeFromParent();return rm.call(this)}}};if(weapon)r.setGun(weapon);return r}
const up=new V(0,1,0),z=new V,X=new V,Y=new V,M=new THREE.Matrix4;
const basis=(o,dir)=>{X.crossVectors(up,dir).normalize();Y.crossVectors(dir,X).normalize();M.makeBasis(X,Y,dir);o.quaternion.setFromRotationMatrix(M)}; // +z of the weapon follows dir
function expr(r,dt){const f=r.face;if(!f)return;r.bl-=dt;if(r.bl<-.16)r.bl=1.4+Math.random()*4.2;let b=r.bl<0?Math.sin(Math.min(1,-r.bl/.16)*Math.PI):0;if(r.dead)b=1;f.uBlink.value=b;
  const e=(r.say?r.say():0)*.62;f.uTalk.value+=(e-f.uTalk.value)*Math.min(1,dt*(e>f.uTalk.value?26:15));f.uWide.value+=((r.say?Math.sin((r.vt=(r.vt||0)+dt*7.3))*.9*Math.min(1,e*2):0)-f.uWide.value)*Math.min(1,dt*9);f.uBrow.value+=((r.say?.35+e*.6:r.fear?.9:0)-f.uBrow.value)*Math.min(1,dt*5)}
const hq=new Q,hp=new V;
function glance(r,dt){const h=r.b.Head;if(!h)return;let w=0,p=0;const L=r.look;if(L){h.getWorldPosition(hp);const dx=L.x-hp.x,dz=L.z-hp.z,d=Math.hypot(dx,dz);if(d<10&&d>.3){let a=(Math.atan2(dx,dz)-r.root.rotation.y)%(Math.PI*2);if(a>Math.PI)a-=Math.PI*2;if(a<-Math.PI)a+=Math.PI*2;if(Math.abs(a)<1.9){w=Math.max(-1.05,Math.min(1.05,a));p=Math.max(-.3,Math.min(.3,(L.y+1.62-hp.y)/d))}}}
  if(r.say){const e=r.say();p+=e*.05-.015;w+=Math.sin((r.cl||0)*2.1)*.045}
  r.hy=(r.hy||0)+(w-(r.hy||0))*Math.min(1,dt*4);r.hx=(r.hx||0)+(p-(r.hx||0))*Math.min(1,dt*4);if(Math.abs(r.hy)+Math.abs(r.hx)<.01)return;const y=r.root.rotation.y+r.hy;
  for(const[b,k]of[[r.b.neck||r.b.Neck,.4],[h,.6]])if(b){b.getWorldQuaternion(q2);b.parent.getWorldQuaternion(q3).invert();q1.setFromAxisAngle(up,r.hy*k);hq.setFromAxisAngle(hp.set(-Math.cos(y),0,Math.sin(y)),r.hx*k);b.quaternion.copy(q3.multiply(hq.multiply(q1).multiply(q2)));b.updateMatrixWorld(true)}}
export function pose(r,dt,sp,aim,pitch=0,crouch=0,rel=1){
  r.a+=(aim-r.a)*Math.min(1,dt*11);const W=r.w;
  if(!r.busy){const t=crouch>.5?(sp>.2?'crouch':'crouch'):sp<.18?'idle':sp<2.7?'walk':'run';let s=0;for(const n in r.act){W[n]=(W[n]||0)+((n===t?1:0)-(W[n]||0))*Math.min(1,dt*9);s+=W[n]}for(const n in r.act)r.act[n].setEffectiveWeight(W[n]/s);
    const d=rel<0?-1:1;r.act.walk.timeScale=d*Math.max(.6,Math.min(2.1,sp/1.35));r.act.run.timeScale=d*Math.max(.55,Math.min(1.35,sp/5.4));r.act.crouch.timeScale=sp>.2?d*sp/1.5:0;r.ph+=dt*(sp>.2?(sp<2.7?5*r.act.walk.timeScale:11.8*Math.abs(r.act.run.timeScale)):0)*Math.sign(1)}
  r.cl=(r.cl??Math.random()*9)+dt;if(!r.busy){r.act.idle.timeScale=0;r.act.idle.time=3.83+.13*Math.sin(r.cl*.8)} // stand calmly instead of spinning round to look
  r.mx.update(dt);if(!r.dead&&r.b.Spine01){const q=Math.sin(r.cl*1.7)*.012;r.b.Spine01.rotateX(q);r.b.neck?.rotateX(-q)}r.root.updateMatrixWorld(true);glance(r,dt);expr(r,dt);const g=r.gun,b=r.b;if(!b.RightHand)return;
  const yw=r.root.rotation.y,f=z.set(Math.sin(yw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yw)*Math.cos(pitch)).clone(),R=new V(-Math.cos(yw),0,Math.sin(yw)),a=r.a;r.dir=f;
  if(a>.02&&r.weapon!=='sabre'&&!r.dead){const sh=b.RightArm.getWorldPosition(new V),L=new V(0,-1,0);
    b.Spine.rotateOnWorldAxis(R,-pitch*.35*a);b.Spine.updateMatrixWorld(true);b.RightArm.getWorldPosition(sh);
    const S=r.weapon==='rifle',hand=S?sh.clone().addScaledVector(f,.34).addScaledVector(R,-.10).add(new V(0,-.05,0)):sh.clone().addScaledVector(f,.52).addScaledVector(R,-.15).add(new V(0,.02,0));
    reach(b.RightArm,b.RightForeArm,b.RightHand,hand,L.clone().addScaledVector(R,.7),a);
    const lh=S?sh.clone().addScaledVector(f,.66).addScaledVector(R,-.10).add(new V(0,-.05,0)):hand.clone().addScaledVector(R,-.05).add(new V(0,-.045,0)).addScaledVector(f,-.03);
    reach(b.LeftArm,b.LeftForeArm,b.LeftHand,lh,L.clone().addScaledVector(R,-.7),a)}
  if(g){const h=b.RightHand.getWorldPosition(new V),e=b.RightHand_End?b.RightHand_End.getWorldPosition(new V):h;const hd=e.clone().sub(h).normalize();const grip=h.clone().addScaledVector(hd,.075);
    let d;if(r.weapon==='sabre'){d=hd.clone().multiplyScalar(.35).add(up).addScaledVector(f,.35).normalize();if(r.busy==='slash')d=hd.clone().add(f.clone().multiplyScalar(.6)).normalize()}
    else if(r.weapon==='rifle'){const c=f.clone().multiplyScalar(.45).addScaledVector(R,-.75).add(new V(0,.55,0)).normalize();d=c.lerp(f,a).normalize()}else d=hd.clone().add(new V(0,-.25,0)).normalize().lerp(f,a).normalize();
    g.position.copy(grip);basis(g,d);g.visible=r.root.visible;r.muzzle=grip.clone().addScaledVector(d,r.weapon==='rifle'?.82:.2).add(new V(0,.05,0))}
}
