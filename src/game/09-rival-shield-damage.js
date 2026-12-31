/* ───── 대련 상대 ───── */
S.rb=A;E.rb=B;X3.rb=CN;X4.rb=DJ;
/* ───── 블렌더에서 모서리를 깎은 부품과 광택 재질 ───── */
const GV={W:[.35,.2],V:[.35,.2],SL:[.35,.2],RD:[.7,.22],RX:[.7,.22],Y:[.75,.22],K:[.3,.22],KL:[.3,.22],GN:[.5,.3],CORE:[.5,.3],G:[1,.27],GD:[1,.27],BR:[.1,.34],GL:[.3,.05],
 white:[.3,.2],face:[.25,.22],dark_green:[.6,.27],teal:[.6,.27],green:[.6,.27],brown:[.6,.3],groove:[.6,.3],yellow:[.7,.24],joint:[1,.26],gray:[1,.26],eye_socket:[.3,.25],vent_light:[.3,.25],window_glass:[.3,.05]};
const GM=new Map();let envT=null;
function glossMat(m,v,flat){const k=m.uuid+(flat?'f':'');if(GM.has(k))return GM.get(k);const p=new THREE.MeshPhysicalMaterial();THREE.MeshStandardMaterial.prototype.copy.call(p,m);p.defines={STANDARD:'',PHYSICAL:''};p.color.multiplyScalar(m.name==='W'||m.name==='white'||m.name==='face'||m.name==='SL'?.84:.94);p.metalness=v[0];p.roughness=v[1];p.clearcoat=1;p.clearcoatRoughness=.05;p.flatShading=!!flat;p.envMap=envT;p.envMapIntensity=GE;GM.set(k,p);return p;}
const GE=.92;
/* 비칠 풍경: 맵 하늘 + 블렌더 때처럼 세운 밝은 판 */
const pmr=new THREE.PMREMGenerator(ren);let envR=null;
function envFor(id){const q=new THREE.Scene(),mb=(c,k=1)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide,toneMapped:false}),dome=new THREE.Mesh(new THREE.SphereGeometry(50,24,16),new THREE.MeshBasicMaterial({map:skyT,color:0x6e6e6e,side:THREE.BackSide,toneMapped:false}));q.add(dome);
 const C={city:[0x6b655e,0xfff1dc,0xffc98a],hell:[0x5a1a0c,0xffc9a0,0xff6a2c],school:[0x8c957a,0xffffff,0xfff0d6]}[id]||[0x888888,0xffffff,0xffffff];const fl=new THREE.Mesh(new THREE.CircleGeometry(49,24),mb(C[0],.35));fl.rotation.x=-PI/2;fl.position.y=-5;q.add(fl);
 const pn=(x,y,z,w,h,c,k)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mb(c,k));o.position.set(x,y,z);o.lookAt(0,2,0);q.add(o);};for(const[a,w,k,c]of[[-38,2.6,16,1],[-20,.8,12,1],[34,2,14,1],[78,1.4,9,2],[112,3,8,1],[158,2,14,2],[-150,2.4,12,1],[-96,1.6,10,2]])pn(Math.sin(a*D)*30,11,Math.cos(a*D)*30,w*1.7,26,C[c],k*.62);pn(0,34,8,20,3.5,C[1],3.2);pn(0,34,-14,20,2,C[1],3);
 const t=pmr.fromScene(q,.015,.1,100);if(envR)envR.dispose();envR=t;envT=t.texture;q.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});for(const m of GM.values()){m.envMap=envT;m.needsUpdate=true;}}
