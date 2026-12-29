import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js';
import {HDR,BIN} from './robot.js';
const PI=Math.PI,D=PI/180,$=i=>document.getElementById(i),cl=x=>Math.min(1,Math.max(0,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,V=(x,y,z)=>new THREE.Vector3(x,y,z);
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ───── 화면, 빛 ───── */
const cv=$('c');let ren;try{ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:!!self.__still});}catch(e){const p=document.createElement('p');p.id='err';p.textContent='이 기기에서는 3D를 켤 수 없어요. 다른 브라우저로 열어 주세요.';document.body.append(p);throw e;}
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.98;
const sc=new THREE.Scene();
const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
{const g=new THREE.SphereGeometry(180,32,24),c=[],p=g.attributes.position,a=new THREE.Color('#d3e3ee'),b=new THREE.Color('#3f82c8'),m=new THREE.Color();for(let i=0;i<p.count;i++){const h=cl(p.getY(i)/180);m.copy(a).lerp(b,Math.pow(h,.55));c.push(m.r,m.g,m.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,toneMapped:false,depthWrite:false}));o.renderOrder=-1;sc.add(o);}
sc.fog=new THREE.Fog(0xd3e3ee,34,112);
sc.environment=new THREE.PMREMGenerator(ren).fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.24;
sc.add(new THREE.HemisphereLight(0xe6f1ff,0x77796a,1.1));
const sun=new THREE.DirectionalLight(0xfff1dc,2.35);sun.position.set(-9,20,17);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:14,bottom:-12,near:1,far:60});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sc.add(sun);
const rim=new THREE.DirectionalLight(0xbcd4ff,1.1);rim.position.set(11,9,-15);sc.add(rim);

/* ───── 로봇 부위 ───── */
const raw=Uint8Array.from(atob(BIN),c=>c.charCodeAt(0)).buffer;
const geo=([o,n,io,m,big],dy=5)=>{const q=new Int16Array(raw,o,n*3),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=q[i]*HDR.q+(i%3===1?dy:0);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(new THREE.BufferAttribute(big?new Uint32Array(raw,io,m):new Uint16Array(raw,io,m),1));return g;};
const LINE=new THREE.MeshBasicMaterial({color:0x14161b}),MAT={};
const mat=c=>MAT[c]??=(()=>{if(c==='outline')return LINE;const[h,a]=c.split('@');if(a)return new THREE.MeshStandardMaterial({color:h,transparent:true,opacity:+a,roughness:.06,metalness:.1,depthWrite:false,envMapIntensity:2.5});
 return new THREE.MeshStandardMaterial({color:h,roughness:.46,metalness:.22,flatShading:true,side:THREE.DoubleSide});})();
const robot=new THREE.Group();robot.name='chungnam_robot';sc.add(robot);
const PIV={P:V(1.42,7.72,-.08),N:V(-1.42,7.72,-.08)},WPIV={P:V(.72,7.95,-.72),N:V(-.72,7.95,-.72)};
const rig={},wrig={};for(const s of['P','N']){rig[s]=new THREE.Group();rig[s].position.copy(PIV[s]);wrig[s]=new THREE.Group();wrig[s].position.copy(WPIV[s]);robot.add(rig[s],wrig[s]);}
const G={};                                             /* 이름 → {n:움직이는 노드, c:제자리, base} */
const byName={};for(const[g,c,...r]of HDR.parts)(byName[g]??=[]).push([c,r]);
for(const g in byName){const ms=byName[g].map(([c,r])=>{const m=new THREE.Mesh(geo(r),mat(c));if(c==='outline')m.castShadow=false;else if(!c.includes('@')){m.castShadow=true;m.receiveShadow=true;}else m.renderOrder=c.startsWith('#fff')?6:5;return m;});
 const b=new THREE.Box3();for(const m of ms){m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox);}
 const c=b.getCenter(V());if(g.startsWith('fringe'))c.y=b.max.y;
 const s=g.at(-1),par=/^(arm|stripe|blade|upper)[PN]$/.test(g)?rig[s]:/^wing[PN]$/.test(g)?wrig[s]:robot;
 const n=new THREE.Group();n.name=g;for(const m of ms){m.position.copy(c).negate();n.add(m);}
 const base=c.clone();if(par!==robot)base.sub(par.position);n.position.copy(base);par.add(n);G[g]={n,c,base,par,size:b.getSize(V())};}
/* ───── 손: 손가락 넷은 마디 3개, 엄지는 2개. +x = 손등, +z = 앞 ───── */
const HM={S:mat('#79818d'),W:mat('#e3e6ea'),J:mat('#35363e'),B:mat('#22468c')},HLINE=new THREE.MeshBasicMaterial({color:0x14161b,side:THREE.BackSide}),HS=.0071;
const cham=(x0,x1,y0,y1,z0,z1,b,o=0)=>{const p=[],X=[x0-o,x1+o],Y=[y0-o,y1+o],Z=[z0-o,z1+o];b=Math.min(b,(x1-x0)*.4,(y1-y0)*.4,(z1-z0)*.4);for(const i of[0,1])for(const j of[0,1])for(const k of[0,1]){const a=i?-b:b,c=j?-b:b,d=k?-b:b;p.push(V(X[i]+a,Y[j]+c,Z[k]),V(X[i]+a,Y[j],Z[k]+d),V(X[i],Y[j]+c,Z[k]+d));}return new ConvexGeometry(p);};
const hb=(par,x0,x1,y0,y1,z0,z1,c,b=3)=>{const m=new THREE.Mesh(cham(x0,x1,y0,y1,z0,z1,b),HM[c]);m.castShadow=m.receiveShadow=true;m.add(new THREE.Mesh(cham(x0,x1,y0,y1,z0,z1,b,1.1),HLINE));par.add(m);return m;};
const pin=(par,r,l,ax)=>{const g=new THREE.CylinderGeometry(r,r,l,14);ax==='z'?g.rotateX(PI/2):g.rotateZ(PI/2);const m=new THREE.Mesh(g,HM.J);m.castShadow=true;par.add(m);};
const hands=[1,-1].map(f=>{const g=new THREE.Group();g.name='hand_'+(f>0?'P':'N');const R=rig[f>0?'P':'N'];R.add(g);g.position.set(f*1.475,5.76,.02).sub(R.position);g.scale.set(f*HS*1.12,HS,HS);
 hb(g,-24,26,-6,22,-30,30,'J',6);const late=[hb(g,-22,28,-1,4,-36,36,'B',3)];hb(g,-9,31,-66,-3,-50,50,'S',7);hb(g,-15,-7,-56,-14,-38,38,'J');hb(g,28,39,-61,-7,-44,44,'W',5);
 const ek=byName.plaque.find(q=>q[0]==='#0b3191');if(ek){const e=geo(ek[1]);e.computeBoundingBox();const c=e.boundingBox.getCenter(V());e.translate(-c.x,-c.y,-c.z);e.rotateX(-Math.atan(.286));e.rotateY(-PI/2);const m=new THREE.Mesh(e,mat('#0b3191'));m.scale.setScalar(112);m.position.set(39.4,-34,0);g.add(m);late.push(m);}
 const fingers=[37,12.5,-12,-36].map((z,i)=>{const L=[[29,23,17],[31,25,18],[29,23,17],[24,19,15]][i],J=[];let par=g,y=-64,x=19;L.forEach((l,k)=>{const a=new THREE.Group();a.position.set(x,y,k?0:z);par.add(a);J.push(a);const w=10.8-k*.7;pin(a,8.6-k*.6,w*2-1,'z');hb(a,-9.4+k*.6,9.2-k*.6,-l,-3,-w,w,'S',2.4);hb(a,8.4-k*.6,11.4-k*.6,-l+3,-6,-w*.7,w*.7,'W',1);par=a;x=0;y=-l-1;});return J;});
 const th=new THREE.Group();th.position.set(2,-16,50);g.add(th);pin(th,9,20,'x');hb(th,-9,9,-30,-2,-3,14,'S');hb(th,-6,6,-26,-7,13,16.4,'W',1);const t2=new THREE.Group();t2.position.set(0,-31,5);th.add(t2);pin(t2,8,17,'x');hb(t2,-8,8,-25,-2,-7,9,'S');hb(t2,-5,5,-21,-6,8,11.4,'W',1);return{fingers,th,t2,late};});
