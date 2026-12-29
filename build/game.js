import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {G as HU,patch,texReady,onTex} from './mat.js';
import {b64,loadCast,cast as CAST,makeRig,pose} from './people.js';
import {ground,steer,flinch,kick} from './motion.js';
import {makeLife} from './life.js';
import {buildCity,cx,gh,wid,obst,lamps,doors,CHURCH,QUAY,Z0,floor,base,slope} from './city.js';
const $=i=>document.getElementById(i),V=THREE.Vector3,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),rand=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t;
const touch=matchMedia('(pointer:coarse)').matches;if(touch)document.body.classList.add('tch');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- renderer
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.08,2600);
const hemi=new THREE.HemisphereLight(0xffffff,0x554433,1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:1,far:190});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;scene.add(sun,sun.target);
const pool=[...Array(4)].map(()=>{const l=new THREE.PointLight(0xffa850,0,17,1.7);scene.add(l);return l});
const flash=new THREE.PointLight(0xffc070,0,14,1.6);scene.add(flash);
let comp,pr=Math.min(devicePixelRatio||1,touch?1.25:1.6);
const size=()=>{const w=innerWidth,h=innerHeight;R.setPixelRatio(pr);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();comp?.setPixelRatio(pr);comp?.setSize(w,h)};
addEventListener('resize',size);

// ---------- load
await Promise.race([document.fonts?.load("600 30px 'Noto Serif Armenian'",'Տ').then(()=>document.fonts.load('54px Federo')).catch(()=>0),new Promise(r=>setTimeout(r,2500))]);
const LEAD=['levon','yusuf','polis','polis2','jandarma','komiser','anahit'],TOWN=['m_priest','c_julian','w_matron','w_seamstress','m_poet','polis3','jandarma2','c_jurgen','c_alfred','w_greek','w_carsaf','w_grandmother','w_sephardic','m_hamal','m_simit','m_grocer','m_clerk','m_levantine','m_sailor','polis4','jandarma3','hafiye','w_student','m_dervish','m_waiter','w_nurse','m_tram','w_flowers','m_printer','w_lady','m_coffee','w_widow','m_fisher'];
if(touch)TOWN.length=18; // phones: fewer people in memory
let kit,props,done=0;const bar=t=>{const e=$('load');if(e)e.textContent=t},tick=()=>bar(`Lighting the lamps of Pera  ${Math.round(++done/(LEAD.length+9)*100)}%`);
try{[kit,props]=(await Promise.all([b64('./quarter-model.js'),b64('./props-model.js')])).map(g=>g.scene);tick();tick();await loadCast(LEAD,tick)}catch(e){bar('The city could not be loaded. Please reload the page.');throw e}
const W=buildCity(scene,kit,props);await texReady();
const pm=new THREE.PMREMGenerator(R);let envK=-1;const relight=k=>{if(Math.abs(k-envK)<.14)return;envK=k;const s=new THREE.Scene();s.add(W.sky);const o=scene.environment;scene.environment=pm.fromScene(s,.02,.1,3000).texture;o?.dispose();scene.add(W.sky)};
const GRADE={uniforms:{tDiffuse:{value:null},sp:{value:new THREE.Vector3()},k:HU.uK,asp:{value:1},ao:{value:null},px:{value:new THREE.Vector2()},dof:{value:new THREE.Vector2()}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform vec2 dof;uniform sampler2D tDiffuse;uniform vec3 sp;uniform float k,asp;uniform sampler2D ao;uniform vec2 px;varying vec2 v;void main(){vec3 c=textureLod(tDiffuse,v,0.).rgb;
 {vec3 n=textureLod(tDiffuse,v+vec2(0.,px.y),0.).rgb+textureLod(tDiffuse,v-vec2(0.,px.y),0.).rgb+textureLod(tDiffuse,v+vec2(px.x,0.),0.).rgb+textureLod(tDiffuse,v-vec2(px.x,0.),0.).rgb;c=max(c+clamp(c-n*.25,-.12,.12)*.55,0.);}
 {vec2 g=px*2.;float o=0.,w=0.,z0=textureLod(ao,v,0.).g;for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){vec2 s=texture2D(ao,v+(vec2(float(i),float(j))-.5)*g).rg;float q=1./(1.+abs(s.g-z0)*9.);o+=s.r*q;w+=q;}o/=w;float b=dot(c,vec3(.3,.6,.1));c*=mix(vec3(1.),mix(vec3(.36,.30,.34),vec3(1.),o),1.-.55*smoothstep(.7,2.2,b));}
 if(sp.z>0.){vec2 d=(sp.xy-v)/22.;float j=fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);vec2 p=v+d*j;vec3 a=vec3(0.);float w=1.;for(int i=0;i<22;i++){vec3 s=textureLod(tDiffuse,clamp(p,0.,1.),0.).rgb;a+=max(s-vec3(.75),0.)*w;p+=d;w*=.955;}vec2 q=(sp.xy-v)*vec2(asp,1.);c+=min(a/22.,vec3(1.2))*vec3(1.,.72,.42)*sp.z*(.85-.6*k)*exp(-dot(q,q)*.9);}
 if(dof.y>0.){float r=0.;for(int i=0;i<9;i++){vec2 q=v+(vec2(float(i%3),float(i/3))-1.)*px*1.4;r+=clamp((textureLod(ao,q,0.).g/dof.x-1.25)*1.1,0.,1.)/9.;}r*=dof.y;if(r>.03){vec3 a=vec3(0.);float w=0.;float j0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<44;i++){float k=sqrt((float(i)+j0)/44.),t=float(i)*2.39996+j0*6.2832;vec2 q=v+vec2(cos(t)/asp,sin(t))*k*r*.02;float g=smoothstep(1.1,1.4,textureLod(ao,q,0.).g/dof.x)+.001;vec3 s=textureLod(tDiffuse,q,0.).rgb;g*=1.+dot(s,vec3(.5));a+=s*g;w+=g;}c=mix(c,a/w,smoothstep(.03,.2,r));}}
 float l=dot(c,vec3(.25,.65,.1));c=mix(vec3(l),c,1.08);c*=mix(mix(vec3(.90,.98,1.13),vec3(1.05,1.,.93),smoothstep(.04,.6,l)),vec3(.95,.98,1.06),k);c+=(vec3(.012,.008,.016))*(1.-min(l*3.,1.));float r=length(v-.5);c*=1.-.42*smoothstep(.42,.85,r);gl_FragColor=vec4(c,1.);}`};let grade;
// contact shadows from depth, half resolution
let ao;const AO=()=>{const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false,minFilter:THREE.LinearFilter});const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{d:{value:null},ip:{value:new THREE.Matrix4()},pj:{value:new THREE.Matrix4()},px:{value:new THREE.Vector2()}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D d;uniform mat4 ip,pj;uniform vec2 px;varying vec2 v;
 vec3 P(vec2 u){vec4 p=ip*vec4(vec3(u,textureLod(d,u,0.).r)*2.-1.,1.);return p.xyz/p.w;}
 void main(){vec3 p=P(v);if(-p.z>90.){gl_FragColor=vec4(1.,-p.z,0.,1.);return;}
  vec3 r=P(v+vec2(px.x,0.))-p,l=p-P(v-vec2(px.x,0.)),t=P(v+vec2(0.,px.y))-p,b=p-P(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
  vec2 q=mod(gl_FragCoord.xy,4.);float j=(q.x*4.+q.y+mod(q.x*7.+q.y*3.,4.)*.25)/16.;float o=0.;
  for(int s=0;s<2;s++){float R=s==0?.42:1.5;for(int i=0;i<7;i++){float a=(float(i)+j)*2.39996+float(s)*1.7,k=sqrt((float(i)+.4+j*.5)/7.5);vec2 u=v+vec2(cos(a),sin(a))*k*R*vec2(pj[0][0],pj[1][1])*.5/-p.z;vec3 e=P(u)-p;float L=length(e);o+=max(dot(n,e)/max(L,.001)-.13-.004*-p.z,0.)*smoothstep(R*2.2,R*.3,L);}}
  gl_FragColor=vec4(clamp(1.-o/14.*2.7,0.,1.),-p.z,0.,1.);}`});const q=new FullScreenQuad(m);
 return{rt,m,needsSwap:false,enabled:true,setSize(w,h){rt.setSize(w>>1,h>>1);m.uniforms.px.value.set(1/w,1/h);grade.uniforms.px.value.set(1/w,1/h)},render(r,w,rd){m.uniforms.d.value=rd.depthTexture;m.uniforms.ip.value.copy(cam.projectionMatrixInverse);m.uniforms.pj.value.copy(cam.projectionMatrix);r.setRenderTarget(rt);q.render(r)},dispose(){}}};
if(!touch){comp=new EffectComposer(R,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)}));comp.addPass(new RenderPass(scene,cam));ao=AO();comp.addPass(new UnrealBloomPass(new THREE.Vector2(512,512),.26,.7,1.0));grade=new ShaderPass(GRADE);grade.uniforms.ao.value=ao.rt.texture;comp.insertPass(ao,1);comp.addPass(grade);comp.addPass(new OutputPass())}
size();

// ---------- light: golden hour at the start, blue dusk at the quay
const G=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k),moonDir=W.U.moon.value,sunDir=W.U.sun.value,ld=new V();
let tod=-1;
function setTime(k){if(Math.abs(k-tod)<.002)return;tod=k;W.U.k.value=k;const h=G(0xf0a45e,0x26304f,k);HU.uCool.value.copy(G(0xb0a39a,0x222c4a,k));HU.uWarm.value.copy(G(0xffb468,0x584a6a,k)).multiplyScalar(lerp(1.2,1,k));HU.uDen.value=lerp(.0025,.0019,k);relight(k);
  hemi.color.copy(G(0xb4c6ea,0x7186c0,k));hemi.groundColor.copy(G(0xb08a68,0x3a3648,k));hemi.intensity=lerp(.8,1.15,k);
  sun.color.copy(G(0xffc488,0x9fb6ee,cl((k-.45)*3,0,1)));sun.intensity=k<.6?lerp(8.5,1.2,k/.6):lerp(1.2,2.6,(k-.6)/.4);
  ld.copy(sunDir).lerp(moonDir,cl((k-.5)*5,0,1)).normalize();
  W.lit.forEach(m=>m.emissiveIntensity=lerp(1.1,2.1,k));W.glow.color.setScalar(lerp(.75,1.25,k));W.sky.moon.material.opacity=lerp(.12,1,k);R.toneMappingExposure=lerp(1.1,1.22,k)}

