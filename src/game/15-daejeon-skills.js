/* ═════ 대전고: 점프 충격파, 필살기 '삭발', 각성 '총집합 레이저' ═════ */
const JP={v:500,g:833},/* 약 150m를 1.2초에 뛰었다 내려온다 */SW={dmg:40,r:100,cd:4},SZ={dmg:30,p:[1,.75,.5,.25],range:250,fire:[2.5,3,3.5,4],fly:.2,up:1,fall:4.5,land:5.3,end:6.2,high:200},LZ={dur:30,every:.3,dmg:8,r:13,w:18};
/* 레이저를 쓰는 동안에는 최고 고도에 떠 있는다 */
const djUp=o=>o.rb===DJ&&o.aw>0&&o.down<=0&&!S.lz&&!S.over;
const djOwn=()=>S.rb===DJ?S:E.rb===DJ?E:(S.mode==='title'||S.mode==='pick')?X4:null;
const djGlow=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false,side:THREE.DoubleSide});
const djCyl=new THREE.CylinderGeometry(1,1,1,18,1,true);djCyl.rotateX(PI/2);djCyl.translate(0,0,.5);
function djRay(){const g=new THREE.Group(),a=new THREE.Mesh(djCyl,djGlow(0x2fb6ff,.55)),b=new THREE.Mesh(djCyl,djGlow(0xdff8ff,.95));a.frustumCulled=b.frustumCulled=false;g.add(a,b);g.a=a;g.b=b;const h=halo();h.material=h.material.clone();h.material.color.set(0x8fe3ff);g.h=h;sc.add(g,h);g.visible=h.visible=false;return g;}
const djLay=(g,from,to,r,op=1)=>{g.visible=true;g.position.copy(from);g.lookAt(to);const l=from.distanceTo(to);g.a.scale.set(r,r,l);g.b.scale.set(r*.45,r*.45,l);g.a.material.opacity=.55*op;g.b.material.opacity=.95*op;};
/* ── 충격파 ── */
const WAVES=[0,1].map(()=>{const g=new THREE.RingGeometry(.82,1,72),m=new THREE.Mesh(g,djGlow(0xbfeaff,.8));m.rotation.x=-PI/2;m.visible=false;m.frustumCulled=false;sc.add(m);return{m,t:9};});
function waveFx(x,z){const w=WAVES[0].t>WAVES[1].t?WAVES[0]:WAVES[1];w.t=0;w.m.position.set(x,3,z);w.m.visible=true;for(let i=0;i<20;i++){const q=i/20*2*PI;puff(x+Math.sin(q)*55,5,z+Math.cos(q)*55,1,16,34,0xcdbb98,1,.7);}trample(x,z,SW.r);wreck(x,z,55,0,0,70);const n=1/(1+Math.pow(Math.hypot(S.x-x,S.z-z)/420,2));boom(.7*n,42,.9,500);boom(.3*n,190,.4,1600);S.shake=Math.max(S.shake,.5*n);}
function swHit(T,x,z){if(S.over||S.lz||T.down>0||(T.y||0)>20)return;const dx=x-T.x,dz=z-T.z,r=Math.hypot(dx,dz)||1;if(r>SW.r)return;const fx=-dx/r,fz=-dz/r;
 if(T.sh>.5&&(Math.sin(T.h)*dx+Math.cos(T.h)*dz)/r>.25){T.shn--;T.bk=1;T.kx=fx*40;T.kz=fz*40;if(T.shn<=0){T.shc=SHC;T.shT=0;say(T===S?`방패 끝! ${SHC}초 재정비`:'상대 방패를 뚫었어!',1.5);}else say(T===S?'충격파를 막았어!':'상대가 방패로 막았어',.9);return;}
 T.kx=fx*170;T.kz=fz*170;T.st=.5;T.lk=.35;T.pt=9;T.pq=0;hurt(T,SW.dmg);if(T.hp<=0)ko(T);else say(T===S?`충격파에 맞았어! ${SW.dmg}`:`충격파 명중! ${SW.dmg}`,1.2);}
