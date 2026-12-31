/* ───── 각성: X로 한 전투에 한 번, 컷신 5초 뒤 30초 동안 ─────
   대신고: 손이 들어가고 기관총. X를 한 번 누르면 5초 동안 초당 8발 유도탄(사정거리 있음), 한 발 3
   대성고: 손등 일본도. X로 참격 → 참격 → 강 참격(35). 상대가 떠 있으면 거미줄처럼 걸고 따라다니며 벤다. 공중 타격은 2 적다 */
const AW={burst:5,dur:30,cine:5,rate:8,dmg:3,speed:850,range:900,turn:6,spread:.008,cd:.75,spd:1.27,slash:20,slash3:35,airCut:2,hook:1000,web:2.4};
const av=(x,y,z)=>new THREE.Vector3(x,y,z),aq=new THREE.Quaternion(),am=new THREE.Matrix4();
const awBusy=()=>S.oz||S.pz||S.mz||S.sz||S.wz;
/* 무기 */
const GUN=[null,null],SPEAR=[null,null],KAT=[null,null],CABLE=[],ARCS=[],SHOTS=[],FLASH=[];
const awG=new THREE.Group();sc.add(awG);
function awLoad(key,out){const s=atob(self[key]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);self[key]='';
 new GLTFLoader().parse(u.buffer,'',g=>{for(let i=0;i<2;i++){const w=new THREE.Group(),m=g.scene.clone(true);m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;}});w.add(m);w.visible=false;awG.add(w);out[i]=w;}},()=>{});}
awLoad('GUNG',GUN);awLoad('SPRG',SPEAR);
{const mk=(c,me,r,em=0)=>new THREE.MeshStandardMaterial({color:c,metalness:me,roughness:r,side:THREE.DoubleSide,emissive:c,emissiveIntensity:em});
 const silver=mk(0xe8ecf2,.45,.25,.12),gold=mk(0xe9ab20,.5,.35,.1),red=mk(0xc01830,.3,.4,.5);
 for(let i=0;i<2;i++){const r=RV.arms[i],h=r.h,ws=h.getWorldScale(av()),L=80/Math.abs(ws.y),k=L/960,b=new THREE.Group();b.position.set(0,30,0);
  const poly=(pts,x,th,mat)=>{const v=[],n=pts.length;for(const sx of[-th,th])for(let j=1;j<n-1;j++)for(const p of[pts[0],pts[j],pts[j+1]])v.push(x+sx,p[0],p[1]);for(let j=0;j<n;j++){const p=pts[j],q=pts[(j+1)%n];v.push(x-th,p[0],p[1],x+th,p[0],p[1],x+th,q[0],q[1],x-th,p[0],p[1],x+th,q[0],q[1],x-th,q[0],q[1]);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(v),3));g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.castShadow=true;m.frustumCulled=false;b.add(m);};
  const N_=36,curve=u=>r.s*110*u*u*k,half=u=>(u<.88?26-6*u:(26-6*.88)*(1-(u-.88)/.12))*Math.max(1,k);
  for(let j=0;j<N_;j++){const u=j/N_,v=(j+1)/N_,seg=(f,g,th,m)=>poly([[-L*u,f(u)],[-L*v,f(v)],[-L*v,g(v)],[-L*u,g(u)]],40,th,m);
   seg(q=>curve(q)-half(q),q=>curve(q)+half(q),4,silver);if(u<.86)seg(q=>curve(q)-r.s*half(q)*.55-2.5,q=>curve(q)-r.s*half(q)*.55+2.5,5,red);}
  poly([[14,-27],[-6,-27],[-6,27],[14,27]],40,14,gold);poly([[-6,-23],[-48,-23],[-48,23],[-6,23]],40,6.5,gold);
  b.visible=false;h.add(b);KAT[i]=b;}
 const cyl=new THREE.CylinderGeometry(1,1,1,8);cyl.rotateX(PI/2);cyl.translate(0,0,.5);
 const lm=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false});
 for(let i=0;i<2;i++){const m=new THREE.Mesh(cyl,lm(0xff5a48));m.visible=false;m.frustumCulled=false;awG.add(m);CABLE.push(m);}
 for(let i=0;i<120;i++){const m=new THREE.Mesh(cyl,lm(0xffa23c));m.visible=false;m.frustumCulled=false;awG.add(m);SHOTS.push({m,t:-1,p:av(),v:av(),o:null,real:false});}
 for(let i=0;i<4;i++){const s=gs();s.material.color.set(0x8dffc0);s.material.blending=THREE.AdditiveBlending;awG.add(s);FLASH.push(s);}
 const sh=new THREE.Shape();sh.moveTo(-1,0);sh.quadraticCurveTo(0,.34,1,0);sh.quadraticCurveTo(0,.19,-1,0);const cut=new THREE.ShapeGeometry(sh,24),ring=new THREE.RingGeometry(.86,1,48,1,0,PI*.9);
 for(let i=0;i<8;i++){const flat=i>=4,m=new THREE.Mesh(flat?ring:cut,lm(0xff3b30));m.material.side=THREE.DoubleSide;m.visible=false;m.frustumCulled=false;awG.add(m);ARCS.push({m,t:9,l:flat?.35:.28,r:80,flat});}}
