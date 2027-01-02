// Movement on top of the recorded clips. The clips give the rhythm; this file puts the feet on the real ground,
// matches the stride to the speed, leans, twists, flinches, reloads, vaults and gives every person a way of standing.
import * as THREE from 'three';
import {STAND} from './moves.js';
const Q=THREE.Quaternion,V=THREE.Vector3,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const ground={floor:()=>0,slope:()=>0};          // the game fills these in
const UP=new V(0,1,0),SIDES=['Left','Right'];
const q1=new Q,q2=new Q,q3=new Q,q4=new Q,A=new V,B=new V,C=new V,D=new V,E=new V,F=new V,t1=new V,t2=new V,t3=new V,sc=new V,tp=new V;
const wp=(b,v)=>v.setFromMatrixPosition(b.matrixWorld),wq=(b,q)=>{b.matrixWorld.decompose(tp,q,sc);return q};
const wrap=a=>{a%=Math.PI*2;return a>Math.PI?a-Math.PI*2:a<-Math.PI?a+Math.PI*2:a};
// rotate a bone about a world axis
export function turn(b,axis,ang){if(!b||Math.abs(ang)<5e-4)return;q1.setFromAxisAngle(axis,ang);wq(b,q2);wq(b.parent,q3).invert();b.quaternion.copy(q3.multiply(q1).multiply(q2));b.updateMatrixWorld(true)}
function swing(b,from,to){q1.setFromUnitVectors(from,to);wq(b,q2);wq(b.parent,q3).invert();b.quaternion.copy(q3.multiply(q1).multiply(q2));b.updateMatrixWorld(true)}
const k0=new Q,k1=new Q;
// two bone solve: u and f are turned until h stands at t, bending toward pole
/* right hand out, up, forward, how open the palm is; then the left hand the same */
const GES=[[.17,.12,.30,1,.235,-.135,.07,0],[.25,.06,.27,1,.25,.05,.27,1],[-.03,.37,.165,0,.235,-.135,.07,0],[.36,.17,.24,.7,.05,.06,.23,0],[.03,.07,.26,0,.035,.06,.25,0],[.05,.05,.25,0,.20,.13,.29,1],[.15,.33,.27,.35,.235,-.135,.07,0]];
export function reach(u,f,h,t,pole,w=1){if(w<=.01||!h)return;k0.copy(u.quaternion);k1.copy(f.quaternion);wp(u,A);wp(f,B);wp(h,C);const a=A.distanceTo(B),b=B.distanceTo(C);D.copy(t).sub(A);const d=cl(D.length(),Math.abs(a-b)*1.02+.01,(a+b)*.998);D.normalize();
  const x=(a*a-b*b+d*d)/(2*d),y=Math.sqrt(Math.max(0,a*a-x*x));E.copy(pole).addScaledVector(D,-pole.dot(D)).normalize();E.multiplyScalar(y).addScaledVector(D,x).add(A);
  F.copy(D).multiplyScalar(d).add(A);swing(u,t1.copy(B).sub(A).normalize(),t2.copy(E).sub(A).normalize());wp(f,B);wp(h,C);swing(f,t1.copy(C).sub(B).normalize(),t2.copy(F).sub(B).normalize());
  if(w<1){q4.copy(u.quaternion);u.quaternion.copy(k0).slerp(q4,w);q4.copy(f.quaternion);f.quaternion.copy(k1).slerp(q4,w);u.updateMatrixWorld(true)}}
// the mixer only writes values that changed, so the untouched clip pose is kept and put back every frame
function keep(r){const L=r.bl_||=Object.values(r.b).filter(b=>/Hips|Spine|neck|Head$|Arm|Hand$|Shoulder|Leg|Foot$/.test(b.name)),s=r.kp||=new Float32Array(L.length*4+3);L.forEach((b,i)=>b.quaternion.toArray(s,i*4));r.b.Hips.position.toArray(s,L.length*4);r.kept=1}
function back(r){if(!r.kept)return;const L=r.bl_,s=r.kp;L.forEach((b,i)=>b.quaternion.fromArray(s,i*4));r.b.Hips.position.fromArray(s,L.length*4)}

// which way hips and chest point when someone moves one way and looks another
export function steer(r,look,move,moving,dt,k=10){let d=moving?wrap(move-look):0;r.rev=moving&&Math.abs(d)>(r.rev?1.6:1.85);if(r.rev)d=wrap(d-Math.PI);const want=wrap(look+d*.5),y=r.root.rotation.y,n=y+wrap(want-y)*Math.min(1,dt*k);r.root.rotation.y=n;r.tw=cl(wrap(look-n),-1.25,1.25);return r.rev?-1:1}
export const flinch=(r,x,z,k=1)=>{const L=Math.hypot(x,z)||1;r.fvx=(r.fvx||0)+x/L*k*5;r.fvz=(r.fvz||0)+z/L*k*5};
export const kick=(r,k=1)=>{r.kv=(r.kv||0)+k*14};

// hand to hand (melee.js): where a move stands at the share p of its length, K: [share, hand, blade, turn, lean]
const key=(K,p)=>{for(let i=1;i<K.length;i++)if(p<=K[i][0]){const a=K[i-1],b=K[i];let u=cl((p-a[0])/Math.max(.001,b[0]-a[0]),0,1);u=u*u*(3-2*u);return a.map((x,j)=>j===0?0:Array.isArray(x)?x.map((y,n)=>lerp(y,b[j][n],u)):lerp(x,b[j],u))}return K.at(-1)};
const mixA=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
function fightPose(r,at,arm,R,fh){const b=r.b,w=r.fw/(1-.55*(r.dz||0)),s=STAND[r.weapon];if(!s||w<.01)return;const br=Math.sin(r.cl*2.3)*.012;let h=[s[0][0],s[0][1]+br,s[0][2]+br*.6],d=s[1],tn=-.16,ln=.05,l=s[2];
  if(r.mv)r.mk=key(r.mv.K,cl(r.mp,0,1));if(r.mw>.01&&r.mk){h=mixA(h,r.mk[1],r.mw);d=mixA(d,r.mk[2],r.mw);tn=lerp(tn,r.mk[3],r.mw);ln=lerp(ln,r.mk[4],r.mw)}
  const z=r.dz||0;if(z>.01){h=mixA(h,[.27,-.06,.12],z);d=mixA(d,[.3,-.7,.6],z);tn+=Math.sin(r.cl*5.2)*.12*z;ln+=.3*z;turn(b.neck,R,-.25*z)}   // dazed: the blade sinks, the head hangs, he sways
  r.fd=d;turn(b.Spine,UP,tn*.22*w);turn(b.Spine02,UP,tn*.30*w);turn(b.Spine01,UP,tn*.34*w);turn(b.neck,UP,-tn*.55*w);turn(b.Spine02,R,-ln*.5*w);turn(b.Spine01,R,-ln*.5*w);turn(b.neck,R,ln*.45*w);
  arm('Right',at(g2,...h),.9,-.75,-.35,w);l=[l[0]-.10*Math.max(0,tn),l[1]+.05*Math.abs(tn),l[2]-.16*tn];if(r.mv?.grab)l=mixA(l,[-.04,.36,.48],ss(.05,.24,r.mp)*(1-ss(.66,.84,r.mp)));if(r.mv?.L)l=mixA(l,key(r.mv.L,cl(r.mp,0,1))[1],r.mw);if(!r.lamp)arm('Left',at(g1,...l),-.9,-.8,-.4,w*.92)}

