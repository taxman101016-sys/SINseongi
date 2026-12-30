/* ───── 화면 ───── */
const cv=$('c');let ren;try{ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:!!self.__still});}catch(e){$('intro').textContent='이 기기에서는 3D를 켤 수 없어요. 다른 브라우저로 열어 주세요.';throw e;}
ren.autoClear=false;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.1;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,1.5,9000);sc.fog=new THREE.Fog(0xc4d3da,1500,6200);
{const c=document.createElement('canvas');c.width=4;c.height=512;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,0,512);l.addColorStop(0,'#4f86b4');l.addColorStop(.42,'#a9c6d6');l.addColorStop(.5,'#c4d3da');l.addColorStop(1,'#c4d3da');g.fillStyle=l;g.fillRect(0,0,4,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Mesh(new THREE.SphereGeometry(8000,24,24),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));s.name='sky';s.frustumCulled=false;sc.add(s);sc.userData.sky=s;}
const hemi=new THREE.HemisphereLight(0xdcecff,0x7d8a66,1.7);sc.add(hemi);const sun=new THREE.DirectionalLight(0xfff0d6,2.9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-330,right:330,top:330,bottom:-330,near:10,far:1500});sun.shadow.bias=-.0005;sun.shadow.normalBias=1;sc.add(sun,sun.target);
const mat=(c,r=.95)=>new THREE.MeshStandardMaterial({color:c,roughness:r,flatShading:true});
/* ───── 맵 세 가지: 대도시 · 지옥 · 학교 ───── */
let FULL=false;/* 멀티에서는 폰도 PC와 똑같은 건물 배치를 쓴다 */
const FR=2250,LOW=matchMedia('(pointer:coarse)').matches,LW=()=>LOW&&!FULL,mapG=new THREE.Group();sc.add(mapG);
let MP={},mapId='',BL=[],TY={},DY=[],GH=new Map(),PH=new Map(),ground=[],FI=[],heli=[],lakes=[];
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
/* 카메라와 로봇 사이를 가리는 건물은 셰이더에서 낮춘다 */
const CU={cA:{value:[new THREE.Vector4(),new THREE.Vector4()]},cB:{value:[new THREE.Vector4(),new THREE.Vector4()]},cR:{value:55}};
const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c;},texOf=(c,rx,ry)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;if(rx)t.repeat.set(rx,ry||rx);return t;};
/* 벽 재질: 한 칸 cw×fh 미터, 텍스처 안에 C×R칸 */
function wall(o){const m=new THREE.MeshStandardMaterial(Object.assign({map:texOf(o.map),roughness:o.rough??.85,metalness:o.metal||0},o.em?{emissiveMap:texOf(o.em),emissive:o.ec||0xffffff,emissiveIntensity:o.ei??1}:{},o.alpha?{alphaTest:.5,side:THREE.DoubleSide}:{},o.flat?{flatShading:true}:{}));
 m.userData.wall=1;m.onBeforeCompile=s=>{Object.assign(s.uniforms,CU,{cell:{value:new THREE.Vector4(o.cw,o.fh,o.C,o.R)},roof:{value:new THREE.Color(o.roof??0x8f8f8a)},inr:{value:new THREE.Color(o.inr??0x9a958c)},flr:{value:o.inr===undefined?o.fh:0}});
  s.vertexShader='uniform vec4 cA[2],cB[2];uniform float cR;uniform vec4 cell;varying float vTop,vIn,vFl,vFd;\n#ifdef USE_INSTANCING\nattribute vec4 iP;\nvec3 h3(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5);}\nfloat outF(vec3 n){float b=n.x>.5?1.:n.x<-.5?2.:n.y>.5?4.:n.y<-.5?8.:n.z>.5?16.:32.;return mod(floor(iP.x/b),2.);}\n#endif\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
vTop=0.;vIn=0.;vFl=0.;vFd=1.;
#ifdef USE_INSTANCING
{vec3 s_=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vTop=step(.7,abs(normal.y));
vec2 n_=max(vec2(1.),floor(vec2(abs(normal.x)>.5?s_.z:s_.x,s_.y)/cell.xy+.5));vec2 h_=floor(fract(iP.w*vec2(437.5,193.7))*cell.zw);vec2 u_=(uv*n_+h_)/cell.zw;
vMapUv=u_;vIn=1.-outF(normal);vFl=(position.y+.5)*s_.y;
#ifdef USE_EMISSIVEMAP
vEmissiveMapUv=u_;
#endif
}
#endif`).replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
if(iP.y>0.){vec3 g_=sign(position),i_=vec3(1.-outF(vec3(g_.x,0.,0.)),1.-outF(vec3(0.,g_.y,0.)),1.-outF(vec3(0.,0.,g_.z)));if(i_.x+i_.y+i_.z>0.)mvPosition.xyz+=(h3(g_+iP.w*37.)-.5)*iP.y*(i_*.8+.2)-g_*i_*iP.y*.14;}
mvPosition=instanceMatrix*mvPosition;
for(int i=0;i<2;i++)if(cB[i].w>0.){vec2 o_=instanceMatrix[3].xz,a_=cA[i].xz,b_=cB[i].xz-a_;float t_=clamp(dot(o_-a_,b_)/max(1.,dot(b_,b_)),0.,.93);float l_=mix(cA[i].y,cB[i].y,t_)-cA[i].w;if(iP.z>l_)vFd=min(vFd,smoothstep(cR-6.,cR+34.,length(o_-a_-b_*t_)));}
#endif
mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
  s.fragmentShader='uniform vec3 roof,inr;uniform float flr;varying float vTop,vIn,vFl,vFd;\n'+s.fragmentShader.replace('#include <map_fragment>','if(vFd<.995&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>=vFd)discard;\n#include <map_fragment>\nif(vTop>.5)diffuseColor=vec4(roof,1.);if(vIn>.5){float s_=flr>0.&&vTop<.5?step(.74,fract(vFl/flr)):.8;diffuseColor=vec4(mix(inr*.22,inr,s_),1.);}').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(vTop>.5||vIn>.5)totalEmissiveRadiance=vec3(0.);');};return m;}
const box1=new THREE.BoxGeometry(1,1,1),hex1=new THREE.CylinderGeometry(.44,.52,1,7);
const type=(n,m,g=box1,sh=true)=>{TY[n]={n,m,g,L:[],sh};};
const hk=(x,z)=>Math.floor(x/160)*4096+Math.floor(z/160),hput=(H,o)=>{const k=hk(o.x,o.z);(H.get(k)||H.set(k,[]).get(k)).push(o);};
function near(H,x,z,R,f){const a=Math.floor((x-R)/160),b=Math.floor((x+R)/160),c=Math.floor((z-R)/160),e=Math.floor((z+R)/160);for(let i=a;i<=b;i++)for(let j=c;j<=e;j++){const L=H.get(i*4096+j);if(L)for(const o of L)f(o);}}
const SH=24;
/* 건물 하나 = 층 덩어리 여러 개. fix: 부서지지 않는 먼 건물 */
function addB(ty,x,z,w,d,h,rot=0,c=0xffffff,o={}){const T=TY[ty];if(o.fix){T.L.push([x,h/2,z,rot,w,h,d,c]);return null;}
 const n=Math.max(1,Math.round(h/(o.sh||SH))),s=h/n,b={x,z,w,d,h,rot,ty:T,r:Math.min(w,d)*.5+Math.abs(w-d)*.22,sh:s,seg:[],n,top:h,alive:true,deco:null};
 for(let k=0;k<n;k++){const q=o.tap?o.tap(k/n):1;b.seg.push({T,i:T.L.length});T.L.push([x,s*(k+.5),z,rot,w*q,s,d*q,o.col?o.col(k):c]);}
 if(o.cap){b.seg.push({T,i:T.L.length});T.L.push([x,h+o.cap/2,z,rot,w*.45,o.cap,d*.45,c]);b.n++;}
 BL.push(b);hput(GH,b);return b;}
const props={};function addP(ty,x,z,y,rot,sx,sy,sz,c){const T=TY[ty],p={x,z,T,i:T.L.length,ok:true};T.L.push([x,y,z,rot,sx,sy,sz,c]);hput(PH,p);}
const oO=new THREE.Object3D(),oC1=new THREE.Color();
function finish(){for(const b of BL){const e=.01+Math.random()*.98;for(const g of b.seg)g.T.L[g.i][8]=[b.h,e];}for(const k in TY){const T=TY[k];if(!T.L.length)continue;const wl=T.m.userData.wall;T.sp=T.L.length;T.r=0;T.pc=[];if(wl&&k!=='solar'){T.N=LOW?320:1500;for(let i=0;i<T.N;i++)T.L.push([0,-90,0,0,.001,.001,.001,0xffffff]);}const I=new THREE.InstancedMesh(wl?T.g.clone():T.g,T.m,T.L.length);if(wl){const a=new Float32Array(T.L.length*4);T.L.forEach((l,i)=>a.set([63,0,l[8]?l[8][0]:0,l[8]?l[8][1]:Math.random()],i*4));T.iP=new THREE.InstancedBufferAttribute(a,4).setUsage(THREE.DynamicDrawUsage);I.geometry.setAttribute('iP',T.iP);T.hp=a.slice();}T.L.forEach((l,i)=>{oO.position.set(l[0],l[1],l[2]);oO.rotation.set(0,l[3],0);oO.scale.set(l[4],l[5],l[6]);oO.updateMatrix();I.setMatrixAt(i,oO.matrix);I.setColorAt(i,oC1.set(l[7]));});I.instanceMatrix.setUsage(THREE.DynamicDrawUsage);I.castShadow=T.sh;I.receiveShadow=true;I.frustumCulled=false;mapG.add(I);T.I=I;T.hm=I.instanceMatrix.array.slice();T.hc=I.instanceColor.array.slice();}}
const put=(T,i,p,q,s)=>{oO.position.copy(p);oO.quaternion.copy(q);oO.scale.copy(s);oO.updateMatrix();oO.matrix.toArray(T.I.instanceMatrix.array,i*16);T.lo=Math.min(T.lo??1e9,i);T.hi=Math.max(T.hi??-1,i);};
/* 바뀐 구간만 그래픽카드로 보낸다 */
function flush(){for(const k in TY){const T=TY[k];if(!T.I)continue;if(T.hi>=0){const a=T.I.instanceMatrix;a.addUpdateRange(T.lo*16,(T.hi-T.lo+1)*16);a.needsUpdate=true;T.lo=1e9;T.hi=-1;}if(T.pd){T.iP.needsUpdate=true;T.pd=false;}if(T.cd){T.I.instanceColor.needsUpdate=true;T.cd=false;}}}
const dim=(T,i,k)=>{const a=T.I.instanceColor;for(let j=0;j<3;j++)a.array[i*3+j]=T.hc[i*3+j]*k;if(a.updateRanges.length<900)a.addUpdateRange(i*3,3);a.needsUpdate=true;};
function resetMap(){S.broken=0;DY.length=0;BO.length=0;MO.length=0;HM.fill(0);mi=0;for(const f of FI)f.on=f.keep;for(const k in TY){const T=TY[k];if(!T.I)continue;for(const[a,h]of[[T.I.instanceMatrix,T.hm],[T.I.instanceColor,T.hc]]){a.array.set(h);a.clearUpdateRanges();a.needsUpdate=true;}T.lo=1e9;T.hi=-1;T.r=0;T.pc=[];if(T.hp){T.iP.array.set(T.hp);T.iP.needsUpdate=true;}}for(const b of BL){b.n=b.seg.length;b.top=b.h;b.alive=true;b.cr=null;if(b.deco)b.deco.visible=true;}for(const L of PH.values())for(const p of L)p.ok=true;}
/* ── 부수기 ── */
/* ───── 무너지기: 맞은 층은 조각나고, 위쪽은 한 덩어리로 기울며 내려앉아 닿는 층부터 부서진다 ───── */
const qA=new THREE.Quaternion(),qB=new THREE.Quaternion(),vA=new THREE.Vector3(),vB=new THREE.Vector3(),vC=new THREE.Vector3(),vD=new THREE.Vector3(),UPQ=new THREE.Vector3(0,1,0),mA=new THREE.Matrix4();let rumT=0;
const rumble=(v,f=52,l=.8)=>{if(time-rumT<.09)return;rumT=time;boom(v,f,l,800);};
const GONE=new THREE.Vector3(0,-90,0),TINY=new THREE.Vector3(.001,.001,.001),QI=new THREE.Quaternion();
/* 잔해 높이 지도: 조각은 이미 쌓인 높이 위에 얹힌다 */
const HC=6,HN=800,HM=new Float32Array(HN*HN),hi_=(x,z)=>{const i=Math.floor(x/HC)+HN/2,j=Math.floor(z/HC)+HN/2;return i<0||j<0||i>=HN||j>=HN?-1:i*HN+j;},hAt=(x,z)=>{const i=hi_(x,z);return i<0?0:HM[i];};
let BO=[],MO=[],mi=0,brk=0;
const part=(T,i,mask,jit,top,seed)=>{const a=T.iP;a.array.set([mask,jit,top,seed],i*4);T.pd=true;};
/* 층 하나를 조각으로 나눈다. 처음에는 원래 자리를 꽉 채우고 있어서 갈라지는 것처럼 보인다 */
/* 자리가 다 차면 플레이어에게서 먼 잔해부터 다시 쓴다 */
function slot(T){let j;if(T.r<T.N)j=T.r++;else{let bs=-1;for(let n=0;n<14;n++){const k=Math.floor(Math.random()*T.N),e=T.pc[k],q=!e?1e9:Math.hypot(e.p.x-S.x,e.p.z-S.z)-(e.still?0:500);if(q>bs||j===undefined){bs=q;j=k;}}const old=T.pc[j];if(old)old.dead=true;}return T.sp+j;}
function piece(T,o,z,m,jit,p,q,v,w,fx,fz,pw,ci){const k=slot(T),R=Math.random,g=pw*(.35+R()*.65);
 o.applyQuaternion(q);const e={T,i:k,p:p.clone().add(o),q:q.clone(),s:z,v:new THREE.Vector3().copy(w).cross(o).add(v),w:new THREE.Vector3(R()-.5,(R()-.5)*.5,R()-.5).multiplyScalar(.7+pw*.018).add(w),t:0,hit:0,rs:0},h=Math.hypot(o.x,o.z)||1;
 e.v.x+=fx*g+o.x/h*(3+R()*8);e.v.z+=fz*g+o.z/h*(3+R()*8);e.v.y+=R()*pw*.25;part(T,k,m,jit,0,.01+R()*.98);
 for(let j=0;j<3;j++)T.I.instanceColor.array[k*3+j]=T.hc[ci*3+j]*(.76+R()*.14);T.cd=true;T.pc[k-T.sp]=e;DY.push(e);put(T,k,e.p,e.q,e.s);}
/* 속이 빈 건물처럼 벽판과 바닥판으로 갈라진다. 돌과 철탑만 덩어리로 갈라진다 */
function shatter(T,i,p,q,s,v,w,fx,fz,pw){const mask=T.iP.array[i*4],V=(x,y,z)=>new THREE.Vector3(x,y,z);put(T,i,GONE,QI,TINY);if(!T.N)return;
 const go=(o,z,m,j)=>piece(T,o,z,m,j,p,q,v,w,fx,fz,pw,i);

 if(T.n==='rock'){const nx=cl(Math.round(s.x/20),1,2),nz=cl(Math.round(s.z/20),1,2),ny=s.y>16?2:1;for(let a=0;a<nx;a++)for(let b=0;b<nz;b++)for(let c=0;c<ny;c++)go(V(((a+.5)/nx-.5)*s.x,((c+.5)/ny-.5)*s.y,((b+.5)/nz-.5)*s.z),V(s.x/nx*.94,s.y/ny*.94,s.z/nz*.94),mask&~((a<nx-1?1:0)|(a?2:0)|(c<ny-1?4:0)|(c?8:0)|(b<nz-1?16:0)|(b?32:0)),.42);return;}
 const ms=T.n==='mast',C=ms?99:LOW?24:15,t=ms?Math.min(1.2,s.x*.2):Math.min(2.2,s.y*.2),ny=ms?1:cl(Math.round(s.y/(LOW?22:13)),1,2),cut=n=>{const a=[0];for(let k=1;k<n;k++)a.push((k+(Math.random()-.5)*.45)/n);a.push(1);return a;};
 for(const[ax,sd,bit]of[[0,1,1],[0,-1,2],[2,1,16],[2,-1,32]]){if(!(mask&bit))continue;const W=ax?s.x:s.z-2*t,D=ax?s.z:s.x;for(let c=0;c<ny;c++){const U=cut(cl(Math.round(W/C),1,4));for(let a=1;a<U.length;a++){const m=((U[a]+U[a-1])/2-.5)*W,l=(U[a]-U[a-1])*W,y=((c+.5)/ny-.5)*s.y;go(ax?V(m,y,sd*(D-t)/2):V(sd*(D-t)/2,y,m),ax?V(l,s.y/ny,t):V(t,s.y/ny,l),ms?63:bit,ms?0:.3);}}}
 if(ms)return;const nf=cl(Math.round(s.y/11),1,2),st=Math.min(1.5,t);for(let c=0;c<nf;c++){const top=c===nf-1,X=cut(cl(Math.round(s.x/(C*1.25)),1,3)),Z=cut(cl(Math.round(s.z/(C*1.25)),1,3)),IX=s.x-2*t,IZ=s.z-2*t;for(let a=1;a<X.length;a++)for(let b=1;b<Z.length;b++)go(V(((X[a]+X[a-1])/2-.5)*IX,((c+1)/nf-.5)*s.y-st/2,((Z[b]+Z[b-1])/2-.5)*IZ),V((X[a]-X[a-1])*IX,st,(Z[b]-Z[b-1])*IZ),top&&(mask&4)?4:0,.3);}
}
const segT=(b,k)=>{const g=b.seg[k],l=g.T.L[g.i];return{T:g.T,i:g.i,p:new THREE.Vector3(l[0],l[1],l[2]),q:new THREE.Quaternion().setFromAxisAngle(UPQ,l[3]),s:new THREE.Vector3(l[4],l[5],l[6])};},Z3=new THREE.Vector3();
const open_=(b,k,bit,jit=.3)=>{const g=b.seg[k];if(!g)return;const a=g.T.iP.array,i=g.i*4;part(g.T,g.i,a[i]&~bit,Math.max(a[i+1],jit),a[i+2],a[i+3]);};
function mound(b){const T=TY.mound;if(!T||!T.I)return;const i=mi;mi=(mi+1)%T.N;const h=Math.min(11,2.5+b.h*.04)*(.8+Math.random()*.4),s=new THREE.Vector3(b.w*1.3+6,h,b.d*1.3+6),q=new THREE.Quaternion().setFromAxisAngle(UPQ,b.rot);
 const o=MO.find(m=>m.i===i);if(o)MO.splice(MO.indexOf(o),1);MO.push({i,x:b.x,z:b.z,h,s,q,t:0});
 for(let x=-b.w/2;x<=b.w/2;x+=HC)for(let z=-b.d/2;z<=b.d/2;z+=HC){const j=hi_(b.x+x,b.z+z),u=1-Math.max(Math.abs(x)/b.w,Math.abs(z)/b.d);if(j>=0)HM[j]=Math.max(HM[j],h*Math.max(0,u-.15)*.9);}}
function drop(b){if(!b.cr)return;for(const e of b.cr){if(e.md!==undefined){put(TY.mound,e.md,GONE,QI,TINY);const k=MO.findIndex(m=>m.i===e.md);if(k>=0)MO.splice(k,1);}else if(!e.dead)DY.push(e);}b.cr=null;}
function crown(b){if(!b.alive||b.n<1||b.cr)return;const g=segT(b,b.n-1),T=g.T;if(!T.N||T.n==='mast'||T.n==='rock')return;b.cr=[];const mk=TY.mound,i=mi,R=Math.random,top=g.p.y+g.s.y/2;mi=(mi+1)%mk.N;b.cr.push({md:i});const o=MO.findIndex(m=>m.i===i);if(o>=0)MO.splice(o,1);MO.push({i,x:b.x,z:b.z,y:top,h:Math.min(6,2+g.s.x*.08),s:new THREE.Vector3(g.s.x*.99,Math.min(6,2+g.s.x*.08),g.s.z*.99),q:g.q.clone(),t:.7});
 for(const[ax,sd,bit]of[[0,1,1],[0,-1,2],[2,1,16],[2,-1,32]]){const W=ax?g.s.x:g.s.z,D=ax?g.s.z:g.s.x,n=cl(Math.round(W/(LOW?11:6.5)),2,LOW?4:8);for(let a=0;a<n;a++){if(R()<.3)continue;const h=1.5+R()*R()*Math.min(11,g.s.y*.7),k=slot(T);const z=ax?new THREE.Vector3(W/n,h,1.3):new THREE.Vector3(1.3,h,W/n),m=((a+.5)/n-.5)*W,p=ax?new THREE.Vector3(m,g.s.y/2+h/2-.3,sd*(D/2-.66)):new THREE.Vector3(sd*(D/2-.66),g.s.y/2+h/2-.3,m);
  const e={T,i:k,p:p.applyQuaternion(g.q).add(g.p),q:g.q.clone(),s:z,v:new THREE.Vector3((R()-.5)*18,0,(R()-.5)*18),w:new THREE.Vector3(R()-.5,0,R()-.5).multiplyScalar(2),t:0,hit:0,rs:0};part(T,k,bit,.55,0,.01+R()*.98);for(let j=0;j<3;j++)T.I.instanceColor.array[k*3+j]=T.hc[g.i*3+j]*.88;T.cd=true;T.pc[k-T.sp]=e;put(T,k,e.p,e.q,e.s);b.cr.push(e);}}}
function gone(b){if(!b.alive)return;drop(b);b.alive=false;b.n=0;b.top=0;S.broken++;if(b.deco)b.deco.visible=false;mound(b);if(b.h>40&&Math.random()<(MP.fire||0))ignite(b.x,b.z,b.r);}
function smash(b,y,fx,fz,p,ge=0){if(!b.alive||b.n<1)return;drop(b);const kh=cl(Math.floor(y/b.sh),0,b.n-1),low=kh<2||kh<=b.seg.length*.18,k0=low?0:kh;if(b.deco)b.deco.visible=false;
 const n=b.n,up=[];for(let k=kh+1;k<n;k++)up.push(b.seg[k]);
 for(let k=k0;k<=kh;k++){const g=segT(b,k);shatter(g.T,g.i,g.p,g.q,g.s,Z3,Z3,fx,fz,k===kh?p:p*.35);}
 if(up.length){if(BO.length<(LOW?6:14)){open_(b,kh+1,8);const s0=b.seg[kh+1].T.L[b.seg[kh+1].i];BO.push({b,L:up,P:new THREE.Vector3(b.x+fx*b.r*.55,s0[1]-s0[5]/2,b.z+fz*b.r*.55),D:new THREE.Vector3(),vy:0,fx,fz,ax:new THREE.Vector3(fz,0,-fx).normalize(),th:0,om:.05+Math.min(.16,p*.0014),H:up.length*b.sh,dr:p*.06,t:0,ge});}
  else for(let k=kh+1;k<n;k++){const g=segT(b,k);shatter(g.T,g.i,g.p,g.q,g.s,Z3,Z3,fx,fz,p*.3);}}
 puff(b.x,Math.min(y,b.h*.5),b.z,n>4?5:n>1?3:1,16+b.r*.7,26,MP.dust,1.8,.75);
 if(k0){b.n=k0;b.top=k0*b.sh;open_(b,k0-1,4);if(!BO.some(o=>o.b===b))crown(b);}else gone(b);}
/* 내려앉는 위쪽 덩어리 */
function bodies(d){for(let n=BO.length-1;n>=0;n--){const o=BO[n],b=o.b;o.t+=d;o.vy=Math.max(-95,o.vy-50*d);o.D.y+=o.vy*d;o.D.x+=o.fx*o.dr*d;o.D.z+=o.fz*o.dr*d;o.om=Math.min(1.15,o.om+(.07+1.25*Math.sin(o.th))*70/Math.max(60,o.H)*d);o.th+=o.om*d;qA.setFromAxisAngle(o.ax,o.th);
  let c=0;for(let j=0;j<o.L.length;j++){const g=o.L[j],l=g.T.L[g.i];vA.set(l[0],l[1],l[2]).sub(o.P).applyQuaternion(qA);vB.copy(vA).add(o.P).add(o.D);qB.setFromAxisAngle(UPQ,l[3]).premultiply(qA);const wd=Math.max(l[4],l[6])*.5,lowY=vB.y-l[5]*.5*Math.cos(o.th)-wd*Math.abs(Math.sin(o.th))*.7,on=b.alive&&b.n>0&&Math.hypot(vB.x-b.x,vB.z-b.z)<b.r*1.15,sup=on?b.top:hAt(vB.x,vB.z)*.6;let br=lowY<sup-1.5,ot=null;
   if(!br&&vB.y<150&&brk<2&&o.ge<2&&(j===0||o.th>.25))near(GH,vB.x,vB.z,75,q=>{if(!ot&&q!==b&&q.alive&&q.top>lowY+4&&Math.hypot(q.x-vB.x,q.z-vB.z)<q.r+wd*.6)ot=q;});
   if(ot){brk++;smash(ot,cl(vB.y,0,ot.top*.85),o.fx,o.fz,24,o.ge+1);br=true;}
   if(br&&c<2){c++;vC.copy(o.ax).multiplyScalar(o.om);vD.copy(vC).cross(vA);vD.y+=o.vy*.35;shatter(g.T,g.i,vB.clone(),qB.clone(),new THREE.Vector3(l[4],l[5],l[6]),vD.clone(),vC.clone(),o.fx,o.fz,9);o.L.splice(j,1);j--;o.vy*=.66;puff(vB.x,Math.max(4,sup+3),vB.z,2,20+wd*.8,30,MP.dust,2,.7);rumble(.24,46,.9);if(o.L[j+1]){const e=o.L[j+1],a=e.T.iP.array,i=e.i*4;part(e.T,e.i,a[i]&~8,.3,a[i+2],a[i+3]);}
    if(on&&Math.random()<.6){const g2=segT(b,b.n-1);shatter(g2.T,g2.i,g2.p,g2.q,g2.s,Z3,Z3,o.fx,o.fz,12);b.n--;b.top=b.n*b.sh;if(b.n<1)gone(b);else open_(b,b.n-1,4);}continue;}
   put(g.T,g.i,vB,qB,vD.set(l[4],l[5],l[6]));}
  if(!o.L.length){BO.splice(n,1);crown(b);}else if(b.cr&&o.t<.5)drop(b);}brk=0;}
/* 떨어지는 조각: 바닥이나 쌓인 잔해에 닿으면 한 번 튀고, 넓은 면으로 눕는다 */
const AX=[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1)];
/* 아래 쌓인 모양에 맞춰 기대듯이 얹힌다. 판이 지나가는 모든 칸보다 위에 놓이므로 파고들지 않는다 */
const lU=new THREE.Vector3(),lW=new THREE.Vector3(),lN=new THREE.Vector3();let tk=0;const inB=(x,z)=>{let h=false;near(GH,x,z,60,b=>{if(b.alive&&Math.hypot(b.x-x,b.z-z)<b.r*.8)h=true;});return h;};
function lay(o){let bi=0;for(let k=1;k<3;k++)if(o.s.getComponent(k)<o.s.getComponent(bi))bi=k;const A=(bi+1)%3,B=(bi+2)%3,a=o.s.getComponent(A)*.5,b=o.s.getComponent(B)*.5,hh=o.s.getComponent(bi)*.5;
 lN.copy(AX[bi]).applyQuaternion(o.q);const sg=lN.y<0?-1:1;o.q1=o.q.clone().premultiply(qA.setFromUnitVectors(lN.multiplyScalar(sg),UPQ));lU.copy(AX[A]).applyQuaternion(o.q1);lW.copy(AX[B]).applyQuaternion(o.q1);
 const px=o.p.x,pz=o.p.z,na=Math.max(1,Math.ceil(a/3)),nb=Math.max(1,Math.ceil(b/3)),a0=Math.random()*6;let X=px,Z=pz,gu=0,gw=0,base=0,gap=0,bs=1e9;
 const H=(x,z)=>hAt(X+lU.x*x+lW.x*z,Z+lU.z*x+lW.z*z);let bX=px,bZ=pz,bu=0,bw=0,bb=0,bg=0;
 for(let c=0;c<17;c++){const R=c?(c<9?11:25):0,an=a0+c*.785;X=px+Math.sin(an)*R;Z=pz+Math.cos(an)*R;gu=cl((H(a,0)-H(-a,0))/(2*a),-.55,.55);gw=cl((H(0,b)-H(0,-b))/(2*b),-.55,.55);base=0;let sm=0;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const q=H(i*a*.9,j*b*.9)-gu*i*a*.9-gw*j*b*.9;base=Math.max(base,q);sm+=q/9;}
  gap=base-sm;let sc=base+gap*1.6+R*.42;if(R&&inB(X,Z))sc+=60;if(sc<bs){bs=sc;bX=X;bZ=Z;bu=gu;bw=gw;bb=base;bg=gap;}if(!c&&base<3)break;}
 X=bX;Z=bZ;gu=bu;gw=bw;base=Math.min(bb-Math.max(0,bg-2.5)*.8,15+Math.random()*3);o.x0=px;o.z0=pz;o.p.x=X;o.p.z=Z;
 for(let i=-na;i<=na;i++)for(let j=-nb;j<=nb;j++){const x=i/na*a,z=j/nb*b,c=hi_(o.p.x+lU.x*x+lW.x*z,o.p.z+lU.z*x+lW.z*z);if(c>=0)HM[c]=Math.max(HM[c],Math.min(20,base+gu*x+gw*z+hh*2));}
 lN.set(0,1,0).addScaledVector(lU,-gu).addScaledVector(lW,-gw).normalize();o.q1.premultiply(qA.setFromUnitVectors(UPQ,lN));o.q0=o.q.clone();o.y0=o.p.y;o.y1=base+hh+.1;o.x1=X;o.z1=Z;o.sl=Math.hypot(X-px,Z-pz)>1||Math.abs(o.y1-o.y0)>4?1.9:4.5;o.rs=.001;}