// ---------- sound, all synthesised
let A,master,noise;
const snd={init(){if(A)return A.resume();try{A=new AudioContext()}catch{return}master=A.createGain();master.gain.value=.55;const c=A.createDynamicsCompressor();master.connect(c);c.connect(A.destination);
    noise=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const w=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();w.buffer=noise;w.loop=true;f.type='lowpass';f.frequency.value=320;g.gain.value=.05;w.connect(f).connect(g).connect(master);w.start();this.tune();
    import('./voice.js').then(async m=>{for(const k in m.default){const b=await A.decodeAudioData(Uint8Array.from(atob(m.default[k]),c=>c.charCodeAt(0)).buffer),d=b.getChannelData(0),n=Math.floor(b.sampleRate/60),e=[];let mx=0;for(let i=0;i<d.length;i+=n){let s=0;for(let j=i;j<i+n&&j<d.length;j+=3)s+=d[j]*d[j];s=Math.sqrt(s/n*3);e.push(s);mx=Math.max(mx,s)}this.V[k]={b,e:e.map(x=>cl((x/mx-.06)*1.55,0,1))}}}).catch(()=>0)},V:{},
  voice(k,vol=1,text=''){const v=this.V[k],t0=time;if(!v||!A){const d=1.2+text.length*.055;return{d,env:()=>{const t=time-t0;return t<d-.4?Math.max(0,.5+.5*Math.sin(t*17))*(.5+.5*Math.sin(t*5.3)):0},stop(){}}}
    const s=A.createBufferSource(),g=A.createGain();s.buffer=v.b;g.gain.value=vol*1.5;s.connect(g).connect(master);s.start();return{d:v.b.duration,env:()=>v.e[Math.floor((time-t0)*60)]||0,stop(){try{s.stop()}catch{}}}},
  burst(f0,f1,len,vol,type='lowpass',when=0){if(!A)return;const t=A.currentTime+when,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=noise;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f).connect(g).connect(master);s.start(t,Math.random());s.stop(t+len)},
  tone(f0,f1,len,vol,type='sine',when=0){if(!A)return;const t=A.currentTime+when,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(master);o.start(t);o.stop(t+len)},
  shot(d=0,rifle=0){const v=1/(1+d*.05);this.burst(rifle?5200:4200,180,rifle?.5:.32,.95*v);this.tone(rifle?150:190,42,.18,.8*v,'triangle');this.burst(900,120,.9,.22*v,'lowpass',.06)},
  whistle(v=.1){for(let i=0;i<2;i++){this.tone(2300,2380,.32,v,'square',i*.42);this.tone(2520,2460,.32,v*.7,'sine',i*.42)}},
  step(k=1){this.burst(rand(500,800),160,.09,.11*k);if(P&&P.z<-229)this.tone(rand(90,120),60,.05,.05*k,'triangle')},clink(d=0){this.tone(1500,900,.07,.12/(1+d*.1),'triangle');this.tone(2300,1700,.05,.07/(1+d*.1),'triangle',.05)},click(){this.tone(1900,700,.04,.12,'square')},hurt(){this.tone(130,60,.25,.6,'sawtooth')},knock(){for(let i=0;i<3;i++)this.tone(170,80,.1,.7,'triangle',i*.2)},creak(){for(let i=0;i<7;i++)this.tone(rand(260,420),rand(200,300),.09,.035,'sawtooth',i*.075);this.burst(300,90,.3,.14,'lowpass',.62)},bell(){for(const[f,v]of[[220,.25],[441,.18],[587,.12],[883,.07]])this.tone(f,f*.995,4,v)},
  tune(){ // a slow reed line over a drone, in the manner of a duduk
    const S=[0,1,4,5,7,8,11,12],base=196;const play=()=>{if(!A)return;const t=A.currentTime+.1;let q=0,n=4;for(let i=0;i<9;i++){n=cl(n+Math.floor(rand(-2,3)),0,7);const L=rand(.9,2.3),f=base*2**(S[n]/12),o=A.createOscillator(),v=A.createOscillator(),vg=A.createGain(),lp=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*.975,t+q);o.frequency.linearRampToValueAtTime(f,t+q+.14);v.frequency.value=5;vg.gain.value=f*.007;v.connect(vg).connect(o.frequency);lp.type='lowpass';lp.frequency.value=720;lp.Q.value=3;g.gain.setValueAtTime(0,t+q);g.gain.linearRampToValueAtTime(.075,t+q+.2);g.gain.linearRampToValueAtTime(0,t+q+L);o.connect(lp).connect(g).connect(master);o.start(t+q);v.start(t+q);o.stop(t+q+L);v.stop(t+q+L);q+=L*.86}
      for(const f of[98,147]){const o=A.createOscillator(),lp=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';o.frequency.value=f;lp.frequency.value=260;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+2);g.gain.linearRampToValueAtTime(0,t+q+2);o.connect(lp).connect(g).connect(master);o.start(t);o.stop(t+q+2.1)}setTimeout(play,(q+rand(3,8))*1000)};play()}};

// ---------- people
const skinMat0=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82});
const gunMat=new THREE.MeshStandardMaterial({color:0x2b2d33,metalness:.6,roughness:.32}),woodMat=new THREE.MeshStandardMaterial({color:0x5b3820,roughness:.6}),steel=new THREE.MeshStandardMaterial({color:0xc8ccd4,metalness:.7,roughness:.25}),bladeM=new THREE.MeshStandardMaterial({color:0x8f959f,metalness:.55,roughness:.24,vertexColors:true,side:2});
const part=(g,m,x,y,z,p)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;p.add(q);return q};
function makeGun(kind){const g=new THREE.Group();
  if(kind==='sabre'){ // a curved Ottoman cavalry sabre: ground edge, fuller, brass guard with knuckle bow, wire-bound grip
    const n=18,p=[],ix=[],c=[];for(let i=0;i<=n;i++){const t=i/n,z=.075+t*.8,y=.012-.02*t+.115*t*t,w=.0165*(t<.86?1-t*.18:(1-t)/.14*.845+.02),h=.0032*(1-t*.6);for(const[a,b,k]of[[0,w,.55],[h,w*.3,.8],[h*.35,-w*.25,.62],[0,-w,1.25],[-h*.35,-w*.25,.62],[-h,w*.3,.8]]){p.push(a,y+b,z);c.push(k,k,k*1.03)}}
    for(let i=0;i<n;i++)for(let k=0;k<6;k++){const a=i*6+k,b=i*6+(k+1)%6;ix.push(a,a+6,b,b,a+6,b+6)}const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));bg.setAttribute('color',new THREE.Float32BufferAttribute(c,3));bg.setIndex(ix);bg.computeVertexNormals();part(bg,bladeM,0,0,0,g);
    part(new THREE.CylinderGeometry(.0125,.015,.125,12),gunMat,0,0,.005,g).rotation.x=1.57;for(let i=0;i<9;i++)part(new THREE.TorusGeometry(.0142,.0012,5,14),brassM,0,0,-.05+i*.013,g);part(new THREE.SphereGeometry(.019,12,9),brassM,0,.004,-.064,g);
    const q=part(new THREE.CylinderGeometry(.03,.03,.007,20),brassM,0,0,.073,g);q.rotation.x=1.57;q.scale.set(.7,1,1.25);const bow=part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,-.034,.072],[0,-.058,.04],[0,-.056,-.02],[0,-.028,-.062],[0,-.004,-.066]].map(v=>new THREE.Vector3(...v))),20,.0042,7),brassM,0,0,0,g);bow.scale.x=1.5}
  else if(kind==='rifle'){const s=props.getObjectByName('bolt_action_rifle_7_62').clone(true);s.position.set(0,0,0);s.rotation.set(0,-Math.PI/2,0);s.scale.setScalar(1);s.traverse(o=>{o.castShadow=true;if(o.material)o.material.color.set(0x9c8f8a)});const h=new THREE.Group();h.add(s);h.position.set(0,-.1,.33);g.add(h)}
  else{const c=(a,b,l,m,x,y,z)=>{const q=part(new THREE.CylinderGeometry(a,b,l,14),m,x,y,z,g);q.rotation.x=Math.PI/2;return q};c(.0085,.0095,.125,gunMat,0,.055,.135);c(.02,.02,.042,gunMat,0,.047,.045);for(let i=0;i<7;i++){const a=i/7*6.28;c(.0042,.0042,.0425,steel,Math.cos(a)*.0135,.047+Math.sin(a)*.0135,.046)}part(new THREE.BoxGeometry(.016,.05,.095),gunMat,0,.042,.03,g);const p=part(new THREE.BoxGeometry(.026,.105,.04),woodMat,0,-.02,-.012,g);p.rotation.x=.32;part(new THREE.TorusGeometry(.018,.0028,6,14),gunMat,0,.01,.035,g).rotation.y=1.57;part(new THREE.BoxGeometry(.006,.02,.01),gunMat,0,.082,-.012,g);part(new THREE.BoxGeometry(.004,.01,.012),gunMat,0,.07,.192,g)}
  return g}
const brassM=new THREE.MeshStandardMaterial({color:0xb88a3c,metalness:.8,roughness:.35});
const rig=(n,w)=>makeRig(scene,CAST[n]?n:'anahit',w,makeGun);
const face=(r,yaw,dt,k=10)=>{let d=(yaw-r.root.rotation.y)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;r.root.rotation.y+=d*Math.min(1,dt*k)};

// ---------- world queries
const inside=(x,z,r=.4)=>{if(z>Z0-1||z<QUAY+1)return false;const d=x-cx(z);return d<wid(z,1)-r&&d>-wid(z,-1)+r};
function push(p,r=.38){for(const o of obst){const dx=p.x-o.x,dz=p.z-o.z;if(o.r){const d=Math.hypot(dx,dz),q=o.r+r;if(d<q&&d>0){p.x=o.x+dx/d*q;p.z=o.z+dz/d*q}}else{const ax=o.hx+r-Math.abs(dx),az=o.hz+r-Math.abs(dz);if(ax>0&&az>0){if(ax<az)p.x+=Math.sign(dx||1)*ax;else p.z+=Math.sign(dz||1)*az}}}}
function walk(p,vx,vz,dt){const nx=p.x+vx*dt,nz=p.z+vz*dt;if(inside(nx,nz)){p.x=nx;p.z=nz}else if(inside(p.x,nz))p.z=nz;else{const c=cl(p.x,cx(nz)-wid(nz,-1)+.41,cx(nz)+wid(nz,1)-.41);if(Math.abs(c-p.x)<.5&&inside(c,nz,.4)){p.x=c;p.z=nz}else if(inside(nx,p.z))p.x=nx}push(p);const c=cl(p.x,cx(p.z)-wid(p.z,-1)+.41,cx(p.z)+wid(p.z,1)-.41);p.x=c;p.y=base(p.x,p.z)}
ground.floor=floor;ground.slope=slope;
function cast(o,d,max){let best=max;for(const b of obst){if(b.r){const ox=o.x-b.x,oz=o.z-b.z,A2=d.x*d.x+d.z*d.z,B=ox*d.x+oz*d.z,C=ox*ox+oz*oz-b.r*b.r,q=B*B-A2*C;if(q>0){const t=(-B-Math.sqrt(q))/A2;if(t>0&&t<best&&o.y+d.y*t<b.y1)best=t}continue}
    let a=0,e=best;for(const[p,v,l,h]of[[o.x,d.x,b.x-b.hx,b.x+b.hx],[o.y,d.y,b.y0,b.y1],[o.z,d.z,b.z-b.hz,b.z+b.hz]]){if(Math.abs(v)<1e-6){if(p<l||p>h){a=1;e=0}continue}let t1=(l-p)/v,t2=(h-p)/v;if(t1>t2)[t1,t2]=[t2,t1];a=Math.max(a,t1);e=Math.min(e,t2)}if(a<e&&a>0)best=a}
  for(let t=0;t<best;t+=.4){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;if(y<(z<QUAY?0:gh(z)))return t;if(z>QUAY&&y<gh(z)+16&&!inside(x,z,0))return t}return best}
const los=(a,b)=>{const d=b.clone().sub(a),L=d.length();return cast(a,d.divideScalar(L),L)>=L-.3};