function arc(x,y,z,h,tilt,r,flat){const a=ARCS.filter(q=>q.flat===!!flat).reduce((p,q)=>q.t>p.t?q:p);a.t=0;a.r=r;a.m.position.set(x,y,z);a.m.rotation.set(0,0,0);a.m.rotation.order='YXZ';if(flat)a.m.rotation.set(-PI/2,0,Math.random()*6);else a.m.rotation.set(0,h,tilt);a.m.visible=true;}
/* 팔을 원하는 방향으로: u 위팔, d 아래팔 (몸통 기준, x는 바깥쪽이 s) */
function basis(o,dir,nor,k){const Y=dir.clone().normalize().negate(),X=nor.clone().addScaledVector(Y,-nor.dot(Y)).normalize(),Z=X.clone().cross(Y);am.makeBasis(X,Y,Z);aq.setFromRotationMatrix(am);o.quaternion.slerp(aq,k);}
const POSE={cross:s=>[av(s*-.04,-.8,s<0?.7:.45),av(s*-.85,.46,s<0?.42:.2)],open:s=>[av(s*.85,-.3,.15),av(s*.95,.05,.3)],low:s=>[av(s*.5,-.86,.05),av(s*.72,-.66,.22)],ready:s=>[av(s*.3,-.95,.05),av(s*.5,-.72,.48)],back:s=>[av(s*.6,-.7,-.4),av(s*.9,-.4,-.15)],front:s=>[av(s*.1,-.5,.85),av(s*-.35,.15,.92)]};
/* 각성 자세는 평소 자세 코드가 안 건드리는 축까지 돌리므로, 매 프레임 시작할 때 원래대로 되돌린다 */
let bent=false;const LEG0=RV.legs.map(l=>[l.g.rotation.z,l.f.rotation.z]);
function unbend(){if(!bent)return;bent=false;for(const r of RV.arms){r.a.rotation.set(0,0,r.s*6*D);r.e.rotation.set(0,0,0);}RV.legs.forEach((l,i)=>{l.g.rotation.z=LEG0[i][0];l.f.rotation.z=LEG0[i][1];});}
function bArms(name,k){bent=true;for(const r of RV.arms){const s=r.s,[u,d]=POSE[name](s);basis(r.a,u.normalize(),av(1,0,0),k);const qi=r.a.quaternion.clone().invert(),dl=d.normalize().applyQuaternion(qi),nl=av(0,.05,1).applyQuaternion(qi);dl.x*=s;nl.x*=s;basis(r.e,dl,nl,k);}}
function bLegs(k){bent=true;for(const l of RV.legs){l.g.rotation.z=mix(l.g.rotation.z,l.s*11.5*D,k);l.f.rotation.z=mix(l.f.rotation.z,-11.5*D,k);}}
const kat=(k)=>{for(const b of KAT){b.visible=k>.01;b.scale.set(1,Math.max(.01,k),1);}};
function hands(k){for(const s of['L','R']){const h=N['hand_'+s];if(!h)continue;h.scale.setScalar(Math.max(.001,k));for(const m of h.userData.palm||[])m.visible=k>.5;}}
/* 기관총을 손목에 놓고 목표를 겨눈다 */
function gunAt(o,k,aim,spin){for(let i=0;i<2;i++){const g=GUN[i];if(!g)return;g.visible=k>.01;if(!g.visible)continue;N['hand_'+(i?'R':'L')].getWorldPosition(g.position);g.lookAt(aim);g.scale.set(1,1,Math.max(.05,k));if(spin)g.rotateZ(Math.sin(time*90)*.02);}}
const muzzle=(i,v)=>{const g=GUN[i];return g?v.set(0,0,60).applyQuaternion(g.quaternion).add(g.position):v.set(0,0,0);};
function spears(o,i,k,dir){const w=SPEAR[i];if(!w)return;w.visible=k>.01;if(!w.visible)return;RV.arms[i].h.getWorldPosition(w.position);w.lookAt(w.position.clone().add(dir));w.scale.set(1,1,k);}
/* 조준: 화면 가운데가 가리키는 곳. 상대 몸에 닿으면 거기, 아니면 땅이나 먼 곳 */
function rayBody(o,d,T){const dx=d.x,dz=d.z,ox=o.x-T.x,oz=o.z-T.z,A_=dx*dx+dz*dz;if(A_<1e-6)return null;const B_=ox*dx+oz*dz,C_=ox*ox+oz*oz-34*34,q=B_*B_-A_*C_;if(q<0)return null;const t=(-B_-Math.sqrt(q))/A_;if(t<0)return null;const y=o.y+d.y*t;return y>(T.y||0)&&y<(T.y||0)+150?t:null;}
/* 대신고: 조준점 없이 총은 로봇 정면으로. 좌우는 로봇이 돌고, 위아래는 총이 들린다. 거리만 상대에 맞춰 두 총알 줄기를 모은다 */
function aimFor(o){const T=foe(o),l=cl(Math.hypot(T.x-o.x,T.z-o.z),150,1200),dj=o.rb===DJ,p=cl(S.lookP,dj?-1.5:-.5,1.1),
 /* 대전고는 더 내리면 조준점이 발밑 땅까지 당겨진다 */k=dj?cl(-.5-p,0,1):0,h=l*(1-k);return av(o.x+Math.sin(o.h)*h,((o.y||0)+90+Math.tan(Math.max(p,dj?-.5:p))*l)*(1-k),o.z+Math.cos(o.h)*h);}
const mouseAim=()=>S.mode==='play'&&!SETON&&!seeing&&!S.over&&!S.lz&&!awBusy()&&S.aw>0&&(S.rb===A||S.rb===DJ);
addEventListener('mousemove',e=>{if(!mouseAim()||!e.buttons)return;const k=.0036*SET.sens/100,c=v=>cl(v||0,-160,160);S.h-=c(e.movementX)*k;S.lookP=cl(S.lookP-c(e.movementY)*k*(SET.inv?-1:1),S.rb===DJ?-1.5:-.5,1.1);});
function aimTick(d){if(!(S.aw>0&&(S.rb===A||S.rb===DJ))||S.over||S.mode!=='play')return;if(!mouseAim()&&!coarse)return;
 /* 화면 끌기·터치로 돌린 시점은 로봇 방향으로 옮기고, 카메라는 항상 로봇 뒤 */
 S.h+=S.lookY;S.lookY=0;ly=0;S.fy=S.h;S.idle=0;}