function pieces(d){tk++;for(let n=DY.length-1;n>=0;n--){const o=DY[n];if(o.dead){DY.splice(n,1);continue;}o.t+=d;
  if(o.rs){o.rs=Math.min(1,o.rs+d*o.sl);const u=ss(0,1,o.rs);o.q.copy(o.q0).slerp(o.q1,u);o.p.set(mix(o.x0,o.x1,u),mix(o.y0,o.y1,o.y1<o.y0?u*u:u),mix(o.z0,o.z1,u));put(o.T,o.i,o.p,o.q,o.s);if(o.rs>=1){o.still=true;DY.splice(n,1);}continue;}
  o.v.y-=66*d;o.p.addScaledVector(o.v,d);const w=o.w.length();if(w>.001)o.q.premultiply(qA.setFromAxisAngle(vA.copy(o.w).divideScalar(w),w*d));
  if((n+tk)%3===0){let hb=null;near(GH,o.p.x,o.p.z,60,b=>{if(!hb&&b.alive&&b.top>o.p.y&&Math.hypot(b.x-o.p.x,b.z-o.p.z)<b.r*.72+2)hb=b;});if(hb&&o.t>.35){const x=o.p.x-hb.x,z=o.p.z-hb.z,l=Math.hypot(x,z)||1;o.v.x=x/l*(16+Math.hypot(o.v.x,o.v.z)*.35);o.v.z=z/l*(16+Math.hypot(o.v.x,o.v.z)*.35);}}
  let ex=0,rx=0;for(let k=0;k<3;k++){vA.copy(AX[k]).applyQuaternion(o.q);const l=o.s.getComponent(k)*.5;ex+=Math.abs(vA.y)*l;rx=Math.max(rx,l);}
  rx*=.6;const h=Math.max(hAt(o.p.x,o.p.z),hAt(o.p.x+rx,o.p.z)*.8,hAt(o.p.x-rx,o.p.z)*.8,hAt(o.p.x,o.p.z+rx)*.8,hAt(o.p.x,o.p.z-rx)*.8);
  if(o.p.y-ex*.85<h&&o.v.y<0){const sp=-o.v.y;if(sp>26&&!o.hit){o.hit=1;o.p.y=h+ex*.85;o.v.y=sp*.14;o.v.x*=.5;o.v.z*=.5;o.w.multiplyScalar(.55);if(Math.random()<.25)puff(o.p.x,h+3,o.p.z,1,13+ex,20,MP.dust,1.4,.5);if(sp>50)rumble(.13,54,.5);}
   else{lay(o);continue;}}
  put(o.T,o.i,o.p,o.q,o.s);}
 for(let n=MO.length-1;n>=0;n--){const m=MO[n];m.t+=d;const u=ss(.1,1.5,m.t);vA.set(m.x,(m.y||0)-m.h*1.05*(1-u),m.z);put(TY.mound,m.i,vA,m.q,m.s);if(m.t>1.6)MO.splice(n,1);}}
