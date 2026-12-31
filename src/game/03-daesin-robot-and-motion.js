/* ───── 대신고 로봇 ───── */
const K=150/119.4,me=new THREE.Group(),bodyG=new THREE.Group();me.add(bodyG);sc.add(me);const N={};
const S={x:0,z:0,y:0,vy:0,h:0,sp:0,turn:0,ph:0,amp:0,pw:1,fly:0,air:false,crouch:0,pt:9,pk:3,pq:0,hitP:0,view:0,lookY:0,lookP:0,idle:0,shake:0,lean:0,lz:false,lt:0,lc:1,ch:0,beam:0,wins:0,broken:0,mode:'title',bt:0,back:0,oz:false,og:0,ogt:0,pz:false,mz:false,att:1,ai:0,over:0,zm:1,fy:0,st:0,kx:0,kz:0,kn:0,down:0,rd:0,sh:0,shn:4,shc:0};
const X3={x:0,z:-30,y:0,h:0,ph:0,amp:0,hp:500,st:0,down:0,kx:0,kz:0,kn:0,pk:3,pt:9,rd:0,ds:0,sh:0,v:0,aw:0,lw:0,crouch:0,back:0};
const X4=Object.assign({},X3);
const E={x:0,z:560,h:PI,ph:0,amp:0,hp:500,st:0,down:0,kx:0,kz:0,kn:0,rb:null};
let PQL=1;const IN={f:0,t:0,run:false,fly:false};let shakeOn=true,EXB=1.1;
function setup(g){const r=g.scene;r.updateMatrixWorld(true);r.traverse(o=>{if(o.name&&!N[o.name])N[o.name]=o;});
 // 팔꿈치 관절 만들기
 for(const s of['L','R']){const a=N['arm_group_'+s],e=new THREE.Group();const sx=s==='L'?1:-1,jm=N[s==='L'?'elbow':'elbow_1'].material;e.position.set(20.2*sx,-184.9,0);a.add(e);/* 모델 안쪽은 도면 단위 */const jc=(rr,w,x,y)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,w,20),jm);m.rotation.z=PI/2;m.position.set(x*sx,y,0);a.add(m);};jc(39,46,18,-185);jc(28,33,-4,-7);{const m=new THREE.Mesh(new THREE.BoxGeometry(33,59,52),jm);m.position.set(-6*sx,-33,0);a.add(m);}e.updateMatrixWorld(true);for(const n of['forearm_','forearm_d_','cuff_o_','cuff_i_','hand_'])if(N[n+s])e.attach(N[n+s]);N['elbow_axis_'+s]=e;a.rotation.order='YXZ';}
 for(const c of N.hand_R.children)if(!c.isMesh&&!/^finger/.test(c.name)&&c.children.length){c.name='thumb_R';N.thumb_R=c;const k=c.children.find(x=>!x.isMesh);if(k){k.name='thumb_R1';N.thumb_R1=k;}}
 // 같은 관절 안에서 같은 재질끼리 합쳐서 가볍게
 const piv=new Set(Object.entries(N).filter(([n])=>/^(hip_axis|knee_axis|cap_axis|ankle_axis|arm_group|elbow_axis|glass_wings|gate_door|fold_\d|chest_gate|head|finger\d_\d_1$|thumb_R)/.test(n)).map(e=>e[1]));piv.add(r);const own=o=>{while(!piv.has(o))o=o.parent;return o;},B=new Map(),PH=new Map();
 /* 손바닥은 원래 자리(팔꿈치 묶음)에 두되, 각성 때 손과 함께 숨길 수 있게 따로 합친다 */
 const palmKey=(o,p)=>{for(let h=o;h&&h!==p;h=h.parent)if(h===N.hand_L||h===N.hand_R){if(!PH.has(h))PH.set(h,{palm:h,p});return PH.get(h);}return p;};r.updateMatrixWorld(true);
 r.traverse(o=>{if(!o.isMesh)return;const p=own(o),key=palmKey(o,p),k=o.material.uuid;let m=B.get(key);if(!m)B.set(key,m=new Map());if(!m.has(k))m.set(k,{mat:o.material,l:[]});let q=o.geometry.clone();if(q.index)q=q.toNonIndexed();for(const n in q.attributes)if(!['position','normal','uv'].includes(n))q.deleteAttribute(n);if(!q.attributes.uv)q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(q.attributes.position.count*2),2));q.morphAttributes={};const mw=new THREE.Matrix4().copy(p.matrixWorld).invert().multiply(o.matrixWorld);q.applyMatrix4(mw);m.get(k).l.push(q);m.get(k).o=(m.get(k).o||[]).concat(o);});
 const tx=new THREE.TextureLoader().load(self.PNG);tx.flipY=false;tx.colorSpace=THREE.SRGBColorSpace;
 for(const[key,m]of B)for(const{mat,l,o}of m.values()){const p=key.palm?key.p:key;for(const x of o)x.parent.remove(x);const e=new THREE.Mesh(mergeGeometries(l),mat);if(mat.name==='school_mark')mat.map=tx;e.castShadow=!mat.transparent;e.receiveShadow=true;p.add(e);if(key.palm)(key.palm.userData.palm||=[]).push(e);}
 {/* 허리 관절 */const w=new THREE.Group();w.position.y=86.9;r.add(w);r.updateMatrixWorld(true);const bb=new THREE.Box3(),mv=[];for(const m of[...r.children])if(m.isMesh){bb.setFromObject(m);if((bb.min.y+bb.max.y)/2>90.4)mv.push(m);}
  for(const n of['head','glass_wings','arm_group_L','arm_group_R','cabin','chest_gate'])if(N[n])mv.push(N[n]);for(const m of mv)w.attach(m);A.tor=w;A.ws=N.glass_wings.scale.x;}
 r.scale.setScalar(K);bodyG.add(r);seat(A);}
