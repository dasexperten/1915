// The arrest: the weapon falls, he goes down, the police come close and stop; "Try again" puts everything back. Tried with both weapons, in four places.
import{g,b,w}from'./lib.mjs';await g.waitForFunction('window.__rs.town',{timeout:60000});let bad=0;
for(const[z,wp]of[[-20,'revolver'],[-132,'rifle'],[-210,'revolver'],[-300,'rifle'],[-360,'revolver']]){
 const o=await g.evaluate((z,wp)=>{const r=__rs,H=r.hero();r.plain=1;r.start();r.show('play');for(let i=0;i<9;i++)r.S.done[i]=1;r.S.got=1;r.S.has=1;r.S.res.rifle=9;r.S.hold=-1;const x=r.cx(z)+(z<-330?-2:0);r.P.set(x,r.base(x,z),z);if(wp==='rifle')r.swap('rifle');for(let i=0;i<50;i++){r.S.hp=100;r.step(1/60)}r.spawn('polis',z-7,1);r.spawn('sabre',z-9,-1);r.S.hp=1;const n=r.scene.children.length,gun=H.gun;r.hurt(5,r.foes[0].p);const m=r.mode;for(let i=0;i<360;i++)r.step(1/60);
  const near=r.foes.filter(f=>!f.dead).map(f=>+Math.hypot(f.p.x-r.P.x,f.p.z-r.P.z).toFixed(1)),head=H.b.Head.getWorldPosition(r.P.clone()).y-r.P.y,cam=r.cam.position.distanceTo(r.P);const gy=gun.position.y-r.base(gun.position.x,gun.position.z);
  document.getElementById('ag').click();r.show('play');for(let i=0;i<60;i++){r.S.hp=100;r.foes.length=0;r.step(1/60)}const up=H.b.Head.getWorldPosition(r.P.clone()).y-r.P.y;
  return{z,wp,mode:m,gunOnGround:+gy.toFixed(2),head:+head.toFixed(2),police:near,cam:+cam.toFixed(1),after:{mode:r.mode,head:+up.toFixed(2),gun:!!H.gun&&H.gun.parent===r.scene&&H.weapon===r.S.w,left:gun!==H.gun&&!!gun.parent,cw:+(H.cw||0).toFixed(2)}}},z,wp);
 const ok=o.mode==='dead'&&o.gunOnGround<.1&&o.head<1.25&&o.police.every(d=>d<4.5)&&o.cam>1&&o.cam<8&&o.after.head>1.4&&o.after.gun&&!o.after.left&&o.after.cw<.05;bad+=!ok;console.log(ok?'OK ':'BAD',JSON.stringify(o))}
await b.close();process.exit(bad?1:0)
