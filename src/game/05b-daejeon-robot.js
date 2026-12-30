/* ═════ 대전고 로봇 ═════ 블렌더에서 만든 모델을 관절 단위로 나눠 붙인다 */
const DJU=29;/* 모델 한 칸 = m. 머리끝이 145m */
const djG=new THREE.Group(),djB=new THREE.Group(),djS=new THREE.Group();djG.add(djB);djB.add(djS);djS.scale.setScalar(DJU);sc.add(djG);djG.visible=false;
const DJ={name:'대전고',root:djG,body:djB,tor:null,head:null,hatch:null,hole:null,u:DJU,eye:[0,117,15],cy:86,py:-84,kn:108,hip:3.05*DJU,seg:{a:.92*DJU,b:1.68*DJU,dz:-.02},foot:{h:.45*DJU,hz:-.32*DJU,tz:.58*DJU},wingK:0,
 J:{th:[],kn:[],ft:[],ua:[],fa:[],hd:[],pad:[],can:[],wing:[]},
 leg(i,H,Q,ank,ab=0){const J=this.J,a=ab-(i?-1:1)*4.5*D;J.th[i].rotation.set(-H*D,0,a);J.kn[i].rotation.x=Q*D;J.ft[i].rotation.set(ank*D,0,-a);},
 low:(H,Q)=>3.05-.92*Math.cos(H*D)-Math.max(1.68*Math.cos((H-Q)*D)+.45,.4),
 arm(i,rx,ry,rz,el,tw){const J=this.J,g=i?-1:1,f=J.fa[i];f.rotation.order='YXZ';if(tw!==undefined)f.rotation.y=tw*g*D;J.ua[i].rotation.set(rx*D,ry*g*D,(rz-1)*g*D);f.rotation.x=Math.max(el,-112)*D;J.pad[i].rotation.set(cl(rx,-110,50)*.2*D,0,cl(rz,-10,90)*.45*g*D);},
 fist(i,v){return this.J.hd[i].localToWorld(v.set(0,-.17,.03));},
 extra(q){this.head.rotation.set((q.kn||0)*.3+R0(this)[0],R0(this)[1],0);const k=this.wingK;for(let i=0;i<2;i++){const s=i?-1:1,w=this.J.wing[i];w.rotation.set(0,s*(-.35*k+Math.sin(time*1.4)*.02),s*(.3*k+(q.fly||0)*.2));w.scale.setScalar(1+.3*k);}}};
