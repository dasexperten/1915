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
export{pose}from'./motion.js';
export function makeRig(scene,name,weapon,makeGun){const c=cast[name],body=clone(c.g),root=new THREE.Group();root.add(body);scene.add(root);const mx=new THREE.AnimationMixer(body),r={root,name,a:0,sp:0,ph:Math.random()*9,mx,act:{},b:{},w:{idle:1}};
  body.traverse(o=>{if(o.isBone)r.b[o.name]=o;if(o.isSkinnedMesh){o.material=living(o.material,name);r.face=o.material.face}});r.bl=1+Math.random()*4;r.bl0=Math.random()*9;r.say=null;const off=Math.random()*3;
  for(const n of['idle','walk','run','crouch']){const a=r.act[n]=mx.clipAction(c.clips[n]);a.play();a.time=off%c.clips[n].duration;a.setEffectiveWeight(n==='idle'?1:0)}
  r.once=(n,fade=.12,hold=1)=>{const a=mx.clipAction(c.clips[n]);a.reset();a.setLoop(THREE.LoopOnce);a.clampWhenFinished=!!hold;for(const k in r.act)r.act[k].fadeOut(fade);a.fadeIn(fade).play();r.busy=n;return a};
  r.loop=n=>{if(r.busy===n)return;const a=mx.clipAction(c.clips[n]);for(const k in r.act)r.act[k].stop();a.reset().play();r.busy=n};
  r.setGun=w=>{r.gun?.removeFromParent();r.gun=null;r.weapon=w;if(w){r.gun=makeGun(w);scene.add(r.gun);const g=r.gun,rm=root.removeFromParent;root.removeFromParent=function(){g.removeFromParent();return rm.call(this)}}};if(weapon)r.setGun(weapon);return r}