/* 원 안의 건물을 부순다. 가장 높은 건물 높이를 돌려준다 */
function wreck(x,z,R,fx,fz,p,y=20,from=0){let H=0;near(GH,x,z,R+70,b=>{if(!b.alive||b.top<from)return;const q=Math.hypot(b.x-x,b.z-z);if(q<R+b.r){let gx=fx,gz=fz;if(q>8){const u=(b.x-x)/q,v=(b.z-z)/q;gx=fx*.65+u*.55;gz=fz*.65+v*.55;}H=Math.max(H,b.top);smash(b,Math.min(y,b.top*.8),gx,gz,p);}});return H;}
function wreckLine(x,z,fx,fz,len,R,p,y=100){let H=0;for(let a=R;a<len;a+=50)H=Math.max(H,wreck(x+fx*a,z+fz*a,R,fx,fz,p,y,y>60?y-22:0));return H;}
function trample(x,z,R){near(PH,x,z,R,p=>{if(p.ok&&(p.x-x)**2+(p.z-z)**2<R*R){p.ok=false;const l=p.T.L[p.i];const tr=p.T.n!=='car';if(tr){const a=Math.atan2(l[0]-x,l[2]-z);vA.set(l[0]+Math.sin(a)*l[5]*.4,l[4]*.3,l[2]+Math.cos(a)*l[5]*.4);qA.setFromAxisAngle(vC.set(Math.cos(a),0,-Math.sin(a)),1.42);vB.set(l[4],l[5],l[6]);}else{vA.set(l[0],.8,l[2]);qA.setFromAxisAngle(UPQ,l[3]);vB.set(l[4]*1.2,l[5]*.25,l[6]*1.1);}put(p.T,p.i,vA,qA,vB);dim(p.T,p.i,.6);}});}
/* 걷기·대쉬·밀려남·넘어짐으로 부딪힌 건물 */
function tread(o,vx,vz){if((o.y||0)>150)return 0;const v=Math.hypot(vx,vz),dn=o.kn>.4;if(v<4&&!dn)return 0;const fx=v>1?vx/v:-Math.sin(o.h),fz=v>1?vz/v:-Math.cos(o.h),R=dn?70:o.ds>0?44:32;if((o.y||0)<12)trample(o.x+fx*8,o.z+fz*8,dn?80:34);
 const H=wreck(o.x+fx*(dn?20:10),o.z+fz*(dn?20:10),R,fx,fz,34+Math.min(90,v*.45),Math.max(24,(o.y||0)+24),o.y||0);if(H){rumble(H>70?.42:H>35?.25:.12,H>70?48:66,H>70?1.1:.5);if(H>60)S.shake=Math.max(S.shake,o===S?.26:.1);}return H;}
