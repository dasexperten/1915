// Line-up of all characters, front and back: node sheet.mjs [speed] [say]
import{g,b,sv,w}from'./lib.mjs';import fs from'fs';fs.mkdirSync('tmp',{recursive:true});
await g.waitForFunction('window.__rs.town',{timeout:60000});await w(500);
const sp=+(process.argv[2]||0),say=+(process.argv[3]||0);
for(let pg=0;pg<4;pg++)for(const back of[0,1]){const u=await g.evaluate((pg,back,sp,say)=>{const s=__rs,T=s.THREE;s.dry=1;s.eyeDir.set(0,0,0);s.setFloor((x,z)=>300+(z<-201.5?2.3:0));const n=Object.keys(s.cast).sort().slice(pg*10,pg*10+10),rs=n.map((k,i)=>{const r=s.rig(k,null);r.root.position.set(4-i%5*2,0,i<5?-203:-200);r.root.position.y=300+(i<5?2.3:0);r.root.rotation.y=back?Math.PI:0;s.eye.set(0,302,-190);if(say)r.say=()=>.5;for(let q=0;q<50;q++)s.pose(r,.03,sp,0);return r});
 const c=new T.PerspectiveCamera(30,16/9,.1,500);c.position.set(0,302.1,-190.6);c.lookAt(0,302.1,-200);const l=new T.DirectionalLight(0xffffff,3);l.position.set(3,310,-180);l.target.position.set(0,300,-200);s.scene.add(l,l.target);s.R.setRenderTarget(null);s.R.render(s.scene,c);const u=s.R.domElement.toDataURL('image/jpeg',.9);rs.forEach(r=>r.root.removeFromParent());s.scene.remove(l,l.target);return u+'|'+n.join(' ')},pg,back,sp,say);const[d,n]=u.split('|');fs.writeFileSync(`tmp/sheet${pg}${back?'b':'a'}.jpg`,Buffer.from(d.split(',')[1],'base64'));if(!back)console.log(pg,n)}
await b.close();sv.close();
