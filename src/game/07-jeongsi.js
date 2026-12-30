/* ───── 대성고 필살기: 망토를 날리고 기둥으로 찔러 고정한 다음 머리에 가슴 레이저 ───── */
const PT={cape:.3,out:1,shot:1.95,stab:2.12,lift:2.75,fire:3.05,hit:3.13,end:4.45,rel:4.55,land:5.15,cb:5.1,out2:6.25};
const PN=26,NP=12,PM={w:mat(0xf1eee6,.55),k:mat(0x23252b,.6),y:mat(0xe9ab20,.45)};for(const k in PM)PM[k].flatShading=false;
const pInst=(g,m,n)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=true;o.visible=false;sc.add(o);return o;};
const pSeg=pInst(new THREE.CylinderGeometry(1,1,1,12),PM.w,NP*PN),pRing=pInst(new THREE.CylinderGeometry(1,1,1,12),PM.k,NP*6),pTip=pInst(new THREE.ConeGeometry(1,1,12),PM.y,NP);
/* 머리에서 모이는 세모 빛줄기 */
const beam2=new THREE.Group();beam2.visible=false;RV.emb.add(beam2);{const T=RV.rot([[282,369],[702,369],[492,735]],0);for(const[q,e,c,o]of[[2.0,1.5,0xff2a12,.8],[1.5,1.12,0xff9a3c,.95],[1.05,.78,0xfff6e0,1]]){const p=[],a=T.map(([x,y])=>[x*q,-y*q,10]),b=T.map(([x,y])=>[x*e,-y*e,1000]);for(let i=0;i<3;i++){const j=(i+1)%3;p.push(...a[i],...a[j],...b[j],...a[i],...b[j],...b[i]);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false}));m.frustumCulled=false;m.renderOrder=3;beam2.add(m);}}
const pG=(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,250,232,1)');r.addColorStop(.28,'rgba(255,130,60,.8)');r.addColorStop(1,'rgba(214,20,16,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);})(),transparent:true,depthWrite:false,depthTest:false,fog:false,toneMapped:false}));s.visible=false;s.renderOrder=5;sc.add(s);return s;})();
/* 찌르는 자리 (대신고 기준 m): 가슴 아래, 허리, 골반 */
const PK=[[22,113,5],[19,107,6],[15,102,6],[13,98,4],[14,93,3],[16,87,2]];
const p0=new THREE.Vector3(),pC=[0,1,2,3].map(()=>new THREE.Vector3()),pa=new THREE.Vector3(),pb=new THREE.Vector3(),pd=new THREE.Vector3(),pq=new THREE.Quaternion(),pm=new THREE.Matrix4(),ps=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),pH=new THREE.Vector3();
const pN=new THREE.Matrix4(),loc=(o,x,y,z)=>{const fx=Math.sin(AT.oa),fz=Math.cos(AT.oa);return o.set(AT.x+fx*z+fz*x,y,AT.z+fz*z-fx*x);};
function pClear(){S.pz=false;S.att=E.att=1;pSeg.visible=pRing.visible=pTip.visible=beam2.visible=pG.visible=false;RV.cloth.position.set(0,0,0);for(const p of RV.pil)p.g.visible=true;rays.visible=false;}
function pFire(){const r=Math.hypot(E.x-S.x,E.z-S.z);if(r>560||E.down>0||S.y>2)return false;pStart(S);return true;}
function pStart(o){cineOn(o,'정시','#5a0f0c');/* 떠 있던 상대는 첫 1초에 끌려 내려온다 */S.py0=DF.y||0;S.pz=true;o.lc=0;o.oR=185;boom(.3,95,.7,1400);if(S.net&&o===S)netSp('p');}
function pin(d){if(!S.pz)return;const o=S.lt;S.lt+=d;const t=S.lt,at=k=>o<k&&t>=k;AT.h=AT.oh+AT.od*ss(0,.35,t);AT.lc=0;
 const cu=$('cut');cu.style.opacity=ss(1.12,1.27,t)*(1-ss(1.75,1.93,t));cu.style.transform=`skewX(-9deg) translateX(${(1-ss(1.12,1.35,t))*-60}px)`;
 AT.back=ss(.1,.7,t)*(1-ss(5.2,6,t));AT.att=t<3?1-ss(PT.cape,PT.out+.1,t):ss(PT.cb,PT.out2-.1,t);
 const aw=t<3?ss(PT.cape+.25,PT.out+.1,t):1-ss(PT.cb,PT.cb+.55,t);RV.cloth.position.set(-900*aw,1250*aw,-700*aw);
 S.ch=ss(1.2,PT.fire,t)*(1-ss(PT.end-.1,PT.end+.4,t));S.beam=ss(PT.fire,PT.fire+.07,t)*(1-ss(PT.end-.2,PT.end,t))*(1-.05*Math.sin(t*70));S.glowOn=1;
 if(at(PT.out))boom(.28,52,.8,700);if(at(1.6))rise();if(at(PT.shot))boom(.3,110,.35,1800);
 if(at(PT.stab)&&S.miss){S.shake=.25;boom(.4,64,.6,900);}else if(at(PT.stab)){S.shake=.42;boom(.6,60,.7,1100);for(const s of[1,-1])for(const k of PK){pa.set(s*k[0],k[1],k[2]+6).applyMatrix4(DF.rb.root.matrixWorld);puff(pa.x,pa.y,pa.z,1,8,16,0xffc48a,.4,.9);}}
 if(at(PT.fire)){{const a=DF.x-AT.x,b=DF.z-AT.z,n=Math.hypot(a,b)||1;wreckLine(AT.x,AT.z,a/n,b/n,n+900,46,120,90);}S.shake=.4;boom(.55,78,1.3,1500);}
 if(at(PT.hit)&&!S.miss)hurt(DF,SD.정시);
 const nr=mix(AT.or,Math.min(AT.or,225),ss(1.15,1.6,t)),ms=S.miss?ss(PT.shot-.03,PT.stab+.08,t):0,lift=S.miss?0:ss(PT.stab+.05,PT.lift,t),fa=cl((t-PT.rel)/(PT.land-PT.rel),0,1),bz=S.beam>.3?1:0,hd=S.miss?nr:mix(nr,AT.oR,ss(PT.stab+.02,PT.lift,t))+ss(PT.stab-.02,PT.stab+.06,t)*(1-ss(PT.stab+.06,PT.stab+.3,t))*9;
 const lat=-S0(AT)*98*ms,hx=Math.sin(AT.oa),hz=Math.cos(AT.oa);S.ohd=hd;DF.x=AT.x+hx*hd+hz*lat;DF.z=AT.z+hz*hd-hx*lat;DF.h=AT.oa+PI;
 if(t<PT.land){DF.y=S.py0*(1-ss(.1,1.3,t))+(S.miss?Math.sin(PI*cl((t-PT.shot+.03)/(PT.land-PT.shot),0,1))*62:(lift*44+Math.sin(t*2.4)*1.2*lift)*(1-fa*fa));DF.fl=S.miss?ss(PT.shot-.03,PT.stab,t)*(1-ss(PT.land-.25,PT.land,t)):lift*.75*(1-ss(.6,1,fa));DF.tx=S.miss?0:-(lift*.3+ss(PT.hit,PT.hit+.15,t)*.16+bz*Math.sin(t*46)*.012)*(1-fa);DF.st=t>PT.stab&&!S.miss?.35:0;}
 else{DF.y=DF.tx=DF.fl=0;if(at(PT.land)){wreck(DF.x,DF.z,100,0,0,90);trample(DF.x,DF.z,150);S.shake=.35;boom(.5,46,.8,420);puff(DF.x,4,DF.z,12,36,46);if(S.miss)say(AT===S?'정시가 빗나갔어! 상대가 피했어':'정시를 피했어!',2.2);else if(DF.hp<=0){DF.kn=.3;ko(DF);}else{DF.kn=.7;DF.st=.6;say(AT===S?`정시 명중! ${SD.정시}`:`정시에 맞았어! ${SD.정시}`,2.2);}}}
 if(bz){S.shake=Math.max(S.shake,.1);}
 if(t>PT.out2){pClear();document.body.classList.remove('cine');S.lz=false;S.lt=0;S.vj=1;}}
