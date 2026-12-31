// 대신고 모델 맞추기:  node model/daesin.mjs  →  model/daesin.glb (블렌더에서 받은 것) 를 게임용 assets/GLB.glb 로 만든다
// 받은 모델은 부품만 옮겨졌고 관절 회전축은 예전 자리라, 축을 부품에 맞춰 옮기고 재질 이름·문양 좌표를 게임에 맞춘다
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const here=p=>fileURLToPath(new URL(p,import.meta.url));
const b=readFileSync(here('daesin.glb')),jl=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+jl).toString('utf8')),bin=b.subarray(28+jl);
const MAT={'초록 줄':'green','흰색':'white','노랑':'yellow','관절':'joint','진초록':'dark_green','청록':'teal','회색':'gray','학교 마크':'school_mark','조종석 불':'cabin_light','눈 테두리':'eye_socket','홈':'groove','조종사':'skin','유리':'window_glass','눈':'light','얼굴':'face','갈색':'brown','환기구':'vent_light'};
for(const m of j.materials){if(!MAT[m.name])throw new Error('모르는 재질 이름: '+m.name);m.name=MAT[m.name];}
// 예전 파일처럼 같은 이름을 쓰면 게임이 elbow, elbow_1 로 부른다
for(const n of j.nodes)if(n.name)n.name=n.name.replace(/\.\d{3}$/,'');
// 회전축 옮기기 (단위 m*, 모델 좌표). 몸통은 0.88배, 팔은 0.92배로 줄면서 올라갔고, 정강이가 길어졌다
const torso=p=>[.88*p[0],.88*p[1]+15.9,.88*p[2]];
const arm=p=>[.92*p[0]-.64*Math.sign(p[0]),.92*p[1]+12.22,.92*p[2]];
const up=d=>p=>[p[0],p[1]+d,p[2]];
const rule=(name,inArm)=>/^(hip_axis|knee_axis|cap_axis|knee_fold|fold_)/.test(name)?up(8.4):/^ankle_axis/.test(name)?up(1.6):
 inArm?arm:/^(head|mask_|chest_gate|gate_door)/.test(name)?torso:null;
const mul=(a,c)=>{const o=Array(16).fill(0);for(let x=0;x<4;x++)for(let y=0;y<4;y++)for(let k=0;k<4;k++)o[x*4+y]+=a[k*4+y]*c[x*4+k];return o;};
const local=n=>{const[x,y,z,w]=n.rotation||[0,0,0,1],s=n.scale||[1,1,1],t=n.translation||[0,0,0];return[(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,t[0],t[1],t[2],1];};
const point=(m,p)=>[0,1,2].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r]);
function solve(m,q){const a=[[m[0],m[4],m[8],q[0]-m[12]],[m[1],m[5],m[9],q[1]-m[13]],[m[2],m[6],m[10],q[2]-m[14]]];
 for(let c=0;c<3;c++){let p=c;for(let r=c+1;r<3;r++)if(Math.abs(a[r][c])>Math.abs(a[p][c]))p=r;[a[c],a[p]]=[a[p],a[c]];for(let r=0;r<3;r++)if(r!==c){const f=a[r][c]/a[c][c];for(let k=c;k<4;k++)a[r][k]-=f*a[c][k];}}
 return[0,1,2].map(i=>a[i][3]/a[i][i]);}
// was: 받은 파일에서의 부모 행렬, now: 옮긴 뒤의 부모 행렬. 그림 조각(mesh)은 세상 자리를 그대로 두고, 축만 새 자리로 간다
function walk(i,was,now,inArm){const n=j.nodes[i];if(n.matrix)throw new Error('matrix 노드는 아직 못 다룬다: '+n.name);
 const w0=mul(was,local(n)),at=[w0[12],w0[13],w0[14]];inArm||=/^arm_group/.test(n.name||'');
 const f=n.mesh===undefined?rule(n.name||'',inArm):null,to=f?f(at):at;n.translation=solve(now,to);
 const w1=mul(now,local(n));for(const c of n.children||[])walk(c,w0,w1,inArm);}
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];for(const r of j.scenes[j.scene||0].nodes)walk(r,I,I,false);
// 학교 문양: 받은 파일에는 그림 좌표가 없다. 앞에서 곧게 비춘 좌표를 새로 만든다 (그림은 게임의 PNG.png 를 쓴다)
const parts=j.bufferViews.map(v=>bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength));
{const prim=j.meshes[j.nodes.find(n=>n.name==='mark_face').mesh].primitives[0],a=j.accessors[prim.attributes.POSITION],v=j.bufferViews[a.bufferView],src=parts[a.bufferView],st=v.byteStride||12,uv=Buffer.alloc(a.count*8);
 for(let i=0;i<a.count;i++)for(let q=0;q<2;q++)uv.writeFloatLE((src.readFloatLE((a.byteOffset||0)+i*st+q*4)-a.min[q])/(a.max[q]-a.min[q]),i*8+q*4);
 parts.push(uv);j.bufferViews.push({buffer:0,byteLength:uv.length});j.accessors.push({bufferView:j.bufferViews.length-1,componentType:5126,count:a.count,type:'VEC2'});prim.attributes.TEXCOORD_0=j.accessors.length-1;}
// 모델 안의 그림은 빼고 다시 묶는다
const drop=new Set((j.images||[]).map(x=>x.bufferView));for(const m of j.materials)delete m.pbrMetallicRoughness?.baseColorTexture;delete j.images;delete j.textures;delete j.samplers;
const remap=new Map(),views=[],body=[];let off=0;parts.forEach((d,i)=>{if(drop.has(i))return;remap.set(i,views.length);views.push({...j.bufferViews[i],byteOffset:off,byteLength:d.length});body.push(d,Buffer.alloc((4-d.length%4)%4));off+=d.length+(4-d.length%4)%4;});
j.bufferViews=views;for(const a of j.accessors)a.bufferView=remap.get(a.bufferView);j.buffers=[{byteLength:off}];
let js=Buffer.from(JSON.stringify(j));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)]);
const head=Buffer.alloc(20),mid=Buffer.alloc(8);head.writeUInt32LE(0x46546C67,0);head.writeUInt32LE(2,4);head.writeUInt32LE(28+js.length+off,8);head.writeUInt32LE(js.length,12);head.writeUInt32LE(0x4E4F534A,16);mid.writeUInt32LE(off,0);mid.writeUInt32LE(0x004E4942,4);
writeFileSync(here('../assets/GLB.glb'),Buffer.concat([head,js,mid,...body]));console.log('assets/GLB.glb',((28+js.length+off)/1e6).toFixed(1)+'MB');