function swave(o){if(o.swc>0||S.mode!=='play'||S.over||S.lz)return;o.swc=SW.cd;waveFx(o.x,o.z);if(S.net){if(o===S)nev('q',r1(o.x),r1(o.z));return;}swHit(foe(o),o.x,o.z);}
/* 점프: 날기 키를 누르는 순간 */
function djJump(){const k=!!IN.fly;if(S.rb===DJ){if(k&&!S.jk&&S.mode==='play'&&!S.over&&!S.lz&&S.y<=0&&!S.atk&&!S.up&&!S.shOn&&!(S.aw>0)&&S.down<=0&&!(S.lt2<.4)){S.vy=JP.v;S.jmp=1;S.air=true;boom(.4,70,.5,700);puff(S.x,4,S.z,10,30,46,0xcdbb98,.8,.7);trample(S.x,S.z,60);}if(flT){flT=false;upd();}}S.jk=k;}
/* ── 필살기 '삭발' ── */
/* 상대를 띄우는 바람 기둥 */
const szWind=[[30,0x9fd8ff,.22],[44,0xffffff,.1]].map(([r,c,op])=>{const m=new THREE.Mesh(djCyl,djGlow(c,op));m.rotation.x=-PI/2;m.visible=false;m.frustumCulled=false;m.userData={r,op};sc.add(m);return m;});
const szRay=[0,1,2,3].map(djRay),muz=[0,1,2,3].map(()=>new THREE.Vector3()),szT=new THREE.Vector3();
function djFire(){const r=Math.hypot(E.x-S.x,E.z-S.z);if(E.down>0){say('상대가 일어나면 쏘자',1.4);return;}if(S.y>2&&!(S.aw>0)){say('착지하고 쏘자',1.2);return;}if(S.net&&E.y>2){say('상대가 땅에 내려오면 쏘자',1.4);return;}if(r>SZ.range){say(`${E.rb.name} 로봇한테 더 가까이 가자`,1.4);return;}djStart(S);}
function djStart(o){cineOn(o,'삭발','#146a94');S.sz=true;S.miss=false;/* 앞 포가 나가야 다음 포 확률을 굴린다 */let ok=1;S.szm=S.szf||SZ.p.map(p=>ok=ok&&Math.random()<p?1:0);S.szf=null;o.lc=0;o.y=0;DF.y=0;o.jmp=DF.jmp=0;boom(.3,80,.7,1000);if(S.net&&o===S)nev('s','z',0,r1(S.x),r1(S.z),r1(E.x),r1(E.z),S.szm.join(''));}
function sakTick(d){if(!S.sz)return;const o=S.lt;S.lt+=d;const t=S.lt,at=k=>o<k&&t>=k;AT.h=AT.oh+AT.od*ss(0,.35,t);AT.lc=0;DF.h=AT.oa+PI;
 const c=$('cut');c.style.opacity=ss(.15,.3,t)*(1-ss(.8,.98,t));c.style.transform=`skewX(-9deg) translateX(${(1-ss(.15,.4,t))*-60}px)`;
 if(at(.3))rise();
 if(at(SZ.up)){S.shake=.4;boom(.5,58,.9,700);puff(DF.x,5,DF.z,14,34,60,0xd9f2ff,1.2,.8);trample(DF.x,DF.z,90);}
 /* 띄우고, 맞을 때마다 위·뒤로 밀리고, 다 쏘면 떨어진다 */
 const up=1-Math.pow(1-cl(t-SZ.up,0,1),3),fa=cl((t-SZ.fall)/(SZ.land-SZ.fall),0,1),push=SZ.fire.reduce((a,f,i)=>a+(S.szm[i]?ss(f+SZ.fly,f+SZ.fly+.25,t):0),0),hd=mix(AT.or,cl(AT.or,160,230),up)+push*7;
 DF.x=AT.x+Math.sin(AT.oa)*hd;DF.z=AT.z+Math.cos(AT.oa)*hd;
 if(t<SZ.land){DF.y=(SZ.high*up+push*11+Math.sin(t*2.6)*4*up)*(1-fa*fa);DF.fl=ss(SZ.up,SZ.up+.3,t)*(1-ss(.75,1,fa));DF.tx=-(ss(SZ.up,SZ.up+.5,t)*.42+Math.sin(t*3)*.05*up+push*.03)*(1-ss(.35,.95,fa));}else DF.y=DF.tx=DF.fl=0;
 SZ.fire.forEach((f,i)=>{if(!S.szm[i])return;if(at(f)){S.shake=.3;boom(.6,90,.7,1800);boom(.3,520,.3,4000);}if(at(f+SZ.fly)){S.shake=.4;boom(.6,55,.7,900);hurt(DF,SZ.dmg);DF.st=.6;const y=DF.y+95+(i%3?-18:18);puff(DF.x+(i<2?-14:14),y,DF.z,8,22,44,0x8fe3ff,.6,.95);puff(DF.x,DF.y+90,DF.z,4,30,50,0xffffff,.4,.8);}});
 if(at(SZ.land)){const n=S.szm.reduce((a,b)=>a+b,0),dm=n*SZ.dmg;wreck(DF.x,DF.z,100,0,0,90);trample(DF.x,DF.z,150);S.shake=.38;boom(.55,46,.8,420);puff(DF.x,4,DF.z,16,40,50);if(DF.hp<=0){DF.kn=.3;ko(DF);}else{DF.kn=n>2?.7:.4;DF.st=.6;say(AT===S?`삭발 ${n}발 명중! ${dm}`:`삭발 ${n}발에 맞았어! ${dm}`,2.2);}}
 if(t>SZ.end){oClear();S.lz=false;S.lt=0;S.vj=1;}}
