// Film strips of a moving figure or place, stepped frame by frame: node film.mjs out.png scene [cols]
import{g,b,sv,w}from'./lib.mjs';import fs from'fs';import{execFileSync}from'child_process';import os from'os';import path from'path';
const[,,out,name,colsA]=process.argv,cols=+(colsA||6);await g.setViewport({width:480,height:480});await g.waitForFunction('window.__rs.town',{timeout:60000});
const SC=(await import('./film-scenes.mjs')).default[name];if(!SC)throw Error('no scene '+name);
await g.evaluate(()=>{const r=__rs;r.start();r.show('play');r.hold=1;const s=r.S;for(let i=0;i<9;i++)s.done[i]=1;s.hold=-1;s.got=1;s.hp=100;document.getElementById('hud').style.display='none';document.getElementById('vig').style.display='none'});
await g.evaluate(`window.SC={init:${SC.init},each:${SC.each||'()=>0'},cam:${SC.cam}};SC.init(__rs)`);
const d=fs.mkdtempSync(path.join(os.tmpdir(),'film-')),n=SC.n||12;for(let i=0;i<n;i++){await g.evaluate((i,k)=>{const r=__rs;for(let j=0;j<k;j++){SC.each(r,i,j);r.dry=1;r.step(1/60)}r.dry=0;const c=SC.cam(r,i);r.draw(...c)},i,SC.k||5);await g.screenshot({path:path.join(d,String(i).padStart(3,'0')+'.png')})}
execFileSync('ffmpeg',['-v','error','-y','-i',path.join(d,'%03d.png'),'-vf',`tile=${cols}x${Math.ceil(n/cols)},scale=${cols*330}:-1`,'-frames:v','1',out]);fs.rmSync(d,{recursive:true});await b.close();process.exit(0);