// ---------- effects
const fx=[],dotT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.4,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
function puff(p,color,s0,s1,life,op=.6,vy=.4,add=0,v){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotT,color,opacity:op,depthWrite:false,transparent:true,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));s.position.copy(p);s.scale.setScalar(s0);scene.add(s);fx.push({s,t:0,life,s0,s1,op,v:v||new V(rand(-.2,.2),vy,rand(-.2,.2))})}
const trM=new THREE.MeshBasicMaterial({color:0xffdf9a,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false});
function tracer(a,b){const L=a.distanceTo(b);if(L<1)return;const m=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,L,4),trM);m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize());scene.add(m);fx.push({s:m,t:0,life:.06,tr:1})}
function muzzle(p){fear=9;flash.position.copy(p);flash.intensity=26;puff(p,0xffc56a,.35,.7,.07,1,0,1);puff(p,0xcfc4b4,.15,1,.9,.3,.5)}
const hitFx=p=>{puff(p,0xffd9a0,.1,.3,.12,.9,0,1);for(let i=0;i<3;i++)puff(p,0xc9b79c,.1,.7,.7,.45,rand(.2,.9))};
const dust=(()=>{const n=260,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([rand(-14,14),rand(0,8),rand(-14,14)],i*3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const p=new THREE.Points(g,new THREE.PointsMaterial({map:dotT,color:0xffcf90,size:.055,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending}));p.frustumCulled=false;scene.add(p);return p})();

const CIV=['c_jurgen','c_alfred','w_greek','w_carsaf','w_grandmother','w_sephardic','m_hamal','m_simit','m_grocer','m_clerk','m_levantine','m_sailor','w_seamstress','w_matron','m_poet','anahit','w_student','m_dervish','m_waiter','w_nurse','m_tram','w_flowers','m_printer','w_lady','m_coffee','w_widow','m_fisher'].sort(()=>Math.random()-.5);let crowdT=0,crowd=[],fear=0,nextC=0,civT=0;
// ---------- game state
const GUN={revolver:{n:'Nagant revolver',cap:7,dmg:45,rate:.34,rel:1.7,spread:.006,kick:.02},rifle:{n:'Mauser rifle',cap:5,dmg:115,rate:1.05,rel:2.3,spread:.002,kick:.045}};
let S,mode='menu',P,hero,foes=[],npcs=[],timers=[],keys={},yaw=0,pit=0,aimT=0,ads=0,cd=0,rel=0,recoil=0,useT=0,shake=0,camD=2.8,lastHit=9,sayT=0,time=0,endT=0,fire=0;
const fresh=()=>({z:4,x:-1.6,hp:100,got:0,warned:[],kills:0,w:'revolver',am:{revolver:7,rifle:0},res:{revolver:35,rifle:0},has:0,done:{},hold:0,boat:0});
const say=(t,s=4.5)=>{const e=$('say');e.textContent=t;e.style.opacity=1;sayT=s};
let life;const boat=new THREE.Group();{const hull=new THREE.Shape();hull.moveTo(0,-3.6);hull.quadraticCurveTo(1.15,-1,.85,2.4);hull.lineTo(.4,3.2);hull.lineTo(-.4,3.2);hull.lineTo(-.85,2.4);hull.quadraticCurveTo(-1.15,-1,0,-3.6);const g=new THREE.ExtrudeGeometry(hull,{depth:.05,bevelEnabled:false});g.rotateX(Math.PI/2);const m=new THREE.Mesh(g,patch(new THREE.MeshStandardMaterial({color:0x7a4a28,roughness:.6}),.6));m.position.y=.84;m.scale.set(.86,1,.86);boat.add(m);{const h=W.hullG.clone().scale(1,1.42,1.12),n=h.attributes.position.count,c=new Float32Array(n*3),p=h.attributes.position,A=new THREE.Color(0x8a5a38),B=new THREE.Color(0x2f5f74),K=new THREE.Color(0xe2d6bc);for(let i=0;i<n;i++){const y=p.getY(i)-.55*Math.pow(Math.abs(p.getZ(i))/3.7,3),q=y>.86?K:y>.6?B:A;c.set([q.r,q.g,q.b],i*3)}h.setAttribute('color',new THREE.BufferAttribute(c,3));const q=new THREE.Mesh(h,W.hullM);q.castShadow=q.receiveShadow=true;boat.add(q)}for(const q of[.78,-1.72]){part(new THREE.BoxGeometry(1.5,.07,.42),woodMat,0,1.24,q,boat);for(const e of[-.6,.6])part(new THREE.BoxGeometry(.08,.5,.36),woodMat,e,1,q,boat)}const l=new THREE.Mesh(new THREE.BoxGeometry(.1,.16,.1),new THREE.MeshBasicMaterial({color:0xffc070}));l.position.set(0,1.7,-3);boat.add(l);part(new THREE.CylinderGeometry(.03,.03,.9,6),woodMat,0,1.2,-3,boat);for(const s of[-1,1]){const o=part(new THREE.CylinderGeometry(.03,.05,3.6,6),woodMat,s*1.5,.85,.6,boat);o.rotation.z=s*1.35;o.name='oar'+s;boat['o'+s]=o}const skiff=boat.clone(true);scene.add(boat);boat.position.set(-6,0,-540);life=makeLife(scene,W,{snd,skiff,touch})}
const yusuf=rig('yusuf',null);boat.add(yusuf.root);yusuf.root.position.set(0,.84,.9);let sexton=rig(CAST.m_priest?'m_priest':'yusuf',null);sexton.st=2;sexton.root.position.set(CHURCH.x+.3,gh(CHURCH.z),CHURCH.z-1.5);sexton.root.rotation.y=-Math.PI/2;
hero=rig('levon','revolver');P=hero.root.position;
const book=new THREE.Group();for(let i=0;i<4;i++)part(new THREE.BoxGeometry(.5,.1,.36),new THREE.MeshStandardMaterial({color:[0x6b1f1a,0x23402f,0x5a3a1c,0x2a2f4a][i]}),0,.05+i*.105,0,book).rotation.y=i*.2;book.position.set(CHURCH.x,gh(CHURCH.z)+.9,CHURCH.z);scene.add(book);

const KIND={polis:{m:['polis','polis2','polis3','polis4'],hp:75,w:'revolver',range:13,sp:2.7,rate:[1.3,2.3],dmg:9},jandarma:{m:['jandarma','jandarma2','jandarma3'],hp:95,w:'rifle',range:25,sp:2.2,rate:[2.1,3.2],dmg:17},sabre:{m:['polis3','polis2','polis4'],hp:70,w:'sabre',range:0,sp:4.9,rate:[1,1.3],dmg:24},komiser:{m:['komiser','hafiye'],hp:170,w:'revolver',range:15,sp:2.6,rate:[.8,1.4],dmg:11}};
function spawn(kind,z,off=0){if(foes.filter(f=>!f.dead).length>=11)return;const k=KIND[kind],ms=k.m.filter(n=>CAST[n]),r=rig((ms.length?ms:['polis'])[Math.floor(Math.random()*(ms.length||1))],k.w),p=r.root.position;p.set(cx(z)+cl(off,-wid(z,-1)+.8,wid(z,1)-.8),0,z);push(p);p.y=gh(z);foes.push({k,kind,r,p,hp:k.hp,cd:rand(1,2.2),goal:p.clone(),gt:0,see:0,lt:Math.random()*.3,dead:0,aim:0,sp:0})}
const WAVES=[[-6,[['polis',-46,3],['polis',-54,-3]],'You! Stop! Papers!'],[-40,[['polis',-84,2],['sabre',-82,-3],['polis',-90,0]]],[-124,[['polis',-160,2],['jandarma',-170,-2],['polis',-156,-3]],'He has the books! Stop him!'],[-160,[['jandarma',-196,8],['polis',-212,3],['jandarma',-220,14],['komiser',-216,0]]],[-196,[['sabre',-180,2],['polis',-178,-2]]],[-236,[['polis',-268,1],['polis',-276,-1],['jandarma',-288,0]]],[-280,[['sabre',-306,1],['polis',-314,-1],['polis',-252,0]]],[-318,[['polis',-346,-10],['jandarma',-360,12],['polis',-352,4]],'The quay! Close off the quay!']];
const after=(s,f)=>timers.push([s,f]);
const CARD={press:['The printing house','Dusk, Pera. They have come for the typesetters too. You leave by the back door with a revolver and the last proof sheet.'],church:['The registers','Three hundred families, in four books. Father Ghevont has kept them for thirty years. Tonight they must disappear.'],tower:['Under the tower','The gendarmes have closed the square. Every lane to the water starts on its far side.'],stairs:['The stairs to Galata','Behind the lattices people are awake and listening. Nobody lights a second lamp.'],quay:['The quay','Below the bridge a boatman waits without a lantern. Hold on until he can land.']};let cardT=0;
function card(n){if(S.card?.includes(n)||self.__rs?.dry||self.__rs?.plain)return;(S.card||=[]).push(n);keys={};fire=0;$('ci').src=`tex/s_${n}.jpg`;$('ct').textContent=CARD[n][0];$('cp').textContent=CARD[n][1];$('card').classList.add('on');$('hud').classList.remove('on');mode='card';cardT=performance.now()}
function uncard(){if(mode!=='card'||performance.now()-cardT<600)return;$('card').classList.remove('on');show('play');cd=.4;save=JSON.stringify({...S,x:P.x,z:P.z})}
// ---------- close up conversations
let T;const headAt=r=>r.b.Head.getWorldPosition(new V()).add(new V(0,.075,0));
function talk(r,key,text,done){if(self.__rs?.dry||self.__rs?.plain){say(text,6);done?.();return}keys={};fire=0;$('dir').style.opacity=0;const v=snd.voice(key,1,text);T={r,v,t:0,d:v.d+.5,done,sh:headAt(r)};r.say=v.env;say(text,99);$('hud').classList.add('talk');mode='talk'}
function hush(){if(mode!=='talk'||T.t<.35)return;const q=T;q.v.stop();q.r.say=null;T=null;$('hud').classList.remove('talk');sayT=.01;if(grade)grade.uniforms.dof.value.y=0;hero.root.visible=true;mode='play';cd=.35;q.done?.()}
function talkStep(dt){const r=T.r;T.t+=dt;const y=r.root.rotation.y,f=new V(Math.sin(y),0,Math.cos(y)),s=new V(Math.cos(y),0,-Math.sin(y)),h=headAt(r);T.sh.lerp(h,Math.min(1,dt*3));const D=1.02-Math.min(.14,T.t*.02);
  cam.position.copy(T.sh).addScaledVector(f,D).addScaledVector(s,.3).add(new V(0,.02,0));look2.copy(T.sh).addScaledVector(s,.075).add(new V(0,-.035,0));cam.lookAt(look2);if(cam.fov!==30){cam.fov=30;cam.updateProjectionMatrix()}
  r.look={x:cam.position.x,y:cam.position.y-1.62,z:cam.position.z};if(r!==yusuf&&r!==sexton)pose(r,dt,0,0);hero.root.visible=false;if(hero.gun)hero.gun.visible=false;if(grade)grade.uniforms.dof.value.set(D,1);T.key=T.sh.clone().addScaledVector(f,.8).addScaledVector(s,-.75).add(new V(0,.45,0));if(T.t>T.d)hush()}
addEventListener('pointerdown',hush);addEventListener('keydown',e=>{if(!e.repeat)hush()});
addEventListener('pointerdown',uncard);addEventListener('keydown',e=>{if(!e.repeat)uncard()});
function reset(s){S=s;foes.forEach(f=>f.r.root.removeFromParent());npcs.forEach(n=>n.r.root.removeFromParent());foes=[];npcs=[];timers=[];crowd.forEach(c=>c.r.root.removeFromParent());crowd=[];crowdT=0;fear=0;P.set(S.x,base(S.x,S.z),S.z);yaw=0;pit=.02;aimT=ads=cd=rel=recoil=useT=shake=0;lastHit=9;fire=0;keys={};hop=hero.vault=pull=null;dashT=busyT=0;vel.x=vel.z=0;camY=null;hero.tw=hero.fx=hero.fz=hero.fvx=hero.fvz=0;hero.lx=undefined;doors.forEach((d,i)=>d.done=S.warned.includes(i));book.visible=!S.got;hero.setGun(S.w);hero.root.visible=true;if(ride.length)sitDown();boat.position.set(-6,0,S.boat?-401.5:-540);S.hold=S.boat?0:S.hold>0?55:S.hold;if(hero.busy){hero.mx.stopAllAction();hero.busy=null;for(const k in hero.act)hero.act[k].reset().play()}hero.root.rotation.set(0,Math.PI,0);save=JSON.stringify(S)}
let save;const check=()=>{S.x=P.x;S.z=P.z;save=JSON.stringify(S)};
function show(m){mode=m;for(const i of['menu','pause','dead','end'])$(i).classList.toggle('on',i===m);$('hud').classList.toggle('on',m==='play');if(m!=='play'&&document.pointerLockElement)document.exitPointerLock()}
const grab=()=>{if(touch)return;try{$('c').requestPointerLock()?.catch?.(()=>0)}catch{}};
function start(){snd.init();reset(fresh());show('play');grab();say('They are in the next street already. The registers in Holy Trinity church list every family. Get there first.',7);card('press');after(7.5,()=>say('Blue doors belong to people on the list. Knock and warn them.',5))}
$('go').onclick=$('rs').onclick=start;$('re').onclick=()=>{snd.init();show('play');grab()};$('ag').onclick=()=>{snd.init();reset(JSON.parse(save));S.hp=100;show('play');grab()};

// ---------- input
addEventListener('keydown',e=>{if(mode!=='play')return;keys[e.code]=1;if(/Arrow|Space|Tab/.test(e.code))e.preventDefault();if(e.repeat)return;if(e.code==='KeyR')reload();if(e.code==='Space')leap();if(e.code==='Digit1')swap('revolver');if(e.code==='Digit2')swap('rifle');if(e.code==='KeyP'||e.code==='Escape')show('pause')});
addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{keys={};fire=0});
let locked=0,mx=0;document.addEventListener('pointerlockchange',()=>{const l=document.pointerLockElement;if(!l&&locked&&mode==='play')show('pause');locked=!!l});
const look=(dx,dy,k)=>{const q=k*(ads>.5?.6:1);yaw-=dx*q;pit=cl(pit-dy*q,-.75,.75)};
addEventListener('mousemove',e=>{if(mode==='play'&&!touch){look(e.movementX,e.movementY,.0023);mx=locked?0:(e.clientX/innerWidth-.5)*2}});
addEventListener('mousedown',e=>{if(mode!=='play'||touch)return;if(!locked)grab();if(e.button===0){fire=1;shoot()}if(e.button===2)keys.ads=1});addEventListener('mouseup',e=>{if(e.button===0)fire=0;if(e.button===2)keys.ads=0});addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',()=>{if(mode==='play')swap(S.w==='rifle'?'revolver':'rifle')},{passive:true});
const stick={id:null,x:0,y:0},lk={id:null};
if(touch){const c=$('c');c.addEventListener('pointerdown',e=>{if(mode!=='play')return;if(e.clientX<innerWidth*.45&&stick.id===null)Object.assign(stick,{id:e.pointerId,ox:e.clientX,oy:e.clientY,x:0,y:0});else Object.assign(lk,{id:e.pointerId,x:e.clientX,y:e.clientY})});
  addEventListener('pointermove',e=>{if(e.pointerId===stick.id){stick.x=cl((e.clientX-stick.ox)/50,-1,1);stick.y=cl((e.clientY-stick.oy)/50,-1,1)}else if(e.pointerId===lk.id){look(e.clientX-lk.x,e.clientY-lk.y,.006);lk.x=e.clientX;lk.y=e.clientY}});
  for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===stick.id)Object.assign(stick,{id:null,x:0,y:0});if(e.pointerId===lk.id)lk.id=null;fire=0;keys.KeyE=0});
  $('tf').onpointerdown=e=>{fire=1;shoot();Object.assign(lk,{id:e.pointerId,x:e.clientX,y:e.clientY})};$('te').onpointerdown=()=>keys.KeyE=1;$('tr').onclick=reload;$('tj').onclick=leap;$('tw').onclick=()=>swap(S.w==='rifle'?'revolver':'rifle')}