/* 총알 */
function shoot(o,aim,real){const i=(o.gi=(o.gi||0)+1)%2,s=SHOTS.find(a=>a.t<0);if(!s||!GUN[i])return;muzzle(i,s.p);s.v.copy(aim).sub(s.p).normalize();s.v.x+=(Math.random()-.5)*AW.spread*2;s.v.y+=(Math.random()-.5)*AW.spread*2;s.v.z+=(Math.random()-.5)*AW.spread*2;s.v.normalize();s.t=0;s.o=o;s.real=real;
 const f=FLASH[i+(o===E?2:0)];f.visible=true;f.position.copy(s.p);f.scale.setScalar(16+Math.random()*10);f.userData.t=.06;
 boom(.13/(1+Math.pow(Math.hypot(S.x-o.x,S.z-o.z)/500,2)),150+Math.random()*30,.09,2200);if(o===S)S.shake=Math.max(S.shake,.07);}
function shotHit(o,T,p,fx,fz){if(o.dead)return;const dx=o.x-T.x,dz=o.z-T.z,r=Math.hypot(dx,dz)||1;puff(p.x,p.y,p.z,2,8,18,0xd8ffe8,.35,.9);
 if(T.sh>.5&&(Math.sin(T.h)*dx+Math.cos(T.h)*dz)/r>.25){T.bul=(T.bul||0)+1;if(S.net){if(o===S)nev('g',1,r2(fx),r2(fz));return;}shieldChip(T);return;}
 if(S.net){if(o===S)nev('g',0,r2(fx),r2(fz));return;}dealt(T,AW.dmg);}
function shieldChip(T){if(T.bul<6)return;T.bul=0;T.shn--;T.bk=1;if(T.shn<=0){T.shc=SHC;T.shT=0;say(T===S?`방패 끝! ${SHC}초 재정비`:'상대 방패를 뚫었어!',1.5);}}
function dealt(T,n){hurt(T,n);if(T.hp<=0){ko(T);return;}if(T===S){hurtA=Math.max(hurtA,.5);say(`맞았어! ${n}`,.5);}else say(`명중! ${n}`,.5);}
/* 유도: 상대가 사정거리 안에 있고 앞쪽이면 꺾는다. 가까울수록 더 급하게 꺾어야 빗나가지 않는다 */
const hv=new THREE.Vector3();
function homing(s,T,d){if(T.down>0)return;hv.set(T.x,(T.y||0)+80,T.z).sub(s.p);const l=hv.length();if(l<1||l>AW.range)return;hv.divideScalar(l);const c=hv.dot(s.v);if(c<-.3)return;const a=Math.acos(Math.min(1,c));if(a>.001)s.v.lerp(hv,Math.min(1,(AW.turn+2400/Math.max(l,60))*d/a)).normalize();}
function shotsTick(d){for(const s of SHOTS){if(s.t<0)continue;s.t+=d;const len=AW.speed*d,T=foe(s.o),n=Math.max(1,Math.ceil(len/12));let end=s.t*AW.speed>AW.range;
  for(let j=0;j<n&&!end;j++){homing(s,T,d/n);s.p.addScaledVector(s.v,len/n);
   if(T.down<=0&&Math.hypot(s.p.x-T.x,s.p.z-T.z)<34&&s.p.y>(T.y||0)&&s.p.y<(T.y||0)+150){if(s.real)shotHit(s.o,T,s.p,s.v.x,s.v.z);end=true;}
   else if(s.p.y<0){puff(s.p.x,3,s.p.z,2,10,16,0xcdbb98,.6,.6);end=true;}
   else{let hit=false;near(GH,s.p.x,s.p.z,60,b=>{if(!hit&&b.alive&&s.p.y<b.top&&Math.hypot(b.x-s.p.x,b.z-s.p.z)<b.r*.7)hit=true;});if(hit){puff(s.p.x,s.p.y,s.p.z,3,12,20,0xd5d0c3,.6,.7);if((s.o.gi&3)===0)wreck(s.p.x,s.p.z,8,s.v.x,s.v.z,40,s.p.y,s.p.y-30);end=true;}}}
  if(end){s.t=-1;s.m.visible=false;continue;}s.m.visible=true;s.m.position.copy(s.p).addScaledVector(s.v,-Math.min(30,s.t*AW.speed));s.m.lookAt(s.p);s.m.scale.set(4,4,Math.min(30,s.t*AW.speed));}
 for(const f of FLASH)if(f.visible&&(f.userData.t-=d)<=0)f.visible=false;
 for(const a of ARCS){if(!a.m.visible)continue;a.t+=d;const u=a.t/a.l;if(u>=1){a.m.visible=false;continue;}a.m.scale.setScalar(a.r*(.55+.6*u));a.m.material.opacity=1-u*u;if(a.flat)a.m.rotateZ(d*11);}}
/* 참격 */
function slashStart(o,kind){if(o.atk||o.acd>0||o.down>0||o.lk>0||S.over)return false;const T=foe(o),r=Math.hypot(T.x-o.x,T.z-o.z);
 if(kind===undefined){o.combo=((o.combo||0)%3)+1;kind=o.combo===3?'pow':'dash';}
 const hook=(T.y||0)>15&&r<AW.hook&&T.down<=0;o.atk={k:kind,t:0,hit:0,n:0,hook,h0:o.h,from:av(o.x,o.y||0,o.z),to:av()};o.acd=AW.cd;o.web=null;Object.assign(o,{pt:9,pq:0,shOn:false,sp:0,v:0,vy:0,ds:0});
 if(o===S||!S.net||T.down<=0){if(r<760&&T.down<=0&&(o!==S||Math.abs(wrap(Math.atan2(T.x-o.x,T.z-o.z)-o.h))<1.2||hook))o.h=Math.atan2(T.x-o.x,T.z-o.z);}
 if(!hook)o.atk.rise=slashRise(o,T);
 boom(.3,240,.3,1800);if(o===S){say(hook?(kind==='pow'?'거미줄 강참격!':'거미줄 참격!'):kind==='pow'?'강 참격!':'쌍검 참격!',.9);if(S.net)nev('a',kind==='pow'?1:0,hook?1:0);}return true;}