function djCam(d,sy){const t=S.lt,g=AT.side||1,w=Math.max(1,1.25/cam.aspect);
 if(t<2){/* 뒤에서 옆으로 비켜 서서, 상대가 떠오르면 따라 올려다본다 */const u=ss(.8,2,t);cam.position.copy(loc(oC,g*mix(205,190,u)*w,mix(196,40,u),-mix(150,170,u)*w));cam.lookAt(loc(oC,0,mix(112,140,u),AT.or*mix(.42,.48,u)));cam.fov=mix(54,62,u);}
 else if(t<SZ.fall){const u=ss(2,SZ.fall,t);cam.position.copy(loc(oC,g*mix(190,170,u)*w,mix(40,30,u),-mix(170,185,u)*w));cam.lookAt(loc(oC,0,mix(140,160,u),AT.or*.48));cam.fov=62;}
 else{const u=ss(SZ.fall,SZ.end,t),far=Math.hypot(DF.x-AT.x,DF.z-AT.z);cam.position.copy(loc(oC,g*mix(230,220,u)*w,mix(120,130,u),far-mix(150,180,u)*w));cam.lookAt(DF.x,DF.y*.8+82,DF.z);cam.fov=56;}
 cam.position.y=Math.max(5,cam.position.y+sy*1.5);DF.rb.root.visible=true;/* 뒤에 쏟아지는 노란 아우라 */rays.visible=true;raysAt(t,-1,ss(0,.15,t)*(1-ss(SZ.end-.3,SZ.end,t)),t<SZ.fall?1:.8);}
/* ── 각성: 포 네 문이 머리 위에서 큰 포 하나로 ── */
const BIG=[0,1].map(()=>{const g=new THREE.Group(),core=new THREE.Group(),m=(c,me,r)=>new THREE.MeshStandardMaterial({color:c,metalness:me,roughness:r}),steel=m(0x9aa3ad,.75,.32),dark=m(0x23262c,.6,.45),gold=m(0xd9a520,.65,.3);
 const tube=(r0,r1_,z0,z1,mat,open)=>{const q=new THREE.CylinderGeometry(r1_,r0,z1-z0,28,1,!!open);q.rotateX(PI/2);const o=new THREE.Mesh(q,mat);o.position.z=(z0+z1)/2;o.castShadow=true;core.add(o);};
 tube(12,12,-42,-30,dark);tube(10,10,-30,34,steel);tube(12,12,-14,-8,gold);tube(12,12,10,16,gold);tube(11,18,34,58,dark,true);
 for(const[z,r]of[[34,11.5],[58,18]]){const t=new THREE.Mesh(new THREE.TorusGeometry(r,2.2,10,40),gold);t.position.z=z;core.add(t);}
 const lens=new THREE.Mesh(new THREE.CircleGeometry(16,32),djGlow(0x59d6ff,.95));lens.position.z=50;core.add(lens);dark.side=THREE.DoubleSide;
 g.add(core);g.visible=false;sc.add(g);const ray=djRay();ray.a.material.color.set(0x35c4ff);ray.c=[[1.6,0x2aa8ff,.34],[2.5,0x1268ff,.16]].map(([k,c,op])=>{const q=new THREE.Mesh(djCyl,djGlow(c,op));q.frustumCulled=false;q.userData={k,op};ray.add(q);return q;});ray.e=halo();ray.e.material=ray.h.material.clone();ray.e.visible=false;sc.add(ray.e);return{g,core,lens,can:null,ray,o:null,dir:new THREE.Vector3(0,0,1),end:new THREE.Vector3(),on:false};});