async function gloss(){let hd=null,buf=null;try{const b=atob(self.GLS),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);self.GLS='';buf=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const n=new DataView(buf).getUint32(0,true);hd=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));buf=buf.slice(4+n);}catch(e){hd=null;}
 let bad=0,ok=0;for(const[k,R]of[['A',A],['B',B]]){const L=[];R.root.traverse(o=>{if(o.isMesh)L.push(o);});const H={};if(hd)for(const h of hd)if(h.k===k&&k!=='A'/* 새 대신고 모델과는 안 맞는다 */)H[h.id]=h;
  L.forEach((o,i)=>{const m=o.material,v=!Array.isArray(m)&&GV[m.name];if(!v)return;const h=H[i];if(h&&h.src===o.geometry.attributes.position.count*3){const g=new THREE.BufferGeometry(),q=new Uint16Array(buf,h.p,h.n*3),p=new Float32Array(h.n*3);for(let j=0;j<p.length;j++)p[j]=h.lo[j%3]+q[j]/65535*h.sz[j%3];g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(buf,h.m,h.n*3),3,true));if(h.u!==undefined)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(buf,h.u,h.n*2),2));g.setIndex(new THREE.BufferAttribute(new(h.big?Uint32Array:Uint16Array)(buf,h.i,h.t),1));o.geometry=g;o.material=glossMat(m,v,false);ok++;}else{o.material=glossMat(m,v,m.flatShading);bad++;}});}
 for(const k in RV.glow){const e=RV.emb.userData.m[k];if(e)RV.glow[k]=e.material;}
 self.glossN=[ok,bad];}