/* 조종석 눈 위치를 허리 위쪽에 붙이기 */
function seat(R){R.root.updateMatrixWorld(true);R.eyeT=R.tor.worldToLocal(R.body.localToWorld(new THREE.Vector3(...R.eye)));}
/* ───── 두 로봇 공용 자세 ───── */
const BU=.0845*1.2;/* 두 로봇 모두 키 150m */
const rv=new THREE.Group(),rvB=new THREE.Group();rv.add(rvB);rvB.add(RV.robot);RV.robot.scale.setScalar(BU);RV.setHand(0);sc.add(rv);
for(const a of RV.arms){a.a.rotation.order='YXZ';}
const visor=RV.head.userData.m.EYE;
const A={name:'대신고',root:me,body:bodyG,u:K,eye:[0,134.9,15.6]/* 1인칭 눈: 주먹이 화면을 가리지 않게 가슴 위로 올렸다 */,cy:84,py:-77,kn:107,hip:90.8,seg:{a:33,b:44.4,dz:-.068},foot:{h:14.2,hz:-11.3,tz:18.3},
 leg(i,H,Q,ank,ab=0){const s=i?'R':'L';N['hip_axis_'+s].rotation.x=-H*D;N['hip_axis_'+s].rotation.z=ab;N['ankle_axis_'+s].rotation.z=-ab;N['knee_axis_'+s].rotation.x=Q*D;N['cap_axis_'+s].rotation.x=Q*.45*D;N['ankle_axis_'+s].rotation.x=ank*D;const f=N['knee_fold_'+s];if(f)f.children.forEach((x,k)=>x.rotation.x=Q*k/4*D);},
 low:(H,Q)=>72.3-26.2*Math.cos(H*D)-Math.max(35.3*Math.cos((H-Q)*D)+10.7,3.6),
 arm(i,rx,ry,rz,el,tw){const s=i?'R':'L',g=i?-1:1;{const e=N['elbow_axis_'+s].rotation;e.order='YXZ';if(tw!==undefined)e.y=tw*g*D;}N['arm_group_'+s].rotation.set(rx*D,ry*g*D,rz*g*D);N['elbow_axis_'+s].rotation.x=el*D;},
 fist:(i,v)=>N['hand_'+(i?'R':'L')].getWorldPosition(v),
 extra(q){const z=1+q.fly*.12+Math.sin(time*9)*.012*q.fly;N.glass_wings.scale.set(z*this.ws,z*this.ws,this.ws);N.head.rotation.x=(q.kn||0)*.3+R0(this)[0];N.head.rotation.y=R0(this)[1];}};
