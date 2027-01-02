// Realistic figures with real motion. One set of clips is retargeted onto every skeleton; arms are solved so hands hold the weapon.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {patch,tex,G} from './mat.js';
import {setGestures} from './motion.js';
const Q=THREE.Quaternion,V=THREE.Vector3,gl=new GLTFLoader();
// base64 to bytes: built in where the browser has it, otherwise a plain loop
export const bytes=s=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const t=atob(s),n=t.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=t.charCodeAt(i);return u};
export const b64=async u=>gl.parseAsync(bytes((await import(u)).default).buffer,'');
let RAW,SRC,FACE;
const SKIRT=/^w_|anahit|m_priest|m_dervish|m_coffee/,COAT=/hafiye|komiser|jandarma2|polis3|polis4|m_clerk|c_jurgen|m_simit|m_waiter|m_tram/,VEIL=/w_grandmother|w_carsaf|w_nurse|w_widow|w_sephardic/;   // what hangs: a skirt or robe, a long coat, a head cloth
// A living face: large portrait on the front of the head, jaw and lips that open, eyelids that close. Works in the rest pose, so it follows any skeleton.
function living(src,n){const f=FACE[n],m=src.clone();m.onBeforeCompile=src.onBeforeCompile;patch(m);const o=m.onBeforeCompile,u={uTalk:{value:0},uWide:{value:0},uBlink:{value:0},uBrow:{value:0},uLag:{value:new V},uDye:{value:new THREE.Vector4(1,1,1,0)},uDye2:{value:new THREE.Vector4(1,1,1,0)},uFace:{value:src.userData.face||null}};m.face=u;const ph={value:Math.random()*9},skirt=SKIRT.test(n)?1:COAT.test(n)?2:0,veil=VEIL.test(n)?1:0;
  const U={...u,uPh:ph,uHand:{value:src.userData.hand||.6},uCool:G.uCool,uWarm:G.uWarm,uC:{value:new V(...f.c)},uE0:{value:new THREE.Vector4(...f.e[0])},uE1:{value:new THREE.Vector4(...f.e[1])},uM:{value:new THREE.Vector4(...f.m)},uJ:{value:new THREE.Vector4(f.j[0],f.j[1],f.z,f.b)}};
  m.onBeforeCompile=s=>{o(s);Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
     uniform vec3 uC,uLag;uniform vec4 uM,uJ;uniform float uTalk,uWide,uBrow,uT,uPh;varying vec3 vB;varying float vFr;`).replace('#include <begin_vertex>',`#include <begin_vertex>
     vB=position;vFr=normal.z;${skirt?`{float H=uC.z/.21,rr=length(position.xz),w=${skirt===1?'smoothstep(.50*H,.08*H,position.y)*smoothstep(.02*H,.08*H,position.y)':'smoothstep(.54*H,.34*H,position.y)*smoothstep(.20*H,.31*H,position.y)'}*smoothstep(.0,.05*H,rr)*(1.-smoothstep(.17*H,.22*H,abs(position.x))),t=uT*2.1+uPh;
       vec2 o=position.xz/max(rr,.01);transformed.xz+=vec2(sin(t+position.y*6./H+position.z*9./H),cos(t*.83+position.y*5./H+position.x*9./H))*w*${skirt===1?'.0135':'.008'}*H+uLag.xz*w*H*(1.+.35*sin(o.x*3.+t*.6));transformed.y+=length(uLag.xz)*w*H*.18;}`:''}${veil?`{float k=uC.z/.36,w=smoothstep(-.015*k,-.10*k,position.z)*smoothstep(uC.y+.03*k,uC.y-.20*k,position.y)*smoothstep(uC.y-.42*k,uC.y-.30*k,position.y);transformed.xz+=(uLag.xz*.8+vec2(sin(uT*2.3+uPh+position.y*14.)*.006,-abs(sin(uT*1.7+uPh+position.x*11.))*.010))*w*k;}`:''}{float k=uC.z/.36,z=smoothstep(uJ.z,uJ.z+.03*k,position.z);vec2 p=position.xy;float dx=(p.x-uM.x)/uM.z,ly=uM.y+uM.w*min(dx*dx,1.4);
      float side=1.-smoothstep(.75,1.25,abs(p.x-uM.x)/uJ.y),low=smoothstep(ly+.002*k,ly-.004*k,p.y)*smoothstep(uJ.x-.055*k,uJ.x-.006*k,p.y),mid=max(0.,1.-dx*dx*.55);
      transformed.y-=uTalk*k*z*side*low*(.011+.007*mid);transformed.z-=uTalk*k*z*side*low*.004;
      float up=smoothstep(ly-.001*k,ly+.004*k,p.y)*(1.-smoothstep(ly+.006*k,ly+.022*k,p.y))*mid*step(abs(dx),1.3);transformed.y+=uTalk*k*z*up*.0028;
      float lips=exp(-pow((p.y-ly)/(.013*k),2.))*exp(-dx*dx*.6);transformed.x+=uWide*k*z*lips*dx*.0032;transformed.z+=max(-uWide,0.)*k*z*lips*.0035;
      transformed.y+=uBrow*k*z*.0045*smoothstep(uJ.w-.012*k,uJ.w,p.y)*(1.-smoothstep(uJ.w+.012*k,uJ.w+.05*k,p.y));}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
     uniform vec4 uDye,uDye2;uniform sampler2D uFace;uniform vec3 uC;uniform vec4 uM,uJ,uE0,uE1;uniform float uTalk,uBlink,uHand;varying vec3 vB;varying float vFr;float vSkin;
     vec4 fc(vec2 p,float b){return texture2D(uFace,(p-uC.xy)/uC.z+.5,b);}
     void lid(inout vec3 c,vec4 e,float k){vec2 q=(vB.xy-e.xy)/vec2(e.z*1.12,e.w*1.5+.0015*k);float in0=1.-smoothstep(.8,1.,q.x*q.x+q.y*q.y);if(in0<=0.)return;float a=1.-q.x*q.x,top=e.w*1.25*sqrt(max(a,0.)),line=mix(top,-top*.75,uBlink),y=vB.y-e.y;
       if(uBlink>.02){vec3 s=${src.userData.face?`fc(vec2(mix(e.x,vB.x,.8),e.y-e.w*1.75-.0045*k-(y-line)*.25),2.).rgb`:'c*1.15'};float d=smoothstep(line-.0005*k,line+.0004*k,y);vec3 l=mix(s*mix(.88,.66,smoothstep(0.,e.w*2.2,y-line)),vec3(.05,.03,.025),smoothstep(.0016*k,.0,abs(y-line))*.8);c=mix(c,l,d*in0);}}`)
    .replace('#include <map_fragment>',`diffuseColor*=texture2D(map,vMapUv,-1.2);vSkin=0.;
     float k0=uC.z/.36,wv=(1.-smoothstep(uC.y-.17*k0,uC.y-.13*k0,vB.y))*(1.-smoothstep(uHand-.05*k0,uHand,abs(vB.x)))*smoothstep(.05*k0,.09*k0,vB.y);
     if(wv>0.){vec2 q=vec2(vB.x+vB.z*.8,vB.y)/k0;float fw=length(fwidth(q))*1000.,tw=sin((q.x+q.y)*2100.)*.6+sin((q.x*1.3-q.y)*1500.)*.4;tw*=1.-smoothstep(.8,2.2,fw);
      {vec4 dy=mix(uDye2,uDye,smoothstep(uC.y*.545,uC.y*.565,vB.y));diffuseColor.rgb=mix(diffuseColor.rgb,dy.rgb*(dot(diffuseColor.rgb,vec3(.3,.6,.1))*1.7+.02),dy.a*wv);}   // jacket and trousers, blouse and skirt, each in its own colour
      float wr=n2(q*vec2(26.,11.))*.6+n2(q*vec2(61.,34.)+7.)*.4;diffuseColor.rgb*=1.+wv*(tw*.13+(wr-.5)*.26);diffuseColor.rgb*=1.-wv*.22*smoothstep(.42*k0,.06*k0,vB.y)*n2(q*9.);}
     if(vB.z>uJ.z){float k=uC.z/.36,fr=smoothstep(.12,.42,vFr);vec3 c=diffuseColor.rgb;${src.userData.face?'vec4 f=fc(vB.xy,-.5);c=mix(c,f.rgb,f.a*fr);vSkin=f.a*fr;':''}
      if(fr>0.){lid(c,uE0,k);lid(c,uE1,k);float dx=(vB.x-uM.x)/uM.z,ly=uM.y+uM.w*min(dx*dx,1.4),h=.0032*k*uTalk*max(0.,1.-dx*dx*1.1),y=vB.y-ly;
       if(h>.0001*k){float inn=smoothstep(h,h*.55,abs(y+h*.25));vec3 mo=mix(vec3(.045,.012,.012),vec3(.42,.38,.33),smoothstep(h*.05,h*.45,y+h*.2)*.55*(1.-dx*dx));c=mix(c,mo,inn);vSkin*=1.-inn;}}
      diffuseColor.rgb=c;}
     if(!gl_FrontFacing)diffuseColor.rgb*=.34;`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.52,vSkin);')
    .replace('#include <normal_fragment_maps>','vec3 geoN=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,geoN,vSkin*.75));')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.10,.035,.02)*vSkin;{float fz=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.2);totalEmissiveRadiance+=(diffuseColor.rgb*.8+.035)*fz*mix(uCool,uWarm,.35)*.75;}')};
  m.customProgramCacheKey=()=>'face'+(src.userData.face?1:0)+skirt+'v'+veil;return m}
export const cast={};
// An athletic build from the same model: wider shoulders and chest, stronger arms, a slightly narrower waist.
// Mesh and skeleton are changed together in the rest pose, so every movement still fits.
const BUILD={levon:{d:.034,arm:1.17,fore:1.11,chest:1.09,waist:.965}};
const sst=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
function athletic(m,T,o){const G0=m.geometry,P0=G0.attributes.position,si=G0.attributes.skinIndex,sw=G0.attributes.skinWeight,B=m.skeleton.bones,inv=m.skeleton.boneInverses,hipY=T.Hips.p.y,chY=T.Spine02.p.y,shY=T.LeftArm.p.y,ax=Math.abs(T.LeftArm.p.x),cz=T.Spine02.p.z;
  const arm=B.map(b=>{const k=/^(Left|Right)(ForeArm|Arm)$/.exec(b.name);return k?{a:T[b.name].p,b:T[k[1]+(k[2]==='Arm'?'ForeArm':'Hand')].p,s:k[2]==='Arm'?o.arm:o.fore}:null}),v=new V,ab=new V,c=new V;
  for(let i=0;i<P0.count;i++){v.fromBufferAttribute(P0,i);let kx=0,ky=0,kz=0;for(const j of['getX','getY','getZ','getW']){const w=sw[j](i),A=arm[si[j](i)];if(!w||!A)continue;ab.subVectors(A.b,A.a);const t=Math.min(1,Math.max(0,c.subVectors(v,A.a).dot(ab)/ab.lengthSq()));c.copy(A.a).addScaledVector(ab,t);const g=(A.s-1)*w*sst(0,.18,t)*(1-sst(.86,1,t)*.9);kx+=(v.x-c.x)*g;ky+=(v.y-c.y)*g;kz+=(v.z-c.z)*g}
    const r=Math.abs(v.x),up=sst(hipY+.10,chY+.04,v.y),neck=1-sst(shY+.03,shY+.10,v.y),in0=1-sst(ax*.95,ax*1.5,r),mid=Math.exp(-(((v.y-hipY-.10)/.09)**2))*in0;
    const out=Math.sign(v.x)*o.d*sst(.03,ax,r)*(r>ax*1.25?1:up)*(r>ax*1.25?1:neck);
    P0.setXYZ(i,v.x*(1+(o.waist-1)*mid)+out+kx,v.y+ky,v.z+(v.z-cz)*(o.chest-1)*up*neck*in0+kz)}
  P0.needsUpdate=true;G0.computeBoundingSphere();
  for(const[s,g]of[['Left',Math.sign(T.LeftArm.p.x)],['Right',Math.sign(T.RightArm.p.x)]]){const a=B.find(b=>b.name===s+'Arm'),mv=new V(g*o.d,0,0),t=new THREE.Matrix4().makeTranslation(-g*o.d,0,0);
    a.position.add(mv.applyQuaternion(T[a.parent.name].q.clone().invert()));a.traverse(b=>{const i=B.indexOf(b);if(i>=0)inv[i].multiply(t)})}}
const bones=o=>{let s;o.traverse(q=>{if(q.isSkinnedMesh)s=q});return s};
function rest(sk){const R={},m=new THREE.Matrix4(),p=new V,s=new V;sk.bones.forEach((b,i)=>{const q=new Q;m.copy(sk.boneInverses[i]).invert().decompose(p,q,s);R[b.name]={q,p:p.clone(),par:b.parent?.isBone?b.parent.name:null}});return R}
function retarget(T,root){ // global rotation offsets from the source rest pose, applied to this body's own rest pose
  const out={},order=Object.keys(SRC).filter(b=>!/Hand(Index|Finger|Thumb)/.test(b)),k=T.Hips.p.y/SRC.Hips.p.y,hip=root.getObjectByName('Hips').position.clone();
  const make=n=>{const c=RAW[n],tr={},g={},h={},q=new Q,l=new Q;order.forEach(b=>tr[b]=new Float32Array(c.n*4));
    for(let i=0;i<c.n;i++){for(const b of order){const s=SRC[b],a=c.q[b],pq=s.par?g[s.par]:null;if(a)l.set(a[i*4],a[i*4+1],a[i*4+2],a[i*4+3]);else l.copy(s.loc);
        g[b]=(pq?pq.clone():new Q).multiply(l);const t=T[b];if(!t)continue;const w=g[b].clone().multiply(q.copy(s.q).invert()).multiply(t.q);h[b]=w;const x=(t.par?h[t.par].clone().invert():new Q).multiply(w);tr[b].set([x.x,x.y,x.z,x.w],i*4)}}
    const tm=Float32Array.from({length:c.n},(_,i)=>i/20),K=order.filter(b=>T[b]).map(b=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',tm,tr[b]));
    const u=hip.y/T.Hips.p.y;const hp=new Float32Array(c.n*3);for(let i=0;i<c.n;i++)hp.set([hip.x+(c.h[i*3]-c.h[0])*k*u,c.h[i*3+1]*k*u,hip.z+(c.h[i*3+2]-c.h[2])*k*u],i*3);K.push(new THREE.VectorKeyframeTrack('Hips.position',tm,hp));return new THREE.AnimationClip(n,c.d,K)};
  // each movement is fitted to a body only when that body first needs it
  for(const n in RAW)Object.defineProperty(out,n,{enumerable:true,configurable:true,get(){const v=make(n);Object.defineProperty(out,n,{value:v,enumerable:true});return v}});
  return out}
export async function loadCast(names,tick){if(!RAW)fetch('gestures.json').then(r=>r.json()).then(setGestures).catch(()=>0);if(!RAW)[RAW,FACE]=await Promise.all(['clips.json','faces.json'].map(async u=>(await fetch(u)).json()));
  for(const n of names){const g=(await b64(`./c_${n}.js`)).scene,m=bones(g);const T=rest(m.skeleton);
    if(!SRC){SRC=T;for(const b in T)T[b].loc=T[b].par?T[T[b].par].q.clone().invert().multiply(T[b].q):T[b].q.clone()}
    m.frustumCulled=false;m.castShadow=m.receiveShadow=true;const M=m.material;M.metalnessMap=null;M.metalness=0;M.roughness=.82;M.envMapIntensity=1.25;M.normalScale?.set(1.25,1.25);for(const k of['map','normalMap'])if(M[k])M[k].anisotropy=8;M.side=2;M.shadowSide=2;if(FACE[n].f){const t=M.userData.face=tex(`tex/f/${n}.webp`,1,0);t.anisotropy=8}
  M.userData.hand=Math.abs(T.RightHand.p.x)+(BUILD[n]?.d||0);if(BUILD[n])athletic(m,T,BUILD[n]);cast[n]={g,clips:retarget(T,g)};tick?.(n)}}
export{pose}from'./motion.js';
// 400 more faces: each head has ten or more of its own; none comes twice before all have been seen
let NF=null;const BAG={},FT={};export async function loadFaces(){NF=await(await fetch('crowd.json')).json()}
export function newFace(r,want=0){const n=r.name,k=NF?.[n];if(!k||!r.face?.uFace.value)return 0;let b=BAG[n];if(!b?.length)b=BAG[n]=Array.from({length:k},(_,i)=>i+1).sort(()=>Math.random()-.5);const i=want||b.pop(),q=n+'_'+i,put=t=>{r.face.uFace.value=t};r.id=q;if(FT[q])put(FT[q]);else new THREE.TextureLoader().load(`tex/f/${q}.webp`,t=>{t.colorSpace=THREE.SRGBColorSpace;t.flipY=r.face.uFace.value.flipY;t.anisotropy=8;FT[q]=t;put(t)});return i}
export function makeRig(scene,name,weapon,makeGun){const c=cast[name],body=clone(c.g),root=new THREE.Group();root.add(body);scene.add(root);const mx=new THREE.AnimationMixer(body),r={root,name,a:0,sp:0,ph:Math.random()*9,mx,act:{},b:{},w:{idle:1}};
  body.traverse(o=>{if(o.isBone)r.b[o.name]=o;if(o.isSkinnedMesh){o.material=living(o.material,name);r.face=o.material.face}});r.bl=1+Math.random()*4;r.bl0=Math.random()*9;r.say=null;const off=Math.random()*3;{const w=/^w_|anahit/.test(name);r.wn=/grandmother|m_poet/.test(name)&&RAW.walko?'walko':w&&RAW.walkw?'walkw':'walk';let h=0;for(const k of name)h=h*31+k.charCodeAt(0)|0;r.tn=[0,'talk1','talk2',w?'talk1':'angry'][Math.abs(h)%4];if(!RAW[r.tn])r.tn=0}
  r.extra=(k,n)=>{const a=r.act[k]=mx.clipAction(c.clips[n]);a.play();a.setEffectiveWeight(0)};
  for(const n of['idle','walk','run','crouch']){const q=n==='walk'?r.wn:n,a=r.act[n]=mx.clipAction(c.clips[q]);a.play();a.time=off%c.clips[q].duration;a.setEffectiveWeight(n==='idle'?1:0)}
  r.once=(n,fade=.12,hold=1)=>{const a=mx.clipAction(c.clips[n]);a.reset();a.setLoop(THREE.LoopOnce);a.clampWhenFinished=!!hold;for(const k in r.act)r.act[k].fadeOut(fade);a.fadeIn(fade).play();r.busy=n;return a};
  r.loop=n=>{if(r.busy===n)return;const a=mx.clipAction(c.clips[n]);for(const k in r.act)r.act[k].stop();a.reset().play();r.busy=n};
  r.setGun=w=>{r.gun?.removeFromParent();r.gun=null;r.weapon=w;if(w){r.gun=makeGun(w);scene.add(r.gun);const g=r.gun,rm=root.removeFromParent;root.removeFromParent=function(){g.removeFromParent();return rm.call(this)}}};if(weapon)r.setGun(weapon);return r}
// Another person's whole costume on his own bones: of himself the head and the hands stay (the same as Man.outfit in godot/man.gd).
const SUIT={};
function pick512(tx){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(tx.image,0,0,512,512);return x.getImageData(0,0,512,512).data}
function partOf(m,mine){const g=m.geometry,P0=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,U=g.attributes.uv,N=P0.count,px=pick512(m.material.map),I=g.index?g.index.array:Uint32Array.from({length:N},(_,i)=>i);
  const kind=m.skeleton.bones.map(b=>/^(Head|head_end|headfront)$/.test(b.name)?1:b.name==='neck'?2:/Hand/.test(b.name)?3:0),keep=new Uint8Array(N),neck=new Float32Array(N),pos=mine?new Float32Array(P0.count*3):null,nr=g.attributes.normal,sum=[0,0,0];let cnt=0;
  for(let v=0;v<N;v++){let h=0,n=0,p=0;for(const k of['getX','getY','getZ','getW']){const w=sw[k](v),q=kind[si[k](v)];if(q===1)h+=w;else if(q===2)n+=w;else if(q===3)p+=w}
    const wr=t=>t-Math.floor(t),i=(Math.min(511,Math.floor(wr(U.getY(v))*512))*512+Math.min(511,Math.floor(wr(U.getX(v))*512)))*4,r=px[i]/255,gg=px[i+1]/255,b=px[i+2]/255,flesh=r>.30&&r-b>.12&&r>gg*1.2;
    if(flesh&&n>.4){sum[0]+=r;sum[1]+=gg;sum[2]+=b;cnt++}neck[v]=sst(.1,.3,h+n);keep[v]=mine?h>.36||h>.16&&flesh||p>.45||p>.15&&flesh:h<.62&&p<.85&&!(flesh&&p>.4);
    if(mine){const d=h+n>p?.006*(1-sst(.45,.85,h)):.009*(1-sst(.5,.9,p));pos[v*3]=P0.getX(v)-nr.getX(v)*d;pos[v*3+1]=P0.getY(v)-nr.getY(v)*d;pos[v*3+2]=P0.getZ(v)-nr.getZ(v)*d}}
  const J=[];for(let t=0;t<I.length;t+=3)if(keep[I[t]]+keep[I[t+1]]+keep[I[t+2]]>=(mine?3:1))J.push(I[t],I[t+1],I[t+2]);
  const o=new THREE.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);if(mine)o.setAttribute('position',new THREE.BufferAttribute(pos,3));o.setAttribute('aNeck',new THREE.BufferAttribute(neck,1));o.setIndex(J);return{geo:o,tone:cnt>25?sum.map(x=>x/cnt):null}}
export function outfit(r,n){n||='';if((r.suit||'')===n)return true;const me=r.me||=bones(r.root);if(n&&!cast[n])return false;r.coat?.removeFromParent();r.coat?.material.dispose();r.coat=null;r.suit=n;r.ownG||=me.geometry;if(!n){me.geometry=r.ownG;return true}
  const M=SUIT.me||=partOf(me,true),X=bones(cast[n].g),S=SUIT[n]||=partOf(X,false);me.geometry=M.geo;
  const mat=living(X.material,n),old=mat.onBeforeCompile,tone=new V(0,0,0);if(S.tone&&M.tone)tone.set(...[0,1,2].map(i=>Math.pow(M.tone[i]/S.tone[i],2.2)));
  mat.onBeforeCompile=s=>{old(s);s.uniforms.uTone={value:tone};s.vertexShader='attribute float aNeck;varying float vNk;\n'+s.vertexShader.replace('void main() {','void main() {\nvNk=aNeck;');
    s.fragmentShader='varying float vNk;uniform vec3 uTone;\n'+s.fragmentShader.replace('diffuseColor*=texture2D(map,vMapUv,-1.2);','diffuseColor*=texture2D(map,vMapUv,-1.2);if(vNk>0.&&uTone.x>0.){vec3 q=diffuseColor.rgb;diffuseColor.rgb*=mix(vec3(1.),uTone,vNk*smoothstep(1.25,1.55,q.r/max(q.g,.01))*smoothstep(.03,.08,q.r));}')};const key=mat.customProgramCacheKey;mat.customProgramCacheKey=()=>key()+'suit';
  const c=new THREE.SkinnedMesh(S.geo,mat);c.name='coat';c.frustumCulled=false;c.castShadow=c.receiveShadow=true;c.position.copy(X.position);c.quaternion.copy(X.quaternion);c.scale.copy(X.scale);me.parent.add(c);c.bind(new THREE.Skeleton(X.skeleton.bones.map(b=>r.b[b.name]),X.skeleton.boneInverses),X.bindMatrix);r.coat=c;return true}
// his own clothes in full sharpness
export function sharp(r,n){const m=bones(r.root)?.material;if(!m)return;const L=new THREE.TextureLoader();for(const[k,f]of[['map','d'],['normalMap','n']])L.load(`tex/ch/${n}_${f}.webp`,t=>{const o=m[k];if(!o)return;t.flipY=false;t.colorSpace=o.colorSpace;t.wrapS=o.wrapS;t.wrapT=o.wrapT;t.anisotropy=8;m[k]=t})}