/* ───── 체력·피해량·방패 ───── */
const RBK={A,B,C:CN,D:DJ},RKEY=R=>R===A?'A':R===B?'B':R===CN?'C':'D';
let HPM=500;const PD={대신고:12,대성고:15,충남고:8,대전고:10},SD={오량:80,정시:70,모의:75},MISS=.3,SHN=4,SHC=7,LCT=20,lct=o=>o.rb===B?15:LCT;/* 필살기 충전 초. 대성고 정시만 15 */
const fresh=(o,x,z,h)=>Object.assign(o,{x,z,h,y:0,vy:0,sp:0,v:0,turn:0,amp:0,hp:HPM,st:0,down:0,kx:0,kz:0,kn:0,tx:0,fl:0,pk:3,pt:9,pq:0,hitP:0,rd:0,og:0,ogt:0,lc:0,rc:0,rkc:0,rkt:9,rkq:0,plc:0,whc:0,wt:9,whh:0,pull:null,pl:0,sh:0,shn:SHN,shc:0,shOn:false,back:0,crouch:0,att:1,burst:0,cd:1.5,shT:0,ds:0,dc:0,dh:0,spT:1,lk:0,lkc:0,rt:0,seen:0,up:0,hk:0,lw:0,lt2:9,rq:0,aw:0,awu:0,atk:null,web:null,acd:0,combo:0,fc:0,fire:false,wantFire:false,nfire:false,aimP:null,gp:null,bul:0,wasDown:0,jmp:0,jk:false,swc:0,lzt:0});
const foe=o=>o===S?E:S;
/* 방패: 학교 마크 모양 그대로. 앞면이 +z */
const SHA={"p":[[-15.2,167.0],[-16.2,166.0],[-16.8,150.8],[-18.0,148.0],[-21.8,145.0],[-56.0,142.0],[-88.8,135.2],[-112.8,127.2],[-128.5,120.5],[-137.0,115.5],[-137.2,83.8],[-133.0,77.8],[-133.2,74.2],[-137.0,67.8],[-137.0,28.2],[-132.8,-5.8],[-124.8,-36.5],[-114.0,-62.8],[-99.2,-88.5],[-79.8,-113.2],[-67.8,-125.2],[-53.2,-137.5],[-38.5,-148.0],[-21.0,-158.2],[-8.2,-164.5],[1.2,-167.2],[22.0,-158.0],[39.5,-147.8],[67.0,-126.5],[80.2,-113.5],[93.5,-97.8],[105.8,-79.8],[116.5,-59.5],[127.2,-31.8],[135.5,4.2],[138.2,31.5],[138.0,69.0],[134.8,73.0],[134.0,77.8],[135.2,80.8],[138.5,83.8],[138.5,114.5],[131.8,119.2],[117.2,125.8],[88.8,135.5],[57.2,142.0],[22.5,145.0],[17.8,150.0],[17.2,166.0],[16.2,167.0]],"g":[{"o":[[-19.2,-61.0],[-19.2,-77.2],[-18.0,-78.5],[19.2,-78.5],[20.2,-77.5],[20.2,-60.8],[19.0,-59.5],[-17.8,-59.5]],"h":[[[-8.8,-67.2],[-7.0,-65.5],[8.2,-65.5],[9.8,-67.0],[9.8,-70.8],[7.8,-72.5],[-6.8,-72.5],[-8.8,-70.8]]]},{"o":[[-37.8,-3.2],[-38.8,-4.2],[-38.8,-10.8],[-37.8,-11.8],[-28.0,-11.8],[-26.5,-13.2],[-26.5,-43.5],[-27.8,-44.8],[-37.8,-44.8],[-38.8,-45.8],[-38.8,-84.0],[-37.8,-85.0],[-25.2,-85.0],[-24.2,-84.0],[-24.2,-55.0],[-23.0,-53.8],[24.2,-53.8],[25.2,-55.0],[25.2,-84.0],[26.2,-85.0],[38.8,-85.0],[39.8,-84.0],[39.8,-45.8],[38.8,-44.8],[28.8,-44.8],[27.5,-43.5],[27.5,-13.2],[29.0,-11.8],[38.8,-11.8],[39.8,-10.8],[39.8,-4.2],[38.8,-3.2],[11.5,-3.2],[10.0,-1.8],[10.0,1.8],[9.0,2.8],[-7.8,2.8],[-10.5,-3.2]],"h":[[[-12.0,-40.0],[-10.8,-38.8],[12.0,-38.8],[13.0,-43.5],[11.8,-44.8],[-10.8,-44.8],[-12.0,-43.5]],[[-12.0,-26.5],[-10.8,-25.2],[11.8,-25.2],[13.0,-26.5],[13.0,-31.0],[11.8,-32.2],[-10.8,-32.2],[-12.0,-31.0]],[[-12.0,-13.2],[-10.5,-11.8],[11.8,-11.8],[13.0,-13.0],[13.0,-17.8],[12.0,-19.0],[-10.8,-19.0],[-12.0,-17.8]]]},{"o":[[-15.2,167.0],[-16.2,166.0],[-16.8,146.2],[-18.2,144.8],[-54.2,142.2],[-87.8,135.5],[-112.8,127.2],[-128.5,120.5],[-137.0,115.5],[-136.5,83.0],[-109.5,96.0],[-70.8,108.5],[-42.0,113.0],[-25.0,113.5],[-21.5,111.5],[-29.2,88.8],[-44.0,63.0],[-58.5,45.8],[-81.8,25.2],[-103.2,11.8],[-105.5,12.2],[-108.8,42.5],[-108.8,68.8],[-107.2,83.5],[-108.0,84.8],[-136.5,70.0],[-137.0,28.2],[-132.8,-5.8],[-124.8,-36.5],[-114.0,-62.8],[-99.2,-88.5],[-79.8,-113.2],[-67.8,-125.2],[-53.2,-137.5],[-38.5,-148.0],[-21.0,-158.2],[-8.2,-164.5],[1.2,-167.2],[28.2,-154.5],[54.2,-137.2],[80.2,-113.5],[99.0,-90.0],[106.5,-78.5],[116.5,-59.5],[127.2,-31.8],[134.0,-4.2],[138.0,28.0],[137.8,69.8],[109.2,84.8],[108.5,82.5],[109.8,46.2],[106.8,12.8],[105.5,11.5],[83.8,24.5],[61.8,43.5],[43.8,65.0],[29.0,91.8],[22.8,111.8],[24.8,113.2],[41.0,113.2],[71.8,108.5],[110.5,96.0],[137.8,83.0],[138.5,114.5],[131.8,119.2],[117.2,125.8],[88.8,135.5],[57.2,142.0],[19.2,144.8],[17.8,146.5],[17.2,166.0],[16.2,167.0]],"h":[[[0.2,75.5],[1.8,74.8],[10.2,58.5],[21.0,43.0],[31.2,30.8],[46.0,16.0],[67.8,-1.5],[99.0,-21.0],[94.8,-35.0],[86.5,-54.0],[76.5,-71.5],[64.5,-87.8],[53.2,-99.8],[38.8,-112.0],[19.0,-124.8],[1.2,-133.0],[-8.8,-129.5],[-30.0,-117.5],[-45.0,-106.2],[-59.8,-92.0],[-72.2,-76.5],[-82.2,-60.2],[-91.0,-41.8],[-98.0,-22.0],[-96.5,-19.0],[-86.5,-14.0],[-67.0,-1.5],[-43.8,17.2],[-28.5,32.8],[-17.8,46.0]]]}]};
function mkShield(R){if(R===CN){cnShield();return;}if(R===DJ){djShield();return;}const g=new THREE.Group(),ms=[],mt=(c,r=.55)=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:.05,transparent:false});ms.push(m);return m;};
 if(R===A){const sh=p=>{const s=new THREE.Shape(p.map(q=>new THREE.Vector2(q[0],q[1])));return s;},k=112/334,ex=(s,d,z,m,b)=>{const q=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,steps:1});q.translate(0,0,z);const o=new THREE.Mesh(q,m);o.castShadow=true;g.add(o);};
  ex(sh(SHA.p),7,-9,mt(0xf1f3ee),2);const gr=mt(0x0b5a3c,.5);for(const q of SHA.g){const s=sh(q.o);for(const h of q.h)s.holes.push(new THREE.Path(h.map(a=>new THREE.Vector2(a[0],a[1]))));ex(s,7,0,gr,1.2);}g.userData.k=k;}
 else{const m=RV.emb.userData.m;for(const[k,c]of[['Y',0xe9ab20],['GN',0x2f6d2c],['CORE',0x6a1f1b]]){const o=new THREE.Mesh(m[k].geometry,mt(c));o.position.copy(m[k].position);o.quaternion.copy(m[k].quaternion);o.scale.copy(m[k].scale);o.scale.z*=.55;o.castShadow=true;g.add(o);}
  const bk=mt(0xb98516);bk.side=THREE.DoubleSide;const PO=[[310,138],[432,138],[492,208],[552,138],[674,138],[717,195],[717,308],[691,343],[293,343],[267,308],[267,195]],pl=p=>{const e=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(p.map(([x,y])=>new THREE.Vector2(x,-y)))),bk);e.position.z=-7.5;g.add(e);};for(const q of[0,120,240])pl(RV.rot(PO,q));pl(RV.rot([[235,343],[749,343],[492,792]],0));g.userData.k=112/182;}
 g.visible=false;sc.add(g);R.shield=g;R.shm=ms;}