const R0=R=>R.hd||[0,0];let capeT=9;
const B={name:'대성고',root:rv,body:rvB,u:BU,eye:[0,139.7,9.1],cy:86,py:-107,kn:112,hip:89.5,seg:{a:36.7,b:42.6,dz:-.07},foot:{h:11.8,hz:-8.6,tz:19},
 leg(i,H,Q,ank,ab=0){const l=RV.legs[i];l.g.rotation.x=-H*D;l.g.rotation.z=l.s*6*D+ab;l.f.rotation.z=-6*D-l.s*ab;RV.rear[i].rotation.x=Math.max(0,-H)*D*.9;l.k.rotation.x=Q*D;l.c.rotation.x=-Q*.28*D;l.f.rotation.x=ank*D;l.pl.forEach((o,j)=>o.rotation.x=Q*D*j/6);RV.plates[i].rotation.x=-Math.max(0,H)*D;},
 low:(H,Q)=>883-363*Math.cos(H*D)-Math.max(421*Math.cos((H-Q)*D)+99,30),
 arm(i,rx,ry,rz,el,tw){const a=RV.arms[i];a.e.rotation.order='YXZ';if(tw!==undefined)a.e.rotation.y=tw*a.s*D;a.a.rotation.set(rx*D,ry*a.s*D,(rz+6)*a.s*D);a.e.rotation.x=el*D;},
 fist:(i,v)=>RV.arms[i].h.getWorldPosition(v),
 extra(q,d){RV.head.rotation.y=R0(this)[1];RV.setTilt(this.flow||0);RV.head.rotation.x=R0(this)[0]+(q.kn||0)*.35-(q.hit||0)*.2-(q.back||0)*.12;if((capeT+=d)>.03||self.__still){capeT=0;RV.setCape(1,S.pz&&this===AT.rb?AT.att:1,cl(.07+Math.min(1,q.amp)*.05+(this.flow||0)*.45+(q.guard||0)*.14+q.fly*.75+(q.hit||0)*.3+(q.back||0)*1.0),time);}}};
/* ───── 걷기와 달리기: 디딘 발을 땅에 고정하고 골반·무릎·발목을 거꾸로 푼다 ───── */
/* L 한 걸음(m) b 딛는 비율 p1 뒤꿈치 착지각 p0 발끝 밀기각 li 발 들기 dr 골반 낮춤 bo 위아래 lo 가장 낮은 때 le 숙임 tw 허리 비틀기 sw 좌우 무게 af/ab 팔 앞뒤 ef/eb 팔꿈치 az 팔 벌림 of 앞쪽 치우침 */
const GA={
 A:[{L:44,b:.6,p1:22,p0:-44,li:8,dr:2.2,bo:1.9,lo:.1,le:3,tw:8,sw:2.4,af:22,ab:20,ef:34,eb:16,az:4,of:.02},{L:52,b:.55,p1:20,p0:-50,li:15,dr:3.6,bo:2.3,lo:.1,le:9,tw:12,sw:1.8,af:24,ab:34,ef:78,eb:30,az:6,of:.0}],
 B:[{L:46,b:.6,p1:18,p0:-46,li:12,dr:2.8,bo:2.2,lo:.1,le:8,tw:10,sw:2.2,af:26,ab:30,ef:44,eb:14,az:5,of:-.02},{L:62,b:.43,p1:6,p0:-54,li:31,dr:3.2,bo:3.8,lo:.2,le:26,tw:15,sw:1.2,af:34,ab:68,ef:92,eb:20,az:12,of:-.085}]};