function setHand(o){const c=1-o;for(const h of hands){h.fingers.forEach((J,i)=>{J[0].rotation.set((i-1.5)*.07*o,0,-(.06+1.36*c));J[1].rotation.z=-(.08+1.44*c);J[2].rotation.z=-(.08+.46*c);});h.th.rotation.set(-.75*o-.05*c,0,-.55*o-.12*c);h.t2.rotation.set(-.1*o,0,.1*o+.95*c);}}
/* 부품이 붙기 전에만 보이는 어깨 뼈대 */
const bone=new THREE.Group();robot.add(bone);{const m=mat('#676b76'),d=mat('#35363e');for(const s of[1,-1]){const a=V(s*.86,8.0,-.1),b=V(s*1.42,7.72,-.08),c=V(s*1.44,7.2,-.06);for(const[p,q,r]of[[a,b,.2],[b,c,.19]]){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,p.distanceTo(q),14),m);o.position.copy(p).add(q).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),q.clone().sub(p).normalize());o.castShadow=true;bone.add(o);}const k=new THREE.Mesh(new THREE.SphereGeometry(.31,18,12),d);k.position.copy(b);k.castShadow=true;bone.add(k);}}

/* ───── 학교 ───── */
const school=new THREE.Group();sc.add(school);
const S=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.85,...o});
const brickT=tex(256,256,(g)=>{g.fillStyle='#7d5147';g.fillRect(0,0,256,256);for(let j=0;j<32;j++)for(let i=-1;i<9;i++){const v=rnd();g.fillStyle=`rgb(${118+v*26|0},${52+v*14|0},${42+v*12|0})`;g.fillRect(i*32+(j%2)*16+1,j*8+1,30,6);}},true);
const brick=S(0xffffff,{map:brickT}),white=S(0xe9ebee),navy=S(0x1c3a8c,{roughness:.5}),sky=S(0x2f9fd8,{roughness:.5}),slate=S(0x565b64,{roughness:.6,side:THREE.DoubleSide}),glassM=S(0x5f93a8,{roughness:.15,metalness:.3}),steel=S(0x8b929b,{roughness:.45,metalness:.5}),dark=S(0x23262c),concrete=S(0xb9b6ae);
const bx=(p,m,w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d);if(m===brick){const u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<u.count;i++){const W=Math.abs(n.getX(i))>.5?d:w,H=Math.abs(n.getY(i))>.5?d:h;u.setXY(i,u.getX(i)*W*1.6,u.getY(i)*H*1.6);}}const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;};
const ex=(p,m,pts,d,x,y,z,ry=0)=>{const s=new THREE.Shape(pts.map(a=>new THREE.Vector2(a[0],a[1]))),o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;p.add(o);return o;};
const grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;};
const win=(p,w,h,x,y,z,ry=0)=>{const g=grp(p,x,y,z);g.rotation.y=ry;bx(g,white,w,h,.02,0,0,0);const a=bx(g,glassM,w*.9,h*.82,.02,0,0,.008);a.castShadow=false;bx(g,white,.012,h*.82,.02,0,0,.014);bx(g,white,w*.9,.01,.02,0,h*.1,.014);return g;};
/* 땅: 운동장 가운데가 갈라짐 */
const HX=2.35,HZ0=-1.35,HZ1=1.55,F={x0:-6.2,x1:8.6,z0:-2.1,z1:6.6};
{const s=new THREE.Shape();s.absarc(0,0,140,0,PI*2);const h=new THREE.Path();h.moveTo(-HX,-HZ0);h.lineTo(HX,-HZ0);h.lineTo(HX,-HZ1);h.lineTo(-HX,-HZ1);s.holes.push(h);const m=new THREE.Mesh(new THREE.ShapeGeometry(s,64),S(0x8d918e,{roughness:1}));m.rotation.x=-PI/2;m.receiveShadow=true;sc.add(m);}
const turfT=tex(2048,1204,(g,w,h)=>{const X=x=>(x-F.x0)/(F.x1-F.x0)*w,Z=z=>(z-F.z0)/(F.z1-F.z0)*h,k=w/(F.x1-F.x0);g.fillStyle='#3a8cc6';g.fillRect(0,0,w,h);const a=F.x0+.7,b=F.x1-.7,c=F.z0+.6,d=F.z1-.6;for(let i=0;i<12;i++){g.fillStyle=i%2?'#2f6b2c':'#377733';g.fillRect(X(mix(a,b,i/12)),Z(c),(b-a)/12*k+1,(d-c)*k);}
 g.strokeStyle='#f4f7f2';g.lineWidth=5;const R=(x0,z0,x1,z1)=>g.strokeRect(X(x0),Z(z0),(x1-x0)*k,(z1-z0)*k),cx=(a+b)/2,cz=(c+d)/2;R(a+.2,c+.2,b-.2,d-.2);g.beginPath();g.moveTo(X(cx),Z(c+.2));g.lineTo(X(cx),Z(d-.2));g.stroke();g.beginPath();g.arc(X(cx),Z(cz),1.1*k,0,7);g.stroke();R(a+.2,cz-1.7,a+1.9,cz+1.7);R(b-1.9,cz-1.7,b-.2,cz+1.7);
 g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2;for(const q of[.18,.34,.5])g.strokeRect(X(F.x0+q),Z(F.z0+q),(F.x1-F.x0-2*q)*k,(F.z1-F.z0-2*q)*k);});
const turf=S(0xffffff,{map:turfT,roughness:1});
const fieldUV=(g,ox=0,oz=0,top=false)=>{const p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<p.count;i++){if(top&&n.getY(i)<.5)continue;const x=p.getX(i)+ox,z=top?p.getZ(i)+oz:-p.getY(i);u.setXY(i,(x-F.x0)/(F.x1-F.x0),1-(z-F.z0)/(F.z1-F.z0));}};
{const s=new THREE.Shape([[F.x0,-F.z0],[F.x1,-F.z0],[F.x1,-F.z1],[F.x0,-F.z1]].map(a=>new THREE.Vector2(...a)));const h=new THREE.Path();h.moveTo(-HX,-HZ0);h.lineTo(HX,-HZ0);h.lineTo(HX,-HZ1);h.lineTo(-HX,-HZ1);s.holes.push(h);const g=new THREE.ShapeGeometry(s);fieldUV(g);const m=new THREE.Mesh(g,turf);m.rotation.x=-PI/2;m.position.y=.012;m.receiveShadow=true;sc.add(m);}
const doors=[-1,1].map(s=>{const g=new THREE.BoxGeometry(HX,.12,HZ1-HZ0);fieldUV(g,s*HX/2,(HZ0+HZ1)/2,true);const m=new THREE.Mesh(g,[steel,steel,turf,steel,steel,steel]);m.position.set(s*HX/2,-.05,(HZ0+HZ1)/2);m.receiveShadow=true;sc.add(m);return m;});
const pit=grp(sc);{const d=13,wall=S(0x41474f,{roughness:.7,side:THREE.BackSide}),m=new THREE.Mesh(new THREE.BoxGeometry(HX*2,d,HZ1-HZ0),wall);m.position.set(0,-d/2-.13,(HZ0+HZ1)/2);pit.add(m);const l=new THREE.MeshBasicMaterial({color:0xffd66b});for(let i=0;i<9;i++)for(const s of[-1,1]){const o=new THREE.Mesh(new THREE.BoxGeometry(.03,.06,HZ1-HZ0-.5),l);o.position.set(s*(HX-.02),-.9-i*1.3,.1);pit.add(o);}for(const[w,dd,x,z]of[[HX*2+.3,.1,0,HZ0-.05],[HX*2+.3,.1,0,HZ1+.05],[.1,HZ1-HZ0,-HX-.05,.1],[.1,HZ1-HZ0,HX+.05,.1]])bx(pit,steel,w,.05,dd,x,.012,z);}
const lift=bx(sc,steel,HX*2-.06,.16,HZ1-HZ0-.06,0,-.09,(HZ0+HZ1)/2);
const pitLamp=new THREE.PointLight(0xffd68a,0,13,1.4);pitLamp.position.set(0,-2.5,1.2);sc.add(pitLamp);

