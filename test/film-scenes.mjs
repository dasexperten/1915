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
};