const VW=86,VR=150,gq={};
function gaitAt(R,v){const[a,b]=GA[R===B||R===DJ?'B':'A'],r=cl((v-VW)/(VR-VW),0,1);for(const k in a)gq[k]=mix(a[k],b[k],r);gq.r=r;gq.st=gq.L*Math.pow(cl(v/VW,0,1),.55);return gq;}
const cad=(R,v,t)=>{const g=gaitAt(R,v);return(g.st>.5?PI*v/g.st:0)+Math.abs(t)*4.2*(1-cl(v/40,0,1));};
const FT=[0,0,0];
function footAt(R,g,u,a){const k=a*cl(g.st/g.L,0,1),S2=2*g.st,T=S2*g.b,f0=T*.5+g.of*S2,f=R.foot;
 const plant=(w)=>{const s=w/g.b,p=(g.p1*(1-ss(0,.17,s))+g.p0*Math.pow(ss(.52,1.04,s),1.25))*k,c=Math.cos(p*D),n=Math.sin(p*D),e=p>0?f.hz:f.tz;FT[0]=f0-S2*w+e-(e*c+f.h*n);FT[1]=-(e*n-f.h*c);FT[2]=p;};
 if(u<g.b){plant(u);return FT;}
 plant(g.b);const z0=FT[0],y0=FT[1],p0=FT[2];plant(0);const z1=FT[0],y1=FT[1],p1=FT[2],s=(u-g.b)/(1-g.b),m=-S2*(1-g.b)*.7,s2=s*s,s3=s2*s;
 FT[0]=(2*s3-3*s2+1)*z0+(s3-2*s2+s)*m+(3*s2-2*s3)*z1+(s3-s2)*m;FT[1]=mix(y0,y1,ss(0,1,s))+g.li*a*Math.sin(PI*Math.pow(s,.8));FT[2]=mix(p0,p1,ss(.12,.9,s));return FT;}
/* 발목 위치 → 고관절·무릎 각도(도) */
const LG=[0,0];let ikMax=0;
function ik(R,z,y){const{a,b,dz}=R.seg,mx=(a+b)*.9985,r0=Math.hypot(z,y),r=Math.min(mx,Math.max(Math.abs(a-b)+8,r0)),ph=Math.atan2(z,-y);ikMax=Math.max(ikMax,r0/(a+b));
 const H=ph+Math.acos(cl((a*a+r*r-b*b)/(2*a*r),-1,1)),Sg=ph-Math.acos(cl((b*b+r*r-a*a)/(2*b*r),-1,1))-dz;LG[0]=H/D;LG[1]=Math.max(0,(H-Sg)/D);return LG;}
/* ───── 주먹 네 가지: 왼손 직선 → 오른손 직선 → 왼손 훅 → 오른손 어퍼컷 ───── */
/* w 당기기 h 맞는 순간 f 지나가기 [팔 앞뒤, 안팎, 벌림, 팔꿈치, 팔뚝 돌림] · yw/yh 허리 돌리기 lw/lh 숙임 dw/dh 무릎 굽힘(m) z 내딛기(m) t0~t1 뻗는 때 */
const PCD=1.2,PSP=2,psp=o=>o.rb===A?PCD/.47:PSP,/* 대신고는 0.47초 *//* 주먹 간격 0.6초 */PU=[
 {n:'왼손 직선',a:0,w:[26,2,0,-112,0],h:[0,-25,0,-2,0],yw:.16,yh:-.34,lw:-.02,lh:.09,dw:3,dh:5,z:13,t0:.17,t1:.3,k:42},
 {n:'오른손 직선',a:1,w:[26,2,0,-112,0],h:[0,-25,0,-2,0],yw:-.2,yh:.4,lw:0,lh:.1,dw:3,dh:5,z:14,t0:.17,t1:.3,k:42},
 {n:'왼손 훅',a:0,w:[-66,74,0,-74,-90],h:[-79,24,0,-58,-90],f:[-74,-8,0,-60,-90],yw:.42,yh:-.42,lw:.02,lh:.05,dw:6,dh:4,z:17,t0:.2,t1:.36,k:46},
 {n:'오른손 어퍼컷',a:1,w:[34,4,0,-98,0],h:[-62,-27,0,-66,0],f:[-122,-24,0,-50,0],yw:-.34,yh:.4,lw:.2,lh:-.07,dw:17,dh:0,z:20,t0:.24,t1:.38,k:115}];