/* 하늘에서의 돌진 기울기: 둘 중 하나라도 떠 있으면 상대 쪽으로 위아래까지, 상대가 안 잡히면 바라보는 쪽으로 */
function slashRise(o,T){const oy=o.y||0,dy=(T.y||0)-oy,dx=T.x-o.x,dz=T.z-o.z,r=Math.hypot(dx,dz),air=oy>15||(T.y||0)>15;
 if(air&&T.down<=0&&Math.hypot(r,dy)<1000&&(r<40||(dx*Math.sin(o.h)+dz*Math.cos(o.h))/r>.35))return cl(dy/(Math.hypot(r,dy)||1),-.9,.9);
 if(o!==S)return 0;const c=cam.getWorldDirection(av()).y;return c>.08||(oy>15&&c<-.45)?cl(c,-.9,.9):0;}
const atkLen=a=>.95+(a.hook?.45:0);
/* 내 쪽 로봇(net에서는 상대 위치는 받은 값을 쓴다) */
function atkTick(o,d,move){const a=o.atk;if(!a)return;a.t+=d*AW.spd;const T=foe(o),t=a.t-(a.hook?.45:0),fx=Math.sin(o.h),fz=Math.cos(o.h);
 if(a.hook&&move){o.vy=0;o.air=true;if(a.t<.18){}else if(a.t<.45){if(!a.set){a.set=1;a.from.set(o.x,o.y||0,o.z);}const dx=T.x-o.x,dz=T.z-o.z,r=Math.hypot(dx,dz)||1;a.to.set(T.x-dx/r*62,T.y||0,T.z-dz/r*62);const u=ss(.18,.45,a.t);const sw=Math.sin(u*PI),sd=(o.combo&1)?1:-1,side=sw*sd*Math.min(150,r*.4);o.x=mix(a.from.x,a.to.x,u)+dz/r*side;o.y=Math.max(0,mix(a.from.y,a.to.y,u)-sw*Math.min(55,r*.15));o.z=mix(a.from.z,a.to.z,u)-dx/r*side;o.h=Math.atan2(dx,dz);}else if(t<.55)o.y=Math.max(o.y,T.y||0);}
 if(t>.26&&t<.6){const pw=a.k==='pow';if(move&&!a.hook){const r=Math.hypot(T.x-o.x,T.z-o.z),al=(T.x-o.x)*fx+(T.z-o.z)*fz,v=a.rise||0,h=Math.sqrt(1-v*v);if(!(al>0&&r<66&&Math.abs((T.y||0)-(o.y||0))<70&&T.down<=0)){const m=760*AW.spd*d;o.x+=fx*m*h;o.z+=fz*m*h;o.y=cl((o.y||0)+v*m,0,TOP);if(o.y>2)o.air=true;}if((o.y||0)<60){wreck(o.x+fx*40,o.z+fz*40,30,fx,fz,120,60);trample(o.x,o.z,50);}}
    if(!a.n){a.n=1;for(const s of[1,-1])arc(o.x+fx*55,(o.y||0)+95,o.z+fz*55,o.h,s*.75,pw?140:95);boom(pw?.7:.5,pw?70:110,.5,1500);if(o===S)S.shake=Math.max(S.shake,.35);}
    if(!a.hit&&inReach(o,T,a.hook?110:105,.2)){a.hit=1;slashHit(o,T,(pw?AW.slash3:AW.slash)-((o.y||0)>15||(T.y||0)>15?AW.airCut:0),pw?420:300);}}
 if(move){const R=Math.hypot(o.x,o.z);if(R>FR-60){o.x*=(FR-60)/R;o.z*=(FR-60)/R;}}
 if(a.t>=atkLen(a)){o.atk=null;if(move&&a.hook&&(T.y||0)>15&&T.down<=0)o.web={t:AW.web,ang:Math.atan2(o.x-T.x,o.z-T.z),side:(o.combo&1)?1:-1,age:0};if(move&&(o.y||0)>2){o.air=true;o.up=0;}}}
/* 거미줄: 떠 있는 상대에게 줄을 건 채 주위를 그네처럼 돌며 따라간다. 그동안 X로 이어서 벤다. 뒤로 키를 누르면 놓는다 */
function webTick(o,d){const w=o.web;if(!w||o.atk)return;const T=foe(o);w.t-=d;w.age+=d;
 if(w.t<=0||T.down>0||(T.y||0)<=15||o.down>0||o.lk>0||!(o.aw>0)||Math.hypot(T.x-o.x,T.z-o.z)>AW.hook||o===S&&IN.f<0){o.web=null;o.air=true;o.up=0;return;}
 w.ang+=w.side*2.1*d;const k=1-Math.exp(-7*d),px=T.x+Math.sin(w.ang)*150,pz=T.z+Math.cos(w.ang)*150,py=Math.max(20,(T.y||0)-18+Math.sin(w.age*5)*22);
 o.x+=(px-o.x)*k;o.z+=(pz-o.z)*k;o.y=cl((o.y||0)+(py-(o.y||0))*k,0,TOP);o.h=Math.atan2(T.x-o.x,T.z-o.z);o.vy=0;o.air=true;o.v=0;
 const R=Math.hypot(o.x,o.z);if(R>FR-60){o.x*=(FR-60)/R;o.z*=(FR-60)/R;}}