/* 본관: 가운데에서 갈라져 양쪽 날개가 됨 */
const MB={x0:-4.6,x1:9.4,z:-4.5,h:1.4,d:.95,c:2.4,cw:.45};
const K=10/785,WQ=(a,b)=>{const x=(a-1092)/3,y=40+b/3;return[x*K,(833-y)*K,(-52-(Math.abs(x)-45)*.52)*K];};
const wq=[WQ(918,657),WQ(245,350),WQ(922,487),WQ(40,16)];         /* 뿌리아래, 끝아래, 뿌리위, 끝위 */
class Half{constructor(s){this.s=s;const NU=20,NV=4;this.pos=[];this.uv=[];this.idx=[[],[],[]];this.v=[];
 const L=s<0?MB.c-MB.cw-MB.x0:MB.x1-MB.c-MB.cw;this.L=L;
 const add=(u,v,w,o,sc,uvx,uvy)=>{this.v.push([u,v,w,o,sc]);this.uv.push(uvx,uvy);return this.v.length-1;};
 const sheet=(f,nu,nv,m)=>{const b=this.v.length;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)f(i/nu,j/nv);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,c=a+nu+1;this.idx[m].push(a,a+1,c,a+1,c+1,c);}};
 for(const w of[1,0])sheet((u,v)=>add(u,v,w,0,null,u*L*1.6,v*MB.h*1.6),NU,NV,0);
 for(const v of[0,1])sheet((u,w)=>add(u,v,w,0,null,u*L*1.6,w*1.5),NU,1,0);
 for(const u of[0,1])sheet((v,w)=>add(u,v,w,0,null,w*1.5,v*2.2),NV,1,0);
 const N=13,wq4=(u,v,du,dv,o,m)=>{const b=this.v.length;for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])add(u,v,1,o,[i*du,j*dv],0,0);this.idx[m].push(b,b+1,b+2,b,b+2,b+3);};
 for(let j=0;j<4;j++)for(let i=0;i<N;i++){const u=(i+.5)/N,v=(j+.55)/4.25;wq4(u,v,.032,.075,.006,1);for(const q of[-1,1])wq4(u+q*.0148,v-.008,.0128,.055,.012,2);}
 const g=this.g=new THREE.BufferGeometry();this.arr=new Float32Array(this.v.length*3);g.setAttribute('position',new THREE.BufferAttribute(this.arr,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
 let n=0;const all=[];this.idx.forEach((a,i)=>{g.addGroup(n,a.length,i);n+=a.length;all.push(...a);});g.setIndex(all);
 this.m=[S(0xffffff,{map:brickT,side:THREE.DoubleSide,flatShading:true,emissive:0xa93128,emissiveIntensity:0}),S(0xe9ebee,{side:THREE.DoubleSide,flatShading:true}),S(0x4d7485,{side:THREE.DoubleSide,flatShading:true,roughness:.2,metalness:.3})];
 this.o=new THREE.Mesh(g,this.m);this.o.castShadow=this.o.receiveShadow=true;this.o.frustumCulled=false;sc.add(this.o);this.last=-1;}
 set(m){if(m===this.last)return;this.last=m;const s=this.s,fold=1-ss(.25,.62,m),a=this.arr;
  this.v.forEach(([u,v,w,o,c],i)=>{if(c){u+=c[0]*fold;v+=c[1]*fold;}
   const e=ss(0,1,cl(m*1.45-u*.45)),x0=s<0?MB.c-MB.cw-u*this.L:MB.c+MB.cw+u*this.L,y0=v*MB.h,z0=MB.z-(1-w)*MB.d+o;
   const q=k=>mix(mix(wq[0][k],wq[1][k],u),mix(wq[2][k],wq[3][k],u),v),x1=q(0)*-s,y1=q(1),z1=q(2)+(w-.5)*.12+o*.3,h=Math.sin(PI*e);
   a[i*3]=mix(x0,x1,e)+s*h*.9*u;a[i*3+1]=mix(y0,y1,e)+h*1.3;a[i*3+2]=mix(z0,z1,e)-h*1.6;});
  this.g.attributes.position.needsUpdate=true;this.m[0].emissiveIntensity=ss(.8,1,m)*.55;}}
const halves=[new Half(-1),new Half(1)];
const main=grp(school);                                          /* 본관에 딸린 것 */
const banner=grp(school,4.9,MB.h+.17,MB.z-.12);
{const tx=(s,w,h,f)=>new THREE.MeshStandardMaterial({map:tex(w,h,g=>{g.clearRect(0,0,w,h);f(g);}),transparent:true,roughness:.8});
 const b=bx(banner,navy,3.6,.24,.05,0,.02,0);b.material=[navy,navy,navy,navy,tx('',1024,64,g=>{g.fillStyle='#1c3a8c';g.fillRect(0,0,1024,64);g.fillStyle='#fff';g.font='700 44px "IBM Plex Sans KR","Malgun Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('충고인의 긍지로 청운의 뜻을 펴자',512,34);}),navy];
 const l=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.2),tx('',1024,96,g=>{g.fillStyle='#f3f4f6';g.font='700 78px "IBM Plex Sans KR","Malgun Gothic",sans-serif';g.textBaseline='middle';[...'충남고등학교'].forEach((c,i)=>g.fillText(c,20+i*165,50));}));l.position.set(4.25,1.02,MB.z+.03);main.add(l);
 for(const x of[-2.5,.6,7.2])bx(main,concrete,.5,.12,.4,x,MB.h+.05,MB.z-.5);}
/* 모퉁이 건물: 회색 지붕과 삼각창 */
const corner=grp(school,-6.5,0,-3.6);bx(corner,brick,3.7,1.15,2.5,0,.575,0);
for(let j=0;j<3;j++)for(let i=0;i<7;i++)win(corner,.3,.2,-1.55+i*.52,.2+j*.31,1.256);
for(let j=0;j<3;j++)for(let i=0;i<4;i++)win(corner,.3,.2,1.856,.2+j*.31,-.9+i*.58,PI/2);
const roofs=[-1,1].map(s=>{const g=grp(corner,0,1.32,0);const f=s<0?1:-1;                       /* 앞, 뒤 지붕면 */
 const v=[[-1.95,0,1.35*f],[1.95,0,1.35*f],[1.1,.62,0],[-1.1,.62,0]],q=[0,1,2,0,2,3],side=s<0?[[1.95,0,1.35],[1.95,0,-1.35],[1.1,.62,0]]:[[-1.95,0,-1.35],[-1.95,0,1.35],[-1.1,.62,0]];const p=[];for(const i of q)p.push(...v[i]);for(const a of side)p.push(...a);const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(p,3));h.computeVertexNormals();const m=new THREE.Mesh(h,slate);m.castShadow=true;g.add(m);
 for(let i=0;i<5;i++){const x=-1.4+i*.7;ex(g,white,[[-.27,0],[.27,0],[0,.3]],.03,x,.03,f*1.3-(f<0?.03:0));ex(g,slate,[[-.2,.02],[.2,.02],[0,.23]],.05,x,.03,f*1.3-(f<0?.05:-.01));for(const k of[-1,1]){const r=bx(g,slate,.4,.03,.6,x+k*.15,.18,f*1.05);r.rotation.z=-k*.84;}}return g;});