const PQ={on:0,a:0,arm:[0,0,0,0,0],mixIn:0,yaw:0,lean:0,dip:0,z:0,st:0};
function punchAt(R,q){const t=q.pt??9,p=PU[q.pk||0];PQ.on=t<PCD?1:0;PQ.yaw=PQ.lean=PQ.dip=PQ.z=PQ.st=0;if(!PQ.on)return PQ;const w=ss(0,.18,t),h=cl((t-p.t0)/(p.t1-p.t0)),hh=h*h*(2-h),f=ss(p.t1,p.t1+.2,t),b=ss(.56,.98,t),g=(a,c)=>mix(mix(0,a,w),c,hh)*(1-b);
 PQ.a=p.a;const base=p.h===undefined?0:R.py;for(let i=0;i<5;i++){const H=i===0&&!p.f?base:p.h[i]+(i===0&&R===B&&p.f?p.a?-12:-25:0),F=p.f?p.f[i]+(i===0&&R===B&&!p.a?-22:0):H;PQ.arm[i]=mix(mix(p.w[i],H,hh),F,f);}if(R===B&&(q.pk||0)===2){PQ.arm[0]-=16;PQ.arm[3]+=mix(0,22,hh);}PQ.mixIn=w*(1-b);PQ.yaw=g(p.yw,p.yh);PQ.lean=g(p.lw,p.lh);PQ.dip=g(p.dw,p.dh);PQ.z=p.z*ss(.08,p.t1,t)*(1-b);PQ.st=w*(1-ss(.62,.98,t));return PQ;}
