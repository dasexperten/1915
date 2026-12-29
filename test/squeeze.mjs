// Smaller vertex data for the characters; positions stay exact because the skeleton maths needs them
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {quantize,dedup,prune,weld} from '@gltf-transform/functions';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),d='../build/';
for(const f of process.argv.length>2?process.argv.slice(2).map(n=>'c_'+n+'.glb'):fs.readdirSync(d).filter(f=>/^c_.*glb$/.test(f))){const a=fs.statSync(d+f).size,D=await io.read(d+f);
 for(const m of D.getRoot().listMaterials()){m.setMetallicRoughnessTexture(null)}
 await D.transform(dedup(),prune(),weld(),quantize({pattern:/^(NORMAL|TEXCOORD_0|JOINTS_0|WEIGHTS_0)$/,quantizeTexcoord:14}));await io.write(d+f,D);console.log(f,a>>10,'->',fs.statSync(d+f).size>>10,'KB',D.getRoot().listMeshes()[0].listPrimitives()[0].listAttributes().map(x=>x.getComponentSize()).join())}