/* 두 로봇 자세가 정해진 다음 기둥과 빛을 놓는다 */
function pDraw(){if(!S.pz)return;const t=S.lt,m1=ss(PT.out,PT.out+.65,t)*(1-ss(PT.rel+.1,PT.cb+.05,t)),act=m1>.001;
 for(const p of RV.pil)p.g.visible=!act;pSeg.visible=pRing.visible=pTip.visible=act;DF.rb.root.updateMatrixWorld(true);if(S.miss)pN.makeRotationY(AT.oa+PI).setPosition(AT.x+Math.sin(AT.oa)*S.ohd,0,AT.z+Math.cos(AT.oa)*S.ohd);else pN.copy(DF.rb.root.matrixWorld);
 if(act){let n=0,rn=0;RV.pil.forEach((p,i)=>{const s=p.t<0?-1:1,k=Math.min(5,Math.floor((1-Math.abs(p.t))*6)),dl=((i*5)%12)/12*.07;/* k: 0 바깥 5 안쪽 → 안쪽일수록 위로 */
   const j=5-k,m2=ss(PT.shot+dl,PT.stab+dl*.6,t)*(1-ss(PT.rel,PT.rel+.35,t));p.g.getWorldPosition(p0);pd.set(0,-1,0).applyQuaternion(p.g.getWorldQuaternion(pq));const L=95;
   const hi=5-j,tg=PK[j];/* j 0: 안쪽 기둥 → 가슴 아래 */
   const wave=Math.sin(t*3+i)*2.5*(1-m2);
   pC[0].copy(p0);
   for(let c=1;c<4;c++){pa.copy(p0).addScaledVector(pd,L*c/3);
    const A1=c===1?[s*(30+j*5),168-j*17,-52]:c===2?[s*(92+j*7),196-j*27,-30]:[s*(74+j*9),176-j*25+wave,34];loc(pb,...A1);pa.lerp(pb,m1);
    if(m2>0){if(c===3){pb.set(-s*tg[0],tg[1],tg[2]).applyMatrix4(pN);}else{const zz=c===1?-26:S.ohd*.62;loc(pb,s*(c===1?88+j*5:74-j*3),(c===1?104-j*9:(S.miss?0:DF.y)*.45+88-j*8),zz);}pa.lerp(pb,m2);}
    pC[c].copy(pa);}
   /* 끝이 몸을 뚫고 조금 더 나간다 */
   pd.copy(pC[3]).sub(pC[2]).normalize();pC[3].addScaledVector(pd,m2*(j<2?13:17));
   const R0_=mix(.9,2.5,m1),bz=(u,o)=>{const v=1-u;return o.set(0,0,0).addScaledVector(pC[0],v*v*v).addScaledVector(pC[1],3*v*v*u).addScaledVector(pC[2],3*v*u*u).addScaledVector(pC[3],u*u*u);};
   bz(0,pa);const st=u=>u<.34?1:u<.67?.84:.7;for(let q=0;q<PN;q++){const u=(q+1)/PN;bz(u,pb);pd.copy(pb).sub(pa);const l=pd.length()||.01;pd.divideScalar(l);pq.setFromUnitVectors(UP,pd);const r=R0_*st((q+.5)/PN);pm.compose(p0.copy(pa).add(pb).multiplyScalar(.5),pq,ps.set(r,l*1.12,r));pSeg.setMatrixAt(n++,pm);
     if(q===8||q===17||q===3||q===13||q===22||q===25){const w=r*1.28;pm.compose(pb,pq,ps.set(w,r*1.5,w));pRing.setMatrixAt(rn++,pm);}
     if(q===PN-1){const h=R0_*4.2;pm.compose(p0.copy(pb).addScaledVector(pd,h*.5),pq,ps.set(r*1.35,h,r*1.35));pTip.setMatrixAt(i,pm);}pa.copy(pb);}});
  pSeg.instanceMatrix.needsUpdate=pRing.instanceMatrix.needsUpdate=pTip.instanceMatrix.needsUpdate=true;}
 (DF.rb===CN?CJ.head:DF.rb===DJ?DJ.head:N.head).getWorldPosition(pH);if(DF.rb===CN)pH.y+=5;pd.set(0,7,5).transformDirection(DF.rb.root.matrixWorld);pH.addScaledVector(pd,8);if(S.miss)pH.set(0,148,4).applyMatrix4(pN);
 const b=S.beam;glowSet(S.ch,b,1,null);beam.visible=false;beam2.visible=b>.01;if(b>.01){RV.emb.updateWorldMatrix(true,false);beam2.lookAt(pH);RV.emb.getWorldPosition(pa);const k=.35+.65*b,rc=cl((t-PT.fire)/(PT.hit-PT.fire),0,1);beam2.scale.set(k,k,Math.max(.01,(pa.distanceTo(pH)+(S.miss?900*ss(PT.hit,PT.hit+.3,t):0))*rc/BU/1000));}
 const h=(S.miss?0:1)*ss(PT.hit,PT.hit+.08,t)*(1-ss(PT.end,PT.end+.35,t));pG.visible=h>.01;if(h>.01){pG.position.copy(pH);pG.material.opacity=h*.92;pG.scale.setScalar(66+Math.random()*12+26*ss(PT.end-.3,PT.end+.2,t));if(t<PT.end&&Math.random()<.45)puff(pH.x,pH.y,pH.z,1,16,34,Math.random()<.5?0xffb27a:0xffe9d2,.6,.8);}}