const HP=new THREE.Vector3(),EU=new THREE.Euler();
/* 주먹을 짚을 때 어깨와 팔꿈치 관절을 조금 빼서 땅에 닿게 한다 */
function armEx(R,m){const a=R===A?N.arm_group_R:R===B?RV.arms[1].a:R===DJ?DJ.J.ua[1]:CJ.uaN,e=R===A?N.elbow_axis_R:R===B?RV.arms[1].e:R===DJ?DJ.J.fa[1]:CJ.faN;if(R===CN&&!m&&!R.axm)return;if(!R.ax)R.ax=[a.position.clone(),e.position.clone(),a.parent.getWorldScale(new THREE.Vector3()).y,a.getWorldScale(new THREE.Vector3()).y];if(m===R.axm)return;R.axm=m;V.set(0,-m*.4/R.ax[2],0).applyQuaternion(a.quaternion);a.position.copy(R.ax[0]).add(V);e.position.copy(R.ax[1]);e.position.y-=m*.6/R.ax[3];}
/* 착지 자세(도): 왼다리 앞에 딛기, 오른 무릎 꿇기, 오른 주먹 땅, 왼팔 들기 */
const LD={A:{H:[134,66],Q:[130,148],an:[0,30],ab:[14,-28],le:24,bend:18,ro:15,ti:6,tw:-12,dy:-3.5,ex:4,a1:[-52,0,-6,-2],a0:[-22,0,122,-22],look:-36},B:{H:[134,66],Q:[130,148],an:[0,36],ab:[14,-28],le:24,bend:18,ro:15,ti:6,tw:-12,dy:-3,ex:5,a1:[-52,0,-6,-2],a0:[-22,0,122,-22],look:-36},C:{H:[112,58],Q:[118,138],an:[0,34],ab:[8,-20],le:26,bend:22,ro:15,ti:6,tw:-12,dy:-1,ex:16,a1:[-54,0,-4,-2],a0:[-22,0,112,-22],look:-38},D:{H:[120,62],Q:[124,142],an:[0,34],ab:[8,-20],le:24,bend:18,ro:15,ti:6,tw:-12,dy:-1,ex:0,a1:[-52,0,-6,-2],a0:[-22,0,112,-22],look:-36}};
function pose(R,q,d){const ld=(q.ld||0)*(1-(q.kn||0)),LP=LD[RKEY(R)];const A_=cl(q.amp,0,1),fl=q.fly*(1-(q.ld||0)),kn=q.kn||0,bk=q.back||0,gu=q.guard||0,v=Math.abs(q.sp),g=gaitAt(R,v),u0=((q.ph/(2*PI))%1+1)%1,sc=A_*(.35+.65*cl(g.st/g.L,0,1)),w0=Math.cos(2*PI*u0),pc=punchAt(R,q),pg=(1-A_)*(1-q.fly),sw_=(q.sh||0)*(1-q.fly)*(1-(q.kn||0)),sg=sw_*(1-A_);
 const free=(1-fl)*(1-kn),lean=q.lean+g.le*D*sc*free*(q.sp<0?-.3:1)+q.sp*.0007*fl*2-(q.hit||0)*.16+kn*.1-bk*.07+(q.or?q.or.le:0)+pc.lean+sw_*.1+LP.le*D*ld+(R.dl=damp(R.dl||0,q.ds?.17:0,q.ds?45:11,d))*(1-fl);
 const hipY=R.hip-1.1-pc.dip*(1-fl)-sg*17-g.dr*sc-g.bo*sc*Math.cos(4*PI*(u0-g.lo)),sway=g.sw*sc*Math.cos(2*PI*(u0-.3))*free,ow=q.or?q.or.w:0,k0=cl(Math.max(kn,q.cr||0,bk,ow,ld)*3,0,1);let low=1e9;
 for(let i=0;i<2;i++){const f=footAt(R,g,(u0+i/2)%1,A_),fp=f[2]-(i?sg*26:0);if(i&&sg)f[1]+=R.foot.tz*.42*sg;if(pc.on&&i===(pc.a?1:0))f[1]+=pg*7*Math.sin(PI*cl((q.pt-.06)/(PU[q.pk].t1-.06)));const l=ik(R,f[0]+(i?-44:25)*sg-pc.z*pg+pc.st*pg*(i===(pc.a?1:0)?-13:13),f[1]-hipY);let H=l[0]+lean/D*free,Q=l[1],an=-fp-lean/D*free+H-Q;const cr=q.cr*(1-fl);
  const fs=fl*cl((lean-.18)/.45,0,1);H=mix(H,mix(i?-4:16,i?-10:0,fs),fl);Q=mix(Q,mix(i?16:38,i?10:22,fs),fl);H+=cr*28;Q+=cr*56;H+=(bk*(i?-9:9)+ow*(i?-13:17))*(1-fl);Q+=ow*14*(1-fl);Q+=bk*8*(1-fl);H=mix(H,i?2:R.kn,kn);Q=mix(Q,i?92:R.kn,kn);an=mix(an,H-Q,Math.max(k0,kn));an=mix(mix(an,-8+H-Q,fl),i?-2:0,kn);if(ld){H=mix(H,LP.H[i]+LP.le,ld);Q=mix(Q,LP.Q[i],ld);an=mix(an,i?LP.an[1]:LP.H[0]-Q+LP.an[0],ld);}an=cl(an,-52,38);
  R.leg(i,H,Q,an,-sway/(R.hip*.86)+(i?-1:1)*4.5*D*(1-fl)*(1-kn)*(1-A_*.75)*(1-ld)+LP.ab[i]*D*ld);low=Math.min(low,R.low(H-LP.le*ld,Q));}
 const by=mix(hipY-R.hip,-low*R.u,k0)*(1-fl);EU.set(lean,0,0);HP.set(0,R.hip,0).applyEuler(EU);const pv=1-kn;R.body.rotation.set(lean,0,LP.ro*D*ld);R.body.position.set(sway,by+(R.hip-HP.y)*pv,-HP.z*pv+pc.z*pg);R.body.position.y+=LP.dy*ld;R.bob=(by+g.dr*sc)*(k0>.5?0:1);
 /* 허리: 앞으로 나간 다리와 반대쪽 어깨가 나간다 */
 const pt=pc.yaw-sw_*.2+(q.or&&q.or.yaw||0),wt=g.tw*D*sc*w0*free*(1-bk);R.pt=pt;R.wt=wt;R.tor.rotation.set(sc*free*.012*Math.cos(4*PI*(u0-g.lo-.06))+LP.bend*D*ld,(pt+wt)*(1-ld)+LP.tw*D*ld,-sway*.012+LP.ti*D*ld);R.hd=[-lean*(.75*free*sc+.62*fl)-(q.or?q.or.look:0),-wt*.85-pt*.75-LP.tw*D*ld*.8];R.hd[0]+=LP.look*D*ld;
 const T=q.play;for(let i=0;i<2;i++){let tw=0;const fw=(i?1:-1)*Math.cos(2*PI*(u0-.02)),k=sc*(1-gu),F=Math.max(0,fw),Bk=Math.max(0,-fw),m=ss(-1,1,fw);
  let rx=4+Math.sin(time*1.1+i)*.7,ry=0,rz=7,el=-13;if(q.rd){rx=mix(rx,-32,q.rd);ry=mix(ry,-8,q.rd);rz=mix(rz,0,q.rd);el=mix(el,-86,q.rd);}const gx=mix(g.ab,-g.af,m),ge=-mix(g.eb,g.ef,m);rx=mix(rx,gx,k);el=mix(el,ge,k);ry=mix(ry,-9*F,k);rz=mix(rz,g.az*(.35+Bk),k);
  rx=mix(rx,18,fl);el=mix(el,-20,fl);ry=mix(ry,14,fl);rz*=1-fl;rx=mix(rx,-38,gu);el=mix(el,-76,gu);ry=mix(ry,-8,gu);if(q.hit)rx+=22*q.hit;if(sw_){if(i){rx=mix(rx,40,sw_);rz=mix(rz,13,sw_);el=mix(el,-12,sw_);ry=mix(ry,0,sw_);}else{rx=mix(rx,R===B?-74:-58,sw_);ry=mix(ry,-20,sw_);rz=mix(rz,0,sw_);el=mix(el,-34,sw_);}}
  if(pc.on&&pc.a===i){const k=pc.mixIn,P=pc.arm;rx=mix(rx,P[0],k);ry=mix(ry,P[1],k);rz=mix(rz,P[2],k);el=mix(el,P[3],k);tw=P[4]*k;}else if(pc.on){const k=pc.mixIn;rx=mix(rx,-34,k);ry=mix(ry,-8,k);rz=mix(rz,0,k);el=mix(el,-92,k);}
  rx=mix(rx,26,bk);ry=mix(ry,16,bk);el=mix(el,-12,bk);rz=mix(rz,44,bk);if(q.or){const o=q.or;if(i){rx=mix(rx,o.rx,o.a);ry=mix(ry,o.ry,o.a);rz=mix(rz,0,o.a);el=mix(el,o.el,o.a);}else{rx=mix(rx,26,ow);rz=mix(rz,20,ow);el=mix(el,-52,ow);}}if(ld){const P=i?LP.a1:LP.a0;rx=mix(rx,P[0],ld);ry=mix(ry,P[1],ld);rz=mix(rz,P[2],ld);el=mix(el,P[3],ld);tw*=1-ld;}R.arm(i,rx,ry,rz,el,q.or?undefined:tw);}
 armEx(R,LP.ex*ld);R.flow=damp(R.flow||0,sc*free*(.1+.38*g.r),4,d);R.extra(q,d);}
{const w=new THREE.Group();w.position.y=-505;RV.torso.parent.add(w);rv.updateMatrixWorld(true);w.attach(RV.torso);B.tor=w;seat(B);}

