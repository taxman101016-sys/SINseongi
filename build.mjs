// 신성대전 합치기:  node build.mjs   →  index.html 하나로 만든다 (설치할 패키지 없음)
import {readFileSync as R,writeFileSync as W,readdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const text=p=>R(p,'utf8').replace(/\r\n/g,'\n'),b64=p=>R(p).toString('base64');
// 충남고 변신 보기: main.js 와 모델 데이터를 한 페이지로
function chungnam(){const D='views/chungnam/',imp=[],main=text(D+'main.js').replace("import {HDR,BIN} from './robot.js';\n",'').replace(/^import .*\n/gm,l=>(imp.push(l),''));
 return text(D+'index.html').replace(/<script type="module" src="[^"]*main\.js"><\/script>/,()=>'<script type="module">\n'+imp.join('')+text(D+'robot.js').replaceAll('export const','const')+main+'\n</script>');}
const game=readdirSync('src/game').filter(f=>f.endsWith('.js')).sort().map(f=>text('src/game/'+f)).join('');
const out=text('src/shell.html').replace(/@@([^@]+)@@/g,(_,k)=>k==='game'?game:k.startsWith('text:')?text(k.slice(5)):k==='viewz:chungnam'?gzipSync(Buffer.from(chungnam()),{level:9}).toString('base64'):b64(k));
W('index.html',out);console.log('index.html',(Buffer.byteLength(out)/1e6).toFixed(1)+'MB');
