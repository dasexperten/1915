import{g,b,sv,w}from'./lib.mjs';import fs from'fs';fs.mkdirSync('tmp',{recursive:true});
await g.waitForFunction('window.__rs.town',{timeout:40000});await g.evaluate(()=>{__rs.start();__rs.show('play');for(let i=0;i<9;i++)__rs.S.done[i]=1;__rs.plain=0});
const L=(process.argv[2]||'w_matron,c_julian,anahit,w_seamstress,m_poet,m_priest').split(','),t=+(process.argv[3]||1500);let k=0;
for(const n of L){await g.evaluate((n,k)=>{const r=__rs.rig(n,null);const z=-20-k*4;r.root.position.set(k%2?-4.5:4.5,30,z);r.root.rotation.y=k%2?1.2:-1.2;__rs.P.set(0,30,z);__rs.pose(r,.01,0,0);__rs.talk(r,['d0','d1','d2','d3','d4','priest'][k%6],n);self.r1=r},n,k++);await w(t);await g.screenshot({path:'tmp/t_'+n+'.png'});await g.keyboard.press('KeyX');await w(200);await g.evaluate(()=>r1.root.removeFromParent())}
console.log(await g.evaluate('__rs.mode'));await b.close();process.exit(0);
