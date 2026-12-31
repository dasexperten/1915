// A copy of the browser game with a few inner things made reachable for the export: node code imports this first, then test/lib.mjs
import fs from'fs';import path from'path';import os from'os';import{fileURLToPath}from'url';
const here=path.dirname(fileURLToPath(import.meta.url)),src=path.join(here,'../build'),dst=path.join(os.tmpdir(),'build1915');fs.rmSync(dst,{recursive:true,force:true});fs.cpSync(src,dst,{recursive:true});
let s=fs.readFileSync(path.join(dst,'game.js'),'utf8');const rep=(a,b)=>{if(!s.includes(a))throw Error('not found: '+a);s=s.replace(a,()=>b)};
rep('life=makeLife(scene,W,{snd,skiff,touch});','self.__l0=scene.children.length;life=makeLife(scene,W,{snd,skiff,touch});scene.children.slice(self.__l0).forEach(o=>o.userData.life=1);');
rep('self.__rs={','self.__rs={X:{boat,laterna,boxes,book,pack,stow,WAVES,CARD,LAND,SITES,PRO,PROT,WATCH,LINES,WHO,GAIT,mapP,cityMap,SEAT,POST,CIV,KIND,BARK,GUN,CACHES,ROOM,FOLK,LEVON,CHAT,HELP,TELL,SHOUT,RX,RZ,hy,makeGun,makeLamp,makeBroom,makePaper,makeFruit,makeBloom,jugG,jugM,PLACES,obst,lamps,doors,CHURCH,QUAY,gh,wid,slope,NAV},');
fs.writeFileSync(path.join(dst,'game.js'),s);process.env.BUILD=dst;process.env.LIMIT||='900';
{const f=path.join(dst,'hy.js');fs.appendFileSync(f,'\nexport const MM=M;\n')}