/* 방패와 조종석 문에 쓰는 가슴 문양 */
const DJ_MARK=['금색 은행잎','로고 흰 바탕','로고 파랑'];
function djBuild(g){const r=g.scene;r.updateMatrixWorld(true);const N_={};r.traverse(o=>{const n=o.userData.name;if(n&&!N_[n])N_[n]=o;});
 const base=new THREE.Group(),W_=new Map([[base,new THREE.Vector3()]]),wp=n=>N_[n].getWorldPosition(new THREE.Vector3());
 const joint=(p,at)=>{const j=new THREE.Group();j.position.copy(at).sub(W_.get(p));p.add(j);W_.set(j,at.clone());return j;};
 const hips=joint(base,wp('골반')),tor=joint(base,wp('몸통')),head=joint(tor,wp('머리')),back=joint(tor,wp('백팩')),J=DJ.J,LS=['왼쪽','오른쪽'],bent=[];
 for(let i=0;i<2;i++){const s=LS[i];J.th[i]=joint(base,wp('허벅지 '+s));J.kn[i]=joint(J.th[i],wp('종아리 '+s));J.ft[i]=joint(J.kn[i],wp('발 '+s));J.pad[i]=joint(tor,wp('어깨 장갑 '+s));J.wing[i]=joint(back,wp('은행잎 날개 '+s));
  J.ua[i]=joint(tor,wp('위팔 '+s));J.fa[i]=joint(J.ua[i],wp('아래팔 '+s));J.hd[i]=joint(J.fa[i],wp('주먹 '+s));bent.push(i);}
 /* 포 번호(뒤에서 볼 때 시계 방향): ① 위 왼쪽 ② 위 오른쪽 ③ 아래 오른쪽 ④ 아래 왼쪽 */
 const CAN=['위 왼쪽','위 오른쪽','아래 오른쪽','아래 왼쪽'];CAN.forEach((n,i)=>J.can[i]=joint(back,wp('레이저 포 '+n)));
 /* 자식 부품부터 떼어 가야 부모에는 자기 모양만 남는다 */
 const move=(n,j)=>{const o=N_[n];j.attach(o);return o;};
 for(let i=0;i<2;i++){const s=LS[i];move('주먹 '+s,J.hd[i]);move('아래팔 '+s,J.fa[i]);move('위팔 '+s,J.ua[i]);move('발 '+s,J.ft[i]);move('종아리 '+s,J.kn[i]);move('허벅지 '+s,J.th[i]);move('허리 옆 장식 '+s,hips);move('어깨 장갑 '+s,J.pad[i]);move('은행잎 날개 '+s,J.wing[i]);}
 CAN.forEach((n,i)=>move('레이저 포 '+n,J.can[i]));move('머리',head);move('백팩',back);const body=move('몸통',tor);move('골반',hips);
 /* 팔은 원래 벌어진 각도가 커서 조금 모아 둔다 */
 for(const i of bent){const s=i?1:-1,fold=(j,a,kid)=>{const w=new THREE.Group();w.rotation.z=a*D;for(const c of [...j.children])if(c!==kid)w.add(c);j.add(w);if(kid)kid.position.applyAxisAngle(new THREE.Vector3(0,0,1),a*D);};fold(J.ua[i],s*7,J.fa[i]);fold(J.fa[i],s*17,J.hd[i]);fold(J.hd[i],s*17);}
 /* 가슴 문양은 위쪽을 축으로 들리는 문이 된다 */
 base.updateMatrixWorld(true);const hatch=joint(tor,W_.get(tor).clone().add(new THREE.Vector3(0,.67,.24))),marks=[];body.traverse(o=>{if(o.isMesh&&DJ_MARK.includes(o.material.name))marks.push(o);});for(const m of marks)hatch.attach(m);
 const hole=new THREE.Mesh(new THREE.CircleGeometry(1,32),new THREE.MeshBasicMaterial({color:0x0c1a26}));hole.add(new THREE.Mesh(new THREE.RingGeometry(.86,1.12,40),new THREE.MeshBasicMaterial({color:0xd9a520})),new THREE.Mesh(new THREE.RingGeometry(.62,.68,40),new THREE.MeshBasicMaterial({color:0x59d6ff})));hole.children.forEach((c,i)=>c.position.z=.02+i*.01);hole.scale.set(.13,.1,1);hole.position.set(0,.56,.352);hole.visible=false;tor.add(hole);
 base.updateMatrixWorld(true);
 /* 포구: 하늘색 렌즈에서 가장 먼 곳 */
 for(const c of J.can){const p=W_.get(c),v=new THREE.Vector3(),L=[];c.traverse(o=>{if(!o.isMesh||o.material.name!=='하늘색 빛')return;const a=o.geometry.attributes.position;for(let k=0;k<a.count;k++)L.push(v.fromBufferAttribute(a,k).applyMatrix4(o.matrixWorld).sub(p).clone());});
  const far=Math.max(...L.map(q=>q.length())),m=new THREE.Vector3(),F=L.filter(q=>q.length()>far-.2);for(const q of F)m.add(q);c.userData.m=m.divideScalar(F.length||1);c.userData.p=c.position.clone();}
 const seen=new Set();base.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;const m=o.material;if(seen.has(m)||m.isMeshBasicMaterial)return;seen.add(m);if(m.name==='흰 갑옷')m.color.multiplyScalar(.86);m.envMap=envT;m.envMapIntensity=.85;GM.set('dj'+m.uuid,m);});
 for(const c of [...base.children])djS.add(c);
 Object.assign(DJ,{tor,head,hatch,hole,marks});seat(DJ);}
/* build.mjs 의 packModel 로 줄인 모델을 원래 GLB 모양으로 되돌린다 */
function unpackModel(u){const hl=new DataView(u.buffer).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(u.subarray(4,4+hl))),js=new TextEncoder().encode(JSON.stringify(H.j)),jl=js.length+3&~3,bl=H.len+3&~3;
 const out=new Uint8Array(28+jl+bl),V=new DataView(out.buffer),base=28+jl;[0x46546c67,2,out.length,jl,0x4e4f534a].forEach((x,i)=>V.setUint32(i*4,x,true));out.fill(32,20,20+jl);out.set(js,20);V.setUint32(20+jl,bl,true);V.setUint32(24+jl,0x004e4942,true);
 let p=4+hl;for(const e of H.acc){const{k,n,size,stride}=e,at=base+e.at;
  if(k==='p'){const m=n*3;for(let q=0;q<3;q++){let x=0;const lo=e.lo[q],r=(e.hi[q]-lo)/65535;for(let i=0;i<n;i++){const t=q*n+i;x=x+(u[p+t]|u[p+m+t]<<8)&65535;V.setFloat32(at+i*stride+q*4,lo+x*r,true);}}p+=m*2;}
  else if(k==='n'){for(let i=0;i<n;i++){const a=u[p+i]<<24>>24,b=u[p+n+i]<<24>>24,c=u[p+2*n+i]<<24>>24,l=Math.hypot(a,b,c)||1,o=at+i*stride;V.setFloat32(o,a/l,true);V.setFloat32(o+4,b/l,true);V.setFloat32(o+8,c/l,true);}p+=n*3;}
  else if(k==='i'){let x=0;for(let i=0;i<n;i++){x=x+(u[p+i]|u[p+n+i]<<8)&65535;V.setUint16(at+i*stride,x,true);}p+=n*2;}
  else{for(let i=0;i<n;i++)out.set(u.subarray(p+i*size,p+(i+1)*size),at+i*stride);p+=n*size;}}
 return out;}