function inReach(o,T,len,back){if(T.down>0||Math.abs((T.y||0)-(o.y||0))>110)return false;const dx=T.x-o.x,dz=T.z-o.z,r=Math.hypot(dx,dz)||1;return r<len&&(r<60||(dx*Math.sin(o.h)+dz*Math.cos(o.h))/r>back);}
function slashHit(o,T,n,push){const dx=T.x-o.x,dz=T.z-o.z,r=Math.hypot(dx,dz)||1,fx=dx/r,fz=dz/r;if(S.net&&o!==S)return;
 const bl=T.sh>.5&&(-Math.sin(T.h)*fx-Math.cos(T.h)*fz)>.25;puff(T.x-fx*30,(T.y||0)+95,T.z-fz*30,8,16,36,bl?0xbdf3d8:0xffc0b0,.5,.95);boom(.55,bl?74:80,.5,1100);S.shake=Math.max(S.shake,.34);
 if(S.net){nev('c',n,r2(fx),r2(fz),push);return;}takeSlash(T,n,fx,fz,push,bl);}
function takeSlash(T,n,fx,fz,push,bl){if(bl){T.shn--;T.bk=1;T.kx=fx*40;T.kz=fz*40;if(T.shn<=0){T.shc=SHC;T.shT=0;say(T===S?`방패 끝! ${SHC}초 재정비`:'상대 방패를 뚫었어!',1.5);}else say(T===S?'칼을 막았어!':'상대가 막았어',.9);return;}
 T.kx=fx*push;T.kz=fz*push;T.st=.5;if(T.lkc<=0){T.lk=.3;T.lkc=1.2;}T.pt=9;T.pq=0;dealt(T,n);}
/* 각성 시작 */
function canAwaken(o){return !o.awu&&!(o.aw>0)&&o.down<=0&&!awBusy()&&!S.lz&&!S.over&&!((o.y||0)>2);}
function awaken(o){if(S.mode!=='play')return;if(o.awu){if(o===S)say('각성은 한 전투에 한 번만 쓸 수 있어',1.4);return;}if(!canAwaken(o)){if(o===S)say('땅에 서 있을 때 각성할 수 있어',1.2);return;}wStart(o);if(S.net&&o===S)netSp('w');}
function wStart(o){const fy=foe(o).y||0;o.awu=1;o.gunT=0;awNew=true;AT=o;DF=foe(o);S.wz=true;S.lz=true;S.lt=0;for(const p of[S,E]){Object.assign(p,{sp:0,v:0,turn:0,pt:9,pq:0,rd:0,kx:0,kz:0,vy:0,crouch:0,burst:0,shT:0,ds:0,st:0,sh:0,shOn:false,atk:null,web:null,y:0});p.rb.shield.visible=false;}DF.y=fy;S.air=false;S.up=0;mt=.01;
 const r=Math.atan2(DF.x-o.x,DF.z-o.z);o.h=r;const c=$('cut');c.textContent='각성';c.style.webkitTextStrokeColor=o.rb===A?'#0b3a29':o.rb===B?'#5a0f0c':o.rb===CN?'#0b2f7d':'#146a94';document.body.classList.add('cine');boom(.3,60,1,400);rise();}
function wEnd(){S.wz=false;document.body.classList.remove('cine');rays.visible=false;$('cut').style.opacity=0;showR();for(const w of SPEAR)if(w)w.visible=false;}
function awOff(o){o.aw=0;o.gunT=0;o.atk=null;o.web=null;o.pull=null;if(o.rb===CN)return;if(o.rb===DJ){bigOff(bigOf(o));return;}if(o.rb===A){hands(1);for(const g of GUN)if(g)g.visible=false;}else{kat(0);for(const c of CABLE)c.visible=false;}}
function awClear(){wEnd();hands(1);kat(0);for(const g of GUN)if(g)g.visible=false;for(const c of CABLE)c.visible=false;for(const s of SHOTS){s.t=-1;s.m.visible=false;}for(const f of FLASH)f.visible=false;for(const a of ARCS)a.m.visible=false;}
/* 매 순간: 컷신 진행, 남은 시간, 연사 */
function awTick(d){
 if(S.wz){const o=S.lt;S.lt+=d;const t=S.lt,at=k=>o<k&&t>=k;if(AT.rb===A){if(at(1)){boom(.4,80,.5,900);S.shake=.25;}if(at(1.9))boom(.5,55,.7,700);if(at(2.6))rise();if(t>3.5&&t<4.9){S.shake=Math.max(S.shake,.16);if(Math.floor(o*8)!==Math.floor(t*8))boom(.25,150,.1,2200);}}else if(AT.rb===CN){if(at(.1))boom(.3,60,.8,500);for(const k of[1.2,1.82,2.44])if(at(k)||at(k+.13)){boom(.5,170,.35,3000);S.shake=.3;const j=[['tor',.95,.5,.1],['pad',.35,.35,0],['sh',.75,-1.2,.1]][k===1.2?0:k===1.82?1:2],s=o<k&&t>=k?1:-1;c0.set(j[1]*s,j[2],j[3]);CJ[j[0]==='tor'?'tor':j[0]+(s>0?'P':'N')].localToWorld(c0);puff(c0.x,c0.y,c0.z,7,9,34,0xe8f0ff,.45,.95);}if(at(3))rise();if(at(3.2)||at(3.5)){boom(.45,380,.2,4000);S.shake=.25;}if(at(3.8)){boom(.6,50,1,500);S.shake=.35;}}else if(AT.rb===DJ){if(at(.25))rise();for(const k of[1.6,2.02,2.44,2.86])if(at(k+.45)){boom(.55,120+k*30,.3,2400);S.shake=.28;}if(at(3.9))rise();if(at(4.6)){boom(.6,50,1,500);S.shake=.35;}}else{if(at(.8))boom(.3,200,.4,1500);if(at(1.7)||at(1.95)||at(2.2))boom(.3,140,.2,1800);if(at(2.6)){boom(.6,90,.8,1400);S.shake=.4;}if(at(3.15)){boom(.5,260,.6,2200);S.shake=.3;}if(at(4)){boom(.6,50,1,500);S.shake=.35;}}
   if(t>=AW.cine){const w=AT;wEnd();S.lz=false;S.lt=0;S.vj=1;w.aw=w.rb===DJ?LZ.dur:AW.dur;w.combo=0;w.acd=.3;w.fc=0;w.plc=PLT.first;w.whc=.4;w.wt=9;w.pull=null;if(w===S)say(S.rb===DJ?(coarse?'발사 버튼을 누르고 있으면 레이저가 나가':`${KY('aw')}를 누르고 있으면 레이저. 마우스를 누른 채 움직여 조준해`):S.rb===CN?'가까이 가면 사슬이 알아서 때려. 10초마다 상대를 끌어와':S.rb===A?(coarse?'사격 버튼을 한 번 누르면 5초 동안 유도탄이 나가':`${KY('aw')}를 한 번 누르면 5초 동안 유도탄. 마우스를 누른 채 움직여 조준해`):(coarse?'참격 버튼을 눌러':`${KY('aw')}로 참격! 세 번째는 강타`),3.4);else say(`${w.rb.name} 로봇이 각성했어`,2);}return;}
 const live=S.mode==='play'&&!S.over&&!awBusy()&&!S.lz;
 for(const o of[S,E]){o.acd=Math.max(0,(o.acd||0)-d);
  /* 연습에서는 한 판이 끝나고 상대가 일어나면 다시 쓸 수 있다 */if(!S.ai&&!S.net){if(E.down>0)S.wasDown=1;else if(S.wasDown){S.wasDown=0;S.awu=0;}}
  if(!(o.aw>0))continue;if(o.down>0){awOff(o);continue;}if(live){o.aw-=d;if(o.aw<=0){awOff(o);if(o===S)say('각성이 끝났어',1.6);continue;}}
  if(o.rb===CN){cnTick(o,d,live);pullTick(o,d,live);continue;}
  if(o.rb===DJ){o.fire=live&&o.lk<=0&&o.hp>0&&(o===S?IN.aw:S.net?!!o.nfire:!!o.wantFire);if(o.fire&&o===S)o.aimP=aimFor(S);beamTick(o,d);}
  if(o.rb===A){if(o===S&&live)o.gunT=Math.max(0,(o.gunT||0)-d);o.fire=live&&o.lk<=0&&o.hp>0&&(o===S?o.gunT>0:S.net?!!o.nfire:!!o.wantFire);if(o.fire){if(o===S)o.aimP=aimFor(S);o.fc=(o.fc||0)-d;if(o.fc<=0){o.fc=Math.max(o.fc+1/AW.rate,0);if(o.aimP)shoot(o,o.aimP,!(S.net&&o===E));}}else o.fc=Math.min(o.fc||0,0)<0?0:Math.max(0,(o.fc||0)-d);}}
 aimTick(d);shotsTick(d);}