/* 불과 연기 */
function ignite(x,z,r=20,keep=false){let f=FI.find(a=>!a.on);if(!f){f=FI.filter(a=>!a.keep).sort((a,b)=>a.t0-b.t0)[0];if(!f)return;}f.on=true;f.keep=keep;f.t0=time;f.x=x;f.z=z;f.r=r;}
function mkFire(n){for(let i=0;i<n;i++){const f={on:false,keep:false,x:0,z:0,r:20,t0:0,s:[],g:new THREE.Sprite(new THREE.SpriteMaterial({map:fireT,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}))};for(let j=0;j<6;j++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:pufT,transparent:true,depthWrite:false,color:MP.smoke}));mapG.add(s);f.s.push(s);}mapG.add(f.g);FI.push(f);}}
const fireT=new THREE.CanvasTexture(cvs(64,64,g=>{const r=g.createRadialGradient(32,40,1,32,34,31);r.addColorStop(0,'rgba(255,225,150,1)');r.addColorStop(.35,'rgba(255,130,40,.75)');r.addColorStop(1,'rgba(200,40,10,0)');g.fillStyle=r;g.fillRect(0,0,64,64);}));
function mapTick(d){bodies(d);pieces(d);flush();
 for(const f of FI){f.g.visible=f.on;for(const s of f.s)s.visible=f.on;if(!f.on)continue;const big=f.keep?2.6:1;f.g.position.set(f.x,14*big,f.z);f.g.scale.setScalar((44+Math.sin(time*13+f.x)*5+Math.sin(time*7.3)*4)*big);f.s.forEach((s,j)=>{const u=(time*(f.keep?.05:.13)+j/6+f.x*.01)%1;s.position.set(f.x+Math.sin(j*2.1+f.z)*6*big+u*u*70*big,18*big+u*190*big,f.z+Math.cos(j*1.7)*6*big);s.scale.setScalar((26+u*88)*big);s.material.opacity=Math.min(1,u*5)*(1-u)*.6*Math.min(1,(time-f.t0)*.7+(f.keep?1:0));});}
 for(const h of heli){h.a+=d*h.w;const cx=(S.x+E.x)/2,cz=(S.z+E.z)/2;h.x=damp(h.x,cx,.5,d);h.z=damp(h.z,cz,.5,d);h.g.position.set(h.x+Math.sin(h.a)*h.r,h.y+Math.sin(time*.7+h.r)*8,h.z+Math.cos(h.a)*h.r);h.g.rotation.set(0,h.a+PI/2*Math.sign(h.w),0);h.b.rotation.y+=d*26;h.g.visible=!(S.oz||S.pz||S.mz||S.sz||S.wz);}
 if(MP.tick)MP.tick(d);}