const bigOf=o=>BIG[o===E?1:0],/* 발밑을 겨누면 포를 앞으로 내밀어 빔이 제 몸을 덜 지나게 한다 */bigAt=(o,v)=>{const a=o.aimP,r=6+54*(a?cl(1-Math.hypot(a.x-o.x,a.z-o.z)/150,0,1):0);return v.set(o.x+Math.sin(o.h)*r,(o.y||0)+188,o.z+Math.cos(o.h)*r);};
const bv=new THREE.Vector3(),bw=new THREE.Vector3(),bq=new THREE.Quaternion(),bqq=new THREE.Quaternion(),bm=new THREE.Vector3(),Z_=new THREE.Vector3(0,0,1),SLOT=[[1,1],[-1,1],[-1,-1],[1,-1]];
/* t: 각성 컷신 시간. 다 합쳐진 뒤에는 5 */
function bigPose(o,B,t){if(!B.can){B.can=DJ.J.can.map(c=>{const q=c.clone(true);q.userData.m=c.userData.m.clone();sc.add(q);return q;});}
 djG.updateMatrixWorld(true);bigAt(o,B.g.position);
 const aim=ss(3.5,4.3,t),fwd=bv.set(Math.sin(o.h),0,Math.cos(o.h)),tgt=o.aimP&&t>=5?bw.copy(o.aimP).sub(B.g.position).normalize():bw.copy(fwd);
 const up=bm.copy(fwd).multiplyScalar(.45);up.y=.9;up.normalize();B.dir.copy(up).lerp(tgt,aim).normalize();B.g.quaternion.setFromUnitVectors(Z_,B.dir);
 const grow=ss(1.6,3.4,t);B.core.scale.set(Math.max(.01,grow),Math.max(.01,grow),Math.max(.01,ss(1.5,2.6,t)));B.core.visible=t>1.5;B.lens.visible=t>3.6;B.g.visible=true;B.g.updateMatrixWorld(true);
 for(let i=0;i<4;i++){const c=DJ.J.can[i],q=B.can[i],[sx,sy]=SLOT[i],lock=ss(1.6+i*.42,2.1+i*.42,t),lift=ss(.25+i*.06,1.4+i*.06,t);c.visible=false;q.visible=true;
  c.getWorldPosition(bv);c.getWorldQuaternion(bq);
  /* 흩어져 떠 있는 자리 → 포신 둘레 */bw.set(sx*mix(56,22,lock),sy*mix(30,18,lock),mix(-10,-34,lock)).applyQuaternion(B.g.quaternion).add(B.g.position);
  bqq.setFromUnitVectors(bm.copy(q.userData.m).normalize(),Z_);bqq.premultiply(B.g.quaternion);
  q.position.copy(bv).lerp(bw,lift);q.quaternion.copy(bq).slerp(bqq,lift);q.scale.setScalar(DJU*mix(1,.92,lift));}}