function webLine(o,g,n){const T=foe(o),first=n>1?0:(o.web&&o.web.side<0?1:0);rv.updateMatrixWorld(true);for(const c of CABLE)c.visible=false;
 for(let i=0;i<n;i++){const j=n>1?i:first,c=CABLE[j];RV.arms[j].h.getWorldPosition(c.position);const tg=av(T.x,(T.y||0)+90,T.z),len=tg.distanceTo(c.position);c.lookAt(tg);c.scale.set(2.4,2.4,Math.max(1,len*g));c.visible=true;}}
/* 로봇 자세가 정해진 다음 무기와 팔을 덮어쓴다 */
function awDraw(d){
 if(S.wz){wDraw();return;}if(S.oz||S.pz||S.mz||S.sz){hands(1);kat(0);for(const g of GUN)if(g)g.visible=false;for(const c of CABLE)c.visible=false;return;}
 let gunOn=false,katOn=false;
 for(const o of[S,E]){if(!(o.aw>0))continue;const R=o.rb;
  if(R===A){gunOn=true;const firing=o.fire,T=foe(o);let aim=o===S?aimFor(S):o.aimP||av(T.x,(T.y||0)+85,T.z);o.gp=o.gp||aim.clone();if(!firing&&o!==S){aim=av(o.x+Math.sin(o.h)*600,(o.y||0)+85,o.z+Math.cos(o.h)*600);}o.gp.lerp(aim,1-Math.exp(-(firing?30:8)*d));
   const pit=Math.atan2(o.gp.y-(o.y||0)-90,Math.hypot(o.gp.x-o.x,o.gp.z-o.z))/D,ex=Math.max(0,Math.min(1,(AW.dur-o.aw)/.25,o.aw/.4));
   for(let i=0;i<2;i++)A.arm(i,-cl(pit,-35,75),-4,13,-86,0);me.updateMatrixWorld(true);hands(0);gunAt(o,ex,o.gp,firing);}
  else if(R===B){katOn=true;const k=cl(Math.min((AW.dur-o.aw)/.25,o.aw/.4));kat(k);const a=o.atk;
   if(a){const t=a.t-(a.hook?.45:0),L=atkLen(a)-(a.hook?.45:0),out=1-ss(L-.2,L,t);
    if(a.hook&&a.t<.5){bArms('front',ss(0,.12,a.t));}
    else{const x=ss(0,.18,t),y=ss(.24,.36,t);bArms('cross',x*(1-y));bArms('open',y*out);R.body.rotation.x+=(a.k==='pow'?.42:.28)*ss(.24,.34,t)*out;}
        bLegs(out);
    if(a.hook)webLine(o,ss(0,.15,a.t),2);else for(const c of CABLE)c.visible=false;}
   else{bArms('low',.8*k);if(o.web){bArms('front',.55);webLine(o,1,1);}else for(const c of CABLE)c.visible=false;}
   rv.updateMatrixWorld(true);}}
 if(!gunOn){for(const g of GUN)if(g)g.visible=false;hands(1);}if(!katOn){kat(0);for(const c of CABLE)c.visible=false;}}