function setCut(){const c=S.oz||S.pz||S.mz||S.sz||S.wz||S.lz,on=S.mode!=='play'&&S.mode!=='ready'?S.mode==='title':c||S.view===1;CU.cR.value=c?78:46;[[c?AT:S],[c?DF:null]].forEach(([o],i)=>{CU.cA.value[i].set(cam.position.x,cam.position.y,cam.position.z,c?26:20);if(o&&on)CU.cB.value[i].set(S.mode==='title'?0:o.x,(o.y||0)+(c?50:66),S.mode==='title'?0:o.z,1);else CU.cB.value[i].w=0;});}
/* ── 공통 그리기 도구 ── */
const flat=(g,m,y)=>{const o=new THREE.Mesh(g,m.isMaterial?m:new THREE.MeshStandardMaterial({color:m,roughness:1}));o.rotation.x=-PI/2;o.position.y=y;o.receiveShadow=true;mapG.add(o);return o;};
const rect=(x,z,w,d,m,y=.6)=>{const o=flat(new THREE.PlaneGeometry(w,d),m,y);o.position.x=x;o.position.z=z;return o;};
const many=(g,m,L,sh=false)=>{const I=new THREE.InstancedMesh(g,m,L.length);L.forEach((l,i)=>{oO.position.set(l[0],l[1],l[2]);oO.rotation.set(0,l[3]||0,0);oO.scale.set(l[4]||1,l[5]||1,l[6]||1);oO.updateMatrix();I.setMatrixAt(i,oO.matrix);I.setColorAt(i,oC1.set(l[7]??0xffffff));});I.castShadow=sh;I.receiveShadow=true;I.frustumCulled=false;mapG.add(I);return I;};
const skyC=document.createElement('canvas');skyC.width=4;skyC.height=512;const skyT=new THREE.CanvasTexture(skyC);skyT.colorSpace=THREE.SRGBColorSpace;sc.userData.sky.material.map=skyT;
function air(st,fog,n,f,h1,h2,hi,sun_,si,ex=1.1){const g=skyC.getContext('2d'),l=g.createLinearGradient(0,0,0,512);for(const[a,c]of st)l.addColorStop(a,c);g.fillStyle=l;g.fillRect(0,0,4,512);skyT.needsUpdate=true;sc.fog.color.set(fog);sc.fog.near=n;sc.fog.far=f;hemi.color.set(h1);hemi.groundColor.set(h2);hemi.intensity=hi;sun.color.set(sun_);sun.intensity=si;EXB=ex;ren.toneMappingExposure=ex*SET.bright/100;}
/* 창문 벽 그림: 칸마다 창 하나. lit: 불 켜진 창 비율 */
function facade(C,R,cw,ch,base,win,o={}){const r=rng(o.seed||7),L=[];const c=cvs(C*cw,R*ch,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let j=0;j<R;j++)for(let i=0;i<C;i++){const x=i*cw+cw*(o.l??.18),y=j*ch+ch*(o.t??.22),a=cw*(o.w??.64),b=ch*(o.h??.5);const k=win[r()*win.length|0];g.fillStyle=k;g.fillRect(x,y,a,b);if(r()<(o.lit||0))L.push([x,y,a,b,r()]);}if(o.ex)o.ex(g,w,h,cw,ch);});
 const e=o.lit?cvs(C*cw,R*ch,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(const[x,y,a,b,q]of L){g.fillStyle=q<.7?'#ffc67a':'#ffe9c0';g.fillRect(x,y,a,b);}}):null;return{map:c,em:e,C,R};}
const treeG=(()=>{const a=new THREE.IcosahedronGeometry(.5,LOW?0:1);a.translate(0,.12,0);return a;})(),coneG=new THREE.ConeGeometry(.5,1,7);
const moundG=(()=>{const g=new THREE.PlaneGeometry(1,1,7,7);g.rotateX(-PI/2);const p=g.attributes.position,q=rng(77);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),e=Math.max(Math.abs(x),Math.abs(z))*2,k=e>.99;p.setXYZ(i,x*(k?.86+q()*.28:1)+(k?0:(q()-.5)*.07),k?-.12:(1-e*e)*(.55+q()*.6),z*(k?.86+q()*.28:1)+(k?0:(q()-.5)*.07));}g.computeVertexNormals();return g;})();
const rubT=()=>{const q=rng(31);return texOf(cvs(256,256,g=>{g.fillStyle='#8d8982';g.fillRect(0,0,256,256);for(let i=0;i<900;i++){const v=70+q()*150|0;g.fillStyle=`rgb(${v},${v*.97|0},${v*.92|0})`;g.save();g.translate(q()*256,q()*256);g.rotate(q()*6);g.fillRect(0,0,3+q()*16,2+q()*9);g.restore();}g.strokeStyle='#3b3835';g.lineWidth=1.3;for(let i=0;i<60;i++){const x=q()*256,y=q()*256,a=q()*6;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*22,y+Math.sin(a)*22);g.stroke();}}),2);};
function types0(){type('tree',mat(0xffffff),treeG);type('pine',mat(0xffffff),coneG);type('car',mat(0xffffff,.45),box1,false);type('mound',new THREE.MeshStandardMaterial({map:rubT(),roughness:1,flatShading:true}),moundG,!LOW);TY.mound.N=LOW?260:700;for(let i=0;i<TY.mound.N;i++)TY.mound.L.push([0,-90,0,0,.001,.001,.001,MP.bit[i%MP.bit.length]]);}
const TREE=[0x4c7a48,0x5d8a4c,0x3f6b45,0x6d9450],CAR=[0xf2f2f0,0x24282c,0xb9bec2,0xc2483a,0x2f5f9e,0xf0b93a];
const mts=(r0,c,h0,h1,rnd_)=>{const L=[];for(let i=0;i<46;i++){const a=i/46*2*PI+rnd_()*.1,r=r0+rnd_()*900,h=h0+rnd_()*h1;L.push([Math.sin(a)*r,h/2-20,Math.cos(a)*r,rnd_()*6,1300+rnd_()*1300,h,1500,c[i%c.length]]);}many(new THREE.ConeGeometry(.6,1,9),mat(0xffffff),L);};
/* 도로 격자: 가운데 큰길에서 바깥으로 */
function grid(half,bw,rw,big,every,r){const L=[];for(const s of[1,-1]){let a=half,i=0;while(a<FR+200){const w=bw*(.85+r()*.35);L.push([s*(a+w/2),w]);a+=w+(++i%every?rw:big);}}return L;}
/* ───── 1. 대도시: 해 질 녘, 낮은 건물 사이로 솟은 고층 무리 ───── */
function city(){const r=rng(4021);air([[0,'#4f94a6'],[.3,'#86b6ba'],[.42,'#c3ccb4'],[.485,'#f3cf9c'],[.52,'#c8b09c'],[1,'#a99a90']],0xcdb79c,850,5600,0xdbe6ee,0x7c7670,1.55,0xffd6a6,2.9,1.08);
 Object.assign(MP,{name:'대도시',dust:0xcfc2ae,smoke:0x3b3836,fire:.32,ruin:.42,word:'건물',bit:[0x9b958a,0x7d7871,0xb0a897,0x5f5c58,0x8a6a55]});types0();
 type('glass',wall({...facade(6,6,20,20,'#566874',['#6c8fa1','#7fa3b4','#5d8092','#93b4c2'],{l:.05,t:.08,w:.9,h:.76,lit:.1,seed:3}),cw:6,fh:4,rough:.3,metal:.05,ei:.8,roof:0x4a5054}));
 type('white',wall({...facade(6,6,20,20,'#efe8da',['#5a6a74','#4c5b66','#6d7d86'],{lit:.14,seed:5}),cw:6,fh:4,ei:.8,roof:0xa9a59a}));
 type('beige',wall({...facade(6,6,20,20,'#d9c8ad',['#5b5a58','#6b665f','#4b4d50'],{l:.1,w:.8,t:.3,h:.4,lit:.16,seed:9,ex:(g,w,h,a,b)=>{g.fillStyle='rgba(255,246,225,.55)';for(let j=0;j<6;j++)g.fillRect(0,j*b+b*.78,w,b*.14);}}),cw:6,fh:4,ei:.8,roof:0x9b8f7e}));
 type('low',wall({...facade(6,4,20,20,'#e4ded2',['#59626a','#6a7177','#4d5257'],{l:.2,w:.55,t:.3,h:.42,lit:.12,seed:12}),cw:6,fh:5,ei:.7,roof:0x8c8d90}));
 type('mast',wall({map:cvs(64,64,g=>{g.clearRect(0,0,64,64);g.strokeStyle='#fff';g.lineWidth=7;g.strokeRect(3,3,58,58);g.lineWidth=5;g.beginPath();g.moveTo(3,3);g.lineTo(61,61);g.moveTo(61,3);g.lineTo(3,61);g.stroke();}),cw:1e4,fh:1e4,C:1,R:1,alpha:1,roof:0xffffff}));
 flat(new THREE.CircleGeometry(8000,64),0x8a8278,-3);flat(new THREE.CircleGeometry(FR+420,96),0x50545a,0);
 const X=grid(56,118,22,40,3,r),Z=grid(20,112,22,40,3,r),dt=[[-430,640,430],[560,-260,460],[-980,-620,520],[420,1420,480],[1380,620,460],[-1500,520,420],[180,-1450,460]],pl=[],st=[],CG=[0xffffff,0xd8e4ea,0xbfd0d8,0xe9d8bf],CB=[0xffffff,0xf0e2d0,0xd8cbb8,0xe0b896],CW=[0xffffff,0xeae6dc,0xd9dde0,0xf3e3cc],CL=[0xffffff,0xe8dccb,0xcfd4d8,0xd8c3a8,0xbfb6ac,0xe2cfc0];
 for(const[x,w]of X)for(const[z,d]of Z){const R=Math.hypot(x,z);if(R>FR+330)continue;pl.push([x,.6,z,0,w,1.2,d,0xa5a19a]);if(R>FR+60)continue;let den=0;for(const[a,b,s]of dt)den=Math.max(den,1-Math.hypot(x-a,z-b)/s);den+=(r()-.5)*.3;
  const u=r();if(u<.035){pl[pl.length-1][7]=0x6f8a55;for(let i=0;i<16;i++)addP('tree',x+(r()-.5)*w*.85,z+(r()-.5)*d*.85,7,r()*6,14,16,14,TREE[r()*4|0]);continue;}
  if(den>.48){const two=u<.6,h0=130+den*130;if(two){for(const s of[1,-1]){const h=h0*(.65+r()*.55),q=36+r()*12,t=['glass','glass','white','beige'][r()*4|0];addB(t,x+s*w*.24,z+(r()-.5)*d*.3,q,q*(.85+r()*.4),h,0,(t==='glass'?CG:t==='white'?CW:CB)[r()*4|0],{cap:r()<.6?8+r()*8:0,tap:r()<.35?k=>k>.66?.72:1:null});}for(const s of[1,-1])addB('low',x-s*w*.26,z+s*d*.36,30,20,14+r()*12,0,CL[r()*6|0]);}
   else{const t=r()<.6?'glass':'white';addB(t,x,z,56+r()*12,52+r()*14,Math.min(290,h0*(1+r()*.4)),0,(t==='glass'?CG:CW)[r()*4|0],{cap:14,tap:r()<.5?k=>k>.8?.6:k>.5?.82:1:null});for(const[a,b]of[[1,1],[-1,-1],[1,-1]])addB('low',x+a*w*.4,z+b*d*.4,18,18,12+r()*8,0,CL[r()*6|0]);}}
  else if(den>.16){for(const a of[1,-1])for(const b of[1,-1]){const h=34+r()*r()*95,t=r()<.45?'beige':r()<.6?'white':'glass';addB(t,x+a*w*.25,z+b*d*.25,w*(.3+r()*.12),d*(.3+r()*.12),h,0,(t==='glass'?CG:t==='white'?CW:CB)[r()*4|0],{cap:r()<.4?6:0});}}
  else{const n=LW()?2:3;for(let i=0;i<n;i++)for(let j=0;j<3;j++){if(r()<.07)continue;const h=r()<.12?40+r()*36:11+r()*17;addB(h>38?(r()<.5?'beige':'white'):'low',x+((i+.5)/n-.5)*w*.95,z+((j+.5)/3-.5)*d*.95,w/n*(.66+r()*.2),d/3*(.62+r()*.24),h,0,CL[r()*6|0]);}}}
 many(box1,mat(0xffffff),pl);
 // 방송탑
 {const x=-300,z=330;near(GH,x,z,90,b=>{if(b.alive&&Math.hypot(b.x-x,b.z-z)<76){b.alive=false;b.gone=1;}});addB('mast',x,z,84,84,312,PI/4,0xffffff,{tap:k=>Math.pow(1-k,1.5)*.93+.07,col:k=>k%2?0xf4efe6:0xd8442c});}
 // 차선
 const ln=[];for(let z=-FR;z<FR;z+=34){for(const x of[-28,0,28])ln.push([x,.35,z,0,x?1.6:2.4,.5,x?15:34,x?0xf1efe8:0xf0b93a]);}many(box1,mat(0xffffff),ln);
 {const zb=[];for(const z of[-150,0,150,290,440,590])for(let i=-6;i<=6;i++)zb.push([i*8,.4,z*1,0,4,.5,13,0xf1efe8]);many(box1,mat(0xffffff),zb);}
 for(let i=0;i<(LOW?260:520);i++){const v=r()<.5,L=v?X:Z,e=L[r()*L.length|0],c=(Math.abs(e[0])+e[1]/2+7)*Math.sign(e[0]),t=(r()*2-1)*FR;addP('car',v?c:t,v?t:c,3,v?0:PI/2,6,5,11,CAR[r()*6|0]);}
 for(let i=0;i<60;i++)addP('car',(r()<.5?1:-1)*(12+r()*34),(r()*2-1)*FR,3,0,6,5,11,CAR[r()*6|0]);
 for(let z=-FR;z<FR;z+=46)for(const s of[1,-1])addP('tree',s*52,z,6,r()*6,10,13,10,TREE[r()*4|0]);
 for(let i=0;i<(LOW?900:1900);i++){const a=r()*2*PI,R=FR+330+Math.pow(r(),1.3)*2700,k=r(),h=k<.12?110+r()*170:k<.4?45+r()*60:14+r()*24,q=k<.4?34+r()*22:30+r()*50;addB(['low','white','beige','glass'][k<.4?1+(r()*3|0):0],Math.sin(a)*R,Math.cos(a)*R,q,q*(.7+r()*.5),h,r()<.5?0:.5,CW[r()*4|0],{fix:1});}
 mts(5200,[0x93897f,0x9d938a],180,260,r);
 // 헬기
 for(const[R,y,w]of[[330,235,.16],[430,285,-.12],[520,210,.09]]){const g=new THREE.Group(),m=mat(0x39443c),b=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),m);b.scale.set(5,5,10);const t=new THREE.Mesh(box1,m);t.scale.set(1.6,2,18);t.position.set(0,1,-15);const f=new THREE.Mesh(box1,m);f.scale.set(1,7,4);f.position.set(0,4,-23);const ro=new THREE.Mesh(box1,mat(0x1d2220));ro.scale.set(1.4,.5,34);ro.position.y=6.4;const ro2=new THREE.Group();ro2.add(ro);g.add(b,t,f,ro2);g.traverse(q=>{q.castShadow=true;});mapG.add(g);heli.push({g,b:ro2,a:R,r:R,y,w,x:0,z:300});}
 mkFire(LOW?7:12);ignite(-1500,2300,40,true);ignite(2300,1300,40,true);ignite(1100,-2500,40,true);}