const strip=grp(corner,0,1.2,0);{bx(strip,glassM,3.74,.22,.05,0,0,1.26);bx(strip,glassM,.05,.22,2.5,1.87,0,0);for(let i=0;i<=12;i++)bx(strip,white,.025,.24,.06,-1.86+i*.31,0,1.27);for(let i=0;i<=8;i++)bx(strip,white,.06,.24,.025,1.88,0,-1.25+i*.31);bx(strip,white,3.8,.025,.07,0,.12,1.26);bx(strip,white,3.8,.025,.07,0,-.12,1.26);}
/* 흰 원통 계단탑 */
const tower=grp(school,-8.75,0,-2.0);{const c=(r,h,y,m)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,32),m);o.position.y=y;o.castShadow=o.receiveShadow=true;tower.add(o);};c(.62,1.15,.575,white);c(.63,.14,.42,glassM);c(.63,.14,.86,glassM);c(.66,.05,1.17,concrete);}
/* 강당: 둥근 초록 지붕, 아치창 */
const gym=grp(school,-9.4,0,1.9);{bx(gym,brick,2.2,.55,5.6,0,.275,0);bx(gym,navy,.06,.06,5.66,-1.13,.57,0);const n=16,p=[];for(let i=0;i<=n;i++){const a=PI*(1-i/n);p.push([Math.cos(a)*1.2,Math.sin(a)*.42]);}const g=grp(gym);ex(g,S(0x5d7a45,{roughness:.8}),p,5.7,0,1.2,-2.85);for(let i=0;i<6;i++)win(gym,.42,.2,1.112,.27,-2.2+i*.88,PI/2);}
const archS=(w,h)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-w/2);s.absarc(0,h-w/2,w/2,0,PI);s.lineTo(-w/2,0);return s;};
const gymW=[-1,1].map(s=>{const g=grp(gym,1.08,.6,s*1.4);bx(g,white,.08,.66,2.8,0,.33,0);for(let i=0;i<4;i++){const z=-1.05+i*.7;for(const[w,h,m,x]of[[.5,.52,concrete,.042],[.44,.47,glassM,.048]]){const o=new THREE.Mesh(new THREE.ShapeGeometry(archS(w,h)),m);o.rotation.y=PI/2;o.position.set(x,.06,z);g.add(o);}for(const q of[-.075,.075])bx(g,white,.02,.44,.016,.05,.28,z+q);for(const y of[.2,.34])bx(g,white,.02,.016,.42,.05,y,z);}return g;});
const awn=[-1,1].map(s=>{const g=grp(gym,1.1,.5,s*1.42);const o=bx(g,navy,.3,.035,2.8,.12,0,0);o.rotation.z=-.5;bx(g,navy,.03,.1,2.8,.0,.05,0);return g;});            /* 강당 남색 차양 */
const gymB=[-1,1].map(s=>{const g=grp(gym,-1.08,.6,s*1.4);bx(g,white,.08,.66,2.8,0,.33,0);return g;});
const gymE=[-1,1].map(s=>{const g=grp(gym,0,.6,s*2.76);bx(g,white,2.2,.62,.08,0,.31,0);return g;});
/* 현관의 남색 아치 차양 */
const canopy=grp(school,MB.c,0,MB.z+.62);const can=[0,1,2,3,4].map(i=>{const g=grp(canopy,0,0,-.5+i*.25),p=[];for(let q=0;q<=14;q++){const a=PI*q/14;p.push([Math.cos(a)*.72,Math.sin(a)*.6]);}for(let q=14;q>=0;q--){const a=PI*q/14;p.push([Math.cos(a)*.66,Math.sin(a)*.54]);}ex(g,navy,p,.25,0,0,-.125);if(i===4){const o=[];for(let q=0;q<10;q++){const a=PI/2+q*PI/5,r=q%2?.035:.08;o.push([Math.cos(a)*r,Math.sin(a)*r]);}ex(g,white,o,.02,0,.5,.13);}return g;});
/* 본관 가운데 칸: 제트팩이 됨 */
const mid=grp(school,MB.c,0,MB.z-MB.d/2);bx(mid,brick,MB.cw*2,MB.h,MB.d,0,MB.h/2,0);for(let j=1;j<3;j++)win(mid,.42,.21,0,(j+.55)/4.25*MB.h,MB.d/2+.004);
/* 하늘색 교문 */
const gate=grp(school,6.4,0,7.7);gate.rotation.y=-.3;const gateF=[];for(let i=0;i<5;i++){const h=1.55+i*.17,w=.62-i*.05,z=-i*.11,g=grp(gate,0,0,z),t=.085;bx(g,sky,t,h,.07,-w/2,h/2,0);bx(g,sky,t,h,.07,w/2,h/2,0);bx(g,sky,w+t,t,.07,0,h-t/2,0);bx(g,sky,w,t*.8,.07,0,h-.24,0);gateF.push(g);}
for(const s of[-1,1])bx(school,concrete,1.1,.5,.16,6.4+s*1.25,.25,7.7+s*.39).rotation.y=-.3;
/* 나무, 골대, 돌 */
const pine=S(0x35593a),trunk=S(0x5e4a3a),gold=[S(0xd9a62a),S(0xc98f26),S(0xe3bb3d)],ico=new THREE.IcosahedronGeometry(1,1);
for(const[x,z,r]of[[-3.4,-3.3,.3],[-1.6,-3.2,.34],[.4,-3.3,.3],[4.6,-3.3,.34],[6.2,-3.2,.3],[8,-3.3,.36],[9.9,-1,.4],[10.2,1.6,.42]]){const g=grp(sc,x,0,z);bx(g,trunk,.05,.3,.05,0,.15,0);for(let i=0;i<4;i++){const o=new THREE.Mesh(ico,pine);o.scale.set(r*(.75-.1*i),r*.38,r*(.75-.1*i));o.position.set((rnd()-.5)*r*.7,.3+i*r*.36,(rnd()-.5)*r*.7);o.castShadow=true;g.add(o);}}
const trees=[];for(const[x,z,r]of[[-8.6,6.6,.85],[-7.3,7.5,.95],[-9.9,5.9,.7],[-5.8,8.1,.9],[-8.5,8.3,1],[-4.3,8.6,.75]]){const g=grp(sc,x,0,z);bx(g,trunk,.12,.9,.12,0,.4,0);const c=grp(g,0,1.15*r+.2,0);for(let i=0;i<9;i++){const o=new THREE.Mesh(ico,gold[i%3]),a=i*2.4,q=i?.5:0;o.scale.setScalar(r*(.42+rnd()*.2));o.position.set(Math.cos(a)*q*r,(rnd()-.35)*r*.9,Math.sin(a)*q*r);o.castShadow=true;c.add(o);}trees.push({c,p:V(x,1.15*r+.2,z),r});}
for(const s of[0,1]){const g=grp(sc,s?F.x1-.95:F.x0+.95,0,(F.z0+F.z1)/2);g.rotation.y=s?-PI/2:PI/2;for(const x of[-.55,.55])bx(g,sky,.05,.5,.05,x,.25,0);bx(g,white,1.15,.04,.04,0,.5,0);}
{const st=ex(sc,S(0x9aa0a0),[[-.28,0],[.28,0],[.24,.75],[.14,.98],[-.12,.9],[-.24,.6]],.18,-6.9,.12,5.6,.5);bx(sc,S(0x6d7276),.75,.14,.42,-6.85,.07,5.6).rotation.y=.5;}