function swap(w){if(w===S.w||w==='rifle'&&!S.has)return;S.w=w;rel=0;cd=.4;hero.setGun(w);snd.click()}
function reload(){const g=GUN[S.w];if(rel>0||S.am[S.w]>=g.cap||!S.res[S.w])return;rel=g.rel;snd.click();{const rt=new V(Math.cos(yaw),0,-Math.sin(yaw));if(S.w==='rifle')after(.3,()=>life.shells(muz(hero).addScaledVector(fwd(),-.55),1,rt));else after(.34,()=>life.shells(muz(hero).addScaledVector(fwd(),-.2),g.cap-S.am[S.w],rt))}for(let i=1;i<5;i++)after(i*g.rel/5,()=>snd.click())}

// ---------- shooting
const fwd=()=>new V(-Math.sin(yaw)*Math.cos(pit),Math.sin(pit),-Math.cos(yaw)*Math.cos(pit));
const muz=r=>(r.muzzle||r.root.position).clone();
function sphere(o,d,c,r){const x=c.clone().sub(o),b=x.dot(d),q=x.lengthSq()-b*b;return b>0&&q<r*r?b-Math.sqrt(r*r-q):Infinity}
const N3=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]].map(a=>new V(...a)),HB=new Uint16Array(4*81);
// where a bullet lands: read the depth already drawn under the sight, so the scar sits on the carved stone itself and not on the collision box
function scar(d,L,end){if(!ao||self.__rs?.dry){life.impact(end,d.clone().negate(),0);return}
  const p=cam.position.clone().addScaledVector(d,10).project(cam),w=ao.rt.width,h=ao.rt.height,x=Math.round((p.x+1)/2*w)-4,y=Math.round((p.y+1)/2*h)-4;if(x<0||y<0||x+9>w||y+9>h)return;R.readRenderTargetPixels(ao.rt,x,y,9,9,HB);
  const at=(i,j)=>{const z=THREE.DataUtils.fromHalfFloat(HB[(j*9+i)*4+1]);return new V((x+i+.5)/w*2-1,(y+j+.5)/h*2-1,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(1).multiplyScalar(z/Math.max(.05,new V((x+i+.5)/w*2-1,(y+j+.5)/h*2-1,.5).unproject(cam).sub(cam.position).normalize().dot(cam.getWorldDirection(new V)))).add(cam.position)};
  const c=at(4,4),D=c.distanceTo(cam.position);if(!(D>1.5&&D<85)||D<L+camD*.95-2.5)return;const n=at(8,4).sub(at(0,4)).cross(at(4,8).sub(at(4,0))).normalize();let b=null,B=.8;for(const q of N3){const k=q.dot(n);if(k>B){B=k;b=q}}end.copy(c);life.impact(c,b||d.clone().negate(),b?1:0)}
function shoot(){const g=GUN[S.w];if(cd>0||rel>0||mode!=='play')return;if(!S.am[S.w]){snd.click();cd=.3;reload();return}
  S.am[S.w]--;cd=g.rate;aimT=1.6;hero.a=1;hero.root.rotation.y=yaw+Math.PI;pose(hero,0,0,1,pit,keys.KeyC?1:0);hero.root.updateMatrixWorld(true);
  const d=fwd(),sp=g.spread*(ads>.5?.4:1)*(1+(hero.sp||0)*.5);d.x+=rand(-sp,sp);d.y+=rand(-sp,sp);d.z+=rand(-sp,sp);d.normalize();
  const o=cam.position.clone().addScaledVector(d,camD*.95);let L=cast(o,d,160),hit=null,hd=0;
  for(const f of foes)if(!f.dead){const c=f.p,H=f.r.b.Head.getWorldPosition(new V()).add(new V(0,.1,0)),q=(H.y-c.y)/1.63,h=sphere(o,d,H,.17);for(const y of[.4*q,.8*q,1.2*q]){const t=sphere(o,d,new V(c.x,c.y+y,c.z),.31);if(t<L){L=t;hit=f;hd=0}}if(h<L+.25&&h<Infinity){L=h;hit=f;hd=1}}
  const end=o.clone().addScaledVector(d,L),m=muz(hero.gun?hero:hero);muzzle(m);tracer(m,end);snd.shot(0,S.w==='rifle');kick(hero,S.w==='rifle'?1.5:1);recoil+=g.kick;shake=.5;
  for(const f of foes)f.see=Math.max(f.see,.5);
  if(hit){puff(end,0x6a1512,.1,.45,.35,.7,-.3);hurtFoe(hit,g.dmg*(hd?3:1),d,hd);$('x').classList.add('hit');setTimeout(()=>$('x').classList.remove('hit'),110)}else if(L<159){scar(d,L,end);hitFx(end)}}
function hurtFoe(f,d,v,hd){f.hp-=d;f.cd=Math.max(f.cd,.5);f.fl=.28;f.duck=0;if(v)flinch(f.r,v.x,v.z,hd?1.5:d>80?1.6:1);if(f.hp>0)return;f.dead=.001;S.kills++;const w=f.k.w;after(.7,()=>{if(w==='rifle'){if(!S.has){S.has=1;S.am.rifle=5;S.res.rifle=10;say(touch?'You took a Mauser rifle. Tap Gun to change weapon.':'You took a Mauser rifle. Press 2 to use it.')}else S.res.rifle=Math.min(30,S.res.rifle+5)}S.res.revolver=Math.min(56,S.res.revolver+(w==='rifle'?3:6))})}
function hurt(d,from){if(mode!=='play')return;S.hp-=d;lastHit=0;shake=1;snd.hurt();flinch(hero,P.x-from.x,P.z-from.z,.8);$('hurt').style.opacity=.9;const a=Math.atan2(from.x-P.x,from.z-P.z)-yaw-Math.PI;$('dir').style.transform=`rotate(${-a}rad)`;$('dir').style.opacity=1;if(S.hp<=0){S.hp=0;show('dead')}}

// ---------- enemies
function foe(f,dt){const{p,r,k}=f;
  if(f.dead){if(!r.dead){r.dead=1;r.rl=null;r.once(Math.random()<.5?'dead':'fall',.1);r.gun&&(r.gun.userData.v=0)}f.dead+=dt;pose(r,dt,0,0);if(r.gun){r.gun.position.y=Math.max(p.y+.03,r.gun.position.y-(r.gun.userData.v+=dt*9.8)*dt);if(r.gun.position.y<=p.y+.04&&!r.gun.userData.f){r.gun.userData.f=1;r.gun.rotation.set(-Math.atan(slope(p.x,p.z))*Math.cos(r.root.rotation.y),r.root.rotation.y+rand(-.9,.9),1.5);snd.clink?.(P.distanceTo(p))}}if(f.dead>16)r.root.position.y-=dt*.25;return f.dead<19}
  const dx=P.x-p.x,dz=P.z-p.z,D=Math.hypot(dx,dz);f.lt-=dt;f.cd-=dt;f.gt-=dt;f.fl=Math.max(0,(f.fl||0)-dt);
  if(f.lt<0){f.lt=.22;f.vis=D<75&&los(new V(p.x,p.y+1.6,p.z),new V(P.x,P.y+(keys.KeyC?.95:1.4),P.z))}
  if(f.vis&&D<48||D<9)f.see+=dt;
  let tx=f.goal.x,tz=f.goal.z;
  if(f.kind==='sabre'&&f.see>.2){tx=P.x;tz=P.z}else if(f.gt<0){f.gt=rand(2.4,4.6);if(f.see>.2){const s=Math.sign(p.z-P.z)||-1;let z=cl(P.z+s*(f.vis?k.range+rand(-4,5):6),QUAY+4,8);if(Math.abs(z-p.z)>16)z=p.z+Math.sign(z-p.z)*16;const a=cx(z)-wid(z,-1)+.9,b=cx(z)+wid(z,1)-.9;f.goal.set(cl(P.x+rand(-8,8),a,b),0,z)}else f.goal.set(cx(p.z)+rand(-2.5,2.5),0,cl(p.z+rand(-3,4),QUAY+4,8));tx=f.goal.x;tz=f.goal.z}
  const gx=tx-p.x,gz=tz-p.z,gd=Math.hypot(gx,gz),stop=f.kind==='sabre'?1.25:.4,sp=gd>stop&&!(f.fl>0)&&!(f.aim>0)?k.sp*(f.see>.2?1:.4):0;f.sp=lerp(f.sp,sp,Math.min(1,dt*8));
  if(f.sp>.1&&gd>.1){const ox=p.x,oz=p.z;walk(p,gx/gd*f.sp,gz/gd*f.sp,dt);if(Math.hypot(p.x-ox,p.z-oz)<f.sp*dt*.3)f.gt=Math.min(f.gt,.15)}
  for(const o of foes)if(o!==f&&!o.dead){const ax=p.x-o.p.x,az=p.z-o.p.z,q=Math.hypot(ax,az);if(q<.8&&q>0){p.x+=ax/q*dt*1.4;p.z+=az/q*dt*1.4}}
  const alert=f.see>.2,aimP=Math.atan2(P.y+1.2-p.y-1.4,D);const mv=f.sp>.12&&gd>.1,way=Math.atan2(gx,gz),rv=f.kind==='sabre'?(face(r,mv?way:Math.atan2(dx,dz),dt,8),1):steer(r,alert?Math.atan2(dx,dz):mv?way:r.root.rotation.y+(r.tw||0),way,mv,dt,8);r.look=alert?P:null;
  // between shots they get down behind whatever stands between them and Levon
  if(f.lt>.2){let cov=0;if(alert&&f.sp<.3&&D>5)for(const o of obst){const h=o.y1-p.y;if(h<.6||h>1.7||o.r)continue;const ox=o.x-p.x,oz=o.z-p.z,q=Math.hypot(ox,oz);if(q<2.1&&(ox*dx+oz*dz)/(q*D)>.55){cov=1;break}}f.cov=cov}
  f.dk=lerp(f.dk||0,f.sp<.6&&!(f.aim>0)&&((f.cov&&f.cd>.45)||(k.w==='rifle'&&f.kneel&&alert))?1:0,Math.min(1,dt*7));if(k.w==='rifle'&&f.aim>0&&f.kneel)f.dk=1;
  if(f.kind==='sabre'){pose(r,dt,f.sp,f.aim>0?1:.25,.4,0,1);if(D<1.9&&f.cd<0&&!(f.aim>0)){f.aim=.55;const a=r.once('slash',.08,0);a.timeScale=1.9;setTimeout(()=>{r.busy=null;a.fadeOut(.2);for(const k in r.act)r.act[k].reset().play()},900)}if(f.aim>0){f.aim-=dt;if(f.aim<=0){f.cd=rand(...k.rate);if(D<2.1)hurt(k.dmg,p)}}return true}
  r.bolt=k.w==='rifle'&&f.since<1?1-f.since:0;f.since=(f.since??9)+dt;pose(r,dt,f.sp,alert&&(f.vis||f.aim>0)&&!(f.cov&&f.dk>.5&&!(f.aim>0))?1:0,aimP,f.dk,rv);
  if(alert&&f.vis&&f.see>.9&&f.cd<0&&!(f.aim>0)&&foes.filter(q=>q.aim>0).length<2)f.aim=.45;
  if(f.aim>0){f.aim-=dt;if(f.aim<=0){f.cd=rand(...k.rate);r.root.updateMatrixWorld(true);const m=muz(r),tg=new V(P.x,P.y+(keys.KeyC?.8:1.25),P.z),c=cl(.72-D*.013-(hero.sp||0)*.055-(keys.KeyC?.15:0)-(dashT>-.1||hop?.4:0),.04,.7)*(S.hold>0?.75:1),hit=Math.random()<c&&f.vis;if(!hit){tg.x+=rand(-1,1);tg.y+=rand(-.3,1);tg.z+=rand(-1,1)}kick(r,1);f.since=0;f.kneel=Math.random()<.5;muzzle(m);tracer(m,tg);snd.shot(D,k.w==='rifle');if(hit)hurt(k.dmg,p);else snd.burst(5200,1500,.12,.16,'bandpass')}}
  return true}

// ---------- people of the city: they stroll, and run from gunfire. Bullets never hit them.
// two people who meet stop for a word; one speaks, the other listens
let chatT=4;const part2=c=>{if(c.mate){const m=c.mate;for(const q of[c,m]){q.mate=null;q.go=0;q.r.chat=0;q.r.say=q.bark?q.r.say:null;q.met=time+40}}};
function chatStep(c,dt){if(c.mate){c.ch-=dt;const m=c.mate,d=Math.hypot(m.p.x-c.p.x,m.p.z-c.p.z);c.go=d>1.15?.9:0;if(c.ch<=0||d>7||!crowd.includes(m)||c.bark||m.bark){part2(c);return}
    if(c.lead){c.tk=(c.tk||0)-dt;if(c.tk<0){c.tk=rand(1.8,4.5);c.who=!c.who}for(const[q,on]of[[c,c.who],[m,!c.who]]){q.r.chat=on;q.r.say=on&&d<1.6?()=>Math.max(0,Math.sin(time*13+q.r.bl0)*.5+.35)*(Math.sin(time*3.1+q.r.bl0)>-.4?.8:0):null}}return}
  if(c.lead0===undefined)c.lead0=1;if(fear>0||c.bark||c.cow>0||(c.met||0)>time||mode!=='play')return;for(const m of crowd)if(m!==c&&!m.mate&&!m.bark&&(m.met||0)<time&&Math.hypot(m.p.x-c.p.x,m.p.z-c.p.z)<4.5&&Math.random()<dt*.5){c.mate=m;m.mate=c;c.lead=1;m.lead=0;c.ch=m.ch=rand(8,18);c.stop=m.stop=0;return}}
// what each of them carries and how each of them stands
const wick=n=>{const o=props.getObjectByName(n).clone(true);o.position.set(0,0,0);return o},simitM=new THREE.MeshStandardMaterial({color:0xb5702c,roughness:.7}),clothM=new THREE.MeshStandardMaterial({color:0xd9d0bd,roughness:.95}),sackM=new THREE.MeshStandardMaterial({color:0x8f744a,roughness:1}),simitG=new THREE.TorusGeometry(.055,.017,7,14);
function dressUp(r,fish=0){const n=r.name,g=new THREE.Group();let h=0;for(const c of n)h=h*31+c.charCodeAt(0)|0;h=Math.abs(h);r.st=/^w_|anahit/.test(n)?[0,2,2,3,2][h%5]:/priest|dervish/.test(n)?2:[0,1,3,4,5,1,4][h%7];
  if(n==='m_simit'){r.carry='tray';part(new THREE.CylinderGeometry(.09,.12,.05,14),clothM,0,-.02,0,g);part(new THREE.CylinderGeometry(.34,.33,.025,28),woodMat,0,.02,0,g);part(new THREE.TorusGeometry(.335,.014,6,30),woodMat,0,.045,0,g).rotation.x=1.57;for(let j=0;j<4;j++)for(let i=0;i<9-j*2;i++){const a=i/(9-j*2)*6.283+j*.4,q=part(simitG,simitM,Math.cos(a)*(.25-j*.05),.05+j*.032,Math.sin(a)*(.25-j*.05),g);q.rotation.set(1.57+Math.sin(i*7)*.12,Math.cos(i*5)*.12,0)}}
  else if(n==='m_hamal'){r.carry='load';r.palm=0;r.hunch=.62;r.rope=[0,1].map(()=>part(new THREE.CylinderGeometry(.011,.011,1,7),sackM,0,0,0,r.root)); // a crate with two rolled carpets roped on top
    const c=wick('wooden_crate_01');c.scale.set(.86,1.5,1.1);c.position.set(0,-.18,0);g.add(c);const rug=(col,x,y,z,R,L)=>{const q=part(new THREE.CylinderGeometry(R,R,L,18),col,x,y,z,g);q.rotation.z=1.57;for(const e of[-1,1]){const k=part(new THREE.TorusGeometry(R*.55,R*.13,5,16),clothM,x+e*L/2,y,z,g);k.rotation.y=1.57;const f=part(new THREE.CylinderGeometry(R*1.02,R*1.02,.05,18),clothM,x+e*(L/2-.05),y,z,g);f.rotation.z=1.57}};rug(rugA,0,.46,.06,.12,1.02);rug(rugB,.03,.45,-.17,.105,.92);rug(rugB,-.02,.64,-.05,.09,.86);
    for(const x of[-.27,.27]){const t=part(new THREE.TorusGeometry(.4,.011,5,26),sackM,x,.2,-.02,g);t.rotation.y=1.57;t.scale.set(.68,1.2,1)}}
  else if(n==='w_flowers'||n==='m_grocer'){r.carry='basket';const w=wick('wicker_basket_01');w.position.y=-.2;g.add(w);if(n==='w_flowers')for(let i=0;i<24;i++){const a=i*2.4,q=Math.sqrt(i/24)*.15,f=new THREE.Mesh(posy(i%5),posyM);f.position.set(Math.cos(a)*q*1.35,.03+Math.random()*.07,Math.sin(a)*q*.9);f.rotation.set(Math.sin(a)*q*4,Math.random()*6,-Math.cos(a)*q*4);f.scale.setScalar(rand(.85,1.25));f.castShadow=true;g.add(f)}else for(let i=0;i<17;i++){const f=part(new THREE.SphereGeometry(.036,12,9),FRUIT[i%4],Math.cos(i*2.4)*Math.sqrt(i/17)*.15,-.03+(i<9?.035:0),Math.sin(i*2.4)*Math.sqrt(i/17)*.1,g);f.scale.set(1,i%4===2?.82:.94,1)}}
  else if(n==='m_fisher'&&fish){r.carry='rod';const q=part(new THREE.CylinderGeometry(.004,.015,3.5,8),woodMat,0,.6,1.38,g);q.rotation.x=1.571-.46;part(new THREE.CylinderGeometry(.018,.018,.3,10),gunMat,0,-.02,-.05,g).rotation.x=1.571-.46;const l=part(new THREE.CylinderGeometry(.0022,.0022,4.2,4),clothM,0,1.375-2.1,2.95,g);l.castShadow=false;const f=part(new THREE.SphereGeometry(.05,12,9),new THREE.MeshStandardMaterial({color:0xb8331f,roughness:.5}),0,1.375-4.2,2.95,g);f.scale.y=1.5}
  else if(n==='m_fisher'){r.carry='pole';const q=part(new THREE.CylinderGeometry(.006,.015,3.1,6),woodMat,-.16,.25,.35,g);q.rotation.x=-1.02}
  else return;g.traverse(o=>{if(o.isMesh)o.frustumCulled=true});r.prop=g;r.root.add(g)}
const rugT=(a,b,c)=>{const e=document.createElement('canvas');e.width=e.height=128;const g=e.getContext('2d');g.fillStyle=a;g.fillRect(0,0,128,128);for(let i=0;i<8;i++){g.fillStyle=i%2?b:c;g.fillRect(0,i*16+3,128,4);for(let x=0;x<8;x++){g.save();g.translate(x*16+8,i*16+11);g.rotate(.785);g.fillStyle=(x+i)%2?b:c;g.fillRect(-3,-3,6,6);g.restore()}}const t=new THREE.CanvasTexture(e);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,3);return new THREE.MeshStandardMaterial({map:t,roughness:1})},rugA=rugT('#7d1f1c','#d9b26a','#20304a'),rugB=rugT('#27405a','#d8c7a0','#8c2f22');
const posyM=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:2})),posyG=[];function posy(i){if(posyG[i])return posyG[i];const p=[],c=[],K=x=>new THREE.Color(x),tri=(a,b,d,k)=>{p.push(...a,...b,...d);for(let q=0;q<3;q++)c.push(k.r,k.g,k.b)},A=K([0xb9322c,0xd9a62e,0xd58aa6,0xe6dfcf,0x8b5fa8][i]),B=A.clone().multiplyScalar(.6);
  for(const[n,r,y,k]of[[7,.034,0,B],[7,.027,.009,A],[5,.016,.016,A.clone().lerp(K(0xffffff),.25)]])for(let q=0;q<n;q++){const a=q/n*6.2832+y*60,w=3.1416/n*1.05,P=(t,R,h)=>[Math.sin(t)*R,y+h,Math.cos(t)*R];tri([0,y,0],P(a-w,r*.7,.004),P(a,r,.009),k);tri([0,y,0],P(a,r,.009),P(a+w,r*.7,.004),k)}
  const S=K(0x4c6b34);tri([-.003,0,0],[.003,0,0],[0,-.13,0],S);tri([0,0,-.003],[0,0,.003],[0,-.13,0],S);for(const a of[.6,2.8,4.6]){const x=Math.sin(a),z=Math.cos(a);tri([0,-.05,0],[x*.03+z*.011,-.03,z*.03-x*.011],[x*.06,-.018,z*.06],S);tri([0,-.05,0],[x*.06,-.018,z*.06],[x*.03-z*.011,-.03,z*.03+x*.011],S)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return posyG[i]=g}
const FRUIT=[0xc9862a,0xb8321f,0xd6b13a,0x7f9a3a].map(color=>new THREE.MeshStandardMaterial({color,roughness:.55}));
const FL=[0xc7342f,0xe9d9e4,0xe0a42c,0xb0508c,0xf0e6c8,0x4f6b34].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.8}));
const free0=()=>CIV.some(n=>CAST[n]);
const BARK={w_grandmother:'"Stay out of the light, my child."',m_simit:'"Simit! Hot simit! They are on every corner, brother."',m_coffee:'"Coffee, my son? No? Then walk fast. Do not run."',m_dervish:'"Come, whoever you are. Our door has no lock tonight."',w_flowers:'"Flowers, handsome? Two of them, behind the cart."',m_fisher:'"The boats still go out, boy. If you ask the right man."',m_tram:'"The last tram is stopped at the square. Soldiers got on."',m_waiter:'"We are closing early, sir. Everyone is closing early."',c_jurgen:'"I work on the railway, my friend. Do not let them put you on a train."',c_alfred:'"I will write to the ambassador tonight. God knows if it will help."',w_student:'"Levon? They took my teacher. They took him in his slippers."',w_nurse:'"If you are hurt, come to the hospital by the back gate."'};let barkT=6;
function crowdStep(dt){barkT-=dt;fear=Math.max(0,fear-dt);civT-=dt;if(mode==='play'&&free0())crowdT+=dt;const free=CIV.filter(n=>CAST[n]&&!sits.some(q=>q.r.name===n)&&!ride.some(q=>q.r.name===n)),max=mode==='menu'?7:P.z<-335?4:15;
  if(civT<0&&crowd.length<max&&free.length){civT=crowdT<3?.02:.7;const n=free[nextC++%free.length];if(crowd.filter(c=>c.r.name===n).length<1){const c0=mode==='menu'?{x:8,z:-222}:P,z=cl(c0.z+(mode==='menu'?rand(-3,34):Math.random()<.8?-rand(crowdT<3?7:32,60):rand(14,30)),-326,8),r=rig(n,null),s=Math.random()<.5?-1:1;const o=wid(z,s)-rand(1,Math.min(3.4,wid(z,s)*.7));r.root.position.set(cx(z)+s*o,base(cx(z)+s*o,z),z);push(r.root.position);dressUp(r);crowd.push({r,p:r.root.position,s,o,d:Math.random()<.5?-1:1,v:/grand|poet/.test(n)?.75:rand(1,1.45),stop:Math.random()<.3?rand(3,14):0,sp:0})}}
  crowd=crowd.filter(c=>{const D=Math.hypot(c.p.x-P.x,c.p.z-P.z);if((mode==='play'&&(D>72||fear>0&&D>46))||c.p.z<-330||c.p.z>10){c.r.root.removeFromParent();return 0}
    if(fear>0&&D<16&&!c.cow&&c.sc===undefined){c.sc=1;if(Math.random()<.4)c.cow=rand(4,8)}if(fear<=0)c.sc=undefined;if(c.cow>0){c.cow-=dt;if(c.cow<=0)c.cow=0}
    c.r.cw=lerp(c.r.cw||0,c.cow>0?1:0,Math.min(1,dt*5));chatStep(c,dt);
    const run=fear>0&&D<44&&!(c.cow>0);if(run||c.cow>0)part2(c);if(run){c.stop=0;c.d=c.p.z<P.z?-1:1;if(Math.abs(c.p.z-P.z)<3)c.d=c.p.z>-20?-1:1}c.stop-=dt;const v=c.stop>0||c.cow>0||c.mate?(c.go||0):run?(/grand/.test(c.r.name)?2.4:4.6):c.v;c.sp=lerp(c.sp,v,Math.min(1,dt*5));
    if(c.mate){const m=c.mate,a=Math.atan2(m.p.x-c.p.x,m.p.z-c.p.z);if(c.sp>.05)walk(c.p,Math.sin(a)*c.sp,Math.cos(a)*c.sp,dt);face(c.r,a,dt,4)}else if(c.sp>.05){const tz=c.p.z+c.d*4,tx=cx(tz)+c.s*Math.min(c.o,wid(tz,c.s)-.8),a=Math.atan2(tx-c.p.x,tz-c.p.z),ox=c.p.x,oz=c.p.z;walk(c.p,Math.sin(a)*c.sp,Math.cos(a)*c.sp,dt);if(Math.hypot(c.p.x-ox,c.p.z-oz)<c.sp*dt*.25){c.o=rand(.6,2);if(Math.random()<.02)c.d*=-1}face(c.r,a,dt,6)}
    const ax=c.p.x-P.x,az=c.p.z-P.z,q=Math.hypot(ax,az);if(mode==='play'&&q<.75&&q>0){c.p.x+=ax/q*dt*3;c.p.z+=az/q*dt*3}
    if(!run&&c.stop<-14&&Math.random()<dt*.12)c.stop=rand(3,8);c.r.look=!run&&q<(c.mate?3:9)?P:null;c.r.fear=run||c.cow>0;
    const n=c.r.name;if(mode==='play'&&!run&&q<4.6&&barkT<0&&sayT<=0&&BARK[n]&&!(S.bk||=[]).includes(n)){S.bk.push(n);const v=snd.voice('v_'+n,cl(1.15-q*.09,.5,1),BARK[n]);say(BARK[n],v.d+.8);c.r.say=v.env;c.bark=v;c.bt=v.d;c.stop=v.d+1.2;barkT=v.d+5}
    if(c.bark){c.bt-=dt;if(!run)face(c.r,Math.atan2(P.x-c.p.x,P.z-c.p.z),dt,3);if(c.bt<=0||run){if(run)c.bark.stop();c.bark=c.r.say=null}}for(const o of crowd)if(o!==c&&o!==c.mate){const x=c.p.x-o.p.x,z=c.p.z-o.p.z,h=Math.hypot(x,z);if(h<.85&&h>0){c.p.x+=x/h*dt*.9;c.p.z+=z/h*dt*.9;if(c.d*z<0&&!run)c.o=cl(c.o+(c.s*x>0?1:-1)*dt*1.2,.5,wid(c.p.z,c.s)-.8)}}c.r.lod=D>34;pose(c.r,dt,c.sp,0,0,c.cow>0||c.r.cw>.5?1:0);return 1})}

