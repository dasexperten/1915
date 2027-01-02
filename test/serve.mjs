// Play the local build: node serve.mjs  ->  http://localhost:1915
import http from'http';import fs from'fs';import path from'path';
const root=path.resolve(import.meta.dirname,'../build'),ty={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.glb':'model/gltf-binary'};
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(root,u==='/'?'index.html':u);if(!f.startsWith(root)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.statusCode=404;return r.end()}r.setHeader('content-type',ty[path.extname(f)]||'application/octet-stream');r.setHeader('cache-control','no-store');fs.createReadStream(f).pipe(r)}).listen(1915,'127.0.0.1');