/* 뒤쪽 아파트 */
{const at=tex(256,512,g=>{g.fillStyle='#dfe3e4';g.fillRect(0,0,256,512);for(let j=0;j<16;j++)for(let i=0;i<6;i++){g.fillStyle=i%3===2?'#c3c9cc':'#8fa2ad';g.fillRect(i*42+8,j*31+10,30,14);}}),m=S(0xffffff,{map:at});for(const[x,z,h,w]of[[-15,-17,4.6,2.6],[-11.4,-18.5,4.9,2.6],[-7.6,-19,4.4,2.4],[-2.8,-21,4.1,2.6],[1.2,-22,4.4,2.4],[13,-20,3.8,2.8],[17,-18,4.2,2.6]])bx(sc,m,w,h,1,x,h/2,z);}
/* ───── 부품 비행 ───── */
const flights=[],used=new Set();
const wpos=o=>{sc.updateMatrixWorld(true);return new THREE.Box3().setFromObject(o).getCenter(V());};
/* g:부위, c:건물 조각(없으면 부위만), a~b:시간, n:끼우는 방향, mode: ring 둘레에서 조임 / drop 위에서 늘어짐 */
function fly(g,c,a,b,n,o={}){const P=G[g];if(!P)throw Error('없는 부위 '+g);used.add(g);let ch=null;
 if(c){const p=wpos(c);ch=new THREE.Group();ch.position.copy(p);sc.add(ch);sc.updateMatrixWorld(true);ch.attach(c);ch.userData.p=p;}
 flights.push({P,ch,src:o.src??ch.userData.p.clone(),a,b,n:V(...n),spin:o.spin??(rnd()<.5?-1:1)*(2+rnd()*2),ax:V(...(o.ax??[.3,1,.2])).normalize(),s0:o.s0??1.6,h:o.h??3.2+rnd()*1.5,mode:o.mode,hit:false,keep:o.keep});}
/* 1) 회색 지붕·삼각창 → 무릎, 유리띠 → 가슴 창 */
fly('kneeP',roofs[0],.265,.36,[0,0,1]);fly('kneeN',roofs[1],.28,.375,[0,0,1]);fly('glass',strip,.305,.4,[0,0,1]);
/* 2) 강당 흰 벽·아치창 → 골반 갑옷, 어깨 관절, 가슴 띠 / 원통탑 → 옷깃 */
fly('skirtP',gymW[1],.36,.45,[1,0,.25]);fly('skirtN',gymW[0],.375,.465,[-1,0,.25]);fly('upperP',gymB[1],.39,.475,[1,0,0],{mode:'ring'});fly('upperN',gymB[0],.4,.485,[-1,0,0],{mode:'ring'});fly('rail',gymE[1],.41,.495,[0,0,1]);
const tw=[grp(tower),grp(tower)];tw[0].attach(tower.children[0]);tw[1].attach(tower.children[0]);while(tower.children.length>2)tw[0].attach(tower.children[0]);
fly('collarP',tw[0],.425,.505,[1,.25,0]);fly('collarN',tw[1],.43,.51,[-1,.25,0]);
/* 3) 남색 차양 → 파란 띠, 붉은 벽 조각 → 허리띠, 교문 → 사슬 벨트 */
fly('bandP',awn[1],.44,.525,[0,0,1],{mode:'ring'});fly('bandN',awn[0],.455,.54,[0,0,1],{mode:'ring'});
for(const a of[0,1,3,4]){sc.updateMatrixWorld(true);can[2].attach(can[a]);}fly('stripeP',can[2],.5,.58,[1,0,.4],{mode:'ring'});fly('stripeN',banner,.512,.59,[-1,0,.4],{mode:'ring'});
const chip=(w,h,x,y)=>bx(school,brick,w,h,.1,x,y,MB.z-.1);
fly('redbeltP',chip(1.2,.3,1,.5),.5,.575,[0,0,1]);fly('redbeltN',chip(1.2,.3,4,.5),.505,.58,[0,0,-1]);fly('buckle',null,.55,.605,[0,0,1],{src:V(-6.5,1.2,-2)});
{const ks=Object.keys(G).filter(k=>k.startsWith('link')).sort();gate.updateMatrixWorld(true);ks.forEach((k,i)=>{const q=+k.slice(4,6),c=G[k].c,n=V(c.x,0,c.z-0).normalize(),f=i%5,src=gate.localToWorld(V((i%3-1)*.2,.35+(i%7)*.2,-f*.11));fly(k,null,.555+q*.0042,.625+q*.0052,[n.x*.7,0,n.z*.7],{src,s0:.95,h:2.4+rnd()*.8});});}
/* 4) 노란 나뭇잎 → 어깨, 팔날, 마름모 / 어깨에서 흰 술이 내려옴 */
const LG=[['shoulderP',.64,.725,[1,.6,0]],['shoulderN',.65,.735,[-1,.6,0]],['bladeP',.665,.74,[1,0,0]],['bladeN',.67,.745,[-1,0,0]],['gemP',.675,.745,[1,0,.3]],['gemN',.68,.75,[-1,0,.3]]];
for(const[g,a,b,n]of LG)fly(g,null,a,b,n,{src:V(-7.2,2,7.2),mode:'grow'});
fly('fringeP',null,.725,.765,[0,0,0],{src:V(0,0,0),mode:'drop'});fly('fringeN',null,.73,.77,[0,0,0],{src:V(0,0,0),mode:'drop'});
/* 5) 본관 가운데 칸 → 제트팩, 벽의 학교 문양 → 그 위에, 본관 → 날개 */
fly('pack',mid,.69,.775,[0,0,-1],{spin:PI,ax:[0,1,0],s0:.8,h:2});
fly('plaque',null,.725,.8,[0,0,-1],{src:V(MB.c+.0,1.05,MB.z+.06),spin:PI,ax:[0,1,0],s0:.75,h:3,keep:true});
const WA=.75,WB=.87;for(const s of['P','N'])used.add('wing'+s);
/* 6) 사슬, 머리 */
const CA=.87,CB=.925;
for(const k of['horn','earP','earN','mark','visor'])used.add(k);
{const miss=Object.keys(G).filter(k=>!used.has(k)&&!/^(body|arm[PN])$/.test(k));if(miss.length)console.warn('연결 안 된 부위',miss);}
/* 남은 건물은 땅속으로 */
const sink=[[corner,.4,.5],[gym,.5,.6],[tower,.5,.58],[canopy,.6,.66],[main,.735,.755],[gate,.6,.68]].map(([o,a,b])=>({o,a,b}));
const tq=new THREE.Quaternion(),pA=V(),pB=V(),pC=V(),pQ=V();
function placePart(f,t){const u=cl((t-f.a)/(f.b-f.a)),{P,ch}=f,n=P.n;f.u=u;
 pQ.copy(P.c).addScaledVector(f.n,1.15);const k=u/.8,e=ss(0,1,k),i=1-e;
 pA.copy(f.src);pA.y+=f.h;pB.copy(pQ);pB.y+=f.h*.35;
 pC.copy(f.src).multiplyScalar(i*i*i).addScaledVector(pA,3*i*i*e).addScaledVector(pB,3*i*e*e).addScaledVector(pQ,e*e*e);
 const l=cl((u-.8)/.2),w=l*l,swap=ss(.3,.62,u),ang=f.spin*(1-ss(0,.8,u));
 if(ch){ch.visible=u<.62;ch.position.copy(pC);ch.quaternion.setFromAxisAngle(f.ax,f.spin*ss(0,.8,u));ch.scale.setScalar(Math.max(.001,1-swap));}
 n.visible=f.keep||(ch?u>.3:u>.001);if(!n.visible)return;n.quaternion.identity();n.scale.setScalar(1);
 if(f.mode==='drop'){n.visible=u>0;const q=ss(0,.7,u)+Math.sin(cl((u-.6)/.4)*PI)*.08;n.scale.y=Math.max(.01,q);n.position.copy(P.base);return;}
 if(f.mode==='ring'){const q=ss(.62,.95,u);n.visible=u>.62;n.scale.set(mix(1.7,1,q),1,mix(1.7,1,q));n.position.copy(P.base);return;}
 if(f.mode==='grow'){const q=ss(.3,.8,u);n.visible=u>.3;n.scale.setScalar(Math.max(.01,q));n.position.copy(P.base).addScaledVector(f.n,1.15*(1-w));return;}
 const s=ch?mix(f.s0*.35,1,swap):mix(f.s0,1,e);n.scale.setScalar(s);
 pC.lerp(P.c,w);n.position.copy(pC);if(P.par!==robot)n.position.sub(P.par.position);if(f.keep&&u<=0)n.position.y-=robotY;if(u>=1)n.position.copy(P.base);n.quaternion.setFromAxisAngle(f.ax,ang);}