// ---------- story
const LINES=['Mrs. Garabedian: "The children are dressed already. God keep you, Levon."','Dr. Nersesian: "Then I leave by the roof. Go, boy. Go!"','Miss Arshaluys: "I will take the pupils to the consulate. Tonight."','Mrs. Manukian: "My husband is still at the press. I will find him."','Old Mihran: "I have written worse endings. Thank you, my son."'],WHO=['w_matron','c_julian','anahit','w_seamstress','m_poet'];
function near(){if(!S.got&&Math.hypot(P.x-CHURCH.x,P.z-CHURCH.z)<2.9)return['Take the parish registers',1.4,()=>{S.got=1;book.visible=false;snd.bell();S.rs=0;talk(sexton,'priest','Father Ghevont: "Three hundred families are in those books. They must not have them. Yusuf the boatman waits below the bridge."',()=>card('church'));after(3,()=>{snd.whistle(.13);spawn('polis',-88,2);spawn('polis',-86,-2);spawn('jandarma',-84,0)});check()},()=>{const dx=P.x-CHURCH.x,dz=P.z-CHURCH.z,x=Math.abs(dx)/1.1>Math.abs(dz)/.55?CHURCH.x+Math.sign(dx||-1)*1.58:cl(P.x,CHURCH.x-.8,CHURCH.x+.8),z=x===CHURCH.x+Math.sign(dx||-1)*1.58?cl(P.z,CHURCH.z-.3,CHURCH.z+.3):CHURCH.z+Math.sign(dz||1)*1.02;return{k:'take',x,z,a:Math.atan2(CHURCH.x-x,CHURCH.z-z),at:book.position.clone().add(new V(0,.2,0))}}];
  for(let i=0;i<doors.length;i++){const d=doors[i];if(!d.done&&Math.hypot(P.x-d.x,P.z-d.z)<2.2)return['Knock: '+d.name,.95,()=>{d.done=1;S.warned.push(i);snd.knock();S.hp=Math.min(100,S.hp+30);after(.9,()=>{d.open=9;snd.creak();const r=rig(WHO[i],null);r.st=i===3?2:0;r.root.position.set(d.x-d.nx*.42,base(d.x,d.z)+.02,d.z-d.nz*.42);P.x=d.x+d.nx*.75;P.z=d.z+d.nz*.75;r.root.rotation.y=Math.atan2(d.nx,d.nz);npcs.push({r,t:6,d});pose(r,.01,0,0);talk(r,'d'+i,LINES[i])})},()=>({k:'door',x:d.x-d.nx*.12,z:d.z-d.nz*.12,a:Math.atan2(-d.nx,-d.nz)})]}
  if(S.boat&&Math.hypot(P.x+6,P.z-QUAY)<4.5)return['Get into the boat',.8,()=>talk(yusuf,'yusuf','Yusuf: "Get in. Keep your head down, and do not look back."',finish)];return null}