/* ── 컷신: 콘티 순서대로 ── */
const wP=(x,y,z)=>{const o=AT,fx=Math.sin(o.h),fz=Math.cos(o.h);return av(o.x+fz*x+fx*z,y,o.z-fx*x+fz*z);};/* x 로봇의 왼쪽, z 앞 */
function wDraw(){const t=S.lt,o=AT;if(o.rb===CN){hands(1);kat(0);cwPose(t);return;}
 if(o.rb===DJ){hands(1);kat(0);djWPose(t);return;}
 if(o.rb===A){kat(0);const out=ss(1.05,1.5,t),gun=ss(1.6,2.45,t),front=ss(3.2,3.5,t);for(let i=0;i<2;i++)A.arm(i,mix(0,-8,front),-4,mix(14,16,front),mix(mix(-8,-90,ss(.8,1.4,t)),-88,front),0);me.updateMatrixWorld(true);hands(1-out);
  const aim=wP(0,95,700);gunAt(o,mix(0,.62,gun)+.38*ss(2.5,3.1,t),aim,t>2.9);
  if(t>2.5)for(let i=0;i<2;i++){const g=GUN[i];if(g)g.rotateZ((i?-1:1)*Math.min(1,(t-2.5)/.6)*Math.sin(t*40)*.05);}
  if(t>3.5&&t<4.95&&Math.floor(t*12)!==Math.floor((t-.017)*12))shoot(o,wP((Math.random()-.5)*400,110+Math.random()*90,900),false);}
 else{const two=t<3.1,plant=ss(3.05,3.2,t),blade=ss(3.15,3.6,t),pose=ss(3.95,4.35,t);
  if(t<2.4){bArms('ready',1);}else if(two){bArms('front',ss(2.4,2.62,t));}else{bArms('low',1);bArms('cross',pose);}bLegs(ss(3,3.4,t));rv.updateMatrixWorld(true);kat(blade);
  const grow=.14+.3*ss(1.6,1.75,t)+.28*ss(1.9,2.05,t)+.28*ss(2.15,2.3,t),x=ss(2.4,2.65,t);
  for(let i=0;i<2;i++){const s=RV.arms[i].s,w=SPEAR[i];if(!w)continue;
   if(t<.8){w.visible=false;continue;}
   if(plant<1){const dir=av(Math.sin(o.h)*.35-Math.cos(o.h)*s*.55*x,mix(-.5,.85,x),Math.cos(o.h)*.35+Math.sin(o.h)*s*.55*x);spears(o,i,grow,dir);}
   else{w.visible=true;w.position.copy(wP(s*92,58,-20));w.scale.set(1,1,1);w.lookAt(w.position.x,w.position.y-1,w.position.z);}}}}
function wCam(d,sy){const t=S.lt,o=AT,w=Math.max(1,1.25/cam.aspect),see=(p,l,f)=>{cam.position.copy(p);cam.lookAt(l);cam.fov=f;},g=(a,b)=>ss(a,b,t),L=(a,b,u)=>a.clone().lerp(b,u);
 if(o.rb===A){if(t<1){const u=g(0,1);see(wP(mix(34,6,u)*w,mix(142,134,u),mix(150,96,u)*w),wP(0,mix(128,120,u),0),48);}
  else if(t<2.5){const u=g(1,2.5);see(wP(mix(150,120,u)*w,70,mix(150,235,u)*w),wP(10,mix(74,80,u),20),52);}
  else if(t<3.5){const u=g(2.5,3.5);see(wP(mix(285,250,u)*w,mix(96,84,u),mix(50,95,u)),wP(0,82,42),50);}
  else{const u=g(3.5,5);see(wP(-40*(1-u),mix(48,60,u),mix(300,355,u)*w),wP(0,92,0),52);}}
 else if(o.rb===CN)cwCam(t,see,g,L,w);
 else if(o.rb===DJ)djWCam(t,see,g,L,w);
 else{if(t<.8){const u=g(0,.8);see(wP(mix(30,8,u)*w,mix(146,140,u),mix(95,62,u)*w),wP(0,139,0),44);}
  else if(t<1.6){const u=g(.8,1.6);see(wP(mix(-60,-20,u),mix(110,96,u),-mix(235,200,u)*w),wP(0,82,0),52);}
  else if(t<2.4){const u=g(1.6,2.4);see(wP(mix(250,285,u)*w,80,mix(40,110,u)),wP(0,76,mix(30,62,u)),52);}
  else if(t<3.1){const u=g(2.4,3.1);see(wP(0,mix(96,104,u),mix(285,250,u)*w),wP(0,108,0),52);}
  else if(t<3.95){const u=g(3.1,3.95);see(wP(mix(60,30,u),70,mix(300,325,u)*w),wP(0,80,0),54);}
  else{const u=g(3.95,5);see(wP(0,mix(44,58,u),mix(285,350,u)*w),wP(0,100,0),54);}}
 cam.position.y=Math.max(5,cam.position.y+sy*1.5);DF.rb.root.visible=false;rays.visible=true;rays.position.copy(cam.position);rays.quaternion.copy(cam.quaternion);rays.translateZ(-1000);const H=2000*Math.tan(cam.fov*D/2)*1.02;rays.scale.set(H*cam.aspect,H,1);const q=rays.material.uniforms;q.t.value=calm?1:t;q.o.value=ss(0,.2,t)*(1-ss(4.8,5,t));q.a.value=cam.aspect;q.r.value=o.rb===A?0:o.rb===B?1:o.rb===CN?2:-1;q.m.value=1;
 const c=$('cut');c.style.opacity=ss(4.15,4.3,t)*(1-ss(4.85,5,t));c.style.transform=`skewX(-9deg) translateX(${(1-ss(4.15,4.35,t))*-60}px)`;}