function cnShield(){const Z=CNH.sha,g=new THREE.Group(),ms=[],mt=(c,r)=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:.05});ms.push(m);return m;},V2=p=>p.map(a=>new THREE.Vector2(a[0],a[1])),ex=(p,h,d,z,m,b)=>{const q=new THREE.Shape(V2(p));for(const e of h)q.holes.push(new THREE.Path(V2(e)));const G=new THREE.ExtrudeGeometry(q,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,steps:1,curveSegments:4});G.translate(0,0,z);const o=new THREE.Mesh(G,m);o.castShadow=true;g.add(o);};
 ex(Z.p,[],3.4,-4,mt(0xf1f3f6,.5),1);const n=mt(0x0b3191,.42);for(const q of Z.g)ex(q.o,q.h,3,0,n,.5);g.userData.k=112/126;g.visible=false;sc.add(g);CN.shield=g;CN.shm=ms;}
const sv=new THREE.Vector3(),se=new THREE.Vector3();
function drawShield(o){const R=o.rb,g=R.shield;if(!g)return;const w=o.sh;g.visible=w>.02;if(!g.visible)return;R.fist(0,sv);const fx=Math.sin(o.h),fz=Math.cos(o.h),u=ss(0,.9,w),lx=(sv.x-o.x)*fz-(sv.z-o.z)*fx,lz=(sv.x-o.x)*fx+(sv.z-o.z)*fz,x=lx*(1-u*.72),z=lz+8+(o.bk||0)*-7,y=mix(sv.y,(o.y||0)+77,u);
 g.position.set(o.x+fx*z+fz*x,y,o.z+fz*z-fx*x);g.rotation.order='YXZ';g.rotation.set(-.1-(o.bk||0)*.1,o.h,(1-u)*-1.4);g.scale.setScalar(g.userData.k*mix(.12,1,u));
 const see=o===S&&S.view===0&&S.mode==='play'&&!S.lz;for(const m of R.shm){const op=see?.3:1;if(m.opacity!==op){m.opacity=op;m.transparent=see;m.depthWrite=!see;m.needsUpdate=true;}}}
