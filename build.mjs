// 신성대전 합치기:  node build.mjs   →  index.html 을 만든다 (설치할 패키지 없음). assets/ 는 게임이 따로 받는다
import {readFileSync as R,writeFileSync as W,readdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const text=p=>R(p,'utf8').replace(/\r\n/g,'\n'),b64=p=>R(p).toString('base64');
// 충남고 변신 보기: main.js 와 모델 데이터를 한 페이지로
function chungnam(){const D='views/chungnam/',imp=[],main=text(D+'main.js').replace("import {HDR,BIN} from './robot.js';\n",'').replace(/^import .*\n/gm,l=>(imp.push(l),''));
 return text(D+'index.html').replace(/<script type="module" src="[^"]*main\.js"><\/script>/,()=>'<script type="module">\n'+imp.join('')+text(D+'robot.js').replaceAll('export const','const')+main+'\n</script>');}
// 따로 받는 파일: [코드에서 쓰는 이름, 주소, 크기, 앞에 붙일 글자]. 주소 뒤 ?v= 는 내용이 바뀌면 새로 받게 한다
const png='data:image/png;base64,',webp='data:image/webp;base64,';
const files=JSON.stringify([['GLB','GLB.glb'],['DJG','DJG.glb'],['CNM','CNM.bin.gz'],['GUNG','GUNG.glb'],['SPRG','SPRG.glb'],['GLS','GLS.bin.gz'],['SBG','SBG.mp3'],['AWM','AWM.mp3'],['SVS','SVS.mp3'],['STEP','STEP.mp3'],
 ['PNG','PNG.png',png],['PNG2','PNG2.png',png],['PNG3','PNG3.png',png],['VPA','VPA.webp',webp],['VPB','VPB.webp',webp],['VPC','VPC.webp',webp]]
 .map(([k,f,head=''])=>{const d=R('assets/'+f);return[k,'assets/'+f+'?v='+createHash('sha1').update(d).digest('hex').slice(0,8),d.length,head];}));
const game=readdirSync('src/game').filter(f=>f.endsWith('.js')).sort().map(f=>text('src/game/'+f)).join('');
// '변신 보기' 세 페이지는 assets/views.js 로 따로 만든다
const views="self.SEE={daesin:'"+b64('views/daesin.html')+"',daeseong:'"+b64('views/daeseong.html')+"'};self.SEEZ='"+gzipSync(Buffer.from(chungnam()),{level:9}).toString('base64')+"';\n";
W('assets/views.js',views);
const out=text('src/shell.html').replace(/@@([^@]+)@@/g,(_,k)=>k==='game'?game:k==='files'?files:k==='views'?'assets/views.js?v='+createHash('sha1').update(views).digest('hex').slice(0,8):k.startsWith('text:')?text(k.slice(5)):b64(k));
W('index.html',out);console.log('index.html',(Buffer.byteLength(out)/1e6).toFixed(1)+'MB');