/* ───── 가슴 레이저 ───── */
for(const[k,c]of[['Y',0xffb52e],['GN',0x4cff3a],['CORE',0xffd95e]])RV.glow[k].emissive.set(c);
const beam=new THREE.Group();RV.emb.add(beam);{const T=RV.rot([[282,369],[702,369],[492,735]],0);for(const[q,e,c,o]of[[1.5,3.6,0xe0170f,.55],[1.1,2.6,0xff6a2a,.75],[.6,1.5,0xfff3dc,1]]){const p=[],a=T.map(([x,y])=>[x*q,-y*q,14]),b=T.map(([x,y])=>[x*e,-y*e,1000]);for(let i=0;i<3;i++){const j=(i+1)%3;p.push(...a[i],...a[j],...b[j],...a[i],...b[j],...b[i]);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false}));m.frustumCulled=false;beam.add(m);}}
const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,240,190,1)');r.addColorStop(.3,'rgba(255,200,80,.55)');r.addColorStop(1,'rgba(255,170,40,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);})();
const halo=()=>new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false,fog:false})),h1=halo(),h2=halo();h1.position.z=34;RV.emb.add(h1);sc.add(h2);
const lamp=new THREE.PointLight(0xffc24a,0,260,1.2);lamp.position.z=60;RV.emb.add(lamp);
/* 건물에 덜 가리는 쪽에서 찍기 */
function side(){return 1;}
function glowSet(ch,b,len,hit){RV.glow.Y.emissiveIntensity=ch*.45;RV.glow.GN.emissiveIntensity=ch*.45;RV.glow.CORE.emissiveIntensity=ch*2.4;h1.visible=ch>.01;h1.material.opacity=ch*.28+b*.3;h1.scale.setScalar(240+ch*90+b*110);lamp.intensity=ch*160+b*420;beam.visible=b>.01;const k=.3+.7*b;beam.scale.set(k,k,Math.max(.01,len/BU/1000));h2.visible=b>.1&&!!hit;if(hit){h2.position.copy(hit);h2.scale.setScalar(58+Math.random()*14);h2.material.opacity=b*.7;}}
glowSet(0,0,1,null);const hitP=new THREE.Vector3();
function laser(d){if(S.oz||S.pz||S.mz||S.sz||S.wz)return;if(!S.lz){if(S.mode==='play')S.lc=S.rb===CN?S.rc/RG:Math.min(1,S.lc+d/lct(S));S.ch=S.beam=0;S.back=damp(S.back,0,5,d);if(S.rb===B||S.glowOn){glowSet(0,0,1,null);S.glowOn=0;}return;}
 const o=S.lt;S.lt+=d;const t=S.lt;S.glowOn=1;S.lc=0;S.back=ss(0,.75,t)*(1-ss(3.5,4.1,t));S.ch=ss(.25,1.3,t)*(1-ss(3.2,3.8,t));S.beam=ss(1.4,1.52,t)*(1-ss(3.1,3.35,t))*(1-.06*Math.sin(t*70));
 if(o<1.4&&t>=1.4){boom(.5,80,1.2,1500);S.shake=.45;S.lhit={};}
 let len=1500,hit=null;if(S.beam>.3){const fx=Math.sin(S.h),fz=Math.cos(S.h),y=S.y+122;const go=(x,z)=>{const a=x-S.x,b=z-S.z;return[a*fx+b*fz,Math.abs(a*fz-b*fx)];};
  const reach=cl((t-1.4)*2600,0,1500);len=reach;const[l,w]=go(E.x,E.z);if(l>20&&l<reach&&w<42&&y<155&&E.down<=0&&!S.miss){len=l-6;hit=1;E.st=.5;E.kx=damp(E.kx,fx*70,6,d);E.kz=damp(E.kz,fz*70,6,d);if(!S.lhit.e){S.lhit.e=1;hurt(E,SD.정시);}if(Math.random()<d*22)puff(S.x+fx*len,y,S.z+fz*len,2,20,40,0xffe0a0,.7,.8);}
  if(wreckLine(S.x,S.z,fx,fz,len,30,95,y))rumble(.35,60,.7);
  hitP.set(S.x+fx*len,y,S.z+fz*len);S.shake=Math.max(S.shake,.12);}
 if(o<3.2&&t>=3.2&&S.lhit&&S.lhit.e){if(E.hp<=0)ko(E);else say(`정시 명중! ${SD.정시}`,1.6);}
 glowSet(S.ch,S.beam,len,hit?hitP:null);if(t>4.1){S.lz=false;S.lt=0;S.vj=1;}}

let AT=S,DF=E;