function finish(){endT=0;foes.forEach(f=>f.r.root.removeFromParent());foes=[];show('sail');hero.setGun(null);$('score').textContent=`You carried out the registers and warned ${S.warned.length} of ${doors.length} households. Yusuf, a Muslim boatman, rowed you across. In 1915 some Muslims did hide and help Armenians, at great risk.`}
function story(dt){
  if(S.got){if(P.z<-172)card('tower');if(P.z<-240)card('stairs');if(P.z<-330)card('quay');if(mode==='card')return}
  WAVES.forEach((w,i)=>{if(P.z<w[0]&&!S.done[i]&&(i<2||S.got)){S.done[i]=1;check();w[1].forEach(a=>spawn(...a));snd.whistle();if(w[2]){say('"'+w[2]+'"',3);const v=snd.voice('w'+i,.8,w[2]),f=foes.filter(f=>!f.dead).sort((a,b)=>a.p.distanceTo(P)-b.p.distanceTo(P))[0];if(f){f.r.say=v.env;after(v.d,()=>f.r.say=null)}}}});
  if(!S.got&&P.z<-123.5){P.z=-123.5;if(sayT<=0)say('The registers are still in the church. If the police take them, they have every address.')}
  if(S.got&&P.z<-338&&S.hold===0&&!S.boat){S.hold=55;check();S.hold=55;S.nw=6;say('Yusuf is rowing across. Hold the quay until he lands.',5)}
  if(S.hold>0){S.hold-=dt;S.nw=(S.nw??6)-dt;boat.position.z=lerp(-401.5,-540,cl(S.hold/55,0,1));if(S.nw<0&&S.hold>6){S.nw=11;snd.whistle(.12);const k=['polis','jandarma','sabre','polis'];for(let i=0;i<3;i++)spawn(k[Math.floor(Math.random()*4)],i?-344-Math.random()*22:-331,i===1?44:i===2?-44:rand(-3,3))}if(S.hold<=0){S.hold=-1;S.boat=1;check();say('Yusuf: "Now, brother! Into the boat!"',6)}}
  S.idle=(S.idle||0)+dt;if(Math.abs(P.z-(S.lz??P.z))>25){S.idle=0;S.lz=P.z}S.lz??=P.z;if(S.idle>40&&S.hold<=0&&!S.boat){S.idle=8;const z=Math.min(6,P.z+34);if(foes.filter(f=>!f.dead).length<5){snd.whistle(.08);spawn('polis',z,1.5);spawn('polis',z+1.5,-1.5);foes.slice(-2).forEach(f=>f.see=1)}}
  const near1=near(),u=$('use');if(near1){u.style.display='block';$('ut').textContent=(touch?'Hold Use. ':'Hold E. ')+near1[0];if(keys.KeyE){const t=near1[3]?.();pull=t||null;useT+=!t||Math.hypot(t.x-P.x,t.z-P.z)<.28||(useW+=dt)>1.6?dt:useT<near1[1]*.45?dt*.6:0;if(useT>near1[1]){useT=useW=0;pull=null;keys.KeyE=0;near1[2]()}}else{useT=useW=0;pull=null}$('ub').style.width=Math.min(100,useT/near1[1]*100)+'%'}else{u.style.display='none';useT=0;pull=null}
}
let useW=0;
const goal=()=>!S.got?[new V(CHURCH.x,gh(CHURCH.z)+2.1,CHURCH.z),'Save the parish registers']:S.boat?[new V(-6,3.2,QUAY-3),'Get into the boat']:S.hold>0?[new V(boat.position.x,3,boat.position.z),'Hold the quay']:[new V(P.z>-226?0:cx(P.z-26),0,0),'Reach the quay'];
const mks=[...Array(1+doors.length)].map((_,i)=>{const e=document.createElement('div');e.className='mk'+(i?' d':'');$('mks').append(e);return e});
function mark(e,p,t,maxD=1e9){const D=p.distanceTo(P),v=p.clone().project(cam);if(v.z>1||D>maxD||Math.abs(v.x)>1.05){e.style.display='none';return}e.style.display='block';e.textContent=t;e.style.transform=`translate(-50%,-50%) translate(${(v.x+1)/2*innerWidth}px,${cl((1-v.y)/2,.12,.86)*innerHeight}px)`}
function hud(){const[g,t]=goal();if(t==='Reach the quay'){const z=Math.max(-340,P.z-30);g.set(cx(z),gh(z)+1.8,z)}$('ot').textContent=t;$('os').textContent=S.hold>0?`Yusuf lands in ${Math.ceil(S.hold)} seconds`:`Households warned: ${S.warned.length} of ${doors.length}`;
  const far=t==='Reach the quay'?Math.round(P.z+340):Math.round(g.distanceTo(P));mark(mks[0],g,far>3?far+'\u00a0m':'');doors.forEach((d,i)=>d.done?mks[i+1].style.display='none':mark(mks[i+1],new V(d.x,gh(d.z)+3.7,d.z),d.name,30));
  $('am').textContent=rel>0?'…':`${S.am[S.w]} / ${S.res[S.w]}`;$('wn').textContent=GUN[S.w].n;$('wt').textContent='Levon';$('hb').style.transform=`scaleX(${S.hp/100})`;$('x').style.setProperty('--s',(5+(hero.sp||0)*2+recoil*180-ads*3)+'px')}

