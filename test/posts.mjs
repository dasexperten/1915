// Everybody who has a task or a seat: drops it and runs when a shot is fired nearby, and is back at it after a restart.
import{g,b}from'./lib.mjs';await g.waitForFunction('window.__rs.town',{timeout:60000});
const r=await g.evaluate(()=>{const r=__rs,o=[];r.plain=1;r.start();r.show('play');const names=()=>r.sits().map(q=>q.r.name).sort().join(),all=names(),n=r.scene.children.length;
 for(const N of all.split(',')){r.start();r.show('play');for(let i=0;i<9;i++)r.S.done[i]=1;r.S.got=1;r.S.hold=-1;const q=r.sits().find(q=>q.r.name===N);if(!q){o.push(N+' MISSING after restart');continue}
  const x0=q.p.x,z0=q.p.z;let px=x0+(x0>r.cx(z0)?-3:3),pz=z0<-385?z0+4:z0+3;r.P.set(px,r.base(px,pz),pz);r.view(0,.2);for(let i=0;i<20;i++)r.step(1/60);r.S.am[r.S.w]=7;r.shoot();for(let i=0;i<150;i++){r.S.hp=100;r.step(1/60)}
  const c=r.people().find(c=>c.r===q.r),d=Math.hypot(q.p.x-x0,q.p.z-z0),bad=!isFinite(q.p.x+q.p.y+q.p.z)||q.r.b.Hips.position.toArray().some(v=>!isFinite(v));o.push((bad||r.sits().includes(q)||d<.5&&c&&!(c.cow>0)?'BAD ':'ok  ')+N+(c?c.cow>0?' cowers':' runs':' gone')+' '+d.toFixed(1)+' m'+(q.r.hold?' STILL HOLDS':''))}
 r.start();r.show('play');for(let i=0;i<30;i++)r.step(1/60);o.push(names()===all?'after restart: everybody back, '+all.split(',').length:'after restart: BAD '+names());o.push('objects in scene '+n+' -> '+r.scene.children.length);return o});
console.log(r.join('\n'));await b.close();process.exit(r.some(l=>/BAD|MISSING|STILL/.test(l))?1:0);
