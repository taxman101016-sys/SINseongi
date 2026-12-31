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
// 모델을 작게 다시 적는다: 좌표 16비트, 면 방향 8비트, 번호는 앞 번호와의 차이. 게임에서 05b 의 unpackModel 이 되돌린다
function packModel(src){const b=R(src),jl=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+jl).toString('utf8')),bin=b.subarray(28+jl),N={SCALAR:1,VEC2:2,VEC3:3,VEC4:4},Z={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4};
 const acc=[],body=[],kind=new Map();for(const m of j.meshes)for(const p of m.primitives){kind.set(p.attributes.POSITION,'p');if(p.attributes.NORMAL!==undefined)kind.set(p.attributes.NORMAL,'n');if(p.indices!==undefined)kind.set(p.indices,'i');}
 const split=v=>{const o=Buffer.alloc(v.length*2);v.forEach((x,i)=>{o[i]=x&255;o[v.length+i]=x>>8&255;});return o;};
 j.accessors.forEach((a,id)=>{const view=j.bufferViews[a.bufferView],at=(view.byteOffset||0)+(a.byteOffset||0),c=N[a.type],size=Z[a.componentType]*c,stride=view.byteStride||size,n=a.count;
  let k=kind.get(id)||'r';if(k==='p'&&(a.componentType!==5126||c!==3)||k==='n'&&(a.componentType!==5126||c!==3)||k==='i'&&a.componentType!==5123)k='r';
  const e={k,at,n,size,stride};
  if(k==='p'){const lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];for(let i=0;i<n;i++)for(let q=0;q<3;q++){const x=bin.readFloatLE(at+i*stride+q*4);lo[q]=Math.min(lo[q],x);hi[q]=Math.max(hi[q],x);}
   const d=[];for(let q=0;q<3;q++){let prev=0;for(let i=0;i<n;i++){const x=Math.round((bin.readFloatLE(at+i*stride+q*4)-lo[q])/((hi[q]-lo[q])||1)*65535);d.push(x-prev&65535);prev=x;}}e.lo=lo;e.hi=hi;body.push(split(d));}
  else if(k==='n'){const d=Buffer.alloc(n*3);for(let q=0;q<3;q++)for(let i=0;i<n;i++)d.writeInt8(Math.max(-127,Math.min(127,Math.round(bin.readFloatLE(at+i*stride+q*4)*127))),q*n+i);body.push(d);}
  else if(k==='i'){let prev=0;const d=[];for(let i=0;i<n;i++){const x=bin.readUInt16LE(at+i*stride);d.push(x-prev&65535);prev=x;}body.push(split(d));}
  else{const d=Buffer.alloc(n*size);for(let i=0;i<n;i++)bin.copy(d,i*size,at+i*stride,at+i*stride+size);body.push(d);}
  acc.push(e);});
 if(j.images&&j.images.length)throw new Error(src+': 그림이 든 모델은 packModel 이 아직 못 다룬다');
 const head=Buffer.from(JSON.stringify({j,len:bin.length,acc})),len=Buffer.alloc(4);len.writeUInt32LE(head.length);return gzipSync(Buffer.concat([len,head,...body]),{level:9});}
W('assets/DJG.pak.gz',packModel('assets/DJG.glb'));W('assets/GLB.pak.gz',packModel('assets/GLB.glb'));
// 따로 받는 파일: [코드에서 쓰는 이름, 주소, 크기, 앞에 붙일 글자]. 주소 뒤 ?v= 는 내용이 바뀌면 새로 받게 한다
const png='data:image/png;base64,',webp='data:image/webp;base64,';
const files=JSON.stringify([['GLB','GLB.pak.gz'],['DJG','DJG.pak.gz'],['CNM','CNM.bin.gz'],['GUNG','GUNG.glb'],['SPRG','SPRG.glb'],['GLS','GLS.bin.gz'],['SBG','SBG.mp3'],['AWM','AWM.mp3'],['SVS','SVS.mp3'],['STEP','STEP.mp3'],
 ['PNG','PNG.png',png],['PNG2','PNG2.png',png],['PNG3','PNG3.png',png],['VPA','VPA.webp',webp],['VPB','VPB.webp',webp],['VPC','VPC.webp',webp]]
 .map(([k,f,head=''])=>{const d=R('assets/'+f);return[k,'assets/'+f+'?v='+createHash('sha1').update(d).digest('hex').slice(0,8),d.length,head];}));
const game=readdirSync('src/game').filter(f=>f.endsWith('.js')).sort().map(f=>text('src/game/'+f)).join('');
// '변신 보기' 세 페이지는 assets/views.js 로 따로 만든다
const views="self.SEE={daesin:'"+b64('views/daesin.html')+"',daeseong:'"+b64('views/daeseong.html')+"'};self.SEEZ='"+gzipSync(Buffer.from(chungnam()),{level:9}).toString('base64')+"';\n";
W('assets/views.js',views);
const out=text('src/shell.html').replace(/@@([^@]+)@@/g,(_,k)=>k==='game'?game:k==='files'?files:k==='views'?'assets/views.js?v='+createHash('sha1').update(views).digest('hex').slice(0,8):k.startsWith('text:')?text(k.slice(5)):b64(k));
W('index.html',out);console.log('index.html',(Buffer.byteLength(out)/1e6).toFixed(1)+'MB');