function shieldTick(o,d,want){if(o.shc>0&&(o.shc-=d)<=0){o.shc=0;o.shn=SHN;if(o===S)say('방패를 다시 쓸 수 있어',1.4);}
 o.shOn=!!want&&!(o.aw>0&&o.rb===DJ)&&o.shc<=0&&o.y<2&&o.down<=0&&!S.lz&&!S.over&&!(o.ds>0);o.sh=damp(o.sh,o.shOn?1:0,o.shOn?17:13,d);o.bk=Math.max(0,(o.bk||0)-d*4);}
/* 대쉬: 누르자마자 달리기 자세로 튀어 나가며 앞에 있는 상대를 밀어낸다 */
const GR=150,/* 떨어지는 가속도 */TOP=155,/* 최고 고도: 어퍼컷 판정이 닿는 152m 바로 위 */UPV=230;
const DPH=Math.PI*.12,DC=6,DT=.36,DV=470;
function rush(o){if(S.mode!=='play'||S.lz||S.over||o.down>0||o.ds>0||o.aw>0&&o.rb===DJ)return false;if(o.dc>0){if(o===S)say(`대쉬까지 ${Math.ceil(o.dc)}초`,.8);return false;}
 if(o===S)NT.dn++;Object.assign(o,{ds:DT,dc:DC,dh:0,pt:9,pq:0,rd:0,shOn:false,shT:0,burst:0,kx:0,kz:0,ph:DPH});boom(o===S?.4:.28,64,.45,1500);S.shake=Math.max(S.shake,o===S?.22:.1);for(const g of[1,-1])puff(o.x+Math.cos(o.h)*16*g,5,o.z-Math.sin(o.h)*16*g,3,20,34,0xcdbb98,.7,.6);return true;}
function dashTick(o,d){o.dc=Math.max(0,(o.dc||0)-d);if(!(o.ds>0))return 0;o.ds-=d;const T=foe(o),v=DV*(o.ds>.1?1:mix(.35,1,Math.max(0,o.ds)/.1)),fx=Math.sin(o.h),fz=Math.cos(o.h),dx=T.x-o.x,dz=T.z-o.z,al=dx*fx+dz*fz,la=dx*fz-dz*fx,g=74+v*d;o.amp=damp(o.amp,1,48,d);
 if(T.down<=0&&al>0&&al<g&&Math.abs(la)<58&&Math.abs((T.y||0)-(o.y||0))<90){T.x+=fx*(g-al);T.z+=fz*(g-al);T.kx=fx*190;T.kz=fz*190;T.st=.5;T.lk=.4;T.pt=9;T.pq=0;T.burst=0;
  if(S.net&&o===S)T.hold=.3;if(!o.dh){o.dh=1;if(S.net&&o===S)nev('p',r2(fx),r2(fz));puff(o.x+fx*46,92,o.z+fz*46,7,18,34,0xffffff,.5,.85);boom(.55,56,.6,1100);S.shake=Math.max(S.shake,.34);say(o===S?'밀어냈어!':'밀렸어!',.8);}}
 if((o.y||0)<2)puff(o.x-fx*10,4,o.z-fz*10,1,14,22,0xcdbb98,.8,.5);return v;}
