// Finds the face on every 3D head and on its large portrait: node heads.mjs [names]
import p from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';
const R={'/n/':'node_modules/three/','/m/':'node_modules/@mediapipe/tasks-vision/','/t/':'./','/a/':'../art/'},ty={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.png':'image/png'};
const sv=http.createServer((q,r)=>{const u=q.url.split('?')[0];let f=u==='/'?'heads.html':'../build'+u;for(const k in R)if(u.startsWith(k))f=R[k]+u.slice(3);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',ty[path.extname(f)]||'x/y');r.end(fs.readFileSync(f))}).listen(8991);
const b=await p.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']}),g=await b.newPage();g.on('pageerror',e=>console.log('ERR',e.message));
await g.goto('http://localhost:8991/');await g.waitForFunction('window.ok',{timeout:40000});fs.mkdirSync('tmp',{recursive:true});
const names=process.argv.length>2?process.argv.slice(2):fs.readdirSync('../build').filter(f=>/^c_.*js$/.test(f)).map(f=>f.slice(2,-3));
for(const n of names){const o=await g.evaluate(n=>model(n),n);fs.writeFileSync(`tmp/${n}.png`,Buffer.from(o.url.split(',')[1],'base64'));delete o.url;if(fs.existsSync(`../art/faces/${n}.png`))o.photo=await g.evaluate(n=>photo(n),n);fs.writeFileSync(`tmp/${n}.json`,JSON.stringify(o));console.log(n,o.L?'face':'NO FACE',o.photo?(o.photo.L?'photo':'NO PHOTO FACE'):'-',o.H.toFixed(2),o.S.toFixed(3),(o.zs||[]).map(z=>z?.toFixed(3)).join())}
await b.close();sv.close();
