import{g,b,w}from'./lib.mjs';await g.waitForFunction('window.__rs.town',{timeout:90000});await g.mouse.click(700,300);
const snap=async(n,p,t,f=45)=>{await g.evaluate(()=>{__rs.dry=1});await g.evaluate((p,t,f)=>__rs.draw(p,t,f),p,t,f);await g.screenshot({path:'tmp/'+n+'.jpg',type:'jpeg',quality:88});await g.evaluate(()=>{__rs.dry=0})};
const go=(z,x=0)=>g.evaluate((z,x)=>{const r=__rs;r.start();r.show('play');for(let i=0;i<9;i++)r.S.done[i]=1;r.S.hold=-1;r.S.got=1;r.P.set(x+r.cx(z),0,z)},z,x);
await g.evaluate(()=>{__rs.plain=1});await go(-14);await w(6000);
await g.evaluate(()=>{const r=__rs,V=r.THREE.Vector3;const L=r.people().filter(c=>c.p.z<-18).sort((a,b)=>b.p.z-a.p.z).slice(0,4);L.forEach((c,i)=>{c.p.x=-2.2+i*1.5;c.p.z=-19-i%2*1.3;for(let k=0;k<4&&!c.down;k++)r.civHit(c,new V(0,0,1),c.p.clone().add(new V(0,1.2,0)))});self.T=L});await w(5200);
console.log('lying',await g.evaluate(()=>T.map(c=>c.r.name+' '+c.down+' head '+(c.r.b.Head.getWorldPosition(new __rs.THREE.Vector3).y-__rs.base(c.p.x,c.p.z)).toFixed(2)).join(', ')));await snap('l1',[1.4,31.9,-14.6],[0,30.2,-20],50);
// police behind crates, close
await go(-184,4);await w(1500);await g.evaluate(()=>{const r=__rs;for(const q of[['jandarma',-204,6],['polis',-206,8]])r.spawn(...q);r.foes.forEach(f=>f.see=1);self.iv=setInterval(()=>{r.S.hp=100;r.P.x=4;r.P.z=-184},30)});
for(let i=0,n=0;i<60&&n<2;i++){await w(250);const q=await g.evaluate(n=>{const f=__rs.foes.find(f=>!f.dead&&f.st===(n?'peek':'hide')&&f.cv?.low&&(n?f.aim>0:f.dk>.95));return f?[f.p.x,f.p.y,f.p.z]:null},n);if(q){await snap('c'+n,[q[0]+3.4,q[1]+2.1,q[2]-1.6],[q[0],q[1]+.8,q[2]+.4],50);n++}}
await g.evaluate(()=>{clearInterval(iv);__rs.foes.forEach(f=>f.r.root.removeFromParent());__rs.foes.length=0});
// informer and a talk
await go(-20);await w(9000);const tl=await g.evaluate(()=>{const r=__rs,c=r.people().find(c=>/m_|w_/.test(c.r.name)&&!c.down&&c.r.name!=='m_simit');c.p.set(2.5,r.base(2.5,-25),-25);r.tell(c,5);return c.r.name});await w(900);await g.evaluate(()=>__rs.view(-.5,0));await w(500);await g.screenshot({path:'tmp/tell.jpg',type:'jpeg',quality:88});
await go(-20);await w(6000);const nm=await g.evaluate(()=>{const r=__rs,c=r.people().find(c=>c.r.name==='m_hamal')||r.people().find(c=>/grocer|coffee|carsaf|clerk|printer/.test(c.r.name));c.p.set(1.2,r.base(1.2,-21.6),-21.6);r.view(-.3,0);r.chatWith(c);self.cc=c;return c.r.name});const seen=[];for(let i=0;i<60;i++){await w(250);const t=await g.evaluate(()=>[document.getElementById('say').textContent,!!__rs.conv(),+cc.r.face.uTalk.value.toFixed(2)]);if(seen.at(-1)!==t[0])seen.push(t[0]);if(i===10)await g.screenshot({path:'tmp/chat.jpg',type:'jpeg',quality:88});if(!t[1])break}
console.log('informer',tl,'| talk with',nm,JSON.stringify(seen));await b.close();process.exit(0)