/* ───── 2. 지옥: 용암 바다에 뜬 검은 바위섬 ───── */
/* 갈라진 땅 무늬(이어 붙는 보로노이) */
function crack(n,N,seed,f){const r=rng(seed),P=[];for(let i=0;i<N;i++)P.push([r()*n,r()*n,r()]);return cvs(n,n,g=>{const I=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=1e9,b=1e9,q=0;const jx=x+Math.sin(y*2*PI/n*5)*5,jy=y+Math.sin(x*2*PI/n*4)*5;for(const p of P){let dx=Math.abs(p[0]-jx),dy=Math.abs(p[1]-jy);if(dx>n/2)dx=n-dx;if(dy>n/2)dy=n-dy;const e=dx*dx+dy*dy;if(e<a){b=a;a=e;q=p[2];}else if(e<b)b=e;}f(I.data,(y*n+x)*4,Math.sqrt(b)-Math.sqrt(a),q,r());}g.putImageData(I,0,0);});}
function hell(){const r=rng(911);air([[0,'#14060a'],[.25,'#3a0c0e'],[.41,'#8a2413'],[.49,'#ff7a2e'],[.52,'#7a2412'],[1,'#3a0f0a']],0x5e1c10,700,5200,0xffa37a,0x7a1f0c,1.75,0xffa06a,2.5,1.15);
 Object.assign(MP,{name:'지옥',dust:0x6b4038,smoke:0x1c1210,fire:.4,ruin:.55,word:'바위',bit:[0x4a3734,0x382a28,0x5c4440,0x7a2a14]});types0();
 const N=LOW?256:384,gm=crack(N,38,5,(a,i,e,q,z)=>{const k=e<3?.35:.75+q*.35,v=(z-.5)*14;a[i]=64*k+v;a[i+1]=48*k+v;a[i+2]=46*k+v;a[i+3]=255;}),ge=crack(N,38,5,(a,i,e,q)=>{const k=q>.45?cl(1-e/3.4):cl(1-e/1.3)*.35;a[i]=255*k;a[i+1]=96*k*k;a[i+2]=18*k*k;a[i+3]=255;}),lv=crack(N,46,8,(a,i,e,q,z)=>{const k=cl(e/9),v=z*10;a[i]=mix(255,120+q*60,k);a[i+1]=mix(190,28+q*18,k)+v*.3;a[i+2]=mix(70,12,k);a[i+3]=255;});
 const gt=texOf(gm,11),gt2=texOf(ge,11);flat(new THREE.CircleGeometry(FR+70,96),new THREE.MeshStandardMaterial({map:gt,emissiveMap:gt2,emissive:0xffffff,emissiveIntensity:1.5,roughness:1}),0);
 const lt=texOf(lv,1),lava=new THREE.MeshBasicMaterial({map:lt,color:0xffb38a});{const g=new THREE.CircleGeometry(8000,64),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/420,p.getY(i)/420);flat(g,lava,-9);}
 {const g=new THREE.CylinderGeometry(FR+70,FR+120,16,96,1,true),m=new THREE.Mesh(g,mat(0x1d1211));m.position.y=-8;mapG.add(m);}
 for(const[a,R,s]of[[60,620,130],[-70,760,170],[150,560,120],[-140,900,190],[20,1300,200],[100,1350,170],[-30,1500,210],[-110,1650,180],[165,1500,200],[65,1850,150],[-165,1950,150]]){const x=Math.sin(a*D)*R,z=Math.cos(a*D)*R,p=new THREE.Shape(),n=26,f=r()*6;for(let i=0;i<=n;i++){const t=i/n*2*PI,q=s*(1+.2*Math.sin(t*3+f)+.12*Math.sin(t*5+f*2));p[i?'lineTo':'moveTo'](Math.cos(t)*q,Math.sin(t)*q*.8);}const rim=new THREE.Mesh(new THREE.ShapeGeometry(p),new THREE.MeshStandardMaterial({color:0x160c0b,roughness:1}));rim.rotation.x=-PI/2;rim.scale.setScalar(1.09);rim.position.set(x,.7,z);mapG.add(rim);const g=new THREE.ShapeGeometry(p),u=g.attributes.uv,q=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,q.getX(i)/260,q.getY(i)/260);const m=new THREE.Mesh(g,lava);m.rotation.x=-PI/2;m.position.set(x,1.3,z);mapG.add(m);lakes.push({x,z,s});}
 const rk=crack(128,9,21,(a,i,e,q,z)=>{const k=(.7+q*.5)*(e<2?.6:1),v=z*12;a[i]=74*k+v;a[i+1]=58*k+v;a[i+2]=58*k+v;a[i+3]=255;}),re=crack(128,9,21,(a,i,e,q)=>{const k=q>.86?cl(1-e/2.2):0;a[i]=255*k;a[i+1]=100*k;a[i+2]=20*k;a[i+3]=255;});
 type('rock',wall({map:rk,em:re,cw:60,fh:24,C:1,R:1,flat:1,ei:2.2,rough:1,roof:0x3a2a28,inr:0x4a3430}),hex1);
 const RC=[0xffffff,0xd8cfcf,0xb8a8a6,0xeadfd8],free=(x,z,m)=>Math.hypot(x,z)>150+m&&Math.hypot(x,z-560)>150+m&&!(Math.abs(x)<70+m&&z>0&&z<560)&&lakes.every(l=>Math.hypot(x-l.x,z-l.z)>l.s*.95+m);
 for(let i=0;i<150;i++){const a=r()*2*PI,R=190+Math.sqrt(r())*(FR-260),x=Math.sin(a)*R,z=Math.cos(a)*R,H=70+r()*r()*230;for(let j=0;j<5;j++){const q=j?.25+r()*.45:1,t=r()*6,e=j?34+r()*26:0,px=x+Math.sin(t)*e,pz=z+Math.cos(t)*e,w=(30+H*.1)*(j?.75:1);if(free(px,pz,w*.5))addB('rock',px,pz,w,w,H*q,r()*6,RC[r()*4|0],{tap:k=>1-k*.62});}}
 for(let i=0;i<(LOW?90:190);i++){const a=r()*2*PI,R=FR+190+r()*2300,H=90+r()*330;for(let k=0;k<4;k++)TY.rock.L.push([Math.sin(a)*R,H*(k+.5)/4-10,Math.cos(a)*R,a,(60+H*.3)*(1-k*.23),H/4,(60+H*.3)*(1-k*.23),RC[i%4]]);}
 // 거대한 갈비뼈
 {const bn=mat(0xcbb79c),L=[];for(let i=0;i<9;i++){const h=300-Math.abs(i-3.5)*34;for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.TorusGeometry(h*.62,15,7,16,PI*.62),bn);m.position.set(-2850+i*30,h*.22,900-i*125);m.rotation.set(0,s>0?.25:PI+.25,.42);mapG.add(m);}}}
 // 화산
 for(const[a,R,h]of[[12,4300,900],[-58,4700,760],[95,4500,820],[190,4200,980],[245,4800,700]]){const x=Math.sin(a*D)*R,z=Math.cos(a*D)*R,m=new THREE.Mesh(new THREE.CylinderGeometry(170,1300,h,18,4,true),mat(0x2a1512));m.position.set(x,h/2-30,z);mapG.add(m);const t=new THREE.Mesh(new THREE.CircleGeometry(168,18),new THREE.MeshBasicMaterial({color:0xffa040,fog:false}));t.rotation.x=-PI/2;t.position.set(x,h-34,z);mapG.add(t);const g=new THREE.Sprite(new THREE.SpriteMaterial({map:fireT,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false,opacity:.75}));g.position.set(x,h+30,z);g.scale.set(1100,800,1);mapG.add(g);
  for(let s=0;s<3;s++){const q=a*D+PI+(s-1)*.5,L=[];for(let k=0;k<=8;k++){const e=k/8;L.push(new THREE.Vector3(x+Math.sin(q+Math.sin(k)*.12)*(175+e*1125),h*(1-e)-24,z+Math.cos(q+Math.sin(k)*.12)*(175+e*1125)));}const m2=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L),20,22,5),new THREE.MeshBasicMaterial({color:0xff6a22}));mapG.add(m2);}}
 // 불티
 const n=LOW?220:480,ep=new Float32Array(n*3),ev=[];for(let i=0;i<n;i++){ep[i*3]=(r()-.5)*1400;ep[i*3+1]=r()*420;ep[i*3+2]=(r()-.5)*1400;ev.push([(r()-.5)*24,16+r()*34,(r()-.5)*24]);}const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.BufferAttribute(ep,3));const em=new THREE.Points(eg,new THREE.PointsMaterial({map:fireT,color:0xffb060,size:9,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));em.frustumCulled=false;mapG.add(em);
 let bt=0;MP.tick=d=>{lt.offset.x+=d*.006;lt.offset.y+=d*.01;for(let i=0;i<n;i++){const a=i*3,v=ev[i];ep[a]+=v[0]*d+Math.sin(time*2+i)*6*d;ep[a+1]+=v[1]*d;ep[a+2]+=v[2]*d;if(ep[a+1]>430)ep[a+1]=0;for(const[k,c]of[[a,S.x],[a+2,S.z]]){if(ep[k]>c+700)ep[k]-=1400;else if(ep[k]<c-700)ep[k]+=1400;}}eg.attributes.position.needsUpdate=true;
  if((bt-=d)<0){bt=.5+Math.random()*.9;const l=lakes[Math.random()*lakes.length|0];if(Math.hypot(l.x-S.x,l.z-S.z)<1500)for(let k=0;k<3;k++)puff(l.x+(Math.random()-.5)*l.s,8+k*22,l.z+(Math.random()-.5)*l.s*.7,2,22,46,k?0xff7a2a:0xffb347,1.1,.9);}};
 mkFire(LOW?7:12);for(const[x,z]of[[-1200,2350],[2350,700]])ignite(x,z,40,true);}
