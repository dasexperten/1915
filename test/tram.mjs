// People round the tram: it stands anywhere on the rails, they start beside it and go anywhere   (must say stuck 0)
import{g,b}from'./lib.mjs';await g.waitForFunction('window.__rs.town&&__rs.rooms()',{timeout:120000});
let n=0,stuck=0;const list=[];for(let f=0;f<+(process.env.N||60);f++){const r=await g.evaluate(async()=>{const r=__rs,T=r.life().tram,R=Math.random,V=r.P.constructor,out={n:0,bad:[]},LL=r.LANES.filter(l=>l.x0<330),free=(x,z)=>r.inside(x,z,.42)&&r.cover.free(x,z);
  T.z=-5-R()*160;T.wait=999;T.v=0;for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
  const end=()=>{for(;;){const l=LL[Math.floor(R()*LL.length)],x=l.x0+R()*(l.x1-l.x0),z=l.z0+R()*(l.z1-l.z0);if(free(x,z))return{x,z}}},from=()=>{for(;;){const z=T.z+(R()-.5)*18,x=r.cx(z)+(R()-.5)*9;if(free(x,z))return new V(x,0,z)}};
  for(let i=0;i<60;i++){const p=from(),t=end(),log=[];let w=t,ox=p.x,oz=p.z,bad=0;for(let j=0;j<900;j++){if(Math.hypot(p.x-t.x,p.z-t.z)<1)break;if(j%300===299){if(Math.hypot(p.x-ox,p.z-oz)<1.3){bad=1;break}ox=p.x;oz=p.z}if(j%5===0){w=r.cover.way(p,t.x,t.z);log.push([p.x,p.z,w.x,w.z].map(v=>+v.toFixed(3)).join(' '))}const d=Math.hypot(w.x-p.x,w.z-p.z)||1;r.walk(p,(w.x-p.x)/d*4.3,(w.z-p.z)/d*4.3,.0167)}
    out.n++;if(bad)out.bad.push({tram:+T.z.toFixed(2),to:[t.x,t.z].map(v=>+v.toFixed(2)),log:log.slice(-14)})}return out});n+=r.n;stuck+=r.bad.length;list.push(...r.bad)}
console.log(JSON.stringify({walks:n,stuck,list:list.slice(0,6)},null,1));await b.close();process.exit(stuck?1:0)