async function djLoad(){const s=atob(self.DJG),z=new Uint8Array(s.length);for(let i=0;i<s.length;i++)z[i]=s.charCodeAt(i);self.DJG='';
 const u=unpackModel(new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()));
 return new Promise((res,rej)=>{new GLTFLoader().parse(u.buffer,'',g=>{try{djBuild(g);res();}catch(e){rej(e);}},rej);});}
/* 가슴 문 열기 */
function djHatch(k){if(!DJ.hatch)return;DJ.hatch.rotation.x=-1.9*k;DJ.hole.visible=k>.02;}
/* 가슴 문양만 따로 모은 것. 가운데가 원점, 크기는 모델 한 칸 단위 */
function djEmblem(mats){const g=new THREE.Group(),b=new THREE.Box3();for(const m of DJ.marks){m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix));}const c=b.getCenter(new THREE.Vector3());
 for(const m of DJ.marks){const mt=m.material.clone();if(mats)mats.push(mt);const o=new THREE.Mesh(m.geometry,mt);o.applyMatrix4(m.matrix);o.position.sub(c);o.castShadow=true;g.add(o);}return g;}
/* 방패: 흰 둥근 판에 학교 문양 */
function djShield(){const g=new THREE.Group(),ms=[],inner=new THREE.Group(),mt=(c,me,r)=>{const m=new THREE.MeshStandardMaterial({color:c,metalness:me,roughness:r});ms.push(m);return m;};
 const e=djEmblem(ms);e.position.z=.02;inner.add(e);const disc=new THREE.Mesh(new THREE.CylinderGeometry(.205,.205,.02,48),mt(0xeef0ea,.1,.5));disc.rotation.x=PI/2;disc.position.z=-.055;const rim=new THREE.Mesh(new THREE.TorusGeometry(.205,.016,10,56),mt(0xd9a520,.55,.35));rim.position.z=-.052;disc.castShadow=true;inner.add(disc,rim);
 inner.scale.setScalar(285);g.add(inner);g.userData.k=1;g.visible=false;sc.add(g);DJ.shield=g;DJ.shm=ms;}
/* 대결 화면 그림과 조종석 표식은 모델을 한 번 찍어서 쓴다 */
function djSnap(obj,w,h,pos,look,fov,bg){const q=new THREE.Scene(),c=new THREE.PerspectiveCamera(fov,w/h,1,4000),par=obj.parent,v=obj.visible,l=new THREE.DirectionalLight(0xffffff,2.2);if(bg!==null)q.background=new THREE.Color(bg);l.position.set(-200,300,400);q.add(l,new THREE.HemisphereLight(0xffffff,0x555066,1.6));obj.visible=true;q.add(obj);c.position.set(...pos);c.lookAt(...look);
 const pr=ren.getPixelRatio();ren.setPixelRatio(1);ren.setSize(w,h,false);ren.clear();ren.render(q,c);const u=cv.toDataURL('image/png');obj.visible=v;if(par)par.add(obj);else q.remove(obj);ren.setPixelRatio(pr);return u;}
function djArt(){self.VPD=djSnap(djG,600,900,[150,95,400],[0,84,0],28,0x2b2410);
 const e=djEmblem();e.scale.setScalar(300);new THREE.TextureLoader().load(djSnap(e,256,256,[0,0,190],[0,0,0],34,0xeef0ea),t=>{t.colorSpace=THREE.SRGBColorSpace;markT.D=t;if(S.rb===DJ){CM.mark.map=t;CM.mark.needsUpdate=true;}});size();}