function pCam(d,sy){const t=S.lt,g=AT.side||1,w=Math.max(1,1.35/cam.aspect),hd=S.ohd||200,P=(x,y,z)=>loc(oC,x,y,z);let k=0,hide=0;
 if(t<PT.out+.08){const u=t/PT.out;cam.position.copy(P(g*mix(150,130,u)*w,mix(84,60,u),-mix(215,235,u)*w));cam.lookAt(P(0,mix(88,112,u),20));cam.fov=54;}
 else if(t<PT.shot+.02){const u=(t-PT.out)/.95,q=Math.max(1,.85/cam.aspect);k=1;hide=1;cam.position.copy(P(g*mix(52,30,u)*q,mix(12,18,u),mix(150,182,u)*q));cam.lookAt(P(0,mix(104,118,u),0));cam.fov=64;}
 else if(t<PT.fire-.12){const u=ss(PT.stab,PT.lift,t),m=Math.max(300,hd*.95);cam.position.copy(P(g*m*w,mix(92,70,u),hd*.5-mix(60,40,u)));cam.lookAt(P(0,mix(88,104,u),hd*.52));cam.fov=52;}
 else if(t<PT.end+.1){const u=ss(PT.fire,PT.end,t);k=1;cam.position.copy(P(g*mix(238,218,u)*w,mix(176,164,u),-mix(6,34,u)*w+30));cam.lookAt(P(0,mix(124,132,u),hd*.55));cam.fov=54;}
 else{const u=ss(PT.rel,PT.cb+.3,t);cam.position.copy(P(g*mix(320,260,u)*w,mix(74,64,u),mix(hd*.5-30,-70*w,u)));cam.lookAt(P(0,mix(98,90,u),mix(hd*.5,hd*.3,u)));cam.fov=54;}
 cam.position.y=Math.max(5,cam.position.y+sy*1.5);DF.rb.root.visible=!hide;
 
 rays.visible=k>0;if(k){rays.position.copy(cam.position);rays.quaternion.copy(cam.quaternion);rays.translateZ(-1000);const H=2000*Math.tan(cam.fov*D/2)*1.02;rays.scale.set(H*cam.aspect,H,1);const q=rays.material.uniforms;q.t.value=calm?1:t;q.o.value=1;q.a.value=cam.aspect;q.r.value=1;q.m.value=hide?1:.5;}}