/* 얼굴 부품: 머리 안에서 밀려 나와 펼쳐짐 */
const EQ=new THREE.Quaternion(),EX=V(1,0,0),out=(a,b,t)=>{const u=cl((t-a)/(b-a));return u>=1?1:1+2.2*Math.pow(u-1,3)+1.2*Math.pow(u-1,2);};
function face(t){{const g=G.horn,u=cl((t-.895)/.024),e=u>0?out(.895,.919,t):0;g.n.visible=u>0;g.n.position.copy(g.base);g.n.position.y-=.2*(1-e);g.n.position.z-=.3*(1-e);g.n.scale.set(mix(.12,1,e),mix(.25,1,e),mix(.4,1,e));}
 for(const s of['P','N']){const g=G['ear'+s],k=s==='P'?1:-1,a=s==='P'?.912:.918,u=cl((t-a)/.032),o=ss(0,.45,u),f=u>.4?out(0,1,(u-.4)/.6):0;g.n.visible=u>0;pA.set(k*.32,8.62,-.04);EQ.setFromAxisAngle(EX,-(1-f)*1.75);pB.copy(g.c).sub(pA).applyQuaternion(EQ).multiplyScalar(mix(.25,1,o));g.n.quaternion.copy(EQ);g.n.scale.setScalar(mix(.25,1,o));g.n.position.copy(pA).add(pB);g.n.position.x-=k*.34*(1-o);}
 {const g=G.mark,e=ss(.935,.945,t);g.n.visible=e>0;g.n.scale.setScalar(Math.max(.01,e));g.n.position.copy(g.base);}
 {const g=G.visor,e=ss(.945,.968,t);g.n.visible=e>0;g.n.scale.set(1,Math.max(.02,e),1);g.n.position.copy(g.base);g.n.position.y+=g.size.y/2*(1-e);}}
/* 나뭇잎 */
const NL=420,leaf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.13,.09),new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,roughness:.7,emissive:0x6b4a00,emissiveIntensity:.35}),NL),LF=[];leaf.frustumCulled=false;sc.add(leaf);
{const C=new THREE.Color();for(let i=0;i<NL;i++){const tr=trees[i%trees.length],g=G[LG[i%10<7?i%2:2+i%4][0]],a=rnd()*7,b=Math.acos(2*rnd()-1);LF.push({s:tr.p.clone().add(V(Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)).multiplyScalar(tr.r*(.5+rnd()*.4))),e:g.c.clone().add(V((rnd()-.5)*g.size.x,(rnd()-.5)*g.size.y,(rnd()-.5)*g.size.z)),d:rnd()*.35,ph:rnd()*7,r:.5+rnd()*1.3,sp:3+rnd()*5});leaf.setColorAt(i,C.set(['#f0c43c','#dcbb25','#e39f2a','#ffd95e'][i%4]));}}
const LM=new THREE.Matrix4(),LQ=new THREE.Quaternion(),LE=new THREE.Euler(),LS=V();
function leaves(t){const u=cl((t-.6)/.125);leaf.visible=u>0&&u<1;for(const x of trees)x.c.scale.setScalar(1-.42*ss(.6,.68,t));if(!leaf.visible)return;
 LF.forEach((l,i)=>{const k=cl((u*1.35-l.d)/1),e=ss(0,1,k),h=Math.sin(PI*k),a=l.ph+k*7;pA.copy(l.s).lerp(l.e,e);pA.y+=h*2.6;pA.x+=Math.cos(a)*l.r*h;pA.z+=Math.sin(a)*l.r*h;LE.set(a*l.sp*.4,a*2,a*l.sp*.3);LS.setScalar(ss(0,.08,k)*(1-ss(.9,1,k))+.0001);leaf.setMatrixAt(i,LM.compose(pA,LQ.setFromEuler(LE),LS));});leaf.instanceMatrix.needsUpdate=true;}

/* 흙먼지, 결합 불꽃 */
const puffT=tex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);});
const dust=[];for(let i=0;i<54;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:0xb8ab93,transparent:true,depthWrite:false,opacity:0}));sc.add(m);dust.push({m,a:rnd()*7,r:rnd(),d:rnd(),s:.8+rnd()*1.3});}
const DW=[[.03,.26,()=>[0,0,HX]],[.4,.52,()=>[-6.5,-3.6,2]],[.5,.62,()=>[-9.4,1.9,2.4]],[.75,.84,()=>[2.4,-4.8,6]]];
function dusts(t){dust.forEach((d,i)=>{const w=DW.find(w=>t>w[0]&&t<w[1]);if(!w){d.m.visible=false;return;}d.m.visible=true;const[x,z,r]=w[2](),u=(t-w[0])/(w[1]-w[0]),p=(u*2.2+d.d)%1,e=Math.sin(PI*u);d.m.position.set(x+Math.cos(d.a)*(r+p*1.3),.15+p*1.3,z+Math.sin(d.a)*(Math.min(r,2)+p*1.1));d.m.scale.setScalar(d.s*(.5+p*1.5));d.m.material.opacity=.42*e*(1-p);});}
/* 머리에서 뿜는 김 */
const jet=[];for(let i=0;i<30;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:0xf4f8ff,transparent:true,depthWrite:false,opacity:0}));m.renderOrder=7;sc.add(m);const s=i%2?1:-1;jet.push({m,d:rnd(),v:i%3===2?V((rnd()-.5)*.7,1.1+rnd()*.5,-.2):V(s*(1.2+rnd()*.7),.1+rnd()*.7,-.3+rnd()*.7),o:V(s*(i%3===2?.1:.26),i%3===2?8.95:8.55,0)});}
const JW=[[.888,.922],[.91,.95],[.94,.972]];
function jets(t){const w=JW.find(w=>t>w[0]&&t<w[1]);for(const j of jet){j.m.visible=!!w;if(!w)continue;const u=(t-w[0])/(w[1]-w[0]),p=(u*2.4+j.d)%1;j.m.position.copy(j.o).addScaledVector(j.v,p);j.m.scale.setScalar(.16+p*.75);j.m.material.opacity=.9*(1-p)*Math.sin(PI*u);}}
const spark=[];for(let i=0;i<10;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:0xfff0b8,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,opacity:0,toneMapped:false}));m.renderOrder=9;sc.add(m);spark.push(m);}
function sparks(t){let k=0;const SP=.014;for(const f of flights){if(k>=spark.length)break;const d=(t-f.b+SP*.25)/SP;if(d<0||d>1||f.mode==='drop')continue;const m=spark[k++];m.visible=true;m.position.copy(f.P.c).addScaledVector(f.n,.25);m.scale.setScalar(Math.min(1.8,Math.max(.7,f.P.size.length()))*(.5+d));m.material.opacity=(1-d)*.8;}for(const q of['P','N']){const d=(t-WB+SP*.3)/SP;if(d<0||d>1||k>=spark.length)continue;const m=spark[k++];m.visible=true;m.position.copy(G['wing'+q].c);m.scale.setScalar(5*(.6+d*.6));m.material.opacity=(1-d)*.9;}for(;k<spark.length;k++)spark[k].visible=false;}

