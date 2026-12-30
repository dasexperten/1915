// Every room behind a door: go in, look round, do what can be done there, come out again
import{g,b,w}from'./lib.mjs';import fs from'fs';fs.mkdirSync('tmp',{recursive:true});await g.waitForFunction('window.__rs.town&&__rs.rooms()',{timeout:120000});
const E=(f,...a)=>g.evaluate(f,...a);console.log(await E(()=>{const r=__rs,c={};r.W.ways.forEach(e=>c[e.k]=(c[e.k]||0)+1);r.plain=1;r.hold=1;r.start();r.show('play');for(let i=0;i<9;i++)r.S.done[i]=1;r.S.got=1;r.S.hold=-1;r.S.card=['press','church','tower','stairs','quay'];return r.W.ways.length+' doors '+JSON.stringify(c)}));
for(const k of process.argv[2]?.split(',')||await E(()=>Object.keys(__rs.ROOMS))){const o=await E(k=>{const r=__rs,run=(s,f)=>{for(let i=0;i<s*30;i++){f?.();r.step(1/30)}};const e=r.W.ways.find(e=>e.k===k);if(!e)return'no door';r.S.hp=40;r.P.set(e.x,r.base(e.x,e.z),e.z);run(.1);const p0=r.near()?.[0];r.goIn(e);run(1.6);const q=r.ROOMS[k],c=r.keeper(),X=c.p.x-q.keep[0];
  // walk towards the keeper
  let n=0;while(Math.hypot(r.P.x-c.p.x,r.P.z-c.p.z)>2.9&&n++<900){const h=r.cover.way(r.P,c.p.x,c.p.z),d=Math.hypot(h.x-r.P.x,h.z-r.P.z)||1;r.walk(r.P,(h.x-r.P.x)/d*2.5,(h.z-r.P.z)/d*2.5,.033)}run(.1);const p1=r.near()?.[0],dist=Math.hypot(r.P.x-c.p.x,r.P.z-c.p.z).toFixed(1);r.X0=X;return{street:p0,reached:dist,offer:p1}},k);
 await E(k=>{const r=__rs,q=r.ROOMS[k],X=r.X0;r.P.set(X+.3,30,11.5-1.9);r.step(.03);r.hero().root.visible=false;r.draw([X-q.w*.36,31.75,11.5-.7],[X+q.w*.18,31.0,11.5-q.d*.72],66)},k);await g.screenshot({path:`tmp/r_${k}.jpg`,type:'jpeg',quality:88});
 console.log(k,JSON.stringify(o),await E(()=>{const r=__rs,run=s=>{for(let i=0;i<s*30;i++)r.step(1/30)};r.goOut();run(.8);return'out '+!r.S.rm+' inside city '+r.inside(r.P.x,r.P.z,.3)}))}
await b.close();process.exit(0)