// ---------- gestures of real people (gestures.json, made by blender/gestures.py), fingers, a straight back
let GST=null;export const setGestures=g=>{GST=g};
const Z0=new V(0,0,1),ba=new V,bb=new V,bc=new V,bm=new THREE.Matrix4,qa=new Q,qb=new Q,qc=new Q,qd=new Q,ya=new Q;
const frameQ=(d,n,o)=>{ba.copy(d).normalize();bb.copy(n).addScaledVector(ba,-n.dot(ba)).normalize();bc.crossVectors(ba,bb);bm.makeBasis(ba,bb,bc);return o.setFromRotationMatrix(bm)};   // a frame along d, turned towards n
function restOf(r){if(r.rs!==undefined)return r.rs;let m=null;r.root.traverse(o=>{if(o.isSkinnedMesh&&o.name!=='coat')m=o});r.rs=null;if(!m)return null;const M={},B=m.skeleton.bones,o={};B.forEach((b,i)=>{const p=new V,q=new Q,s=new V;new THREE.Matrix4().copy(m.skeleton.boneInverses[i]).invert().decompose(p,q,s);M[b.name]={p,q}});if(!M.RightHand)return null;
  for(const s of SIDES){const A=M[s+'Arm'],F0=M[s+'ForeArm'],H=M[s+'Hand'],E0=M[s+'Hand_End']||H,sg=s==='Right'?-1:1,ua=F0.p.clone().sub(A.p).normalize(),fa=H.p.clone().sub(F0.p).normalize(),hd=E0.p.clone().sub(H.p).normalize(),pn=new V().crossVectors(hd,Z0).multiplyScalar(sg).normalize();
    o[s]={ua,fa,hd,pn,n:new V().crossVectors(ua,fa).normalize(),qA:A.q,qF:F0.q,qH:H.q,ax:new V().crossVectors(hd,pn).applyQuaternion(H.q.clone().invert()),tx:new V().crossVectors(hd.clone().addScaledVector(Z0,.8),pn.clone().addScaledVector(Z0,-.5)).normalize().applyQuaternion(H.q.clone().invert())}}
  const sp=['Spine02','Spine01','Spine','neck','Head'];o.lean=sp.slice(0,4).map((k,i)=>{const a=M[k].p,b=M[sp[i+1]].p;return Math.atan2(b.z-a.z,b.y-a.y)});return r.rs=o}
const setW=(b,q,w)=>{wq(b.parent,qd).invert();qd.multiply(q);if(w>=.999)b.quaternion.copy(qd);else b.quaternion.slerp(qd,w);b.updateMatrixWorld(true)};
const g3=[new V,new V,new V,new V];
// one arm: upper arm, forearm, hand and palm lie as the directions say
function armTo(r,s,d,w,yaw){const o=r.rs[s],b=r.b;ya.setFromAxisAngle(UP,yaw);const[ua,fa,hd,pn]=d;
  t1.copy(o.ua).applyQuaternion(ya);qa.setFromUnitVectors(t1,ua).multiply(ya);t2.crossVectors(ua,fa);const bend=t2.length();if(bend>.12){frameQ(o.ua,o.n,qb).invert();frameQ(ua,t2,qc).multiply(qb);qa.slerp(qc,ss(.12,.45,bend)*.8)}setW(b[s+'Arm'],qa.multiply(o.qA),w);
  t1.copy(o.fa).applyQuaternion(ya);qa.setFromUnitVectors(t1,fa).multiply(ya);frameQ(o.fa,o.pn,qb).invert();frameQ(fa,pn,qc).multiply(qb);qa.slerp(qc,.55);setW(b[s+'ForeArm'],qa.multiply(o.qF),w);
  frameQ(o.hd,o.pn,qb).invert();frameQ(hd,pn,qc).multiply(qb);setW(b[s+'Hand'],qc.multiply(o.qH),w)}
const pickG=(r)=>{const a=r.angry||r.tn==='angry'&&r.name!=='levon'&&Math.random()<.15?'angry':Math.random()<(/grand|widow|priest|dervish|carsaf|lady/.test(r.name)?.8:.5)?'calm':'open',L=GST[a];let i;do i=Math.floor(Math.random()*L.length);while(L.length>1&&r.gl===a+i);r.gl=a+i;return{f:L[i].f,t:0,m:Math.random()<.5,v:.88+Math.random()*.2,k:a==='calm'?.9:1,pt:Math.random()<.22}};
// he who speaks: one gesture after the other, each begins and ends at rest, and there are pauses between them
function gesture(r,dt,R,fh,yaw,free){const on=!!(r.say||r.chat);let g=r.gq;if(!g&&on&&free>.5){r.gw=(r.gw??.1+Math.random()*.25)-dt;if(r.gw<0){g=r.gq=pickG(r);r.gw=.15+Math.random()*1.1}}
  if(!g){r.gk=0;return 0}const n=g.f.length-1,T=n/15;g.t+=dt*g.v;if(!on&&g.t<T-.45)g.t=Math.max(g.t,Math.min(T-.45,g.t+dt*1.2));if(g.t>=T){r.gq=null;r.gk=0;return 0}
  const u=g.t*15,i=Math.floor(u),e=u-i,A=g.f[i],B=g.f[Math.min(n,i+1)],w=ss(0,.28,g.t)*ss(0,.42,T-g.t)*free*g.k;r.gk=w;const tw=lerp(A[24],B[24],e)/100*(g.m?-1:1);turn(r.b.Spine02,UP,tw*.35*w);turn(r.b.Spine01,UP,tw*.35*w);turn(r.b.neck,UP,-tw*.5*w);
  for(const[k,s]of SIDES.entries()){if(s==='Right'&&r.gun||s==='Left'&&(r.carry||r.lamp)||s==='Right'&&r.carry)continue;const o=(g.m?1-k:k)*12,mx=g.m?-1:1;for(let j=0;j<4;j++){const q=o+j*3;g3[j].set(0,0,0).addScaledVector(R,lerp(A[q],B[q],e)*mx).addScaledVector(UP,lerp(A[q+1],B[q+1],e)).addScaledVector(fh,lerp(A[q+2],B[q+2],e)).normalize()}armTo(r,s,g3,w,yaw)}return w}
// fingers: loose at rest, open in a gesture, closed round whatever he holds.   index (two joints), the others (two joints), thumb
const LOOSE=[.22,.34,.34,.50,.12],OPEN=[.05,.10,.10,.16,0],GRIP=[1.25,1.30,1.35,1.35,.75],GUNH=[.55,.95,1.30,1.35,.70],POINT=[.02,.06,1.15,1.25,.55],FIST=[1.25,1.35,1.3,1.4,.6],FN=['HandIndex1','HandIndex2','HandFinger1','HandFinger2','HandThumb1'];
function fingers(r,dt){const o=r.rs;if(!o||!r.b.RightHandIndex1)return;const F=r.fg||=[[...LOOSE],[...LOOSE]],k=Math.min(1,dt*9);SIDES.forEach((s,i)=>{const L=i===0;let t=LOOSE;if(!L&&r.gun)t=BL(r)?GRIP:GUNH;else if(L&&(r.two||r.lamp||r.carry))t=GRIP;else if(L&&r.gun&&!BL(r)&&r.a>.3)t=GUNH;else if(!L&&/tray|load|rod|pole/.test(r.carry||''))t=GRIP;else if(r.gk>.05)t=r.gq?.pt&&(r.gq.m?L:!L)?POINT:OPEN;else if(L&&r.fw>.3)t=FIST;const br=Math.sin((r.cl||0)*.9+i*2+r.bl0)*.04;
    for(let j=0;j<5;j++){F[i][j]+=((t===OPEN?lerp(LOOSE[j],OPEN[j],r.gk):t[j])+(t===LOOSE?br:0)-F[i][j])*k;const b=r.b[s+FN[j]];if(b)b.quaternion.setFromAxisAngle(j===4?o[s].tx:o[s].ax,F[i][j])}})}
// the recorded stance lets the chest fall forward and the neck hang: bring the spine back to the way the figure was made
function upright(r,w,R){const L=r.rs?.lean;if(!L||w<.01)return;const b=r.b,H=b.Head;wq(H,qa);const K=['Spine02','Spine01','Spine','neck','Head'];for(let i=0;i<4;i++){const x=b[K[i]];if(!x)return;wp(x,t1);wp(b[K[i+1]],t2).sub(t1);const a=Math.atan2(t2.dot(F.set(R.z,0,-R.x)),t2.y)-L[i]+(i<3&&r.name==='levon'?.035:0);turn(x,R,cl(a,-.5,.5)*w)}setW(H,qa,w*.85)}