/* 주먹 진행: 누가 치든 같은 규칙 */
const hookTurn=(o,d)=>{if(o.hk>0){const a=Math.min(o.hk,4.5*d);o.hk-=a;o.h-=a;}};
function punchOf(o){if(o.atk||o.aw>0&&(o.rb===A||o.rb===DJ))return;if(o.lk>0||o.up||o.lt2<.45){o.pq=1;return;}if(o.ds>0){o.pq=1;return;}if(o.pt<PCD){if(o.pt>.25)o.pq=1;return;}if(o.shOn)return;o.pk=(o.pk+1)%4;o.pt=0;o.hitP=0;if(o===S)NT.pn++;o.rd=1.5;boom(o===S?.14:.1,[120,120,100,82][o.pk],.2,1600);}
function punchTick(o,d){o.rd=Math.max(0,o.rd-d);if(o.pt<3)o.pt+=d*psp(o);const T=foe(o);if(o.pt<PU[o.pk].t1&&o.pt>.06&&!S.lz&&(o.y||0)<2){/* 상대가 앞에 있으면 닿을 만큼 한 발 들어간다 */const x=T.x-o.x,z=T.z-o.z,n=Math.hypot(x,z);if(n>78&&n<165&&(x*Math.sin(o.h)+z*Math.cos(o.h))/n>.8&&T.down<=0){const v=Math.min(n-78,230*d);o.x+=x/n*v;o.z+=z/n*v;}}if(o.pq&&o.pt>=PCD&&!(o.ds>0)){o.pq=0;punchOf(o);}}
function hitTick(o){const p=PU[o.pk];if(!S.lz&&o.pt>p.t1-.03&&o.pt<p.t1+.17&&!o.hitP&&strike(o,foe(o)))o.hitP=1;}
function hurt(T,n){T.hp=Math.max(0,T.hp-n);if(T===S){hurtA=1;zap(n>40?.95:.72);}}
let hurtA=0;
function ko(T){if(S.net&&T===E&&!NT.okko)return;if(S.ai){S.over=1;S.ot=0;S.won=T===E;T.down=99;}else{T.down=6;S.wins++;}T.st=0;T.burst=0;boom(.5,50,.9,500);say(T===E?`한 판! ${T.rb.name} 로봇이 무릎을 꿇었어`:'체력이 다 떨어졌어',2.6);}
function charge(o){if(o.rb!==A||o.og>=OG)return;o.og++;if(o.og>=OG)o.ogt=.6;}
function landHit(P,T,x,y,z,fx,fz){const p=PU[P.pk],dx=P.x-T.x,dz=P.z-T.z,r=Math.hypot(dx,dz)||1;
  if(T.sh>.5&&(Math.sin(T.h)*dx+Math.cos(T.h)*dz)/r>.25){T.shn--;T.bk=1;T.kx=fx*16;T.kz=fz*16;puff(x,y,z,7,12,34,T.rb===A?0xbdf3d8:T.rb===B?0xffd98a:0xbcd4ff,.45,.95);boom(.42,74,.35,900);S.shake=Math.max(S.shake,.2);
   if(T.shn<=0){T.shc=SHC;T.shT=0;boom(.4,58,.6,700);say(T===S?`방패 끝! ${SHC}초 재정비`:'상대 방패를 뚫었어!',1.5);}else say(T===S?`막았어! 방패 ${T.shn}번 남음`:'상대가 방패로 막았어',.9);return true;}
  const n=PD[P.rb.name],k=p.k;hurt(T,n);T.st=.5;if(T.lkc<=0){T.lk=.28;T.lkc=1.3;}T.kx=fx*k;T.kz=fz*k;if(P.pk===2){T.kx-=fz*k*.7;T.kz+=fx*k*.7;T.hk=.5;}if(P.pk===3){T.vy=46;T.up=1;T.jmp=0;}
  puff(x,y,z,6,14,30,0xffffff,.5,.9);boom(.5,95,.45,1300);S.shake=Math.max(S.shake,.32);charge(P);if(T.hp<=0)ko(T);else say(T===E?`명중! ${n}`:`맞았어! ${n}`,.7);return true;}
function strike(P,T){const p=PU[P.pk];P.rb.fist(p.a,V);const fx=Math.sin(P.h),fz=Math.cos(P.h),x=V.x+fx*6,y=V.y,z=V.z+fz*6,dx=P.x-T.x,dz=P.z-T.z,r=Math.hypot(dx,dz)||1;
 if(T.down<=0&&Math.hypot(x-T.x,z-T.z)<52&&Math.abs(y-(T.y||0)-90)<85){
  if(S.net){if(P===S)netHit(P,fx,fz,x,y,z);return true;}return landHit(P,T,x,y,z,fx,fz);}
 {const H=wreck(x,z,18,fx,fz,85,y,y-60);if(H){rumble(.45,66,.8);S.shake=Math.max(S.shake,.3);}}return false;}
