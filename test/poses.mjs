// Body checks: aiming, walking, running, crouching, on the slope, on the kerb
import{g,b,sv,w}from'./lib.mjs';import fs from'fs';fs.mkdirSync('tmp',{recursive:true});
const J=await g.evaluate(()=>{const s=__rs,T=s.THREE;s.dry=1;s.eyeDir.set(0,0,0);const out=[];const c=new T.PerspectiveCamera(32,16/9,.1,900);
 const L=[['polis','revolver',0,1,0],['jandarma','rifle',0,1,0],['polis2','sabre',4.9,.25,0],['levon','revolver',1.35,0,0],['levon','revolver',4.1,0,0],['levon','revolver',6.7,0,0],['levon','revolver',1.9,1,1],['anahit',null,1.3,0,0]];
 for(const[tag,z0,side]of[['flat',-14,1],['stairs',-250,0],['kerb',-60,2]]){const rs=L.map((l,i)=>{const r=s.rig(l[0],l[1]);const x=side===2?-7+1.74-.05:(i%4-1.5)*1.5+(z0<-200?1.1:0),z=side===2?z0-i*1.4:z0-(i>>2)*3;r.root.position.set(x,s.floor(x,z),z);r.root.rotation.y=side===2?Math.PI/2:.6;r.L=l;return r});
  c.position.set(side===2?1:z0<-200?1.1:.4,s.floor(0,z0)+(z0<-200?5:1.8),z0+7+(side===2?-5.5:0));c.lookAt(side===2?-5:z0<-200?1.1:0,s.floor(0,z0)+.8,z0-1.5-(side===2?3:0));s.eye.copy(c.position);
  for(let q=0;q<60;q++)rs.forEach(r=>{const p=r.root.position;const v=r.L[2],y=r.root.rotation.y;p.x-=Math.sin(y)*v*.02*0;s.pose(r,.02,v,r.L[3],0,r.L[4])});
  s.scene.traverse(o=>{if(o.isPoints)o.visible=false});s.R.setRenderTarget(null);s.R.render(s.scene,c);out.push([tag,s.R.domElement.toDataURL('image/jpeg',.92)]);rs.forEach(r=>r.root.removeFromParent())}return out});
for(const[t,u]of J)fs.writeFileSync('tmp/p_'+t+'.jpg',Buffer.from(u.split(',')[1],'base64'));await b.close();sv.close();