/* ───── 사슬: 고리마다 따로 움직이는 줄 계산 ───── */
const LMAT=new THREE.MeshStandardMaterial({color:0x80858c,roughness:.38,metalness:.6}),CH=[],LI={};
for(const k in HDR.links){const n=207,g=HDR.links[k].map(r=>geo(r,0));g[0].computeVertexNormals();LI[k]=[new THREE.InstancedMesh(g[0],LMAT,n),new THREE.InstancedMesh(g[1],LINE,n)];for(const m of LI[k]){m.frustumCulled=false;m.count=0;robot.add(m);}LI[k][0].castShadow=true;}
HDR.chains.forEach((c,ci)=>{const s=c.pivot[0]>0?'P':'N',o=V(...c.pivot),l=o.clone().sub(WPIV[s]),p=[];for(let i=0;i<=c.n;i++){const q=o.clone();q.y-=i*HDR.pitch;p.push({p:q,o:q.clone()});}CH.push({s,l,p,n:c.n,ci});});
const CAPS=[];for(const s of[1,-1])CAPS.push([V(s*1.42,7.4,-.05),V(s*1.46,5.4,-.02),.46],[V(s*.55,5.4,0),V(s*.75,3.5,0),.5],[V(s*.75,3.3,0),V(s*1.2,.6,0),.52]);
const dv=V(),seg=V(),AN=V();
function capsule(q,[a,b,r]){seg.copy(b).sub(a);const k=cl(dv.copy(q).sub(a).dot(seg)/seg.lengthSq());AN.copy(a).addScaledVector(seg,k);dv.copy(q).sub(AN);const d=dv.length();if(d<r&&d>1e-5)q.addScaledVector(dv,(r-d)/d);}
const anchor=(c,out)=>out.copy(c.l).applyQuaternion(wrig[c.s].quaternion).add(wrig[c.s].position);
function chainReset(){for(const c of CH){anchor(c,AN);c.p.forEach((q,i)=>{q.p.copy(AN);q.p.y-=i*HDR.pitch;q.o.copy(q.p);});}}
function chainStep(dt,time,w){const g=-13*dt*dt;for(const c of CH){const P=c.p;for(let i=1;i<P.length;i++){const q=P[i],vx=(q.p.x-q.o.x)*.988,vy=(q.p.y-q.o.y)*.988,vz=(q.p.z-q.o.z)*.988;q.o.copy(q.p);const k=i/P.length,f=w*(.5+k)*dt*dt;q.p.x+=vx+f*(7*Math.sin(time*1.9+c.ci*1.7-i*.12)+3*Math.sin(time*3.7+c.ci));q.p.y+=vy+g;q.p.z+=vz+f*(5*Math.sin(time*1.5+c.ci*2.3-i*.1)+1.5);}
  for(let it=0;it<22;it++){anchor(c,P[0].p);for(let i=0;i<P.length-1;i++){const a=P[i].p,b=P[i+1].p;dv.copy(b).sub(a);const d=dv.length()||1e-6,e=(d-HDR.pitch)/d;if(i){a.addScaledVector(dv,e*.5);b.addScaledVector(dv,-e*.5);}else b.addScaledVector(dv,-e);}}
  for(let i=4;i<P.length;i++){const q=P[i].p;if(q.y<.06)q.y=.06;for(const k of CAPS)capsule(q,k);}}}
const DN=V(0,-1,0),ONE=V(1,1,1);
function chainDraw(show){for(const k in LI)for(const m of LI[k])m.count=0;if(show<=0)return;for(const c of CH){const n=Math.ceil(c.n*show);for(let i=0;i<n;i++){const k=(i===c.n-1?'end':'')+(i%2?'B':'A'),a=c.p[i].p;dv.copy(c.p[i+1].p).sub(a).normalize();LQ.setFromUnitVectors(DN,dv);pA.copy(a).addScaledVector(dv,HDR.off);LM.compose(pA,LQ,ONE);for(const m of LI[k])m.setMatrixAt(m.count++,LM);}}for(const k in LI)for(const m of LI[k])m.instanceMatrix.needsUpdate=true;}

/* ───── 전체 진행 ───── */
const RISE=[.07,.235];let robotY=0;
const eye=new THREE.PointLight(0xff3b30,0,5,1.6);eye.position.set(0,8.5,1.1);robot.add(eye);
function transform(t){
 const o=ss(.03,.085,t),up=ss(...RISE,t),shut=ss(.235,.26,t);
 doors.forEach((d,i)=>{const s=i?1:-1;d.position.x=s*(HX/2+o*(HX+.02));d.position.y=-.05-ss(0,.15,o)*.09;d.visible=o<.999;});
 robotY=mix(-11.4,0,up);robot.position.y=robotY;lift.position.y=robotY-.09;lift.visible=t>.03;pit.visible=t>.02;pitLamp.intensity=o*(1-shut)*26;
 for(const f of flights)placePart(f,t);
 bone.visible=t<.5;for(const h of hands)for(const m of h.late)m.visible=t>.588;
 const m=cl((t-WA)/(WB-WA));halves.forEach(h=>{h.set(m);h.o.visible=m<1;});for(const s of['P','N'])G['wing'+s].n.visible=m>=1;
 for(const k of sink){const u=ss(k.a,k.b,t);k.o.position.y=-u*2.8;k.o.visible=u<1;}
 face(t);leaves(t);dusts(t);jets(t);sparks(t);
 const v=ss(.97,.98,t)*(1-ss(.985,1,t))+.8*ss(.885,.9,t)*(1-ss(.945,.965,t));eye.intensity=v*5;for(const f of[mat('#c2181c')]){f.emissive.set(0xff2a1c);f.emissiveIntensity=.24+v*.45;}}
const CAPT=[[0,'강당, 본관, 하늘색 교문이 있는 충남고'],[.03,'운동장이 갈라지는 중'],[.08,'땅속에서 장식 없는 회색 로봇이 올라오는 중'],[.262,'회색 지붕은 무릎, 유리창은 가슴으로'],[.36,'강당의 흰 벽과 아치창이 골반 갑옷과 어깨 관절로'],[.42,'흰 원통탑이 옷깃으로'],[.46,'강당의 남색 차양이 허벅지 띠로'],[.52,'현관의 남색 아치와 본관 현수막이 팔 띠로'],[.56,'교문 네모 틀이 이어져 사슬 벨트로'],[.605,'노란 나뭇잎이 모여 어깨와 팔날로'],[.725,'본관 가운데가 제트팩으로, 벽의 문양이 그 위로'],[.765,'본관이 둘로 갈라져 날개로'],[.87,'날개의 아치에서 사슬이 풀리는 중'],[.888,'머리 안에서 뿔과 귀 날개가 뿜어져 나오는 중'],[.942,'바이저가 내려와 닫히는 중'],[.978,'끌어서 돌리고, 두 손가락이나 휠로 확대']];
const shake=t=>{const a=(t>.03&&t<.24?.045:0)+(t>.25&&t<.27?.03:0)+(t>WA&&t<WA+.03?.03:0)+(t>WB-.004&&t<WB+.008?.06:0);return a?[Math.sin(time*61)*a,Math.sin(time*47+1)*a]:[0,0];};