function bigOff(B){B.on=false;B.g.visible=false;B.ray.visible=B.ray.h.visible=B.ray.e.visible=false;if(B.can)for(const q of B.can)q.visible=false;}
function djClear(){S.sz=false;for(const m of szWind)m.visible=false;for(const g of szRay)g.visible=g.h.visible=false;for(const B of BIG)bigOff(B);if(DJ.J.can[0])for(const c of DJ.J.can)c.visible=true;DJ.wingK=0;}
/* 누르고 있는 동안의 굵은 레이저: 처음 닿는 곳(상대, 건물, 땅, 맵 끝)까지 */
function beamTick(o,d){const B=bigOf(o),T=foe(o);o.lzw=(o.lzw||0)-d;if(!o.fire||!o.aimP){o.lzt=0;B.on=false;return;}
 bigAt(o,bv);const dir=bw.copy(o.aimP).sub(bv).normalize(),p=bm.copy(bv).addScaledVector(dir,60);B.on=true;let hit=false,bl=null;
 for(let l=60;l<FR*2.2;l+=14){p.addScaledVector(dir,14);if(T.down<=0&&Math.hypot(p.x-T.x,p.z-T.z)<30+LZ.r&&p.y>(T.y||0)-LZ.r&&p.y<(T.y||0)+150+LZ.r){hit=true;break;}
  if(p.y<0){p.y=0;break;}if(Math.hypot(p.x,p.z)>FR)break;near(GH,p.x,p.z,70,b=>{if(!bl&&b.alive&&p.y<b.top&&Math.hypot(b.x-p.x,b.z-p.z)<b.r*.75+LZ.r*.5)bl=b;});if(bl)break;}
 B.end.copy(p);const real=!(S.net&&o===E);
 if(o.lzw<=0){o.lzw=.12;puff(p.x,Math.max(4,p.y),p.z,2,14,30,0x9fe6ff,.45,.8);if(bl||p.y<=0)wreck(p.x,p.z,30,dir.x,dir.z,90,Math.max(20,p.y+20),Math.max(0,p.y-50));}
 if(!hit){o.lzt=0;return;}o.lzt=(o.lzt||0)+d;if(o.lzt<LZ.every||!real)return;o.lzt-=LZ.every;
 const dx=o.x-T.x,dz=o.z-T.z,r=Math.hypot(dx,dz)||1,guard=T.sh>.5&&!(T.shc>0)&&(Math.sin(T.h)*dx+Math.cos(T.h)*dz)/r>.25;
 if(S.net){if(guard)T.bk=1;nev('b',guard?1:0);return;}lzHit(T,guard);}
function lzHit(T,guard){if(guard){T.bk=1;T.bul=(T.bul||0)+2;shieldChip(T);return;}T.st=Math.max(T.st,.3);dealt(T,LZ.dmg);}
/* 각성 컷신의 팔 자세와 카메라 */
function djWPose(t){const k=ss(.1,1,t),f=ss(3.5,4.2,t);for(let i=0;i<2;i++)DJ.arm(i,mix(4,-12,f),0,mix(7,30,k),mix(-13,-55,k*(1-f*.4)),0);djG.updateMatrixWorld(true);}
function djWCam(t,see,g,L,w){if(t<1.5){const u=g(0,1.5);see(wP(mix(-70,-130,u)*w,mix(160,200,u),-mix(270,330,u)*w),wP(0,mix(128,165,u),0),50);}
 else if(t<3.5){const u=g(1.5,3.5);see(wP(mix(250,190,u)*w,mix(196,214,u),mix(120,230,u)*w),wP(0,178,0),46);}
 else{const u=g(3.5,5);see(wP(mix(60,0,u),mix(70,84,u),mix(330,400,u)*w),wP(0,132,0),54);}}