const face01=(r,dt)=>{const f=r.face;if(!f)return;r.bl-=dt;if(r.bl<-.16)r.bl=1.4+Math.random()*4.2;let b=r.bl<0?Math.sin(Math.min(1,-r.bl/.16)*Math.PI):0;if(r.dead&&!r.live)b=1;f.uBlink.value=b;
  const e=(r.say?r.say():0)*.62;f.uTalk.value+=(e-f.uTalk.value)*Math.min(1,dt*(e>f.uTalk.value?26:15));f.uWide.value+=((r.say?Math.sin((r.vt=(r.vt||0)+dt*7.3))*.9*Math.min(1,e*2):0)-f.uWide.value)*Math.min(1,dt*9);f.uBrow.value+=((r.say?.35+e*.6:r.fear?.9:0)-f.uBrow.value)*Math.min(1,dt*5)};
const ax=new V,hd=new V;
function glance(r,dt,yaw){const h=r.b.Head;if(!h)return;let w=0,p=0;const L=r.look;if(L){wp(h,hd);const dx=L.x-hd.x,dz=L.z-hd.z,d=Math.hypot(dx,dz);if(d<14&&d>.3){const a=wrap(Math.atan2(dx,dz)-yaw);if(Math.abs(a)<1.9){w=cl(a,-1.05,1.05);p=cl((L.y+1.62-hd.y)/d,-.35,.35)}}}
  else if(r.act_idle>.5&&!r.busy){r.gt=(r.gt??Math.random()*3)-dt;if(r.gt<0){r.gt=1.2+Math.random()*4;r.gy=Math.random()<.4?0:(Math.random()-.5)*1.5;r.gp=(Math.random()-.6)*.3}w=r.gy||0;p=r.gp||0} // eyes wander while waiting
  if(r.say){const e=r.say();p+=e*.05-.015;w+=Math.sin((r.cl||0)*2.1)*.045}
  const k=Math.min(1,dt*(L?5:3));r.hy=(r.hy||0)+(w-(r.hy||0))*k;r.hx=(r.hx||0)+(p-(r.hx||0))*k;if(Math.abs(r.hy)+Math.abs(r.hx)<.01)return;const y=yaw+r.hy;ax.set(-Math.cos(y),0,Math.sin(y));
  for(const[b,m]of[[r.b.neck||r.b.Neck,.4],[h,.6]]){turn(b,UP,r.hy*m);turn(b,ax,r.hx*m)}}

// how far the soles of some models hang above the ground in the calm pose, in metres, measured on the shoes; the same as in man.gd
const LOW={polis2:.04,m_printer:.04,w_sephardic:.03,w_matron:.03,m_waiter:.03,m_priest:.03,hafiye:.03,w_widow:.02,w_student:.02,w_seamstress:.02,w_nurse:.02,w_grandmother:.02,m_dervish:.02,anahit:.02};
const BL=r=>r.weapon==='sabre'||r.weapon==='knife',X=new V,Y=new V,M=new THREE.Matrix4;
const basis=(o,dir,roll=0)=>{X.crossVectors(UP,dir).normalize();Y.crossVectors(dir,X).normalize();M.makeBasis(X,Y,dir);o.quaternion.setFromRotationMatrix(M);if(roll)o.rotateZ(roll)}; // +z of the weapon follows dir
const NAT={walkw:.9,walk:.69,run:5.76,crouch:1.35};             // metres per second the clips were recorded at
const an=[new V,new V],aq=[new Q,new Q],R=new V,f=new V,fh=new V,g1=new V,g2=new V,pol=new V,n0=new V,hw=new V;
// a fallen body gives way to the street under it: hips down, then back, head, knees, heels and hands, each until it rests on stone or step
const DOWN=new V(0,-1,0);function rest1(b,e,rad,w,lim,sink){if(!b||!e)return;wp(b,A);wp(e,B);C.copy(B).sub(A);const L=C.length();if(L<.03)return;const x=B.y-(ground.floor(B.x,B.z)-sink)-rad;t3.crossVectors(C,DOWN);if(t3.lengthSq()<1e-6)return;turn(b,t3.clone().normalize(),cl(Math.asin(cl(x/L,-1,1)),-1.15,lim)*w)}
function lie(r){const b=r.b,H=b.Hips,p=r.root.position,g0=ground.floor(p.x,p.z),sink=p.y<g0-.16?g0-p.y-.08:0;wp(H,hw);const fl=ground.floor(hw.x,hw.z)-sink,h=hw.y-fl,w=1-ss(.36,.72,h);if(w<.01)return;hw.y-=(h-.115)*w;H.parent.worldToLocal(hw);H.position.copy(hw);H.updateMatrixWorld(true);
  rest1(b.Spine02,b.neck,.13,w,1.1,sink);rest1(b.Spine01,b.neck,.12,w*.6,.6,sink);rest1(b.neck,b.Head,.10,w*.8,.7,sink);for(const s of SIDES){rest1(b[s+'UpLeg'],b[s+'Leg'],.075,w,1.3,sink);rest1(b[s+'Leg'],b[s+'Foot'],.075,w,1.3,sink);rest1(b[s+'Leg'],b[s+'Foot'],.075,w,1.3,sink);rest1(b[s+'Arm'],b[s+'ForeArm'],.06,w*.9,1.2,sink);rest1(b[s+'ForeArm'],b[s+'Hand'],.045,w*.95,1.3,sink)}}
