// 이 컴퓨터에서 열어보기:  node serve.mjs  →  http://127.0.0.1:8767/
// (index.html 을 더블클릭하면 브라우저가 assets/ 를 못 읽는다)
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join,normalize,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url)),type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.glb':'model/gltf-binary'};
createServer(async(q,r)=>{const p=new URL(q.url,'http://x').pathname,f=normalize(join(root,p==='/'?'index.html':p));
 if(p!=='/'&&!['assets','views'].some(d=>f.startsWith(join(root,d)+sep))){r.writeHead(404);return r.end();}
 try{const d=await readFile(f);r.writeHead(200,{'content-type':type[extname(f)]||'application/octet-stream'});r.end(d);}catch{r.writeHead(404);r.end();}}).listen(8767,'127.0.0.1',()=>console.log('http://127.0.0.1:8767/'));