/* 매 순간: 로봇 자세가 정해진 다음 포, 빛, 파문을 놓는다 */
function djDraw(d){for(const o of[S,E])o.swc=Math.max(0,(o.swc||0)-d);
 for(const w of WAVES){if(!w.m.visible)continue;w.t+=d;const u=w.t/.55;if(u>=1){w.m.visible=false;continue;}const r=12+(SW.r-12)*(1-Math.pow(1-u,2));w.m.scale.set(r,r,1);w.m.material.opacity=.85*(1-u*u);}
 const own=djOwn();if(!DJ.hatch)return;
 const aw=own&&own.aw>0&&!S.lz,cine=own&&S.wz&&AT===own,sz=own&&S.sz&&AT===own,t=S.lt;
 DJ.wingK=sz?.35*ss(0,.6,t)*(1-ss(SZ.fall,SZ.land,t)):cine?ss(.1,1,t):aw?1:own&&own.jmp&&own.y>2?.7:0;
 for(const c of DJ.J.can){c.visible=true;c.position.copy(c.userData.p);c.quaternion.identity();}
 for(let i=0;i<2;i++){const B=BIG[i];if(!(own===(i?E:S)&&(aw||cine)))bigOff(B);}
 if(own&&(aw||cine)){const B=bigOf(own),T=foe(own);if(aw&&!own.fire){own.aimP=own===S?aimFor(S):own.aimP||av(T.x,90,T.z);}bigPose(own,B,cine?t:5);
  const tip=bv.copy(B.g.position).addScaledVector(B.dir,56),charge=cine?ss(3.9,4.9,t):B.on?1:0,h=B.ray.h;h.visible=charge>.02;if(h.visible){h.position.copy(tip);h.scale.setScalar(20+charge*(B.on?95:62)+(B.on?Math.random()*22:0));h.material.opacity=.85*charge;}
  if(aw&&B.on){const in1=own===S&&S.view===0;/* 조종석에서는 앞이 보이게 가늘고 옅게 */const R_=B.ray,w=LZ.w*(in1?.55:1),p=1+Math.sin(time*50)*.07,len=tip.distanceTo(B.end);djLay(R_,tip,B.end,w*p,in1?.55:1);R_.a.material.opacity=in1?.45:.75;for(const q of R_.c){const{k,op}=q.userData,s=w*k*(1+Math.sin(time*23+k*4)*.12);q.scale.set(s,s,len);q.material.opacity=op*(in1?.4:1);}R_.e.visible=true;R_.e.position.copy(B.end);R_.e.scale.setScalar(120+Math.random()*40);R_.e.material.opacity=.9;if(in1)h.scale.multiplyScalar(.4);if((own.lzb=(own.lzb||0)-d)<=0){own.lzb=.11;boom(.16/(1+Math.pow(Math.hypot(S.x-own.x,S.z-own.z)/500,2)),230,.18,3200);}if(own===S)S.shake=Math.max(S.shake,.08);}else B.ray.visible=B.ray.e.visible=false;}
 /* 삭발: 포를 상대에게 겨누고, 나간 포만 하늘색 빛 */
 for(const g of szRay)g.visible=g.h.visible=false;
 const wk=sz?ss(SZ.up-.05,SZ.up+.15,t)*(1-ss(SZ.up+.8,SZ.up+1.3,t)):0;for(const m of szWind){const{r,op}=m.userData;m.visible=wk>.01;if(!m.visible)continue;const q=r*(1+Math.sin(time*31+r)*.08);m.position.set(DF.x,0,DF.z);m.scale.set(q,q,DF.y+70);m.material.opacity=op*wk;if(Math.random()<.4)puff(DF.x+(Math.random()-.5)*60,Math.random()*DF.y,DF.z+(Math.random()-.5)*60,1,8,20,0xd9f2ff,.5,.7);}
 if(!sz)return;djG.updateMatrixWorld(true);const k=ss(.3,.95,t)*(1-ss(SZ.fall,SZ.land,t));
 DJ.J.can.forEach((c,i)=>{szT.set(DF.x,DF.y+96+(i<2?14:-14),DF.z);const par=c.parent;par.getWorldQuaternion(bq).invert();c.getWorldPosition(bv);bw.copy(szT).sub(bv).normalize().applyQuaternion(bq);bm.copy(c.userData.m).normalize();bqq.setFromUnitVectors(bm,bw);c.quaternion.slerpQuaternions(new THREE.Quaternion(),bqq,k);/* 겨눌 때는 몸 밖으로 벌려서 네 문이 다 보이게 */const[sx,sy]=SLOT[i];c.position.x+=sx*.62*k;c.position.y+=sy*(sy>0?.42:.22)*k;
  const f=SZ.fire[i],u=t-f;if(!S.szm[i]||u<0||u>.55)return;const kick=(1-ss(0,.3,u))*.12;c.position.addScaledVector(bw,-kick);c.updateMatrixWorld(true);c.localToWorld(muz[i].copy(c.userData.m));
  const g=szRay[i],fl=1-ss(.3,.55,u);szT.sub(muz[i]).multiplyScalar(cl(u/SZ.fly)).add(muz[i]);djLay(g,muz[i],szT,11*(1-ss(.3,.55,u)*.8),fl);g.h.visible=true;g.h.position.copy(muz[i]);g.h.scale.setScalar(70*fl+10);g.h.material.opacity=.95*fl;});}