/* ───── 카메라, 조작 ───── */
const cam=new THREE.PerspectiveCamera(32,1,.3,400),ctl=new OrbitControls(cam,cv);ctl.enableDamping=true;ctl.minDistance=1.2;ctl.maxDistance=60;ctl.maxPolarAngle=PI*.56;
const VIEW={campus:['학교',.5,25,-6,27,-.1],pitw:[null,2.6,19,14,13],front:['정면',4.9,21,0,3],angle:['비스듬히',4.9,22,32,6],side:['옆',4.9,21,90,3],back:['뒤',4.9,21,180,4],low:['올려다보기',4.9,20,24,-10],lega:[null,3.6,15,24,6],torso:[null,6,15,-22,6],leafw:[null,5.6,20,-34,9],wide:[null,5.2,25,-14,13],backa:[null,6,20,152,10],headw:[null,8.2,8,18,2],head:['얼굴',8.75,3.7,24,2],belly:['배',7,5.4,18,3],shoulder:['어깨',7.9,5,46,12,1.5],belt:['벨트',5.95,5,20,6],pack:['제트팩',7.6,5.4,166,6],fist:['주먹',5.75,3.4,58,6,1.2],chain:['날개 사슬',6.4,9.5,16,3,2.6],knee:['무릎',3.6,5,34,4,.6]};
let aspectK=1,cur='angle',go=null;
const goal=n=>{const[,y,d,az,el,x=0]=VIEW[n],k=d*(n==='campus'?aspectK*(1+(aspectK-1)*.35):d>14?aspectK:Math.max(1,aspectK*.8));const t=V(x,y,0),p=V(Math.sin(az*D)*Math.cos(el*D),Math.sin(el*D),Math.cos(az*D)*Math.cos(el*D)).multiplyScalar(k).add(t);if(p.y<.4)p.y=.4;return[t,p];};
function view(n,now){cur=n;const[t,p]=goal(n);for(const b of $('views').children)b.setAttribute('aria-pressed',b.dataset.v===n);if(now){go=null;ctl.target.copy(t);cam.position.copy(p);ctl.update();}else go={t,p,a:0,t0:ctl.target.clone(),p0:cam.position.clone()};}
for(const n in VIEW){if(!VIEW[n][0])continue;const b=document.createElement('button');b.dataset.v=n;b.textContent=VIEW[n][0];b.onclick=()=>{view(n);if(seq)seq.free=true;};$('views').append(b);}
ctl.addEventListener('start',()=>{go=null;if(seq)seq.free=true;for(const b of $('views').children)b.setAttribute('aria-pressed',false);});
const st={t:1,open:0,arm:0,hand:0,wind:.25,flap:0};let seq=null,time=0,acc=0;
let said='';const say=()=>{let s=CAPT[0][1];for(const[a,b]of CAPT)if(st.t>=a)s=b;if(seq?.k==='beat')s='날개를 치면 사슬이 따라 흔들림';if(s!==said)$('say').textContent=said=s;};
function pose(){const z=ss(.975,1,st.t);setHand(Math.max(st.hand*z,ss(.2,.235,st.t)*(1-ss(.25,.262,st.t)),.9*ss(.972,.98,st.t)*(1-ss(.985,.995,st.t))));const o=st.open*z,a=st.arm*z;for(const s of['P','N']){const k=s==='P'?1:-1;rig[s].rotation.set(-a*62*D,0,k*a*14*D);wrig[s].rotation.set(0,-k*(o*24+st.flap*16)*D,k*(o*10+st.flap*20)*D);}}
function apply(){transform(st.t);pose();say();}
const sync=()=>{$('t').value=st.t*1000;for(const k of['open','arm','hand','wind'])$(k).value=st[k]*100;};
$('play').onclick=()=>{st.open=st.arm=st.hand=0;st.flap=0;seq={k:'all',t:0,cam:0,free:false};st.t=0;view('campus');};
$('beat').onclick=()=>{st.t=1;seq={k:'beat',t:0,o:st.open};view('wide');};
$('t').oninput=e=>{seq=null;st.flap=0;st.t=e.target.value/1000;};for(const k of['open','arm','hand','wind'])$(k).oninput=e=>{if(seq&&k!=='wind'){seq=null;st.flap=0;st.t=1;}st[k]=e.target.value/100;};
const CAMS=[[.028,'pitw'],[.15,'angle'],[.262,'wide'],[.33,'lega'],[.41,'wide'],[.455,'torso'],[.56,'torso'],[.6,'leafw'],[.7,'wide'],[.74,'backa'],[.795,'wide'],[.875,'head'],[.972,'angle']],DUR=29;
function step(d){if(!seq)return;const s=seq;s.t+=d;if(s.k==='all'){st.t=cl((s.t-1.4)/DUR);while(CAMS[s.cam]&&st.t>=CAMS[s.cam][0]){const n=CAMS[s.cam++][1];if(!s.free&&n!==cur)view(n);}if(s.t>DUR+1.6)seq=null;}
 else{const u=s.t;st.flap=Math.sin(u*4.2)*ss(0,.4,u)*(1-ss(3.6,4.6,u));if(u>4.7){seq=null;st.flap=0;}}sync();}
function size(){const w=innerWidth,h=Math.max(160,innerHeight-$('bar').offsetHeight);cv.style.height=h+'px';ren.setPixelRatio(Math.min(2,devicePixelRatio));ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();aspectK=Math.max(1,Math.min(1.9,1.02*h/w));}
addEventListener('resize',()=>{size();view(cur,true);});
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let last=0,shown=0;
function chains(d){const p=ss(CA,CB,st.t);if(p>0&&shown<=0)chainReset();shown=p;if(p>0){acc=Math.min(.05,acc+d);while(acc>=1/90){chainStep(1/90,time,still&&!seq?0:st.wind*1.15);acc-=1/90;}}chainDraw(p);}
function frame(n){const d=Math.min(.05,(n-last)/1000||0);last=n;time+=d;step(d);if(go){go.a=Math.min(1,go.a+d/1.0);const e=ss(0,1,go.a);ctl.target.lerpVectors(go.t0,go.t,e);const o=new THREE.Spherical().setFromVector3(go.p0.clone().sub(go.t0)),q=new THREE.Spherical().setFromVector3(go.p.clone().sub(go.t));let dt=q.theta-o.theta;if(dt>PI)dt-=2*PI;if(dt<-PI)dt+=2*PI;cam.position.setFromSpherical(new THREE.Spherical(mix(o.radius,q.radius,e),mix(o.phi,q.phi,e),o.theta+dt*e)).add(ctl.target);if(go.a>=1)go=null;}
 ctl.update();apply();chains(d);const sk=still?[0,0]:shake(st.t);cam.position.x+=sk[0];cam.position.y+=sk[1];ren.render(sc,cam);cam.position.x-=sk[0];cam.position.y-=sk[1];if(!self.__still)requestAnimationFrame(frame);}
size();view('angle',true);sync();
self.robotApp={st,robot,ren,THREE,G,shot(o,v,sim=0){Object.assign(st,{t:1,open:0,arm:0,hand:0,wind:.25,flap:0},o);view(v,true);apply();shown=0;chains(0);for(let i=0;i<sim;i++){time+=1/60;chains(1/60);}ctl.update();ren.render(sc,cam);return cv.toDataURL('image/jpeg',.9);}};
if(self.__still){apply();chains(0);ren.render(sc,cam);}else requestAnimationFrame(frame);
