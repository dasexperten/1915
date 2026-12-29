// h: camera beside the hero. Each scene steps the real game, k steps of 1/60 s between pictures.
const side="r=>{const P=r.P;return[[P.x+3.4,P.y+1.2,P.z+.6],[P.x,P.y+.95,P.z],36]}",front="r=>{const P=r.P;return[[P.x+.9,P.y+1.3,P.z-3.4],[P.x,P.y+.95,P.z],36]}",back="r=>{const P=r.P;return[[P.x+1,P.y+1.5,P.z+3.6],[P.x,P.y+.95,P.z],36]}";
const at=(x,z,y=0,p=0,more='')=>`r=>{r.P.set(${x},0,${z});r.view(${y},${p});${more}}`;
export default{
 idle:{init:at(2,-10),cam:front,n:12,k:20},
 walk:{init:at(2,-10),each:"r=>{r.keys().KeyW=1}",cam:side,n:12,k:5},
 run:{init:at(2,-10),each:"r=>{r.keys().KeyW=1;r.keys().ShiftLeft=1}",cam:side,n:12,k:4},
 strafe:{init:at(-3,-10),each:"r=>{r.keys().KeyD=1;r.keys().ads=1}",cam:back,n:12,k:6},
 backaim:{init:at(2,-20),each:"r=>{r.keys().KeyS=1;r.keys().ads=1}",cam:side,n:12,k:6},
 stairs:{init:at(5,-262),each:"r=>{r.keys().KeyW=1}",cam:side,n:12,k:5},
 stand:{init:at(8,-272),cam:side,n:4,k:20},
 reload:{init:at(2,-10,0,0,'r.S.am.revolver=1;'),each:"(r,i,j)=>{if(i===1&&!j)dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}))}",cam:front,n:12,k:10},
 shoot:{init:at(2,-10),each:"(r,i,j)=>{r.keys().ads=1;if(i%4===2&&!j)r.shoot()}",cam:side,n:12,k:3},
 crouch:{init:at(2,-10),each:"r=>{r.keys().KeyC=1;r.keys().KeyW=1}",cam:side,n:12,k:6},
 vault:{init:at(4.6,-11.6),each:"(r,i,j)=>{r.keys().KeyW=1;if(i===2&&!j)dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))}",cam:"r=>[[-.2,31.6,-14],[4.6,30.9,-14],44]",n:12,k:5},
 dodge:{init:at(2,-10),each:"(r,i,j)=>{r.keys().KeyD=1;if(i===2&&!j)dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))}",cam:back,n:12,k:4},
 knock:{init:at(-5.2,-28.6,1.4),each:"(r,i)=>{r.S.warned=[];r.keys().KeyE=i<11?1:0}",cam:"r=>[[-3.6,31.5,-33.2],[-6.2,31.1,-30],42]",n:12,k:9},
 people:{init:"r=>{r.P.set(2,0,-4);r.view(0,0);window.L=['m_simit','m_hamal','w_flowers','m_fisher','m_grocer','w_grandmother','m_dervish','c_jurgen','w_lady','m_sailor','w_nurse','polis'].map((n,i)=>{const q=r.rig(n,null);r.dress(q);q.root.position.set(-4+i*.95,r.base(-4+i*.95,-12),-12);q.root.rotation.y=.2;return q})}",each:"r=>{for(const q of L)r.pose(q,1/60,0,0)}",cam:"(r,i)=>[[-2.6+(i%4)*2.8,31.5,-7.6],[-2.6+(i%4)*2.8,30.98,-12],33]",n:8,k:25},
 stroll:{init:"r=>{r.P.set(2,0,14);r.view(0,0);window.L=['m_simit','m_hamal','w_flowers','m_clerk'].map((n,i)=>{const q=r.rig(n,null);r.dress(q);q.root.position.set(-1+i*1.1,30,-12);q.v=[1.1,.9,1.2,1.4][i];return q})}",each:"r=>{for(const q of L){q.root.position.z+=q.v/60;r.pose(q,1/60,q.v,0)}}",cam:"r=>[[.7+3.6,31.2,L[0].root.position.z+3.4],[.7,30.95,L[0].root.position.z],36]",n:8,k:10},
 cops:{init:"r=>{r.P.set(1,0,-8);r.view(0,0);for(const[k,z,x]of[['polis',-15,-1.5],['jandarma',-16,.6],['komiser',-15.4,2.6]])r.spawn(k,z,x);r.foes.forEach(f=>{f.see=1;f.cd=.7})}",each:"(r,i,j)=>{r.S.hp=100;if(i===7&&!j)r.kill()}",cam:"r=>[[.6,31.7,-10.2],[.6,30.9,-15.6],44]",n:16,k:12},
 chat:{init:"r=>{r.P.set(2,0,-3);r.view(0,0);window.L=['m_levantine','w_greek'].map((n,i)=>{const q=r.rig(n,null);r.dress(q);q.root.position.set(1+i*1.1,30,-9);q.root.rotation.y=i?-1.57:1.57;q.chat=1;q.say=()=>Math.max(0,Math.sin(performance.now()*.013+i*2))*.8;return q})}",each:"r=>{for(const q of L)r.pose(q,1/60,0,0)}",cam:"r=>[[1.55,31.5,-6],[1.55,31.1,-9],36]",n:8,k:14},
 cower:{init:"r=>{r.P.set(2,0,-3);r.view(0,0);window.L=['m_clerk','w_student'].map((n,i)=>{const q=r.rig(n,null);q.root.position.set(1+i*1.2,30,-9);q.fear=1;return q})}",each:"r=>{for(const q of L){q.cw=Math.min(1,(q.cw||0)+.03);r.pose(q,1/60,0,0,0,1)}}",cam:"r=>[[1.55,31.3,-5.6],[1.55,30.7,-9],36]",n:4,k:16},
};
