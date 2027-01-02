// Fighting with the knife and the sabre, the same as godot/melee.gd and foe.gd. Light blows join into a series, a held blow is slow and breaks
// a guard; gold light on a blade says turn it aside, red says get out of the way; whoever was turned aside, or is nearly done, falls to the
// next blow. Those around stand in a ring and come in turn. G is the game: see the bridge in game.js.
import * as THREE from 'three';
import {MV,STAND,WAY} from './moves.js';
const V=THREE.Vector3,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},rand=(a,b)=>a+Math.random()*(b-a),pick=L=>L[Math.floor(Math.random()*L.length)];
const CHG=[.45,1.05];   // a heavy blow held back gathers force in two stages, as in Origins
const WIND=.64,WIND_RED=1,PARRY=.34,CLOSE=6.5;
const share=(d,t,hit,T)=>{const h=d.hit/d.T;return t<hit?t/hit*h:h+(t-hit)/Math.max(.01,T-hit)*(1-h)};
export function makeMelee(G){
  const M={down:false,chg:0,mv:'',t:0,n:0,nt:0,queue:'',qt:0,held:-1,tgt:null,lock:false,struck:[],stam:100,tired:false,rest:0,adr:0,safe:0,crit:0,par:0,parCd:0,reel:0,turnT:0,a0:0,pull:0,late:0,fin:null,count:{hit:0,par:0,fin:0,dodge:0,hurt:0,kick:0,two:0,wind:0,over:0}};
  const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),hero=()=>G.hero,sab=()=>G.S.w==='sabre',dry=()=>G.snd.play('dry',.25);
  M.reset=()=>{Object.assign(M,{down:false,chg:0,mv:'',t:0,n:0,queue:'',held:-1,tgt:null,lock:false,stam:100,tired:false,adr:0,safe:0,crit:0,par:0,reel:0,late:0,fin:null});const h=hero();if(h){h.mv=null;h.mw=0;h.duel=false}};
  M.on=()=>G.mode==='play'&&!G.S.rm&&!G.S.hid&&(G.S.w==='knife'||G.S.w==='sabre');
  M.near=r=>G.foes.filter(f=>!f.dead&&f.see>.2&&Math.abs(f.p.y-G.P.y)<1.6&&flat(f.p,G.P)<r);
  M.fighting=()=>M.on()&&M.near(CLOSE+1.5).length>0;
  M.acting=()=>M.mv!=='';M.stage=()=>(M.chg>=CHG[0]?1:0)+(M.chg>=CHG[1]?1:0);
  // ---------- what the player asks for
  M.press=()=>{if(M.on()){M.held=0;M.down=true}};
  M.release=()=>{M.down=false;if(M.held>=0&&M.held<.26&&M.on())M.ask('light');M.held=-1};
  M.ask=k=>{if(M.reel>0)return;M.queue=k;M.qt=.32};
  M.parry=()=>{if(!M.on()||M.reel>0||M.parCd>0||M.fin)return;if(M.mv&&M.t<MV[M.mv].hit&&MV[M.mv].heavy)return;begin('par');M.par=PARRY;M.parCd=.55;G.snd.play('cloth',.6);
    for(const f of M.near(3.2)){const b=f.bl;if(b&&!b.red&&!b.done&&b.hit-b.t<PARRY&&b.hit-b.t>-.03){turned(f);return}}};
  M.kick=()=>{if(!M.on()||M.reel>0||M.fin)return;if(M.adr<1)return dry();aim(2.4);M.adr--;M.count.kick++;begin('kick');M.safe=.45};
  M.dodge=roll=>{if(!M.on())return true;if(M.fin)return false;if(M.tired){G.snd.play('hurt',.25,null,{rate:.9});return false}
    spend(roll?30:22);M.mv='';hero().mv=null;M.queue='';M.held=-1;M.safe=roll?.5:.34;M.par=0;M.count.dodge++;
    for(const f of M.near(4))if(f.bl&&!f.bl.done&&f.bl.hit-f.bl.t<.3){M.late=1;M.crit=2.2;M.adr=Math.min(3,M.adr+.5);G.snd.play('cloth',1,null,{rate:.7});break}   // at the last moment: time slows down and the next blow counts double
    return true};
  M.breathe=()=>{if(!M.on()||M.fin||M.reel>0)return;if(M.adr<1||G.S.hp>96)return dry();M.adr--;G.S.hp=Math.min(100,G.S.hp+35);G.healed();G.snd.play('cloth',.9,null,{rate:.6});M.count.wind++};
  M.over=()=>{if(!M.on()||M.fin||M.reel>0)return;if(M.adr<3)return dry();aim(3.5);M.adr=0;begin('over');M.safe=.9;G.snd.play('sabre',.6,null,{rate:.6,when:.3});M.count.over++};
  M.target=()=>{M.lock=!M.lock;if(M.lock){aim(9);M.lock=!!M.tgt}};
  const spend=x=>{M.stam-=x;M.rest=.8;if(M.stam<=0){M.stam=0;M.tired=true}};
  function aim(r){const P=G.P,y=G.yaw;if(M.lock&&M.tgt&&!M.tgt.dead&&flat(M.tgt.p,P)<10)return;const s=G.move();let fx=-Math.sin(y),fz=-Math.cos(y);if(Math.hypot(s.x,s.y)>.2){const a=-Math.sin(y)*s.y+Math.cos(y)*s.x,b=-Math.cos(y)*s.y-Math.sin(y)*s.x,l=Math.hypot(a,b);fx=a/l;fz=b/l}
    let b=null,bs=1e9;for(const f of G.foes){if(f.dead||Math.abs(f.p.y-P.y)>1.6)continue;const x=f.p.x-P.x,z=f.p.z-P.z,d=Math.hypot(x,z);if(d>r)continue;const c=(x*fx+z*fz)/Math.max(d,.05),q=d+(1-c)*1.5-(f===M.tgt?.8:0)-(f.open>0?1:0);if(q<bs&&(d<1.5||c>-.2)){bs=q;b=f}}M.tgt=b}
  function begin(k){const h=hero(),d=MV[k],P=G.P;M.mv=k;M.t=0;M.chg=0;M.struck=[];h.mv=d;h.mp=0;M.pull=0;M.a0=h.root.rotation.y;G.begun();
    if(M.tgt&&!M.tgt.dead){const x=M.tgt.p.x-P.x,z=M.tgt.p.z-P.z;M.a0=Math.atan2(x,z);M.pull=cl(Math.hypot(x,z)-(d.fin??(sab()?1.25:.95)),-.3,d.in+.9)}   // he goes as far as the blow needs
    else if(k!=='par'){M.a0=G.yaw+Math.PI;M.pull=d.in*.5}}
  function start(k){const s=sab();aim(s?3.9:3.4);if(M.tgt&&finish())return;
    if(k==='heavy'){if(M.tired)return;spend(18);begin(s?'sh':'kh');M.n=0;G.snd.play('sabre',.35,null,{rate:.72,when:.2});return}
    spend(5);const L=s?['s1','s2','sd','s3']:['k1','k2','k3','k4'];if(M.nt<=0)M.n=0;begin(L[M.n]);M.n=(M.n+1)%4;M.nt=MV[M.mv].T+.45;G.snd.play('sabre',.3,null,{rate:(s?1:1.5)+Math.random()*.15,when:Math.max(0,MV[M.mv].hit-.1)})}
  // who does not see him, was turned aside, or is nearly done: one blow ends it
  function finish(){const f=M.tgt,D=flat(f.p,G.P),blind=f.see<=.2;if(D>2.9||!(blind||f.open>0||f.hp<=f.k.hp*.3))return false;if(f.kind==='komiser'&&!blind&&f.hp>f.k.hp*.45)return false;
    M.fin=f;f.bl=null;f.r.mv=null;f.held=1.4;f.open=Math.max(f.open||0,1.4);begin(sab()?pick(['fs1','fs2']):pick(['fk1','fk2']));M.safe=1.3;M.count.fin++;M.n=0;G.film(f,blind?'quiet':'thrust',blind?1.45:1.2);return true}
  // ---------- every frame, before he moves
  M.step=dt=>{const h=hero();M.nt-=dt;M.qt-=dt;M.rest-=dt;M.parCd-=dt;M.turnT-=dt;for(const k of['safe','crit','par','reel'])M[k]=Math.max(0,M[k]-dt);
    if(M.late>0){M.late=Math.max(0,M.late-dt/.3);G.slow(.28)}
    if(M.rest<0){M.stam=Math.min(100,M.stam+dt*(M.near(7).length?20:34));if(M.stam>28)M.tired=false}if(!M.near(12).length)M.adr=Math.max(0,M.adr-dt*.05);
    if(!M.on()){M.mv='';M.held=-1;h.mv=null;M.fin=null;return}
    if(M.tgt&&(M.tgt.dead||flat(M.tgt.p,G.P)>11)){M.tgt=null;if(M.lock)M.target()}
    if(M.held>=0&&(M.held+=dt)>=.26){M.ask('heavy');M.held=-1}if(M.qt<0)M.queue='';
    if(M.mv){const d=MV[M.mv],was=M.t;if(d.heavy&&M.mv!=='over'&&M.down&&M.t>=d.hit*.56&&M.t<d.hit&&M.chg<1.35){M.drawn=true;const s0=M.stage();M.chg+=dt;if(M.stage()>s0){G.snd.play('sabre',.45,null,{rate:1.5+.35*M.stage()});G.shake(.2*M.stage())}}else{M.drawn=false;M.t+=dt*G.goods.stat('sp',1)}h.mp=M.t/d.T;if(was<d.hit&&M.t>=d.hit)blow(d);if(M.mv&&(M.t>=d.T||M.t>=d.go&&M.queue)){M.mv='';M.fin=null}}
    if(!M.mv&&M.queue&&M.reel<=0){const q=M.queue;M.queue='';start(q)}if(!M.mv)h.mv=null};
  // where he goes meanwhile: with the blow; null when he is free
  M.drive=()=>{if(M.reel>.15)return[0,0];if(!M.mv)return null;const d=MV[M.mv],H=Math.min(d.hit,5),w=d.hit<5?Math.min(d.hit,.45):.2,from=Math.max(0,H-w*.75);if(!M.pull||M.drawn&&d.heavy||M.t<from||M.t>H+.02)return[0,0];const v=M.pull/(w*.77);return[Math.sin(M.a0)*v,Math.cos(M.a0)*v]};
  M.face=()=>{const P=G.P;if(M.mv){const d=MV[M.mv];if(d.spin)return M.a0-Math.PI*2*ss(.26,.8,M.t/d.T);if(M.tgt&&!M.tgt.dead&&M.t<d.hit)M.a0=Math.atan2(M.tgt.p.x-P.x,M.tgt.p.z-P.z);return M.a0}
    const L=M.near(CLOSE);let f=M.tgt&&!M.tgt.dead?M.tgt:null;if(!f)for(const q of L)if(!f||flat(q.p,P)<flat(f.p,P))f=q;return f&&M.fighting()?Math.atan2(f.p.x-P.x,f.p.z-P.z):null};
  function blow(d){const P=G.P,fx=Math.sin(M.a0),fz=Math.cos(M.a0);for(const f of[...G.foes]){if(f.dead||M.struck.includes(f)||Math.abs(f.p.y-P.y)>1.6||M.fin&&f!==M.fin)continue;const x=f.p.x-P.x,z=f.p.z-P.z,D=Math.hypot(x,z);if(D>d.r+G.goods.stat('r',0)||D>.5&&(x*fx+z*fz)/D<d.arc)continue;if(!M.fin&&!G.clear(P,f.p,.05))continue;
      M.struck.push(f);land(f,d,{x:x/Math.max(D,.01),z:z/Math.max(D,.01)});if(!sab()&&!d.heavy)break}if(M.struck.length>1)M.count.two++}
  const shove=(f,v,k)=>{f.sv=[v.x*k,v.z*k]},stun=(f,s)=>{f.open=Math.max(f.open||0,s);f.bl=null;f.r.mv=null;f.r.daze=Math.max(f.r.daze||0,s*.85);f.cd=Math.max(f.cd,s+.4)};
  const backAt=(f,s)=>{f.cd=Math.min(f.cd,s);M.turnT=Math.min(M.turnT,s)},behind=f=>{const y=f.r.root.rotation.y+(f.r.tw||0),x=G.P.x-f.p.x,z=G.P.z-f.p.z;return Math.sin(y)*x+Math.cos(y)*z<-.15*Math.hypot(x,z)};
  const guards=f=>{if(f.bl||f.open>0||f.hs>0||f.see<=.2||!f.brawl||behind(f))return false;if(f.gh>0){f.gh=.9;return true}if(Math.random()<WAY[f.kind].block){f.gh=.7;return true}return false};
  function struck(f,big){if(f.bl&&f.bl.red&&!big)return;/* nothing stops a red one but weight */f.bl=null;f.r.mv=null;f.hs=big?.5:.26;f.cd=Math.max(f.cd,big?.45:.25);f.poise=big?0:(f.poise||0)+1;f.poiseT=1.6;if(f.poise>=(/polis|jandarma/.test(f.kind)?3:2)){f.poise=0;f.hs=.14;f.gh=1.1;backAt(f,.45)}}
  const seen=f=>{if(!f.dead)f.see=Math.max(f.see,.5);for(const o of G.foes)if(!o.dead&&o.see<=.2&&flat(o.p,G.P)<16&&G.los(new V(o.p.x,o.p.y+1.6,o.p.z),new V(G.P.x,G.P.y+1.3,G.P.z)))o.see=.3};
  function land(f,d,v){const P=G.P,at=new V(f.p.x-v.x*.18,f.p.y+1.2,f.p.z-v.z*.18),bk={x:-v.x,z:-v.z},s=sab(),hv=new V(v.x,0,v.z);
    if(M.fin){G.spray(at,bk,12);G.snd.play('sabre',.8,at,{rate:.75});G.shake(.5);M.adr=Math.min(3,M.adr+.34);G.hurtFoe(f,999,hv,0);seen(f);return}
    if(d.leg){shove(f,v,9);stun(f,1.5);G.snd.play('fall',.8,at);G.shake(.5);G.hurtFoe(f,d.dmg,hv,0);G.slow(.35);return}
    if(guards(f)){const m=new V(P.x+v.x*.75,P.y+1.35,P.z+v.z*.75);G.snd.play('sabre',1,m,{rate:1.2+Math.random()*.15});G.snd.play('brass',.6,m,{rate:.65});G.sparks(m);G.shake(.5);if(d.heavy){stun(f,1.25);shove(f,v,3);return}f.r.par=1;shove(f,v,1);G.flinch(hero(),-v.x,-v.z,.9);M.nt=.5;backAt(f,.28);return}
    const st=d.heavy?M.stage():0,k=[1,1.4,1.9][st]*(s?.72:.66)*G.goods.stat('dmg',1)*(M.crit>0?2:1)*(behind(f)?1.5:1);M.crit=0;M.count.hit++;M.adr=Math.min(3,M.adr+(d.heavy?.34:.2));G.spray(at,bk,s?8:5);G.snd.play('sabre',.55,at,{rate:.8});G.snd.play('hurt',.25,at,{rate:.8});G.shake(d.heavy?.5:.28);G.slow(d.heavy?.3:.45);
    shove(f,v,d.push*[1,1.35,1.8][st]);G.hurtFoe(f,d.dmg*k,hv,0);seen(f);if(!f.dead)struck(f,d.heavy||d.push>2.2);if(!f.dead&&st===2){/* fully gathered: he is thrown off his feet */stun(f,1.3);G.flinch(f.r,v.x,v.z,2.2);G.snd.play('fall',.7,at)}}
  // ---------- their blows arrive
  function turned(f){const P=G.P,x=f.p.x-P.x,z=f.p.z-P.z,D=Math.hypot(x,z)||1,v={x:x/D,z:z/D},at=new V(P.x+v.x*.65,P.y+1.45,P.z+v.z*.65);M.a0=Math.atan2(v.x,v.z);M.tgt=f;M.count.par++;stun(f,1.7);shove(f,v,1.8);G.flinch(f.r,v.x,v.z,1.7);M.safe=.45;M.par=M.parCd=0;M.stam=100;M.tired=false;M.adr=Math.min(3,M.adr+.5);G.shake(.6);G.slow(.22);
    G.snd.play('sabre',1,at,{rate:1.35});G.snd.play('brass',.8,at,{rate:.7});G.sparks(at);if(M.mv==='par')M.t=Math.max(M.t,.18)}
  function meets(f){const P=G.P,x=P.x-f.p.x,z=P.z-f.p.z,D=Math.hypot(x,z)||.01,v={x:x/D,z:z/D},w=WAY[f.kind],red=f.bl.red;if(D>(w.w==='sabre'?2.05:1.7)+(red?.25:0)||Math.abs(P.y-f.p.y)>1.6||G.mode!=='play'||G.S.rm||G.hop)return;if(M.safe>0||G.rollT>.25||M.fin)return;
    if(M.par>0&&!red&&M.on()){turned(f);return}M.count.hurt++;const dmg=w.dmg*(red?1.8:1),h=hero(),dies=G.S.hp<=dmg;G.hurt(dmg,f.p);G.snd.play('sabre',.9,P,{rate:.85});G.spray(new V(P.x-v.x*.1,P.y+1.2,P.z-v.z*.1),v,9);G.flinch(h,v.x,v.z,red?2.4:1.7);h.cut=1;G.vel.x+=v.x*(red?4:2);G.vel.z+=v.z*(red?4:2);
    M.mv='';h.mv=null;M.queue='';M.held=-1;M.n=0;M.reel=red?.5:.28;void dies}
  // whose turn it is: one at a time, two when there are many
  const turn=()=>{if(M.turnT>0||M.fin)return false;const L=M.near(CLOSE);if(L.filter(o=>o.bl).length>=(L.length>=4?2:1))return false;M.turnT=L.length>=3?rand(.55,1.15):rand(.9,1.7);return true};
  function strike(f,red,second){const s=WAY[f.kind].w==='sabre',w=(red?WIND_RED:WIND)*(second?.72:rand(.95,1.15));f.bl={k:red?(s?'sh':'kh'):second?(s?'s2':'k2'):pick(s?['s1','s3']:['k1','k3','k4']),t:0,hit:w,T:w+.55,red,two:!red&&!second&&Math.random()<WAY[f.kind].two,done:false};f.r.mv=MV[f.bl.k];f.r.mp=0;G.snd.play('cloth',.5,f.p);G.snd.play('sabre',.5,f.p,{rate:red?.8:1.05,when:w-.12});if(red&&Math.random()<.5)G.shout(f,0)}
  // a policeman in the fight: true as long as it has him
  M.brawl=(f,dt,D)=>{const P=G.P,p=f.p,r=f.r,w=WAY[f.kind].w;f.open=Math.max(0,(f.open||0)-dt);f.held=Math.max(0,(f.held||0)-dt);f.hs=Math.max(0,(f.hs||0)-dt);f.gh=Math.max(0,(f.gh||0)-dt);if((f.poiseT=(f.poiseT||0)-dt)<0)f.poise=0;f.side??=Math.random()<.5?1:-1;
    if(f.sv){const s=Math.hypot(...f.sv);if(s>.1){G.walk(p,f.sv[0],f.sv[1],dt);if(s>4)for(const o of G.foes)if(o!==f&&!o.dead&&!(o.open>0)&&flat(o.p,p)<.9){stun(o,1);shove(o,{x:f.sv[0]/s,z:f.sv[1]/s},s*.6);G.flinch(o.r,f.sv[0],f.sv[1],1.5);G.snd.play('fall',.7,p)}const k=1-Math.min(1,dt*7);f.sv=[f.sv[0]*k,f.sv[1]*k]}else f.sv=null}
    const go=f.see>.2&&!G.S.rm&&D<(f.brawl?CLOSE+1.5:CLOSE)&&(f.vis||D<3)&&Math.abs(P.y-p.y)<2.5&&(f.kind==='sabre'||M.on()||D<2.3);
    if(!go&&!f.bl&&!(f.open>0)&&!(f.held>0)){if(f.brawl&&(f.bt=(f.bt||0)+dt)>.9){f.brawl=false;r.duel=false;r.mv=null;if(r.weapon!==f.k.w)r.setGun(f.k.w);f.st='new';f.cv=null;f.rush=0;f.cd=Math.max(f.cd,.6)}if(!f.brawl)return false}else f.bt=0;
    if(!f.brawl&&go||!f.brawl&&(f.open>0||f.held>0)){f.brawl=true;f.aim=f.pt=f.rl=f.sup=0;r.rl=null;r.sup=r.pt=r.bolt=0;if(r.busy){r.mx.stopAllAction();r.busy=null;for(const k in r.act)r.act[k].reset().play()}f.cv=null;f.st='new';f.cd=rand(.2,.8)}
    if(r.weapon!==w){r.setGun(w);G.snd.play('cloth',.5,p)}r.duel=true;r.look=P;const x=P.x-p.x,z=P.z-p.z,L=Math.max(.01,Math.hypot(x,z)),ux=x/L,uz=z/L,la=Math.atan2(x,z);
    if(f.held>0||f.open>0||f.hs>0){f.sp=0;if(f.open>0&&!(f.held>0)&&!(r.daze>0))r.daze=.1;p.y=G.base(p.x,p.z);G.pose(r,dt,0,0);return true}
    if(f.bl){const b=f.bl,was=b.t,far=w==='sabre'?1.45:1.05;let run=0;b.t+=dt;if(b.t<b.hit-.1)G.face(r,la,dt,9);if(b.t>b.hit-.34&&b.t<b.hit&&L>far){run=Math.min(b.red?6.8:5.2,(L-far)/.1);G.walk(p,ux*run,uz*run,dt)}p.y=G.base(p.x,p.z);f.sp=lerp(f.sp||0,Math.min(run,1.6),Math.min(1,dt*12));r.mp=share(r.mv||MV[b.k],b.t,b.hit,b.T);r.tw=lerp(r.tw||0,0,Math.min(1,dt*9));G.pose(r,dt,f.sp,0);
      if(was<b.hit&&b.t>=b.hit){b.done=true;meets(f)}if(f.bl&&b.t>=b.T-(b.two?.28:0)){if(b.two&&L<2.6)strike(f,false,true);else{f.bl=null;r.mv=null;f.cd=rand(1,2.3)}}return true}
    // in the ring: each keeps his place, they drift round him and close the gaps
    const want=2.45+.35*Math.sin(G.time*.7+f.hp0*5),q=cl((L-want)*2.2,-1.7,3.6),o=L<4?f.side*.55:0;let mx=ux*q-uz*o,mz=uz*q+ux*o;for(const k of G.foes)if(k!==f&&!k.dead){const a=p.x-k.p.x,b=p.z-k.p.z,e=Math.hypot(a,b);if(e<1.9&&e>.01){const s=(1.9-e)*1.9/e;mx+=a*s;mz+=b*s;if(e<1.2&&Math.random()<dt)f.side*=-1}}
    const v=Math.hypot(mx,mz);f.sp=lerp(f.sp||0,v,Math.min(1,dt*7));const mv=f.sp>.25&&v>.2;if(mv){const a=p.x,b=p.z;G.walk(p,mx/v*f.sp,mz/v*f.sp,dt);if(Math.hypot(p.x-a,p.z-b)<f.sp*dt*.3)f.side*=-1}p.y=G.base(p.x,p.z);const rv=G.steer(r,la,Math.atan2(mx,mz),mv,dt,9);G.pose(r,dt,mv?f.sp:0,0,0,0,rv);
    if(f.cd<0&&L<3.5&&Math.abs(P.y-p.y)<1.4&&!G.hop&&turn())strike(f,Math.random()<WAY[f.kind].red);return true};
  // a policeman falls: nothing of the fight stays on him
  M.fell=f=>{f.bl=null;f.brawl=false;const r=f.r;r.mv=null;r.duel=false;r.fs=r.mw=r.fw=0;r.daze=0};
  // ---------- the light the blade leaves in the air: a thin crescent behind its outer half
  const N=90,tp=new Float32Array(N*6),tc=new Float32Array(N*8),tg=new THREE.BufferGeometry(),ix=[];for(let i=0;i<N-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);tg.setIndex(ix);tg.setAttribute('position',new THREE.BufferAttribute(tp,3));tg.setAttribute('color',new THREE.BufferAttribute(tc,4));const tm=new THREE.Mesh(tg,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:2}));tm.frustumCulled=false;tm.visible=false;G.scene.add(tm);
  let trail=[],tmv='';const z=new V,A=new V,B=new V,c=new V;
  M.trail=dt=>{const h=hero();if(M.mv!==tmv){trail=[];tmv=M.mv}for(const q of trail)q[2]-=dt/.16;trail=trail.filter(q=>q[2]>0);const d=MV[M.mv];
    if(d&&h.gun&&!d.leg&&M.mv!=='par'&&!M.fin&&M.t>d.hit-.1&&M.t<d.hit+.08){const l=(sab()?.86:.24)+G.goods.stat('r',0);z.set(0,0,1).applyQuaternion(h.gun.quaternion);A.copy(h.gun.position).addScaledVector(z,l*.68);B.copy(h.gun.position).addScaledVector(z,l);
      const o=trail.at(-1);if(o){const far=o[1].distanceTo(B);if(far>1.5)trail=[];else{c.copy(h.root.position);c.y+=1.25;const n=cl(Math.floor(far/.08),1,14);for(let k=1;k<n;k++){const w=k/n,q=o[1].clone().lerp(B,w);q.sub(c).setLength(lerp(o[1].distanceTo(c),B.distanceTo(c),w)).add(c);trail.push([o[0].clone().lerp(A,w),q,lerp(o[2],1,w)])}}}trail.push([A.clone(),B.clone(),1]);if(trail.length>N)trail.splice(0,trail.length-N)}
    tm.visible=trail.length>1&&!!d;if(!tm.visible)return;trail.forEach((q,i)=>{q[0].toArray(tp,i*6);q[1].toArray(tp,i*6+3);tc.set([1,.96,.88,0,1,.96,.88,.24*q[2]],i*8)});tg.setDrawRange(0,(trail.length-1)*6);tg.attributes.position.needsUpdate=tg.attributes.color.needsUpdate=true};
  // ---------- on the screen: light on the blades, strength of the enemies, stamina and the three marks
  const cv=document.getElementById('duel'),g=cv.getContext('2d'),pv=new V;let clean=true;
  M.draw=()=>{const on=G.mode==='play'&&!G.S.rm,cam=G.cam;let L=on?G.foes.filter(f=>!f.dead&&f.brawl&&flat(f.p,G.P)<9):[];const bars=on&&M.on()&&(M.stam<99||L.length);if(!L.length&&!bars){if(!clean){g.clearRect(0,0,cv.width,cv.height);clean=true}return false}
    const W=innerWidth,H=innerHeight;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}g.clearRect(0,0,W,H);clean=false;const at=p=>{pv.copy(p).project(cam);return pv.z>1?null:[(pv.x+1)/2*W,(1-pv.y)/2*H]};let gold=false;
    for(const f of L){const v=at(z.set(f.p.x,f.p.y+1.95,f.p.z));if(!v)continue;const w=46;g.fillStyle='rgba(6,9,24,.6)';g.fillRect(v[0]-w/2-1,v[1]-1,w+2,5);g.fillStyle=f.open>0?'#f3d79a':'#f6e7cc';g.fillRect(v[0]-w/2,v[1],w*cl(f.hp/f.k.hp,0,1),3);if(M.lock&&M.tgt===f){g.beginPath();g.moveTo(v[0]-5,v[1]-12);g.lineTo(v[0]+5,v[1]-12);g.lineTo(v[0],v[1]-5);g.fill()}
      const b=f.bl;if(!b||b.done)continue;const left=b.hit-b.t;let k=0;if(b.red)k=cl(b.t*6,0,1)*(.75+.25*Math.sin(b.t*26));else if(left<.44){k=cl((.44-left)*12,0,1);if(left<PARRY&&flat(f.p,G.P)<3.2)gold=true}if(k<.02||!f.r.gun)continue;z.set(0,0,.2).applyQuaternion(f.r.gun.quaternion).add(f.r.gun.position);const q=at(z);if(!q)continue;
      const R=(b.red?34:28)*k,col=b.red?'255,59,42':'255,216,115';g.fillStyle=`rgba(${col},.2)`;g.beginPath();g.arc(q[0],q[1],R*.55,0,7);g.fill();g.fillStyle=`rgba(${col},.95)`;for(let a=0;a<4;a++){const t=a*Math.PI/2+(b.red?Math.PI/4:0),x=Math.cos(t),y=Math.sin(t);g.beginPath();g.moveTo(q[0]+x*R,q[1]+y*R);g.lineTo(q[0]-y*R*.13,q[1]+x*R*.13);g.lineTo(q[0]+y*R*.13,q[1]-x*R*.13);g.fill()}g.fillStyle='#fffff0';g.beginPath();g.arc(q[0],q[1],R*.16,0,7);g.fill()}
    if(bars){const r=document.getElementById('hb').getBoundingClientRect(),w=document.getElementById('hp').clientWidth,x0=r.left,y=r.bottom+6;g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x0,y,w,4);g.fillStyle=M.tired?'#d8603c':'#f3d79a';g.fillRect(x0,y,w*M.stam/100,4);if(M.chg>0&&M.mv)for(let i=0;i<2;i++){const X=x0+w+18+i*20,Y=y+5;g.fillStyle=M.stage()>i?'#f3d79a':'rgba(255,255,255,.18)';g.beginPath();g.moveTo(X,Y-7);g.lineTo(X+7,Y);g.lineTo(X,Y+7);g.lineTo(X-7,Y);g.fill()}const s=(w-14)/3;for(let i=0;i<3;i++){g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x0+i*(s+7),y+9,s,4);g.fillStyle='#7fb4e8';g.fillRect(x0+i*(s+7),y+9,s*cl(M.adr-i,0,1),4)}}
    return gold};
  return M}