/* ───── 3. 학교: 대신고 운동장과 대성고, 그 사이 동네 (실제보다 2.4배) ───── */
function label(b,t,w,h,y,z,c,rot=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texOf(cvs(1024,Math.round(1024*h/w),(g,a,e)=>{g.clearRect(0,0,a,e);g.font=`900 ${e*.86}px "IBM Plex Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,a/2,e*.54,a*.98);})),transparent:true}));m.position.set(b.x,y,z);m.rotation.y=rot;mapG.add(m);b.deco=m;}
function school(){const r=rng(1973);air([[0,'#4f86b4'],[.42,'#a9c6d6'],[.5,'#c4d3da'],[1,'#c4d3da']],0xc4d3da,1500,6200,0xdcecff,0x7d8a66,1.7,0xfff0d6,2.9,1.1);
 Object.assign(MP,{name:'학교',dust:0xd5d0c3,smoke:0x55524e,fire:.15,ruin:.5,word:'건물',bit:[0xb8b4aa,0x98948b,0xb5694c,0x8c8a86,0xd4d1c8]});types0();
 const fins=(g,w,h,a,b)=>{for(let j=0;j<4;j++){g.fillStyle='#f4f5f1';g.fillRect(0,j*b+b*.72,w,b*.28);g.fillStyle='#dfe5e2';g.fillRect(0,j*b+b*.7,w,b*.03);}const C=['#2f8f5b','#f0c132','#3f7fae'];for(let i=0;i<4;i++){g.fillStyle=C[i%3];g.fillRect(i*a*2+a*1.88,(i%2)*b,a*.16,b*3);}};
 type('ds',wall({...facade(8,4,32,48,'#f1f3ef',['#48707c','#527c88','#3f6470'],{l:.04,w:.92,t:.14,h:.5,seed:4,ex:fins}),cw:9,fh:11,roof:0x9fcdb8}));
 type('ds2',wall({...facade(6,4,32,48,'#e7e4dc',['#5a7480','#4b6470'],{l:.1,w:.78,t:.2,h:.5,seed:6}),cw:9,fh:11,roof:0x67b98c}));
 const br=g=>{g.fillStyle='rgba(243,236,226,.85)';for(let j=0;j<4;j++)g.fillRect(0,j*48+40,400,3);};
 type('brick',wall({...facade(6,4,32,48,'#b5694c',['#4d6270','#5a7280','#e9e4da'],{l:.12,w:.74,t:.22,h:.44,seed:8,ex:br}),cw:9,fh:11,roof:0x4f9f5b}));
 type('arch',wall({map:cvs(256,128,g=>{g.fillStyle='#b5694c';g.fillRect(0,0,256,128);g.fillStyle='#f0e9dd';g.fillRect(0,118,256,4);for(let i=0;i<4;i++){const x=i*64+32;for(const[c,e]of[['#f0e9dd',22],['#3f5563',18]]){g.fillStyle=c;g.beginPath();g.arc(x,46,e,PI,0);g.lineTo(x+e,108);g.lineTo(x-e,108);g.fill();}g.strokeStyle='#f0e9dd';g.lineWidth=2.5;g.beginPath();g.moveTo(x,28);g.lineTo(x,108);g.moveTo(x-18,62);g.lineTo(x+18,62);g.moveTo(x-18,84);g.lineTo(x+18,84);g.stroke();}}),cw:15,fh:30,C:4,R:1,roof:0xdedbd0}));
 type('pillar',wall({map:cvs(256,128,g=>{g.fillStyle='#26282a';g.fillRect(0,0,256,128);for(let i=0;i<4;i++){g.fillStyle='#e8e6e0';g.fillRect(i*64+22,0,20,128);g.fillStyle='#c4c2bc';g.fillRect(i*64+37,0,5,128);}}),cw:15,fh:30,C:4,R:1,roof:0xb5694c}));
 type('apt',wall({...facade(6,6,20,20,'#efe9dd',['#6d808c','#7a8c96','#5d707c'],{l:.1,w:.8,t:.2,h:.52,seed:15}),cw:6,fh:4,roof:0xb9b6ab}));
 type('house',wall({...facade(6,4,20,20,'#eee6d8',['#66727a','#59646c'],{l:.24,w:.5,t:.3,h:.42,seed:18}),cw:6,fh:5,roof:0x5f8f6a}));
 type('house2',wall({...facade(6,4,20,20,'#c98a6a',['#5a5f64','#66727a'],{l:.24,w:.5,t:.3,h:.42,seed:19}),cw:6,fh:5,roof:0x4e7f9a}));
 type('solar',wall({map:cvs(64,64,g=>{g.fillStyle='#cfd4d6';g.fillRect(0,0,64,64);}),cw:20,fh:20,C:1,R:1,roof:0x2f3f52}));
 flat(new THREE.CircleGeometry(8000,64),0x86986b,-3);flat(new THREE.CircleGeometry(FR+120,96),0x93a075,0);
 // 대신고: 인조잔디 운동장이 (0,0), 본관은 뒤쪽
 rect(0,-60,760,560,0xbdb6a6,.3);
 const fld=cvs(1024,680,(g,w,h)=>{g.fillStyle='#b5473a';g.fillRect(0,0,w,h);g.strokeStyle='#f3e8e0';g.lineWidth=3;for(let i=1;i<4;i++)g.strokeRect(i*16,i*16,w-i*32,h-i*32);for(let i=0;i<12;i++){g.fillStyle=i%2?'#4f9a4e':'#5aa657';g.fillRect(72+i*73.4,72,74,h-144);}g.lineWidth=5;g.strokeStyle='#f7f7f0';g.strokeRect(88,88,w-176,h-176);g.beginPath();g.moveTo(w/2,88);g.lineTo(w/2,h-88);g.stroke();g.beginPath();g.arc(w/2,h/2,70,0,7);g.stroke();for(const s of[0,1]){const x=s?w-88-130:88;g.strokeRect(x,h/2-140,130,280);g.strokeRect(s?w-88-52:88,h/2-66,52,132);}});
 rect(0,0,330,220,new THREE.MeshStandardMaterial({map:texOf(fld),roughness:1}),.9);
 const court=(b1,b2,n)=>cvs(512,256,(g,w,h)=>{g.fillStyle=b1;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){const a=w/n;g.fillStyle=b2;g.fillRect(i*a+12,14,a-24,h-28);g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(i*a+20,22,a-40,h-44);g.beginPath();g.moveTo(i*a+20,h/2);g.lineTo(i*a+a-20,h/2);g.stroke();g.beginPath();g.arc(i*a+a/2,h/2,26,0,7);g.stroke();}});
 rect(-262,-10,170,190,new THREE.MeshStandardMaterial({map:texOf(court('#7fc7a0','#8fd3b0',2)),roughness:1}),.8);rect(110,152,190,70,new THREE.MeshStandardMaterial({map:texOf(court('#5fae83','#3a8fd0',3)),roughness:1}),.8);rect(262,60,150,110,new THREE.MeshStandardMaterial({map:texOf(court('#5fae83','#3f7fd6',2)),roughness:1}),.8);rect(262,-60,150,110,0x5f6266,.7);
 let main=null;for(let i=0;i<7;i++){const b=addB('ds',-186+i*62,-200,60,40,i===3?56:46,0,0xffffff,{sh:23});if(i===3)main=b;}label(main,'대전대신고등학교',150,17,68,-179.5,'#0f5c3d');
 for(let i=0;i<3;i++)addB('ds',-262-i*52,-214-i*9,50,38,36,.17,0xf6f8f4,{sh:18});for(let i=0;i<4;i++)addB('ds2',40+i*56,-300,54,38,i===1?66:54,0,0xffffff);addB('ds2',-40,-268,70,60,30,0,0xf4f7f2);addB('ds2',-60,-470,96,46,112,0,0xe6cdb4);
 for(const[x,h]of[[380,1],[436,1],[380,0],[436,0]])addB('brick',x,h?-250:-196,54,52,52,0,0xf4d9c4);
 for(const s of[1,-1])for(let i=0;i<3;i++)addB('solar',s*(44+i*50),-134,48,16,8,0,0xffffff);
 for(let i=0;i<46;i++)addP('car',200+(i%12)*11,-104+(i/12|0)*22,3,0,6,5,11,CAR[r()*6|0]);
 for(let x=-340;x<350;x+=17){addP('pine',x,118+(Math.abs(x-110)<100?76:0),12,0,13,26,13,TREE[r()*4|0]);if(Math.abs(x)>24)addP('tree',x,-158,6,r()*6,10,12,10,TREE[r()*4|0]);}
 // 뒷산 숲
 for(let i=0;i<(LW()?700:1300);i++){const a=(r()-.5)*2.5+PI,R=430+Math.sqrt(r())*760,x=Math.sin(a)*R,z=Math.cos(a)*R-40;if(z>-380&&Math.abs(x)<520||Math.hypot(x+60,z+470)<90)continue;const s=.8+r()*.9;addP(i%3?'tree':'pine',x,z,10*s,r()*6,24*s,(i%3?24:36)*s,24*s,TREE[r()*4|0]);}
 // 대성고: 상대 뒤쪽. 기둥과 아치창이 있는 강당 + 붉은 벽돌 교사
 const Z0=830;rect(20,Z0-60,700,430,0x84878a,.3);rect(-240,Z0-210,300,150,0xcdb489,.6);
 let hall=null;for(let i=0;i<4;i++){const x=-10-i*46;addB('pillar',x,Z0,45,84,30,0,0xffffff,{sh:30});const b=BL[BL.length-1],T=TY.arch,T2=TY.brick;b.seg.push({T,i:T.L.length});T.L.push([x,46,Z0,0,45,32,84,0xffffff]);b.seg.push({T:T2,i:T2.L.length});T2.L.push([x,69,Z0,0,45,14,84,0xffffff]);b.n=3;b.h=b.top=76;b.sh=25.4;if(i===1)hall=b;}
 addB('glass_',36,Z0-4,40,92,92,0,0xffffff);for(let i=0;i<4;i++)addB('brick',84+i*54,Z0+8,53,56,58,0,0xffffff);addB('glass_',302,Z0+8,28,60,66,0,0xffffff);for(let i=0;i<5;i++)addB('brick',i*58-10,Z0+150,57,46,56,0,0xffe9da);for(const z of[60,106])addB('brick',-10,Z0+z+6,46,44,56,0,0xffe9da);
 label(BL.find(b=>b.x===138&&b.z===Z0+8),'대전대성고등학교',150,17,68,Z0-22,'#1c6fc0',PI);
 for(let i=0;i<44;i++)addP('car',-150+(i%11)*13+(i%11>5?150:0),Z0-110-(i/11|0)*24,3,0,6,5,11,CAR[r()*6|0]);for(let x=-320;x<370;x+=18)addP('tree',x,Z0-292,8,r()*6,15,18,15,TREE[r()*4|0]);
 // 동네
 const X=grid(16,128,16,30,3,r),Zg=grid(14,120,16,30,3,r),pl=[],HC=[0xffffff,0xf0e2cf,0xe3d6c8,0xd8dcd8];const inC=(x,z,m)=>(Math.abs(x)<500+m&&z>-1250&&z<250+m)||(Math.abs(x-10)<380+m&&z>Z0-300-m&&z<Z0+230+m)||Math.hypot(x,z+500)<700||(Math.abs(x)<80+m&&z>0&&z<Z0);
 rect(0,FR/2+100,64,FR-200,0x5a5d61,.45);for(const s of[1,-1])rect(s*(500+850),200,1700,34,0x5a5d61,.4);rect(0,275,1100,44,0x5a5d61,.5);rect(0,480,1100,40,0x5a5d61,.5);
 for(const[x,w]of X)for(const[z,d]of Zg){const R=Math.hypot(x,z);if(R>FR+60||inC(x,z,w*.5))continue;const u=Math.sin(x*.0021+1)*Math.cos(z*.0024)+(r()-.5)*.5;
  if(u<-.35){for(let i=0;i<9;i++){const s=.8+r()*.8;addP(r()<.6?'tree':'pine',x+(r()-.5)*w,z+(r()-.5)*d,9*s,r()*6,20*s,24*s,20*s,TREE[r()*4|0]);}continue;}
  pl.push([x,.5,z,0,w,1,d,u>.35?0xb9bda6:0xc2bcae]);
  if(u>.35){for(const s of[1,-1])addB('apt',x,z+s*d*.25,w*.78,19,52+r()*34,0,HC[r()*4|0],{cap:5});for(let i=0;i<4;i++)addP('tree',x+(r()-.5)*w*.8,z,6,0,11,13,11,TREE[r()*4|0]);}
  else for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(r()>.14)addB(r()<.62?'house':'house2',x+(i-1)*w*.32,z+(j-1)*d*.32,w*.2+r()*9,d*.19+r()*9,11+r()*13,0,HC[r()*4|0]);}
 many(box1,mat(0xffffff),pl);
 for(let i=0;i<(LOW?500:1100);i++){const a=r()*2*PI,R=FR+160+Math.pow(r(),1.4)*2400;addB('apt',Math.sin(a)*R,Math.cos(a)*R,34+r()*36,15,42+r()*34,Math.round(r()*4)*PI/4,HC[r()*4|0],{fix:1});}
 {const T=[];for(let i=0;i<(LOW?500:1100);i++){const a=r()*2*PI,R=FR+90+r()*2300,s=1+r();T.push([Math.sin(a)*R,8*s-2,Math.cos(a)*R,0,14*s,20*s,14*s,TREE[i%4]]);}many(coneG,mat(0xffffff),T);}
 mts(4500,[0x7c9a86,0x86a392,0x6f8f7d],200,330,r);mkFire(LOW?4:8);}
const MAPS={city,hell,school};
function setMap(id){if(id===mapId)return;mapId=id;mapG.traverse(o=>{if(o.geometry&&o.geometry!==box1&&o.geometry!==hex1&&o.geometry!==treeG&&o.geometry!==moundG&&o.geometry!==coneG)o.geometry.dispose();if(o.dispose&&o.isInstancedMesh)o.dispose();if(o.material&&o!==mapG){for(const k of['map','emissiveMap'])if(o.material[k]&&o.material[k]!==pufT&&o.material[k]!==fireT)o.material[k].dispose();o.material.dispose();}});mapG.clear();
 MP={};TY={};BL=[];DY=[];BO=[];MO=[];HM.fill(0);mi=0;FI=[];heli=[];lakes=[];GH=new Map();PH=new Map();
 if(id==='school')type('glass_',wall({...facade(6,6,20,20,'#33424c',['#4d6b7c','#5a7a8a','#405a69'],{l:.05,t:.08,w:.9,h:.8,seed:3}),cw:8,fh:7,rough:.35,metal:.3,roof:0xb5694c}));
 MAPS[id]();BL=BL.filter(b=>{if(!b.gone)return true;for(const g of b.seg){const l=g.T.L[g.i];l[4]=l[5]=l[6]=.001;l[1]=-50;}return false;});finish();S.broken=0;envFor(id);}
/* 먼지 */
const pufT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(.5,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const PF=[];for(let i=0;i<(LOW?110:170);i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:pufT,transparent:true,depthWrite:false}));s.visible=false;sc.add(s);PF.push({s,t:1,l:1,v:new THREE.Vector3(),r:1,o:1});}let pi=0;
const puff=(x,y,z,n,r,sp,c=0xcdbb98,l=1.4,o=.6)=>{if(c===0xcdbb98||c===0xd5d0c3)c=MP.dust;for(let i=0;i<n;i++){const p=PF[pi=(pi+1)%PF.length],a=Math.random()*2*PI;p.s.position.set(x+Math.cos(a)*r*.4,y,z+Math.sin(a)*r*.4);p.v.set(Math.cos(a)*sp,sp*(.25+Math.random()*.4),Math.sin(a)*sp);p.t=0;p.l=l*(.7+Math.random()*.6);p.r=r;p.o=o;p.s.material.color.set(c);}};