// ---------- player and camera
const vel={x:0,z:0},dash={x:0,z:0};let hop=null,dashT=0,busyT=0,landT=0,pull=null,bob=0,camY=null,roll=0;
// Space: over a crate or a low wall if one is in the way, otherwise a quick step aside
function leap(){if(mode!=='play'||hop||busyT>0||pull)return;const f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-stick.y,s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+stick.x,any=Math.hypot(f,s)>.1,F=any?f:1,X=any?s:0;const a=Math.atan2(-Math.sin(yaw)*F+Math.cos(yaw)*X,-Math.cos(yaw)*F-Math.sin(yaw)*X),dx=Math.sin(a),dz=Math.cos(a);
  const hit=(x,z,r)=>obst.find(o=>o.r?Math.hypot(x-o.x,z-o.z)<o.r+r&&o.y1>P.y+.3:Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r&&o.y1>P.y+.3);
  for(let t=.1;t<1.25;t+=.1){const o=hit(P.x+dx*t,P.z+dz*t,.3);if(!o)continue;const h=o.y1-gh(o.z);if(o.r||h>1.45)break;
    for(let q=t+.4;q<4;q+=.1){const x=P.x+dx*q,z=P.z+dz*q;if(!inside(x,z,.4))break;const o2=hit(x,z,.42);if(o2&&(o2.r||o2.y1-gh(o2.z)>1.45))break;if(o2)continue;const L=q;hop={p:0,T:.42+L*.13,x0:P.x,z0:P.z,x1:x,z1:z,a,up:Math.max(.12,h-.5),h:new V(P.x+dx*(t+.45),o.y1+.03,P.z+dz*(t+.45))};aimT=0;busyT=hop.T+.12;snd.burst(420,140,.18,.16);return}break}
  if(!any)return;dash.x=dx;dash.z=dz;dashT=.3;busyT=.85;snd.burst(700,160,.16,.13)}
hero.onStep=(i,p,v)=>{if(mode!=='play'||hop)return;snd.step(cl(v/4.5,.45,1.25));bob=i?1:-1;if(v>5&&!touch)puff(new V(p.x,base(p.x,p.z)+.04,p.z),0xb9a88c,.08,.5,.45,.16,.15)};
const cp=new V(),look2=new V();
function player(dt){
  const f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-stick.y,s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+stick.x,m=Math.min(1,Math.hypot(f,s)),cr=keys.KeyC||keys.ControlLeft?1:0;
  const lx=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),ly=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);if(lx||ly)look(lx,ly,dt*1.9);if(!locked&&!touch&&Math.abs(mx)>.8)look(Math.sign(mx)*(Math.abs(mx)-.8)*5,0,dt*2);
  ads=lerp(ads,keys.ads||keys.KeyQ?1:0,Math.min(1,dt*12));const run=(keys.ShiftLeft||touch&&m>.95)&&f>.2&&ads<.4&&aimT<=0,v=m*(cr?1.9:run?6.7:ads>.5?2.3:4.1);
  const ox=P.x,oz=P.z,mv=m>.05;let dir=mv?Math.atan2(-Math.sin(yaw)*f+Math.cos(yaw)*s,-Math.cos(yaw)*f-Math.sin(yaw)*s):0;dashT-=dt;busyT-=dt;
  if(hop){hop.p=Math.min(1,hop.p+dt/hop.T);const q=hop.p,e=q<.5?2*q*q:1-2*(1-q)*(1-q),u=lerp(q,e,.35);P.x=lerp(hop.x0,hop.x1,u);P.z=lerp(hop.z0,hop.z1,u);P.y=lerp(base(hop.x0,hop.z0),base(hop.x1,hop.z1),u)+hop.up*Math.pow(Math.sin(Math.PI*Math.pow(q,1.15)),.9);vel.x=(hop.x1-hop.x0)/hop.T*.8;vel.z=(hop.z1-hop.z0)/hop.T*.8;hero.vault=hop;hero.sp=1;face(hero,hop.a,dt,16);if(q>=1){hop=hero.vault=null;snd.step(1.6);landT=1;puff(new V(P.x,P.y+.05,P.z),0xb9a88c,.2,1.1,.5,.25,.2)}}
  else{const K=Math.min(1,dt*(mv?9:12));let tx=mv?Math.sin(dir)*v:0,tz=mv?Math.cos(dir)*v:0;if(dashT>0){tx=dash.x*8.4*Math.min(1,dashT*6);tz=dash.z*8.4*Math.min(1,dashT*6)}if(pull){const px=pull.x-P.x,pz=pull.z-P.z,q=Math.hypot(px,pz);tx=pz===0&&px===0?0:px*Math.min(6,1.6/Math.max(q,.2));tz=pz*Math.min(6,1.6/Math.max(q,.2))}
    vel.x+=(tx-vel.x)*K;vel.z+=(tz-vel.z)*K;if(Math.hypot(vel.x,vel.z)>.02)walk(P,vel.x,vel.z,dt);else P.y=base(P.x,P.z);
    const real=dt>0?Math.hypot(P.x-ox,P.z-oz)/dt:0;hero.sp=lerp(hero.sp||0,Math.min(real,8.5),Math.min(1,dt*14))}
  hero.cr=lerp(hero.cr||0,cr||dashT>.05?1:0,Math.min(1,dt*(dashT>0?16:9)));
  aimT-=dt;const aim=(ads>.4||aimT>0)&&!hop&&!pull;let rv=1;const fast=hero.sp>.3;
  if(aim)rv=steer(hero,yaw+Math.PI,fast?Math.atan2(vel.x,vel.z):yaw+Math.PI,fast,dt,14);else if(!hop){hero.tw=lerp(hero.tw||0,0,Math.min(1,dt*9));if(pull)face(hero,pull.a,dt,9);else if(mv)face(hero,dir,dt,10)}
  {const d=fwd();hero.look=pull?null:{x:P.x+d.x*8,y:P.y+d.y*8,z:P.z+d.z*8}}
  hero.rl=rel>0?1-rel/GUN[S.w].rel:null;hero.bolt=S.w==='rifle'&&cd>0&&cd<.8&&rel<=0?cd/.8:0;hero.knock=lerp(hero.knock||0,pull?.k==='door'&&useT>.05?1:0,Math.min(1,dt*9));hero.take=lerp(hero.take||0,pull?.k==='take'?1:0,Math.min(1,dt*6));hero.stoop=hero.take*.7;if(pull?.k==='take')hero.takeAt=pull.at;
  pose(hero,dt,hero.sp,aim?1:0,pit,hero.cr,rv);
  cd-=dt;recoil=Math.max(0,recoil-dt*.14);if(rel>0&&(rel-=dt)<=0){const g=GUN[S.w],n=Math.min(g.cap-S.am[S.w],S.res[S.w]);S.am[S.w]+=n;S.res[S.w]-=n}if(fire&&cd<=0&&S.w==='revolver')shoot();
  lastHit+=dt;if(lastHit>5)S.hp=Math.min(100,S.hp+dt*9);$('hurt').style.opacity=Math.max(0,(1-lastHit*1.4)*.9,(35-S.hp)/60);$('dir').style.opacity=cl(1.2-lastHit,0,1);
}
let bobA=0,bobS=0,fovS=0;
function chase(dt){pit=cl(pit+(recoil>.001&&cd>0?recoil*dt*1.2:0),-.75,.75);const d=fwd(),rx=Math.cos(yaw),rz=-Math.sin(yaw),nar=wid(P.z,1)+wid(P.z,-1)<11;
  const spr=cl(((hero.sp||0)-4.6)/2,0,1);camY=camY===null||Math.abs(camY-P.y)>1.6?P.y:lerp(camY,P.y,Math.min(1,dt*13));landT=Math.max(0,landT-dt*3.2);bobA=lerp(bobA,cl((hero.sp||0)/6,0,1)*(1-ads*.7)*(hop?0:1),Math.min(1,dt*6));bobS=lerp(bobS,bob,Math.min(1,dt*9));const wig=calm?0:1;
  const want=lerp(nar?2.4:3,1.45,ads)+spr*.25,side=lerp(.62,.52,ads),h=lerp(1.62,1.1,hero.cr||0);const o=new V(P.x,camY+h-wig*(landT*landT*.09+Math.abs(bobS)*0+(1-bobS*bobS)*.035*bobA),P.z),r=new V(rx,0,rz),sd=Math.min(side,Math.max(.05,cast(o,r,1.2)-.25));o.addScaledVector(r,sd);
  const back=d.clone().negate(),hit=Math.max(.5,cast(o,back,want+.4)-.3);camD=hit<camD?Math.min(want,hit):lerp(camD,Math.min(want,hit),Math.min(1,dt*6));cam.position.copy(o).addScaledVector(back,Math.min(camD,hit));cam.position.y=Math.max(cam.position.y,gh(cam.position.z)+.25);
  shake=Math.max(0,shake-dt*4);const q=calm?0:shake*.012;const side1=vel.x*rx+vel.z*rz;roll=lerp(roll,wig*(-side1*.0032+bobS*bobA*.0045),Math.min(1,dt*7));cam.rotation.set(pit+rand(-q,q),yaw+rand(-q,q)+wig*bobS*bobA*.0025,roll,'YXZ');hero.root.visible=camD>.7;fovS=lerp(fovS,spr*(calm?0:5),Math.min(1,dt*4));const fv=lerp(62+fovS,44,ads);if(Math.abs(fv-cam.fov)>.05){cam.fov=fv;cam.updateProjectionMatrix()}}

const near2=[],camF=new V;
// people behind the camera are not drawn (their shadow can still fall into view when close), distant ones cast none
// a motorman at the controller and two people on the benches
const ride=[];function aboard(){for(const[n,x,y,z,a,st]of[['m_tram',.12,.96,-3.72,Math.PI,0],['m_clerk',-.55,1.2,-.55,Math.PI,1],['w_matron',.55,1.2,1.15,Math.PI,1]]){if(!CAST[n]||touch&&ride.length)continue;const r=rig(n,null);r.deck=1;if(st)r.loop('sit');ride.push({r,l:new V(x,y,z),a})}}
// people who are already sitting: on the street benches and at the coffee tables. Shots bring them to their feet.
const SEAT={w_sephardic:[6.02,-19.75,-1.57,.6],w_widow:[-6.02,-50.3,1.57,.6],m_levantine:0,m_printer:1,w_lady:2,m_sailor:4};
// standing at their work: grocer behind his stall, waiter by the tables, a man fishing off the quay
const POST={m_grocer:{x:10.2,z:-191.25,a:0,st:3,t:.45},m_waiter:{x:-17.0,z:-201.4,a:-1.9,st:2},m_fisher:{x:13.2,z:-394.75,a:Math.PI,st:0,dress:1,t:.12}};let sits=[];
function sitDown(){for(const q of sits)q.r.root.removeFromParent();sits=[];for(const n in SEAT){const t=SEAT[n];if(!CAST[n]||touch&&sits.length>1)continue;const q=Array.isArray(t)?{x:t[0],z:t[1],a:t[2],y:gh(t[1])+.12+t[3]*.93}:W.seats[t];if(!q)continue;const r=rig(n,null);r.deck=1;r.loop('sit');{const c=Array.isArray(t)?.04:-.07;r.root.position.set(q.x+Math.sin(q.a)*c,q.y-(c>0?.24:.4),q.z+Math.cos(q.a)*c)};r.root.rotation.y=q.a;sits.push({r,p:r.root.position})}
  for(const n in POST){const t=POST[n];if(!CAST[n]||touch&&n==='m_waiter')continue;const r=rig(n,null);if(t.dress)dressUp(r,1);r.st=t.st;r.root.position.set(t.x,base(t.x,t.z),t.z);r.root.rotation.y=t.a;sits.push({r,p:r.root.position,post:t})}
  const by=n=>sits.find(q=>q.r.name===n);for(const[a,b]of[['m_levantine','m_printer']]){const A=by(a),B=by(b);if(A&&B){A.m=B;B.m=A}}}