const idle0=i=>i>.95;
export function pose(r,dt,sp,aim,pitch=0,crouch=0,rel=1){
  if(sp>.1&&r.lx!==undefined&&!r.busy&&!r.deck&&r.name!=='levon'){const q=Math.hypot(r.vx||0,r.vz||0);if(q<.3)sp=0;else sp=Math.min(sp,q+.25)}   /* legs never outrun the body */
  r.mw=lerp(r.mw||0,r.mv?1:0,Math.min(1,dt*(r.mv?26:11)));r.fs=lerp(r.fs||0,r.duel&&BL(r)?1:0,Math.min(1,dt*8));r.daze=Math.max(0,(r.daze||0)-dt);r.dz=lerp(r.dz||0,r.daze>0?1:0,Math.min(1,dt*9));r.fw=BL(r)&&!r.dead?Math.max(r.fs,r.mw)*(1-.55*r.dz):0;
  const b=r.b,W=r.w,root=r.root,H=b.Hips;r.cl=(r.cl??Math.random()*9)+dt;r.a+=(aim-r.a)*Math.min(1,dt*11);
  if(!r.hk){const s=r.name;r.hk=cl((H.getWorldPosition(tp).y-root.position.y)/.985,.8,1.1);r.st??=0;void s}
  back(r);let warp=1;
  if(!r.busy){let sd='idle';if(!r.gun&&!r.carry&&!r.hold&&!r.jug&&!r.close&&!r.lod&&!(r.cw>.1)){if(!GST&&r.tn&&(r.say||r.chat))sd='talk';else if(!GST&&r.ls&&r.tn)sd='listen';if(sd!=='idle'&&!r.act[sd])r.extra(sd,sd==='talk'?r.tn:'listen')}
    const t=crouch>.5?'crouch':sp<.15?sd:sp<2.7?'walk':'run';let s=0;for(const n in r.act){W[n]=(W[n]||0)+((n===t?1:0)-(W[n]||0))*Math.min(1,dt*9);s+=W[n]}warp=0;r.leg=0;
    for(const n in r.act){const w=W[n]/s;r.act[n].setEffectiveWeight(w);if(n==='idle'||n==='talk'||n==='listen'){warp+=w;continue}const want=Math.max(sp,.12)/((n==='walk'&&NAT[r.wn]||NAT[n])*r.hk),CY=n==='walk'?r.wn==='walkw'?.967:1.39:0,ts=CY?cl(CY/cl(1.18-.10*sp,.8,1.15),.7,1.75)*Math.min(1,.45+sp*.9):cl(want**.58,n==='run'?.62:.35,n==='run'?1.3:2.1);if(n==='crouch')r.settle=sp<.15?(r.settle||0)+dt:0;/* a crouched man who stops puts his foot down first */r.act[n].timeScale=n==='crouch'&&sp<.15?((r.footUp||0)>.24&&r.settle<1.2?.7:0):ts*(rel<0?-1:1);const wp1=cl(want/ts,.35,CY?1.95:1.85);warp+=w*wp1;r.leg+=w*ts*wp1*(n==='walk'&&NAT[r.wn]||NAT[n])*r.hk/* metres per second the feet cover */}
    r.act_idle=W.idle/s;r.act.idle.timeScale=0;r.act.idle.time=3.83+.1*Math.sin(r.cl*.8)}
  else r.act_idle=0;
  r.mx.update(dt);keep(r);
  if(r.dead){ // the body settles onto the slope of the street
    r.sl=Math.min(1,(r.sl||0)+dt*.9);r.face?.uLag?.value.multiplyScalar(Math.max(0,1-dt*5));q1.setFromAxisAngle(UP,root.rotation.y);n0.set(0,1,-ground.slope(root.position.x,root.position.z)).normalize();q2.setFromUnitVectors(UP,n0);q3.identity().slerp(q2,r.sl);root.quaternion.copy(q3.multiply(q1));face01(r,dt);root.updateMatrixWorld(true);if(!r.lod)lie(r);return}
  root.updateMatrixWorld(true);
  const near=!r.lod,sit=/^(sit|sitf|drink|roll)$/.test(r.busy||''),idle=r.act_idle||0,ry=root.rotation.y,yw=ry+(r.tw||0),px=root.position.x,py=root.position.y,pz=root.position.z;
  R.set(-Math.cos(yw),0,Math.sin(yw));fh.set(Math.sin(yw),0,Math.cos(yw));f.set(fh.x*Math.cos(pitch),Math.sin(pitch),fh.z*Math.cos(pitch));

  // ---------- speed and acceleration, read from where the body really went
  let vx=0,vz=0;if(r.lx!==undefined&&dt>1e-4){vx=(px-r.lx)/dt;vz=(pz-r.lz)/dt;if(Math.hypot(vx,vz)>12)vx=vz=0}r.lx=px;r.lz=pz;
  if(dt>1e-4){const k=Math.min(1,dt*12),ox=r.vx||0,oz=r.vz||0;r.vx=ox+(vx-ox)*k;r.vz=oz+(vz-oz)*k;const ka=Math.min(1,dt*7);r.ax=lerp(r.ax||0,(r.vx-ox)/dt,ka);r.az=lerp(r.az||0,(r.vz-oz)/dt,ka)
    // a hit, a spring back
    for(let i=0,h=dt/2;i<2;i++){r.fvx=((r.fvx||0)-(r.fx||0)*150*h)*(1-13*h);r.fvz=((r.fvz||0)-(r.fz||0)*150*h)*(1-13*h);r.fx=(r.fx||0)+r.fvx*h;r.fz=(r.fz||0)+r.fvz*h;r.kv=((r.kv||0)-(r.kk||0)*210*h)*(1-17*h);r.kk=(r.kk||0)+r.kv*h}
    // skirts, coat tails and head cloths trail behind the body, swing out in a turn and settle again
    const u=r.face?.uLag?.value;if(u&&near){const w=cl(wrap(ry-(r.ry0??ry))/dt,-7,7);r.wy=lerp(r.wy||0,w,Math.min(1,dt*8));const L=r.cl_||=[0,0,0,0],fo=r.vx*Math.sin(ry)+r.vz*Math.cos(ry),sd=r.vx*Math.cos(ry)-r.vz*Math.sin(ry);
      for(let i=0,h=Math.min(dt,.05)/2;i<2;i++){L[2]+=((-sd*.022+r.wy*.006-L[0])*85-L[2]*7)*h;L[3]+=((-fo*.022-L[1])*85-L[3]*7)*h;L[0]=cl(L[0]+L[2]*h,-.085,.085);L[1]=cl(L[1]+L[3]*h,-.085,.085)}u.set(L[0],0,L[1])}r.ry0=ry}

  // ---------- legs: remember the clip's feet, move the pelvis, put the feet back on the ground
  if(near&&!sit&&b.LeftFoot){
    SIDES.forEach((s,i)=>{wp(b[s+'Foot'],an[i]);wq(b[s+'Foot'],aq[i])});
    const spd=Math.hypot(r.vx||0,r.vz||0);let ph=spd>.35?wrap(Math.atan2(r.vx,r.vz)-ry-(rel<0?Math.PI:0)):0;ph=cl(ph,-1.35,1.35)*ss(.35,.9,spd);r.fa=lerp(r.fa||0,ph,Math.min(1,dt*9));
    const c0=Math.cos(ry),s0=Math.sin(ry),cf=Math.cos(ry+r.fa),sf=Math.sin(ry+r.fa),V0=r.vault;let d0=1;wp(H,hw);const mf=idle*(((an[0].x+an[1].x)/2-hw.x)*s0+((an[0].z+an[1].z)/2-hw.z)*c0);   /* standing: the feet belong under the hips */
    const am=Math.hypot(r.ax||0,r.az||0),lean=Math.min(.16,am*.011);
    const swayT=r.cl*.42+r.bl0,sw=idle*(Math.tanh(Math.sin(swayT)*2.4)*.042+Math.sin(r.cl*1.1)*.003);           // weight goes from one leg to the other
    for(let i=0;i<2;i++){const p=an[i],dx=p.x-px,dz=p.z-pz,fw=dx*s0+dz*c0,sd=dx*c0-dz*s0,up0=idle*(r.gun&&!r.calm?.45:.8),w=lerp(fw*warp*(r.gait?.step||1)-mf,(i?-1:1)*((r.gun&&!r.calm?.07:.035)+.11*r.fs)+.01,up0),sd2=lerp(sd+(i?-1:1)*(r.gait?.wide||0)*(1-(r.fear?1:0)),(i?-1:1)*.115*r.hk,up0);p.x=px+sf*w+c0*sd2;p.z=pz+cf*w-s0*sd2;p.lk=0;
      {const K=r.lk||=[{s:0},{s:0}],q=K[i],lw=V0||r.deck?0:ss(.6,.96,idle);let h=0;       // standing: each foot stays where it was put, and steps over only when the body has turned far enough
       if(lw<.02)q.on=q.s=0;else{const ex=Math.hypot(p.x-(q.x??p.x),p.z-(q.z??p.z));if(!q.on||ex>.7){q.on=1;q.s=0;q.x=p.x;q.z=p.z;q.y=ry}
        const dy=wrap(ry-q.y);if(q.s>0){q.s=Math.min(1,q.s+dt/.25);const e=q.s*q.s*(3-2*q.s);q.x=lerp(q.x0,p.x,e);q.z=lerp(q.z0,p.z,e);q.y=q.y0+wrap(ry-q.y0)*e;h=Math.sin(Math.PI*q.s)*.075;if(q.s>=1){q.s=0;r.onStep?.(i,p,0)}}
        else if(!(K[1-i].s>0)&&(ex>.13||Math.abs(dy)>.42)){q.s=.001;q.x0=q.x;q.z0=q.z;q.y0=q.y}
        p.x=lerp(p.x,q.x,lw);p.z=lerp(p.z,q.z,lw);p.y+=h*lw;p.lk=wrap(q.y-ry)*lw}}
      const lift=p.y-py,gy=V0||r.deck?0:ground.floor(p.x,p.z)-py;p.off=gy;p.lift=lift;d0=Math.min(d0,gy);
      const dn=lift<.165*r.hk;if(dn&&!p['d'+0]&&r['up'+i]&&spd>.5)r.onStep?.(i,p,spd);r['up'+i]=!dn&&lift>.18*r.hk||(!dn&&r['up'+i])}
    r.footUp=Math.max(an[0].lift,an[1].lift);
    const drop=Math.min(0,d0)+idle*Math.max(0,Math.min(d0,.2));r.pd=lerp(r.pd||0,drop,Math.min(1,dt*14));
    H.getWorldPosition(hw);const cr=(r.cw||0);const low=r.deck||V0?0:LOW[r.name]||0;hw.y+=r.pd-low+idle*(1-cr)*(r.gun&&!r.calm?.02:.045)-idle*.014*Math.abs(Math.sin(swayT))-cr*.34-(BL(r)?.045*r.fs+(r.mv?.05*Math.sin(Math.PI*cl(r.mp,0,1)):0):0);hw.x+=c0*sw;hw.z-=s0*sw;
    if(!V0&&!idle0(idle)&&crouch<.5&&r.act.walk&&W.walk>.3){const sx=an[0].x-an[1].x,sz=an[0].z-an[1].z,s2=Math.min(.95,Math.hypot(sx,sz))/2,L=.9*r.hk;hw.y-=(L-Math.sqrt(Math.max(.01,L*L-s2*s2)))*.62*W.walk/(W.walk+(W.idle||0)+(W.run||0)+.001)}   // the body sinks a little at the full stride and rises over the standing leg
    if(V0){const k=Math.sin(Math.PI*V0.p);hw.y+=k*.06}
    r.lm=lerp(r.lm||0,cl((an[1].lift-an[0].lift)/.16,-1,1)*(1-idle),Math.min(1,dt*13));   /* hurt: he sinks when the weight comes on the left leg */
    if(r.ill>.01&&!V0){const q=r.ill,m=Math.max(0,r.lm);hw.y-=q*(.012+.05*m);hw.x+=c0*.022*q*r.lm;hw.z-=s0*.022*q*r.lm}
    H.parent.worldToLocal(hw);H.position.copy(hw);H.updateMatrixWorld(true);
    if(lean>.002){t3.set((r.az||0),0,-(r.ax||0)).normalize();turn(H,t3,lean*(1-r.a*.5))}
    if(sw)turn(H,t3.set(s0,0,c0),sw*1.5);
    for(let i=0;i<2;i++){const s=SIDES[i],p=an[i],sg=i?-1:1;wp(b[s+'UpLeg'],A);wp(b[s+'Leg'],B);wp(b[s+'Foot'],C);
      pol.copy(B).sub(t1.copy(A).add(C).multiplyScalar(.5)).normalize().multiplyScalar(.5);pol.x+=lerp(s0,sf,.4)*.6;pol.z+=lerp(c0,cf,.4)*.6;pol.x+=c0*sg*cr*.35;pol.z-=s0*sg*cr*.35;
      p.y+=Math.max(p.off,r.pd-.02)-low;
      if(V0){const k=ss(.05,.3,V0.p)*(1-ss(.72,.98,V0.p));t2.set(s0*(.05+.3*(V0.p-.4)),0,c0*(.05+.3*(V0.p-.4)));t2.x+=c0*(.42+sg*.06);t2.z-=s0*(.42+sg*.06);wp(H,t3).add(t2);t3.y-=.31-.05*sg;p.lerp(t3,k)}
      if(i&&r.mv?.leg){const k=ss(.10,.34,r.mp)*(1-ss(.46,.72,r.mp)),u=ss(.26,.37,r.mp),l=lerp(.28,.86,u)*r.hk;wp(H,t3);t3.y+=lerp(-.30,.02,u);t3.x+=s0*l+c0*.02;t3.z+=c0*l-s0*.02;p.lerp(t3,k)}   // the kick: knee up, then out
      reach(b[s+'UpLeg'],b[s+'Leg'],b[s+'Foot'],p,pol,1);
      // the sole follows the street
      const fl=b[s+'Foot'],near0=1-ss(.17,.32,p.lift/r.hk),sl=ground.slope(p.x,p.z)*near0;q1.setFromAxisAngle(UP,r.fa*.55*(1-near0*.2)+(p.lk||0));q4.copy(q1).multiply(aq[i]);if(Math.abs(sl)>.01){n0.set(0,1,-sl).normalize();q1.setFromUnitVectors(UP,n0);q4.premultiply(q1)}
      wq(fl.parent,q3).invert();fl.quaternion.copy(q3.multiply(q4));fl.updateMatrixWorld(true)}}

  // ---------- chest
  restOf(r);if(near&&!sit&&!r.vault)upright(r,(idle+(1-idle)*(crouch>.5?0:1-ss(2.2,4,sp))*.8)*(r.name==='levon'?1:.7)*(1-(r.cw||0))*(r.busy?0:1),R);
  if(near&&!sit){const tw=r.tw||0;if(tw){turn(b.Spine02,UP,tw*.3);turn(b.Spine01,UP,tw*.35);turn(b.Spine,UP,tw*.35)}
    if(idle>.05){wp(H,A);wp(b.neck,B);const ln=Math.atan2((B.x-A.x)*fh.x+(B.z-A.z)*fh.z,B.y-A.y),k=idle*(r.gun&&!r.calm?.45:.85)*(1-(r.cw||0))*(1-r.a*.6)*(ln-.02);turn(b.Spine02,R,k*.5);turn(b.Spine01,R,k*.5);turn(b.neck,R,-k*.6)}
    const br=Math.sin(r.cl*1.7)*.021*(1+(r.fear?1.2:0));turn(b.Spine01,R,br);turn(b.neck,R,-br);
    if(r.a>.02&&!BL(r)){turn(b.Spine01,R,pitch*.3*r.a);turn(b.Spine,R,pitch*.3*r.a)}
    if(r.ill>.01){const q=r.ill*(1-r.a*.55),m=r.lm||0,b2=Math.sin(r.cl*3.7)*.03*q;turn(b.Spine02,R,-.13*q);turn(b.Spine01,R,-.12*q+b2);turn(b.neck,R,.07*q-b2*.8);turn(b.Spine02,fh,-(.05+.05*m)*q);turn(b.Spine01,fh,-(.05+.05*m)*q);turn(b.neck,fh,(.07+.05*m)*q)}
    if(r.hunch){turn(b.Spine02,R,-r.hunch*.45);turn(b.Spine01,R,-r.hunch*.45);turn(b.neck,R,r.hunch*.6)}
    if(r.vault){const k=Math.sin(Math.PI*cl(r.vault.p*1.25,0,1));turn(b.Spine02,R,-.38*k);turn(b.Spine01,R,-.3*k);turn(b.neck,R,.4*k)}
    if(r.cw>.01){turn(b.Spine01,R,-r.cw*.32);turn(b.Spine,R,-r.cw*.2);turn(b.neck,R,-r.cw*.35)}
    if(r.stoop>.01){turn(b.Spine02,R,-r.stoop*.4);turn(b.Spine01,R,-r.stoop*.35)}
    const fx=r.fx||0,fz=r.fz||0,fm=Math.hypot(fx,fz);if(fm>.004){t3.set(fz/fm,0,-fx/fm);const a=cl(fm,0,.7);turn(b.Spine02,t3,a*.45);turn(b.Spine01,t3,a*.5);turn(b.neck,t3,-a*.35)}
    if((r.kk||0)>.01)turn(b.Spine,R,r.kk*.06);
    if(r.cut>0){const e=Math.sin(Math.PI*Math.min(1,(1-r.cut)*1.5))*(r.cut>.33?1:r.cut*3);turn(b.Spine02,fh,.22*e);turn(b.Spine01,fh,.26*e);turn(b.Spine01,R,-.24*e);turn(b.neck,fh,.2*e)}   /* cut: he folds over the wounded side */}
  else if(b.Spine01){const br=Math.sin(r.cl*1.7)*.012;turn(b.Spine01,R,br)}
  // everybody walks in a way of their own: how far they bend, how the shoulders roll, what the arms do
  const G=r.gait,wk=G&&near&&!sit&&!r.busy&&r.act.walk?(1-idle)*(1-ss(1.9,2.9,sp))*(1-(r.cw||0))*(r.fear?0:1):0;r.wk=lerp(r.wk||0,wk,Math.min(1,dt*5));
  if(r.wk>.02&&G){const c=r.act.walk,ph=c.time/c.getClip().duration*Math.PI*2,q=r.wk,s=Math.sin(ph+(G.ph||0));
    if(G.fwd){turn(b.Spine02,R,-G.fwd*.5*q);turn(b.Spine01,R,-G.fwd*.5*q);turn(b.neck,R,G.fwd*(G.eyes??.75)*q)}
    if(G.roll){turn(b.Spine02,fh,s*G.roll*q);turn(b.neck,fh,-s*G.roll*.7*q)}
    if(G.twist){turn(b.Spine01,UP,s*G.twist*q);turn(b.neck,UP,-s*G.twist*.8*q)}
    if(G.nod)turn(b.neck,R,Math.sin(ph*2)*G.nod*q)}
  if(near)glance(r,dt,yw);face01(r,dt);if(!b.RightHand)return;

  // ---------- arms
  const S0=r.weapon==='rifle',a=r.a,k=r.hk,hip=wp(H,hw),say=r.say?r.say():0;r.gs=lerp(r.gs||0,r.say||r.chat?1:0,Math.min(1,dt*4));
  const at=(o,x,y,z)=>o.copy(hip).addScaledVector(R,x*k).addScaledVector(UP,y*k).addScaledVector(fh,z*k); // body space: right, up, forward, from the pelvis
  const arm=(s,p,px2,py2,pz2,w)=>{pol.set(0,py2,0).addScaledVector(R,px2).addScaledVector(fh,pz2);reach(b[s+'Arm'],b[s+'ForeArm'],b[s+'Hand'],p,pol,w)};
  if(r.hold&&near){const L=r.lean||0;turn(b.Spine02,R,-L*.55);turn(b.Spine01,R,-L*.45);turn(b.neck,R,L*.7);const w=r.hw??1;if(w>.01){arm('Left',g1.copy(r.hold[0]),-.7,-1,-.2,w);arm('Right',g2.copy(r.hold[1]),.7,-1,-.2,w)}}
  if(sit&&r.deck&&near&&r.busy!=='drink'&&r.busy!=='roll'){wp(H,A);wp(b.neck,B);const ln=Math.atan2((B.x-A.x)*fh.x+(B.z-A.z)*fh.z,B.y-A.y)-.06;turn(b.Spine02,R,ln*.6);turn(b.Spine01,R,ln*.4);turn(b.neck,R,-ln*.45);if(r.hold){arm('Left',g1.copy(r.hold[0]),-.7,-1,-.2,1);arm('Right',g2.copy(r.hold[1]),.7,-1,-.2,1)}else{arm('Left',wp(b.LeftLeg,g1).addScaledVector(fh,-.1).addScaledVector(UP,.1).addScaledVector(R,.03),-.6,-.3,-.7,1);arm('Right',wp(b.RightLeg,g2).addScaledVector(fh,-.12).addScaledVector(UP,.1).addScaledVector(R,-.03),.6,-.3,-.7,1)}}   // riding: upright, hands on the knees
  if(near&&!r.busy&&a<.5&&!(r.hold&&(r.hw??1)>.5)){const free=(idle+(crouch>.5?.0:0))*(1-a*2)*(1-(r.cw||0))*(1-(r.rw||0)),st=r.carry==='basket'&&r.st===4?0:r.st||0,gunR=r.gun?0:1,b1=Math.sin(r.cl*1.7)*.004,g=r.gs*free;
    if(free>.02){const w=free*(1-g*.85),L=(x,y,z,px3,py3,pz3,w2=w)=>arm('Left',at(g1,-x,y+b1,z),-px3,py3,pz3,w2),R2=(x,y,z,px3,py3,pz3,w2=w*gunR)=>arm('Right',at(g2,x,y+b1,z),px3,py3,pz3,w2);
      if(st===0){L(.235,-.135,.07,.35,-.1,-1,w*.85);R2(.235,-.135,.05,.35,-.1,-1,w*(gunR?.85:.7))}   // arms simply hanging
      if(st===1){L(.05,.05,-.19,1,-.1,-.7);R2(.04,.02,-.21,1,-.1,-.7)}                 // hands behind the back
      else if(st===2){L(.035,.09,.235,1,-.5,-.2);R2(.045,.075,.25,1,-.5,-.2)}          // hands folded in front
      else if(st===3){L(.215,.09,.03,1,.1,-.45);R2(.3,-.1,.06,.5,-.6,-.6)}              // one hand on the hip
      else if(st===4){L(.015,.25,.17,1,-.8,.1);R2(-.0,.205,.215,1,-.8,.1)}               // arms crossed
      else if(st===6){const c=r.cl*.5+r.bl0,k=Math.min(1,Math.max(0,Math.sin(c)*3-1.6)),s=Math.sin(r.cl*13)*.028*k,q=lerp(.12,.022,k),u=Math.sin(r.cl*1.1)*.012;L(q,.10+u,.37-k*.07+s,.9,-.8,-.2);R2(q,.10-u,.37-k*.07-s,.9,-.8,-.2)}   /* palms to the fire, rubbed together now and then */
      else if(st===5){L(.29,-.1,.05,.5,-.6,-.6);R2(.10,.24,.24,.6,-1,-.3)}                 // holding a lapel
      else{L(.27,-.115,.045,.6,-.4,-.7);R2(.27,-.115,.05,.6,-.4,-.7)}}                   // arms simply hanging
    if(GST&&r.rs){r.gs=0;wp(H,hip);gesture(r,dt,R,fh,yw,free)}
    else if(g>.02){const c=r.cl,n=Math.floor(c*.46+r.bl0*3),k=GES[(n*3+(n>>2)+Math.floor(r.bl0*11))%GES.length],v=r.gv||=[...GES[0]],q=Math.min(1,dt*4.2),bt=Math.sin(c*6.1+r.bl0)*.022*say,dr=Math.sin(c*1.3+r.bl0)*.012;for(let m=0;m<8;m++)v[m]+=(k[m]-v[m])*q;   /* speech: a small set of gestures, in each person's own order; the voice beats time */
      const pr=v[3],pl=v[7];arm('Right',at(g2,v[0]+dr,v[1]+bt*pr+say*.03*pr,v[2]+say*.02*pr),.75,-1,-.75,g*gunR);arm('Left',at(g1,-v[4]+dr,v[5]+bt*pl+say*.03*pl,v[6]+say*.02*pl),-.75,-1,-.75,g*.95);
      if(gunR&&pr>.05){wp(b.RightForeArm,A);wp(b.RightHand,B).sub(A).normalize();C.copy(B);turn(b.RightForeArm,C,pr*g*.55);turn(b.RightHand,C,pr*g*.75)}if(pl>.05&&!r.carry){wp(b.LeftForeArm,A);wp(b.LeftHand,B).sub(A).normalize();C.copy(B);turn(b.LeftForeArm,C,-pl*g*.55);turn(b.LeftHand,C,-pl*g*.75)}}
    if(r.wk>.02&&G&&!r.carry&&!r.gun){const q=r.wk*(1-g),c=r.act.walk,s=Math.sin(c.time/c.getClip().duration*Math.PI*2)*.012,hold=G.arms;
      if(hold==='back'){arm('Left',at(g1,.05,.05+s,-.19),-1,-.1,-.7,q);arm('Right',at(g2,.04,.02+s,-.21),1,-.1,-.7,q)}
      else if(hold==='front'){arm('Left',at(g1,.035,.09+s,.235),-1,-.5,-.2,q);arm('Right',at(g2,.045,.075+s,.25),1,-.5,-.2,q)}
      else if(hold==='shawl'){arm('Left',at(g1,-.02,.25+s,.165),-1,-.9,-.1,q);arm('Right',at(g2,.05,.21+s,.185),1,-.9,-.1,q)}
      else if(hold==='lapel')arm('Right',at(g2,.095,.25+s,.165),.7,-1,-.3,q);
      else if(hold==='skirt')arm('Right',at(g2,.27,-.13+s*2,.13),.7,-.4,-.7,q);
      else if(hold==='hip')arm('Left',at(g1,-.215,.09+s,.03),-1,.1,-.45,q)}
    const cy=r.carry;if(cy==='tray')arm('Right',at(g2,.21,.86,.05),1,-.2,.1,1);else if(cy==='load'){for(const[s,q,sg]of[['Left',g1,-1],['Right',g2,1]]){wp(b[s+'Arm'],q).addScaledVector(R,-sg*.035).addScaledVector(fh,.17).addScaledVector(UP,-.2);arm(s,q,sg*.4,-1,-.25,.97);if(r.rope){const h=r.rope[sg<0?0:1];wp(b[s+'Hand'],A).addScaledVector(UP,-.05);wp(b[s+'Arm'],B).addScaledVector(R,-sg*.05).addScaledVector(UP,.075).addScaledVector(fh,-.05);C.copy(B).sub(A);h.position.copy(A).addScaledVector(C,.5);h.position.x-=px;h.position.y-=py;h.position.z-=pz;h.position.applyAxisAngle(UP,-ry);C.applyAxisAngle(UP,-ry);h.scale.y=C.length();h.quaternion.setFromUnitVectors(UP,C.normalize())}}}else if(cy==='basket')arm('Left',at(g1,-.15,.13,.24),-1,-.5,-.3,.95);else if(cy==='rod'){const j=Math.max(0,Math.sin(r.cl*.55+r.bl0)-.93)*7*Math.sin(r.cl*9);r.jig=j;arm('Right',at(g2,.13,.12+j*.05,.3),1,-.7,-.2,.97);arm('Left',at(g1,-.02,.02+j*.04,.36),-1,-.6,-.1,.97)}else if(cy==='pole')arm('Right',at(g2,.19,.36,.17),1,-.8,0,.95)
    if(r.cw>.01){arm('Left',wp(b.Head,g1).addScaledVector(R,-.10).addScaledVector(UP,.07).addScaledVector(fh,-.03),-1,-.5,.7,r.cw);arm('Right',wp(b.Head,g2).addScaledVector(R,.10).addScaledVector(UP,.07).addScaledVector(fh,-.03),1,-.5,.7,r.cw*gunR)}}
  // creeping along: the weapon close to the chest in both hands, ready to come up
  r.cq=lerp(r.cq||0,crouch>.5&&r.gun&&!BL(r)&&!r.busy&&!r.vault?1:0,Math.min(1,dt*7));
  if(near&&r.cq>.02){const q=r.cq*(1-a)*(1-(r.rw||0))*(1-(r.sup||0)),m=Math.sin(r.cl*7)*.012*Math.min(1,sp),z=.11*(r.wl||0);/* closer to him before a wall */if(q>.02){turn(b.Spine01,R,.10*q);turn(b.neck,R,.08*q);wp(H,hip);arm('Right',at(g2,.13,(S0?.07:.13)+m,(S0?.25:.31)-z),.8,-1,-.3,q);if(!r.lamp)S0?arm('Left',at(g1,-.10,.25+m,.39-z*1.4),-.8,-1,-.2,q):arm('Left',at(g1,.03,.10+m,.34-z),-.8,-1,-.3,q)}}
  if(near&&r.ill>.02&&!r.busy&&!r.vault){const q=r.ill*(1-a)*(1-(r.rw||0))*(1-(r.sup||0))*(1-(r.knock||0))*(1-(r.take||0))*(1-(r.cq||0));if(q>.02){wp(H,hip);arm('Left',at(g1,-.10,.15,.07),-1,-.1,-.55,q)}}   /* a hand pressed to the side */
  if(near&&r.sup>.01){const q=r.sup;turn(b.Spine02,R,-q*.2);turn(b.Spine01,R,-q*.24);turn(b.neck,R,-q*.1);if(!S0)arm('Left',wp(b.Head,g1).addScaledVector(R,-.07).addScaledVector(UP,.03).addScaledVector(fh,.25),-.9,-.7,.35,q*(1-a*.7))}   // a bullet went by: shoulders up, one arm before the face
  if(near&&r.pt>.01&&r.ptAt){const q=r.pt;wp(b.LeftArm,B);C.set(r.ptAt.x,r.ptAt.y+1.3,r.ptAt.z).sub(B).normalize();g1.copy(B).addScaledVector(C,.54+Math.sin(r.cl*13)*.018).addScaledVector(UP,.03);arm('Left',g1,-.6,-1,-.1,q)}   // pointing somebody out
  if(near&&r.vault&&r.vault.h){const p=r.vault.p,w=ss(.02,.18,p)*(1-ss(.58,.75,p));g1.copy(r.vault.h).addScaledVector(R,-.18);reach(b.LeftArm,b.LeftForeArm,b.LeftHand,g1,pol.set(0,.2,0).addScaledVector(R,-1),w)}
  if(near&&r.take>.01){arm('Left',g1.copy(r.takeAt).addScaledVector(R,-.18),-1,-.3,-.2,r.take);if(!r.gun)arm('Right',g2.copy(r.takeAt).addScaledVector(R,.18),1,-.3,-.2,r.take)}
  if(near&&r.knock>.01){const t=Math.max(0,Math.sin(r.cl*19)*Math.sin(r.cl*4.4));g1.copy(root.position).addScaledVector(UP,1.42*k).addScaledVector(R,-.13).addScaledVector(fh,.46+t*.075);reach(b.LeftArm,b.LeftForeArm,b.LeftHand,g1,pol.set(0,-1,0).addScaledVector(R,-.8),r.knock)}
  if(near&&!r.busy&&a<.9)for(let i=0;i<2;i++){if(i&&r.gun)break;const s=SIDES[i],sg=i?1:-1,k3=(1-a)*(1-(r.cw||0))*(1-(r.knock||0));wp(b[s+'ForeArm'],A);wp(b[s+'Hand'],B);C.copy(B).sub(A).normalize();turn(b[s+'ForeArm'],C,sg*(r.palm??-.6)*k3);turn(b[s+'Hand'],C,sg*(r.palm??-.6)*k3)}   // palms turn towards the thigh
  const S=S0,kk=r.kk||0;let rw=0,hand=null;
  if(r.rl!=null&&r.rl<1&&!BL(r)){rw=ss(0,.1,r.rl)*(1-ss(.9,1,r.rl))}r.rw=rw;
  if((a>.02||rw>.01)&&!BL(r)&&near){const sh=wp(b.RightArm,g2),w=Math.max(a,rw);
    hand=S?tp.copy(sh).addScaledVector(f,.27).addScaledVector(R,-.055).addScaledVector(UP,-.015):tp.copy(sh).addScaledVector(f,.52).addScaledVector(R,-.15).addScaledVector(UP,.02);hand=t3.copy(hand);
    hand.addScaledVector(f,-kk*(S?.07:.10)).addScaledVector(UP,kk*(S?.02:.055));
    if(r.bolt>0){const q=Math.sin(Math.PI*cl((1-r.bolt)*1.1,0,1));hand.addScaledVector(f,-.05*q).addScaledVector(UP,-.05*q)}
    if(rw)hand.lerp(at(E,.12,.23,S?.22:.33),rw);const hx=hand.x,hy=hand.y,hz=hand.z;
    pol.set(0,-1,0).addScaledVector(R,.7);reach(b.RightArm,b.RightForeArm,b.RightHand,hand,pol,w);
    if(S)g1.copy(wp(b.RightArm,g2)).addScaledVector(f,.6-kk*.07).addScaledVector(R,-.075).addScaledVector(UP,.022);else g1.set(hx,hy,hz).addScaledVector(R,-.05).addScaledVector(UP,-.045).addScaledVector(f,-.03);
    if(rw){const n=S?2:3,c=(r.rl*n)%1,u=ss(.12,.45,c)*(1-ss(.72,.98,c));at(E,-.2,.02,.12);C.set(hx,hy,hz).addScaledVector(R,-.07).addScaledVector(UP,.055).addScaledVector(fh,S?.12:.05);E.lerp(C,u);g1.lerp(E,rw)}
    F.copy(g1);pol.set(0,-1,0).addScaledVector(R,-.7);reach(b.LeftArm,b.LeftForeArm,b.LeftHand,g2.copy(F),pol,r.lamp?rw:w)}
  if(near&&r.fw>.01&&!r.busy){wp(H,hip);fightPose(r,at,arm,R,fh)}
  if(near&&r.weapon==='knife'&&!r.busy&&!(r.sw>0)&&r.fw<.05){const p=1-(r.stab||0),q=r.stab>0?ss(0,.16,p)*(1-ss(.72,1,p)):0,u=ss(.14,.38,p)*(1-ss(.58,.95,p))*(r.stab>0?1:0),w=Math.max(q,(r.guard||0)*.85);   /* held low in front; the thrust goes from the hip */
    turn(b.Spine01,UP,(u*.55-q*(1-u)*.35));turn(b.Spine02,R,u*.12);wp(b.RightArm,g2).addScaledVector(R,.06-u*.12).addScaledVector(UP,-.30+u*.16-q*(1-u)*.04).addScaledVector(fh,lerp(.20-q*.24,.60,u));arm('Right',g2,.8,-.8,-.5,w);if(r.par>0){const e=Math.sin(Math.PI*cl(1-r.par,0,1));arm('Right',wp(b.RightArm,g2).addScaledVector(R,-.02).addScaledVector(UP,.10+.16*e).addScaledVector(fh,.42),.7,-.3,-.4,e);arm('Left',wp(b.LeftArm,g1).addScaledVector(R,.05).addScaledVector(UP,-.12).addScaledVector(fh,.3),-.8,-.7,-.3,e*.8);turn(b.Spine01,UP,-.35*e);turn(b.Spine02,R,.10*e)}   /* the blade goes up across the sabre */
    if(r.grab&&q>.02){arm('Left',wp(b.LeftArm,g1).addScaledVector(R,.10).addScaledVector(UP,.04).addScaledVector(fh,.50),-.6,-.7,-.2,q);turn(b.Spine02,R,-.16*u)}else if(q>.02)arm('Left',wp(b.LeftArm,g1).addScaledVector(R,-.10).addScaledVector(UP,-.22).addScaledVector(fh,.26),-.8,-.8,-.3,q*.8)}
  if(near&&r.lamp&&!r.busy&&rw<.95){const q=(1-rw)*(1-(r.pt||0));arm('Left',at(g1,-.36,.10+a*.16,.27+a*.05),-.7,-1,-.4,q)}   /* a lantern held out to the side */

  if(near&&r.sw>0&&!r.busy){const p=1-r.sw,w=ss(0,.30,p)*(1-ss(.70,1,p)),u=ss(.40,.62,p),k6=r.swTo==='rifle'?u:1-u;   /* one weapon away, the other out: the hand goes to the hip and over the shoulder */
    wp(H,E);g1.copy(E).addScaledVector(R,.215).addScaledVector(UP,.075).addScaledVector(fh,.0);wp(b.RightArm,E);g2.copy(E).addScaledVector(R,.035).addScaledVector(UP,.13).addScaledVector(fh,-.05);g1.lerp(g2,k6);C.copy(E).addScaledVector(R,.24).addScaledVector(fh,.12).addScaledVector(UP,-.10);g1.lerp(C,Math.sin(Math.PI*u)*.6);turn(b.Spine01,UP,-.10*w);turn(b.neck,R,.10*w*(1-k6));arm('Right',g1,.9,lerp(-.1,.55,k6),lerp(-.8,.25,k6),w)}
  if(near)fingers(r,dt);
  // ---------- things in the hands
  const g=r.gun;if(g){const h=wp(b.RightHand,A),e=b.RightHand_End?wp(b.RightHand_End,B):h,hdr=C.copy(e).sub(h).normalize(),grip=tp.copy(h).addScaledVector(hdr,.075),d=D;let roll=0;
    if(r.weapon==='knife'){d.copy(hdr).multiplyScalar(.6).addScaledVector(fh,.75).addScaledVector(UP,.25).normalize();const u=r.stab>0?Math.sin(Math.PI*cl((1-r.stab)*1.25,0,1)):0;d.lerp(E.copy(fh).addScaledVector(UP,.05),u).normalize()}
    else if(r.weapon==='sabre'){d.copy(hdr).multiplyScalar(.35).add(UP).addScaledVector(fh,.35).normalize();if(r.busy==='slash')d.copy(hdr).addScaledVector(fh,.6).normalize()}
    else if(S){E.copy(fh).multiplyScalar(.45).addScaledVector(R,-.75).addScaledVector(UP,.55).normalize();d.copy(E).lerp(f,Math.max(a,rw*.6)).addScaledVector(UP,kk*.12).normalize();if(r.bolt>0)roll=-.35*Math.sin(Math.PI*cl((1-r.bolt)*1.1,0,1));roll-=rw*.5}
    else{E.copy(hdr).addScaledVector(UP,-.25).normalize();d.copy(E).lerp(f,a).normalize();if(rw){E.copy(fh).multiplyScalar(.55).addScaledVector(UP,.6).addScaledVector(R,-.35).normalize();d.lerp(E,rw)}d.addScaledVector(UP,kk*.55).normalize();roll=-rw*.7}
    r.wl=lerp(r.wl||0,r.wall?1:0,Math.min(1,dt*18));if(r.wl>.01&&!BL(r)){E.copy(UP).addScaledVector(fh,-.06).addScaledVector(R,-.10).normalize();d.lerp(E,r.wl).normalize()}   /* a wall right before him: the barrel goes up */
    if(r.fw>.01&&r.fd&&BL(r)&&!r.busy){E.copy(R).multiplyScalar(r.fd[0]).addScaledVector(UP,r.fd[1]).addScaledVector(fh,r.fd[2]).normalize();d.lerp(E,r.fw).normalize()}
    g.position.copy(grip);basis(g,d,roll);g.visible=root.visible;(r.muzzle||=new V).copy(grip).addScaledVector(d,S?.82:.2).addScaledVector(UP,.05)}
  if(r.off){const o=r.off;o.visible=!!r.two&&root.visible;if(o.visible){wp(b.LeftHand,A);wp(b.LeftHand_End||b.LeftHand,B).sub(A).normalize();E.copy(B).multiplyScalar(.7).addScaledVector(fh,.8).addScaledVector(R,.35).normalize();o.position.copy(A).addScaledVector(B,.075);basis(o,E)}}   /* the knife in the other hand */
  if(r.prop){const o=r.prop,c=r.carry;if(c==='rod'){wp(b.RightHand,A).lerp(wp(b.LeftHand,B),.35);o.position.set(A.x-px,A.y-py-.01,A.z-pz)}else if(c==='tray'){wp(b.Head,A);o.position.set(A.x-px,A.y-py+.27*k,A.z-pz)}else if(c==='basket'){wp(b.LeftForeArm,A).lerp(wp(b.LeftHand,B),.55);o.position.set(A.x-px,A.y-py-.05,A.z-pz)}else{wp(b.Spine,A).addScaledVector(fh,c==='load'?-.33:0);o.position.set(A.x-px,A.y-py+(c==='load'?.12:.2),A.z-pz)}
    o.position.applyAxisAngle(UP,-ry);o.rotation.set(c==='load'?.5*(r.hunch||0):c==='rod'?Math.sin(r.cl*.8)*.012-(r.jig||0)*.12-(r.pull||0)*.26:0,r.tw||0,0)}
}