/* 충남고 각성 컷신: 얼굴 → 옆구리·어깨·다리 순서로 사슬이 터져 나옴 → 뒤에서 한꺼번에 휘두름 → 정면 */
function cwPose(t){const br=ss(.9,1.25,t),op=ss(2.95,3.4,t),end=ss(3.75,4.2,t);for(let i=0;i<2;i++)CN.arm(i,mix(mix(6,-24,br),mix(18,-14,end),op),mix(0,-6,br)*(1-op),mix(mix(8,16,br),mix(62,34,end),op),mix(mix(-14,-78,br),mix(-16,-44,end),op),0);CJ.head.rotation.x=mix(.2*br*(1-op),-.1,op);CN.root.updateMatrixWorld(true);}
function cwCam(t,see,g,L,w){if(t<1){const u=g(0,1);see(wP(mix(26,5,u)*w,mix(151,144,u),mix(108,74,u)*w),wP(0,mix(142,140,u),0),46);}
 else if(t<1.62){const u=g(1,1.62);see(wP(mix(96,120,u)*w,mix(104,100,u),mix(120,150,u)*w),wP(18,98,0),52);}
 else if(t<2.24){const u=g(1.62,2.24);see(wP(mix(-70,-90,u)*w,mix(150,168,u),mix(110,150,u)*w),wP(-14,122,0),52);}
 else if(t<2.95){const u=g(2.24,2.95);see(wP(mix(60,84,u)*w,mix(16,26,u),mix(120,170,u)*w),wP(6,mix(48,62,u),0),56);}
 else if(t<3.75){const u=g(2.95,3.75);see(wP(mix(-150,-110,u)*w,mix(92,120,u),-mix(190,225,u)*w),wP(0,88,20),56);}
 else{const u=g(3.75,5);see(wP(0,mix(30,42,u),mix(250,310,u)*w),wP(0,96,0),58);}}
/* AI 상대의 각성 */
function aiAwake(d,r){E.wantFire=false;if(!E.awu&&E.hp<HPM*.6&&canAwaken(E)&&E.pt>=PCD&&r<600&&E.lk<=0){wStart(E);return;}if(!(E.aw>0))return;
 if(E.rb===A||E.rb===DJ){E.wt2=((E.wt2||0)+d)%2.6;E.wantFire=E.wt2<1.5&&r<(E.rb===DJ?2000:800);if(E.wantFire){E.h+=cl(wrap(Math.atan2(S.x-E.x,S.z-E.z)-E.h),-2*d,2*d);const tg=av(S.x+Math.sin(time*2.3)*30,(S.y||0)+80+Math.sin(time*3.1)*35,S.z+Math.cos(time*1.7)*30);E.aimP=E.aimP?E.aimP.lerp(tg,1-Math.exp(-4*d)):tg;}}
 else if(E.rb===B&&!E.atk&&E.acd<=0&&E.lk<=0&&(r<300||(S.y>15&&r<600))&&Math.random()<d*1.5){slashStart(E);E.acd=3;}}
/* 화면 표시 */
function awHud(){const e=$('awh'),x=$('xh'),on=S.mode==='play'&&!S.over;e.style.display=on?'block':'none';
 const t=(S.aw>0?`각성 ${Math.ceil(S.aw)}초`+(S.rb===CN?` · 끌어오기 ${Math.ceil(Math.max(0,S.plc))}초`:''):S.awu?'각성 사용함':coarse?'각성 가능':`${KY('aw')} 각성 가능`)+(S.rb===CN&&!coarse?` · ${KY('rk')} 로켓포 ${S.rkc>0?Math.ceil(S.rkc)+'초':'준비'}`:'');$('brk').style.opacity=S.rkc>0?.45:1;if(e.textContent!==t)e.textContent=t;e.classList.toggle('on',S.aw>0);
 x.style.display='none';
 const b=$('baw'),n=S.aw>0?(S.rb===A?'사격':S.rb===B?'참격':S.rb===CN?'사슬':'발사'):'각성';if(b.textContent!==n)b.textContent=n;b.style.opacity=S.awu&&!(S.aw>0)?.4:1;}

const raw=atob(self.GLB),zip=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)zip[i]=raw.charCodeAt(i);self.GLB='';
const buf=unpackModel(new Uint8Array(await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()));
new GLTFLoader().parse(buf.buffer,'',async g=>{setup(g);await gloss();await cnLoad();await djLoad();mkShield(A);mkShield(B);mkShield(CN);mkShield(DJ);djArt();lobby();applySet();keyHelp();self.BOOTED();$('goA').textContent='대신고에 타기';$('goB').textContent='대성고에 타기';$('goC').textContent='충남고에 타기';$('goD').textContent='대전고에 타기';$('goA').disabled=$('goB').disabled=$('goC').disabled=$('goD').disabled=false;self.game={DJ,X4,BIG,djStart,swave,CN,CJ,X3,WC,XC,ROC,mStart,wStart,rkFire,pullGo,whipGo,showR,mapG,MT,get chn(){return chn},SET,KB,openSet,closeSet,get SETON(){return SETON},get look(){return look},get BUS(){return BUS},get mute(){return mute},NT,join,choose,toPick,netSend,step,setFull,get time(){return time},get AT(){return AT},get DF(){return DF},oStart,pStart,place,punchOf,rush,adv(t){step(t);draw(t);},S,E,IN,N,get BL(){return BL},get DY(){return DY},get BO(){return BO},HM,CU,get FI(){return FI},get MP(){return MP},LD,RV,gloss:()=>self.glossN,get SND(){return{ac,SB,mus,vss,mute}},setMap,wreck,resetMap,sim(t){const k=Math.round(t/.033);for(let i=0;i<k;i++)step(.033);},snap(){for(let i=0;i<30;i++)camera(.033);hudt=ut=9;hol=1;frK='';draw(.033);},camera0:d=>{camera(d);cam.updateMatrixWorld();},zap,GL,punch,toggle,sc,begin,lobby,fire,A,B,THREE,VW,VR,pose,cam,sc,PU,ik:()=>ikMax,ik0:()=>{ikMax=0},cam,ren};if(self.__still){step(.01);draw(.01);}else requestAnimationFrame(frame);},e=>{$('goA').textContent='불러오기 실패';$('intro').textContent='로봇을 불러오지 못했어요. 새로고침해 주세요.';console.error(e);});