function sitStep(dt){sits=sits.filter(q=>{const D=Math.hypot(q.p.x-P.x,q.p.z-P.z),n=q.r.name;
    if(mode==='play'&&fear<=0&&D<4.6&&barkT<0&&sayT<=0&&BARK[n]&&!(S.bk||=[]).includes(n)){S.bk.push(n);const v=snd.voice('v_'+n,cl(1.15-D*.09,.5,1),BARK[n]);say(BARK[n],v.d+.8);q.r.say=v.env;q.bt=v.d;barkT=v.d+5}
    if(q.bt>0&&(q.bt-=dt)<=0)q.r.say=null;if(fear>8&&D<30&&mode==='play'){const r=q.r;r.mx.stopAllAction();r.busy=null;for(const k in r.act)r.act[k].reset().play();r.w={idle:1};r.deck=0;r.say=null;if(q.post){r.st=0;if(r.carry==='rod'){r.prop.removeFromParent();r.prop=r.carry=null}if(n==='m_grocer')dressUp(r)}r.look=null;q.p.y=base(q.p.x,q.p.z);const s=q.p.x>cx(q.p.z)?1:-1;crowd.push({r,p:q.p,s,o:Math.abs(q.p.x-cx(q.p.z)),d:q.p.z<P.z?-1:1,v:1.2,stop:0,sp:0,sc:1});return 0}
    if(q.r.root.visible){const t=time*.17+q.p.x;q.r.look=q.m&&!(q.bt>0)&&Math.sin(t)>-.5?{x:q.m.p.x,y:q.m.p.y-.45,z:q.m.p.z}:D<4.5&&mode==='play'?{x:P.x,y:P.y,z:P.z}:null;pose(q.r,dt,0,0)}return 1})}
function rideStep(dt){sitStep(dt);const t=W.tram;t.updateMatrixWorld();for(const q of ride){q.r.root.position.copy(q.l).applyMatrix4(t.matrixWorld);q.r.root.rotation.y=t.rotation.y+q.a+(q.r.busy||life.tram.d<0?0:Math.PI);if(!q.r.busy&&life.tram.d>0)q.r.root.position.copy(tv0.set(-q.l.x,q.l.y,-q.l.z)).applyMatrix4(t.matrixWorld);if(q.r.root.visible)pose(q.r,dt,0,0)}}
const tv0=new V,CQ=(r,far=75)=>{const p=r===yusuf?r.root.getWorldPosition(sv):r.root.position,x=p.x-cam.position.x,y=p.y+.9-cam.position.y,z=p.z-cam.position.z,d=Math.hypot(x,y,z),f=x*camF.x+y*camF.y+z*camF.z,on=d<5||mode==='talk'&&d<30||(f>-1.5&&f>d*.32&&d<far);if(r.root.visible!==on){r.root.visible=on;if(r.gun)r.gun.visible=on}const s=d<34;if(r.sh!==s){r.sh=s;r.root.traverse(o=>{if(o.isMesh)o.castShadow=s})}};
function cull(){cam.getWorldDirection(camF);for(const q of ride)CQ(q.r);for(const q of sits)CQ(q.r);const one=CQ;for(const q of crowd)one(q.r);for(const n of npcs)one(n.r);for(const f of foes)one(f.r,150);one(sexton);one(yusuf,140)}
const sv=new V,sd=new V;
// ---------- loop
let last=performance.now(),slow=0,frames=0,hold2=500;const prMax=pr;
function frame(now){requestAnimationFrame(frame);if(self.__rs?.hold){last=now;return}const raw=(now-last)/1000;last=now;step(Math.min(.05,raw));
  if(mode==='play'&&self.__rs?.town&&frames++>150){slow=lerp(slow,raw,.03);if(slow>.03&&pr>.7){pr=Math.max(.7,pr-.2);size();slow=.018;frames=0;hold2=Math.min(hold2*2,3600)}else if(slow<.0178&&pr<prMax&&frames>hold2){pr=Math.min(prMax,pr+.1);size();frames=0}}}
function step(dt){
  time+=dt;W.U.t.value=HU.uT.value=time;
  if(mode==='play'){for(let i=timers.length;i--;)if((timers[i][0]-=dt)<=0)timers.splice(i,1)[0][1]();player(dt);story(dt);if(mode==='play'){foes=foes.filter(f=>foe(f,dt)||(f.r.root.removeFromParent(),0));chase(dt);setTime(cl((-P.z-70)/270,0,1));hud()}
    npcs=npcs.filter(n=>{n.t-=dt;if(n.d)n.d.open=Math.max(n.d.open,.6);n.r.look=P;pose(n.r,dt,0,0);if(n.t<0){n.r.root.removeFromParent();return 0}return 1})}
  else if(mode==='menu'){const a=calm?0:time*.05;cam.position.set(3+Math.sin(a)*2.2,gh(-222)+5.6+Math.sin(a*1.4)*.5,-216);look2.set(6+Math.sin(a)*8,22,-420);cam.lookAt(look2);setTime(.12);P.set(9,gh(-225.6),-225.6);hero.root.rotation.y=Math.PI;pose(hero,dt,0,0)}
  else if(mode==='talk')talkStep(dt);
  else if(mode==='sail'||mode==='end'){endT+=dt;boat.position.z=lerp(-402,-520,cl(endT/26,0,1));boat.position.x=-6-endT*.3;boat.position.y=Math.sin(time*1.3)*.07;P.set(boat.position.x,boat.position.y+.84,boat.position.z-1.6);hero.root.rotation.y=0;hero.loop('sit');pose(hero,dt,0,0);cam.position.set(boat.position.x+5.5,3.6,boat.position.z-8);cam.lookAt(boat.position.x-4,15,-300);setTime(1);if(mode==='sail'&&endT>9)show('end')}
  if(!self.__rs?.dry&&(mode==='play'||mode==='menu'))crowdStep(dt);
  // shared life
  const row=Math.sin(time*2.2);boat['o1'].rotation.y=row*.5;boat['o-1'].rotation.y=-row*.5;yusuf.root.rotation.y=Math.PI;yusuf.loop('sit');if(mode!=='talk')yusuf.look=sexton.look=mode==='play'?P:null;pose(yusuf,dt,0,0);yusuf.b.Spine01&&yusuf.b.Spine01.rotateX(.12+row*.22);pose(sexton,dt,0,0);if(mode!=='sail'&&mode!=='end')boat.position.y=Math.sin(time*1.3)*.07;
  W.sky.position.copy(cam.position);const c=cam.position,fz=mode==='play'?P:c;sun.target.position.set(fz.x-Math.sin(yaw)*14,gh(fz.z),fz.z-Math.cos(yaw)*14);sun.position.copy(sun.target.position).addScaledVector(ld,95);
  const L=lamps.map(l=>[(l[0]-c.x)**2+(l[2]-c.z)**2,l]).sort((a,b)=>a[0]-b[0]);pool.forEach((l,i)=>{const q=L[i];if(q){l.position.set(...q[1]);l.intensity=lerp(3,34,tod)*(1+.045*Math.sin(time*13.1+q[1][2])+.035*Math.sin(time*29+q[1][0]))*cl(1.6-Math.sqrt(q[0])/40,0,1)}});
  if(T?.key){pool[0].position.copy(T.key);pool[0].intensity=lerp(1.5,2.6,tod)}
  flash.intensity=Math.max(0,flash.intensity-dt*330);dust.position.set(c.x,c.y-3,c.z);dust.rotation.y=time*.02;dust.material.opacity=lerp(.65,.12,tod);
  near2.length=0;for(const q of crowd)near2.push(q.p);for(const f of foes)if(!f.dead)near2.push(f.p);life.step(dt,{P,c,mode,fear,near:near2,t:time,k:tod,sp:Math.hypot(vel.x,vel.z),puff,h:innerHeight*pr,lamps:L.map(l=>l[1])});rideStep(dt);cull();
  for(const d of doors){d.open=Math.max(0,(d.open||0)-dt);const w=d.open>0?-1.75:d.done&&!d.leaf.userData.a?0:0;d.leaf.rotation.y=lerp(d.leaf.rotation.y,w,Math.min(1,dt*3.2));d.glow.visible=Math.abs(d.leaf.rotation.y)>.02}
  W.flags.forEach((m,i)=>{const p=m.geometry.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j);p.setZ(j,Math.sin(x*2.2-time*4+i)*.1*x)}p.needsUpdate=true});
  for(let i=fx.length;i--;){const e=fx[i];e.t+=dt;const k=e.t/e.life;if(k>=1){scene.remove(e.s);if(e.tr)e.s.geometry.dispose();else e.s.material.dispose();fx.splice(i,1);continue}if(e.tr)continue;e.s.position.addScaledVector(e.v,dt);e.s.scale.setScalar(lerp(e.s0,e.s1,k));e.s.material.opacity=e.op*(1-k)}
  if(sayT>0&&(sayT-=dt)<=0)$('say').style.opacity=0;
  if(self.__rs?.dry)return;comp?comp.render():R.render(scene,cam);
}
loadCast(TOWN).then(()=>{if(CAST.m_priest){const p=sexton.root.position.clone();sexton.root.removeFromParent();sexton=rig('m_priest',null);sexton.st=2;sexton.root.position.copy(p);sexton.root.rotation.y=-Math.PI/2}aboard();sitDown();self.__rs&&(self.__rs.town=1)}).catch(e=>console.warn('town',e.message));
setTime(0);bar('Lighting the lamps of Pera  100%');if(comp)R.setRenderTarget(comp.renderTarget1);{const c=R.compileAsync(scene,cam).catch(()=>0);R.setRenderTarget(null);await Promise.race([c,new Promise(r=>setTimeout(r,20000))])}await new Promise(r=>setTimeout(r,30));cam.position.set(0,32,10);cam.lookAt(0,32,-60);cam.updateMatrixWorld();{const t=performance.now();comp?comp.render():R.render(scene,cam);R.getContext().finish();self.__warm=performance.now()-t}
$('load').remove();S=fresh();save=JSON.stringify(S);show('menu');
const hot=self.claude?.hot;hot?.snapshot?.(()=>({save:mode==='menu'||mode==='end'?null:save}));$('pp').onclick=()=>{$('ppl').classList.add('on')};$('pb').onclick=()=>{$('ppl').classList.remove('on')};
const boot=d=>{if(d?.save){reset(JSON.parse(d.save));show('pause')}};hot?.ready?hot.ready(boot):boot(hot?.data);
self.__rs={cam,life:()=>life,ride:()=>ride,dress:dressUp,base,hero:()=>hero,comp:()=>comp,draw:(p,t,f=40)=>{cam.position.set(...p);cam.lookAt(...t);cam.fov=f;cam.updateProjectionMatrix();cam.updateMatrixWorld();cull();hero.root.visible=true;if(hero.gun)hero.gun.visible=true;comp?comp.render():R.render(scene,cam)},rig,pose,talk,THREE,kit,W,scene,get cast(){return CAST},sexton:()=>sexton,yusuf,step,reset,start,show,spawn,get S(){return S},P,get foes(){return foes},keys:()=>keys,view:(y,p)=>{yaw=y;pit=p},shoot,get mode(){return mode},R,kill:()=>foes.forEach(f=>f.dead||hurtFoe(f,999)),crowd:()=>crowd.length,people:()=>crowd,barks:BARK,snd,hushSay:()=>{sayT=0;barkT=-1}};
requestAnimationFrame(frame);
