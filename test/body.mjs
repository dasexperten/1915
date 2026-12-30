// Levon close up: from behind, the side, the front, walking and aiming
import{g,b}from'./lib.mjs';import fs from'fs';fs.mkdirSync('tmp',{recursive:true});g.on('pageerror',e=>console.log('PE',e.message));await g.waitForFunction('window.__rs&&__rs.town',{timeout:120000});
await g.evaluate(()=>{const r=__rs;r.hold=1;r.plain=1;r.start();r.show('play');document.getElementById('hud').style.opacity=0;r.P.set(0,r.base(0,-12),-12);r.view(0,.02);for(let i=0;i<40;i++)r.step(1/30)});
const V={back:[0,1.35,2.6],front:[0,1.35,-2.6],side:[2.6,1.3,0]};
for(const[n,v]of Object.entries(V)){await g.evaluate(v=>{const r=__rs,p=r.P;r.draw([p.x+v[0],p.y+v[1],p.z+v[2]],[p.x,p.y+1.0,p.z],38)},v);await g.screenshot({path:`tmp/bd_${n}.jpg`,type:'jpeg',quality:88})}
for(const[n,sh,N]of[['walk',0,50],['run',1,40]]){await g.evaluate((sh,N)=>{const r=__rs;for(let i=0;i<N;i++){r.keys().KeyW=1;r.keys().ShiftLeft=sh;r.step(1/60)}const p=r.P;r.draw([p.x+1.7,p.y+1.4,p.z-2.3],[p.x,p.y+.95,p.z],40)},sh,N);await g.screenshot({path:`tmp/bd_${n}.jpg`,type:'jpeg',quality:88})}
await g.evaluate(()=>{const r=__rs;r.keys().KeyW=0;r.keys().ShiftLeft=0;for(let i=0;i<60;i++)r.step(1/60);r.mode;const h=r.hero();h.b;r.shoot?.();for(let i=0;i<8;i++)r.step(1/60);const p=r.P;r.draw([p.x+1.6,p.y+1.5,p.z-2.0],[p.x,p.y+1.1,p.z],40)});await g.screenshot({path:'tmp/bd_aim.jpg',type:'jpeg',quality:88});
await b.close();process.exit(0)
