// Smaller street kit and props: compact normals and colours, positions untouched
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {quantize,dedup,weld} from '@gltf-transform/functions';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);for(const n of['quarter','props']){const f=`../build/${n}-model.js`,s=fs.readFileSync(f,'utf8'),b=Buffer.from(s.slice(s.indexOf('"')+1,s.lastIndexOf('"')),'base64');const D=await io.readBinary(new Uint8Array(b));
 for(const m of D.getRoot().listMeshes())for(const p of m.listPrimitives()){const c=p.getAttribute('COLOR_0');if(c&&c.getComponentType()===5126){const a=c.getArray();let mx=0;for(const v of a)mx=Math.max(mx,v);if(mx>1)c.setExtras({keep:1})}}
 const big=D.getRoot().listMeshes().some(m=>m.listPrimitives().some(p=>p.getAttribute('COLOR_0')?.getExtras().keep));await D.transform(dedup(),weld(),quantize({pattern:big?/^NORMAL$/:/^(NORMAL|COLOR_0)$/}));
 for(const t of D.getRoot().listTextures())console.log(' ',t.getName(),t.getMimeType(),t.getSize()?.join('x'),t.getImage().length>>10);
 const o=Buffer.from(await io.writeBinary(D));console.log(n,b.length>>10,'->',o.length>>10,'KB',big?'colours above 1 kept':'');fs.writeFileSync(f,'export default "'+o.toString('base64')+'";\n')}
