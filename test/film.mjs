// Film strips of moving figures and places, stepped frame by frame, all in one browser: node film.mjs outdir scene scene ...
import{g,b}from'./lib.mjs';import fs from'fs';import{execFileSync}from'child_process';import os from'os';import path from'path';import SCN from'./film-scenes.mjs';
const[,,out,...names]=process.argv;fs.mkdirSync(out,{recursive:true});await g.setViewport({width:480,height:480});await g.waitForFunction('window.__rs.town',{timeout:150000});
for(const name of names){const SC=SCN[name];if(!SC){console.log('no scene',name);continue}
 try{await g.evaluate(()=>{const r=__rs;(window.L||[]).forEach(q=>q.root?.removeFromParent());window.L=[];r.hold=1;r.start();r.show('play');const s=r.S;for(let i=0;i<9;i++)s.done[i]=1;s.hold=-1;s.got=1;s.hp=100;document.getElementById('hud').style.display='none';document.getElementById('vig').style.display='none'});
 await g.evaluate(`window.SC={init:${SC.init},each:${SC.each||'()=>0'},cam:${SC.cam}};SC.init(__rs)`);
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'film-')),n=SC.n||12,cols=SC.cols||(n%6?4:6);for(let i=0;i<n;i++){await g.evaluate((i,k)=>{const r=__rs;for(let j=0;j<k;j++){SC.each(r,i,j);r.dry=1;r.step(1/60)}r.dry=0;r.draw(...SC.cam(r,i))},i,SC.k||5);await g.screenshot({path:path.join(d,String(i).padStart(3,'0')+'.jpg'),type:'jpeg',quality:92})}
 execFileSync('ffmpeg',['-v','error','-y','-i',path.join(d,'%03d.jpg'),'-vf',`tile=${cols}x${Math.ceil(n/cols)},scale=${Math.min(1980,cols*480)}:-1`,'-frames:v','1',path.join(out,name+'.jpg')]);fs.rmSync(d,{recursive:true});console.log(name)}catch(e){console.log('FAILED',name,e.message.slice(0,300))}}
await b.close();process.exit(0);