/* 로봇 하나를 제자리에 놓고 자세를 잡는다 */
function place(o,d,q){const R=o.rb;if(R===CN)CN.own=o;const a=o.tx||0,M=R.root;M.rotation.order='YXZ';M.rotation.set(a,o.h,0);const k=-Math.sin(a)*80;M.position.set(o.x+Math.sin(o.h)*k,(o.y||0)+80-Math.cos(a)*80,o.z+Math.cos(o.h)*k);
 pose(R,Object.assign({ph:o.ph,amp:o.amp,cr:o.crouch,pk:o.pk,pt:o.pt,lean:0,back:o.back,or:(S.oz||S.mz)&&AT===o?ORP:null,kn:o.kn,ds:o.ds>0?1:0,hit:ss(0,.35,o.st),sh:o.sh,ld:o.lw||0,rd:cl(o.rd/.4,0,1),play:1},q),d);M.updateMatrixWorld(true);drawShield(o);}
/* 상대 로봇: 연습에서는 따라오기만, AI 대결에서는 주먹·방패·필살기를 스스로 쓴다 */
function rival(d){if(S.net){netRival(d);return;}hookTurn(E,d);const cin=S.oz||S.pz||S.mz||S.sz||S.wz,dx=S.x-E.x,dz=S.z-E.z,r=Math.hypot(dx,dz)||1;E.st=Math.max(0,E.st-d);E.lk=Math.max(0,E.lk-d);E.lkc=Math.max(0,E.lkc-d);
 if(E.down>0&&!S.ai){E.down-=d;if(E.down<=0){E.hp=HPM;E.down=0;say(`${E.rb.name} 로봇이 다시 일어났어`);}}
 const live=S.mode==='play'&&!cin&&!S.over&&E.down<=0;let mv=0;
 if(live&&!S.ai&&E.st<=0&&!S.lz&&S.y<60){E.h+=cl(wrap(Math.atan2(dx,dz)-E.h),-.8*d,.8*d);if(r<760&&r>175)mv=70;else if(r<90)mv=-34;}
 if(live&&S.ai)aiAwake(d,r);if(live&&S.ai&&!S.wz){const df=wrap(Math.atan2(dx,dz)-E.h),fr=Math.abs(df);E.h+=cl(df,-1.5*d,1.5*d);E.cd-=d;E.shT=Math.max(0,E.shT-d);E.rt=Math.max(0,E.rt-d);E.lc=E.rb===B||E.rb===DJ?Math.min(1,E.lc+d/lct(E)):E.rb===CN?E.rc/RG:0;if(E.rb===CN&&!(E.rkc>0)&&E.shT<=0&&E.burst<=0&&E.lk<=0&&r>86&&r<RK.range+20&&Math.random()<d*1.1)rkFire(E);
  /* 네가 주먹을 내면 가끔 방패를 든다. 연달아 맞고 있으면 더 자주 */
  if(S.pt<.12&&!E.seen){E.seen=1;if(r<150&&E.shc<=0&&E.burst<=0&&Math.random()<(E.lkc>.2?.5:.3))E.shT=.8+Math.random()*1.3;}else if(S.pt>.3)E.seen=0;
  const rdy=E.rb===A?E.og>=OG:E.lc>=1;if(rdy)E.spT-=d;else E.spT=.8+Math.random()*2;
  if(rdy&&!(E.aw>0)&&E.spT<=0&&E.lk<=0&&E.y<=0&&(S.y<2||E.rb===B)&&r>70&&r<(E.rb===DJ?SZ.range-10:E.rb===B?500:430)&&E.pt>=PCD){E.shT=0;E.shOn=false;if(E.rb===A)oStart(E);else if(E.rb===B)pStart(E);else if(E.rb===DJ)djStart(E);else mStart(E);}
  else if(E.lk<=0&&!(E.y>0)){
   if(E.shT<=0){if(E.burst>0){if(E.pt>=PCD){if(r<170){punchOf(E);E.burst--;}else E.burst=0;if(E.burst<=0){E.cd=.5+Math.random()*.7;if(Math.random()<.4)E.rt=.9;}}}
    else if(E.cd<=0&&r<118&&fr<.4&&S.y<50)E.burst=2+Math.floor(Math.random()*3);}
   /* 가끔 대쉬로 거리를 좁히며 밀어붙인다 */if(E.dc<=0&&E.shT<=0&&E.burst<=0&&E.rt<=0&&fr<.18&&r>120&&r<300&&S.y<50&&Math.random()<d*.55)rush(E);
   if(E.rb===DJ&&!(E.swc>0)&&!(E.aw>0)&&r<95&&S.y<20&&E.shT<=0&&E.burst<=0&&Math.random()<d*.6){E.vy=JP.v;E.y=.1;E.jmp=1;boom(.3,70,.5,700);puff(E.x,4,E.z,10,30,46,0xcdbb98,.8,.7);}
   if(E.rt>0&&r<260)mv=-52;else if(r>320)mv=VR*.85;else if(r>104)mv=VW*.9;else if(r<72)mv=-34;if(E.shT>0)mv*=.4;if(E.burst>0&&r<104)mv=0;}}
 {const w=E.ds>0,v=cin?0:dashTick(E,d);if(v)E.v=v;else if(w)E.v=60;}
 if((E.atk||E.web)&&!cin){mv=0;E.v=0;atkTick(E,d,true);webTick(E,d);}
 if(E.aw>0&&E.rb===DJ){mv=0;E.v=0;}
 shieldTick(E,d,live&&S.ai&&E.shT>0&&E.lk<=0&&!E.atk);
 if(!cin){E.x+=(Math.sin(E.h)*E.v+E.kx)*d;E.z+=(Math.cos(E.h)*E.v+E.kz)*d;E.kx*=Math.exp(-3*d);E.kz*=Math.exp(-3*d);const n=Math.hypot(E.x-S.x,E.z-S.z)||1;if(n<64&&(S.y||0)<135&&S.mode==='play'){E.x=S.x+(E.x-S.x)/n*64;E.z=S.z+(E.z-S.z)/n*64;}const R=Math.hypot(E.x,E.z);if(R>FR-60){E.x*=(FR-60)/R;E.z*=(FR-60)/R;}
  if(djUp(E)){E.vy=Math.min(UPV,(TOP-E.y)*6,E.vy+(E.vy<0?900:520)*d);E.y=Math.min(TOP,E.y+E.vy*d);E.tx=E.jmp=0;}
  else if(!E.atk&&!E.web&&(E.vy||E.y>0)){E.vy-=(E.jmp?JP.g:78)*d;E.y+=E.vy*d;E.tx=E.jmp||E.rb===DJ?0:-.22*cl(E.y/13,0,1);if(E.y<=0){if(E.jmp){E.jmp=0;swave(E);}E.y=E.vy=E.tx=E.up=0;puff(E.x,4,E.z,6,24,34);boom(.3,52,.4,420);}}}
 const eo=E.ph;if(!(E.ds>0)){E.v=damp(E.v,mv,4,d);E.amp=damp(E.amp,cl(Math.abs(E.v)/26,0,1),8,d);E.ph+=d*Math.sign(E.v||1)*cad(E.rb,Math.abs(E.v),0);}else E.ph+=d*9;if(!cin&&!(E.y>0)&&E.down<=0&&E.amp>.25&&Math.floor(eo/PI)!==Math.floor(E.ph/PI))stepS(SV*.75*E.amp/(1+Math.pow(r/260,2)));E.kn=damp(E.kn,E.down>0?1:0,E.down>0?3.4:2.4,d);if(!cin){E.back=damp(E.back,0,5,d);E.crouch=damp(E.crouch,0,6,d);}
 punchTick(E,d);place(E,d,{fly:E.fl||0,sp:E.ds>0?VR:E.v});hitTick(E);}

