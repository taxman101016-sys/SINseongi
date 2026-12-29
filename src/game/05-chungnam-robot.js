/* ═════ 충남고 로봇 ═════ */
const CNU=15.6;/* 모델 한 칸 = m. 대성고와 키를 맞춘 값 */
const cnG=new THREE.Group(),cnB=new THREE.Group(),cnS=new THREE.Group();cnG.add(cnB);cnB.add(cnS);cnS.scale.setScalar(CNU);sc.add(cnG);cnG.visible=false;
const CJ={},CNMAT={};let CNH=null,CNL=null;
for(const j of['body','tor'])cnS.add(CJ[j]=new THREE.Group());for(const j of['head','glass'])CJ.tor.add(CJ[j]=new THREE.Group());
for(const q of['P','N']){for(const[j,p]of[['th','S'],['pad','tor'],['ua','tor']])(p==='S'?cnS:CJ[p]).add(CJ[j+q]=new THREE.Group());for(const[j,p]of[['kn','th'],['sh','th'],['ft','sh'],['fa','ua']])CJ[p+q].add(CJ[j+q]=new THREE.Group());CJ['ua'+q].rotation.order='YXZ';CJ['fa'+q].rotation.order='YXZ';}
const CN={name:'충남고',root:cnG,body:cnB,tor:CJ.tor,u:CNU,eye:[0,124.5,16.2],cy:90,py:-86,kn:108,hip:6.2*CNU,seg:{a:2.45*CNU,b:3.14*CNU,dz:-.045},foot:{h:.62*CNU,hz:-.63*CNU,tz:1.28*CNU},own:null,
 leg(i,H,Q,ank,ab=0){const q=i?'N':'P',a=ab-(i?-1:1)*4*D;CJ['th'+q].rotation.set(-H*D,0,a);CJ['sh'+q].rotation.x=Q*D;CJ['kn'+q].rotation.x=Q*.42*D;CJ['ft'+q].rotation.set(ank*D,0,-a);},
 low:(H,Q)=>6.2-2.45*Math.cos(H*D)-Math.max(3.13*Math.cos((H-Q)*D)+.62,.45),
 arm(i,rx,ry,rz,el,tw){const q=i?'N':'P',g=i?-1:1,o=this.own;rz-=3;{const c=ss(-50,-90,el)*(rx>-50?1:0);rx+=16*c;rz+=9*c;el+=10*c;}
  /* 로켓포를 쏘는 팔은 앞으로 뻗어 겨눈다 */const k=o&&o.rkt<RK.pose&&o.rki===i?ss(0,.12,o.rkt)*(1-ss(RK.pose-.22,RK.pose,o.rkt)):0;if(k){rx=mix(rx,-88-(o.rkp||0)/D-(this.lean||0)/D,k);ry=mix(ry,0,k);rz=mix(rz,4,k);el=mix(el,-2,k);tw=mix(tw||0,-90,k);}
  const f=CJ['fa'+q];if(tw!==undefined)f.rotation.y=tw*g*D;CJ['ua'+q].rotation.set(rx*D,ry*g*D,rz*g*D);f.rotation.x=Math.max(el,-104)*D;f.position.y=this.fy-.34*ss(-30,-75,rx)*ss(-75,-12,el);
  CJ['pad'+q].rotation.set(cl(rx,-110,50)*.26*D,0,cl(rz,-10,90)*.5*g*D);},
 fist:(i,v)=>CJ[i?'faN':'faP'].localToWorld(v.set(i?-.02:.02,-1.94,.06)),
 extra(q){this.lean=q.lean||0;CJ.head.rotation.x=(q.kn||0)*.3+R0(this)[0];CJ.head.rotation.y=R0(this)[1];}};
const RK={cd:2,dmg:12,range:240,speed:430,pose:.62};
async function cnLoad(){const b=atob(self.CNM),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);self.CNM='';
 let buf=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const n=new DataView(buf).getUint32(0,true),H=CNH=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));buf=buf.slice(4+n);
 const V3=a=>new THREE.Vector3(...a),par={head:'tor',glass:'tor'};for(const q of['P','N'])Object.assign(par,{['pad'+q]:'tor',['ua'+q]:'tor',['kn'+q]:'th'+q,['sh'+q]:'th'+q,['ft'+q]:'sh'+q,['fa'+q]:'ua'+q});
 for(const j in CJ){CJ[j].position.copy(V3(H.piv[j]));if(par[j])CJ[j].position.sub(V3(H.piv[par[j]]));}CJ.glass.position.set(0,-H.piv.tor[1],0);CN.fy=CJ.faP.position.y;
 const steel=new THREE.MeshPhysicalMaterial({vertexColors:true,color:0xffffff,metalness:.78,roughness:.29,clearcoat:.8,clearcoatRoughness:.07,envMap:envT,envMapIntensity:1.15}),lk=new THREE.MeshPhysicalMaterial({color:0xb9bfc8,metalness:.7,roughness:.28,envMap:envT,envMapIntensity:1.1});
 const vis=new THREE.MeshPhysicalMaterial({vertexColors:true,metalness:.25,roughness:.15,clearcoat:1,clearcoatRoughness:.05,envMap:envT,envMapIntensity:.9});GM.set('cnS',steel);GM.set('cnL',lk);GM.set('cnV',vis);
 Object.assign(CNMAT,{steel,visor:vis,paint:new THREE.MeshStandardMaterial({vertexColors:true,metalness:.06,roughness:.55}),glass:new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.34,depthWrite:false,roughness:.1})});
 const pal=H.pal.map(c=>new THREE.Color(c.split('@')[0]));
 for(const p of H.parts){const q=new Int16Array(buf,p.p,p.n*3),P=new Float32Array(p.n*3),c=new Uint8Array(buf,p.c,p.n),C=new Float32Array(p.n*3);for(let i=0;i<P.length;i++)P[i]=q[i]*H.q;for(let i=0;i<p.n;i++){const k=pal[c[i]];const f=p.k==='steel'?1.12:1;C[i*3]=k.r*f;C[i*3+1]=k.g*f;C[i*3+2]=k.b*f;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(buf,p.m,p.n*3),3,true));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(new THREE.BufferAttribute(p.big?new Uint32Array(buf,p.i,p.t):new Uint16Array(buf,p.i,p.t),1));
  const m=new THREE.Mesh(g,CNMAT[p.k]);m.castShadow=p.k!=='glass';m.receiveShadow=true;if(p.k==='glass')m.renderOrder=2;CJ[p.j].add(m);}
 {const L=H.link,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(buf,L.p,L.n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(buf,L.m,L.n*3),3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,L.i,L.t),1));g.scale(CNU,CNU,CNU);CNL=new THREE.InstancedMesh(g,lk,CHN);CNL.count=0;CNL.frustumCulled=false;CNL.castShadow=true;sc.add(CNL);}
 for(const c of H.chains){const N=Math.max(8,Math.round(c.n/2)),L=c.n*CHP;WC.push({p:V3(c.p).sub(V3(H.piv.tor)),n:N,l:L/(N-1),L,x:new Float32Array(N*3),o:new Float32Array(N*3),on:false,s:c.p[0]>0?1:-1,i:Math.round((Math.abs(c.p[0])-2)/.45),P:new Float32Array(PM_*3)});}
 seat(CN);}
/* ───── 사슬: 평소에는 매달려 흔들리고, 필살기와 각성 때는 길게 뻗는다 ───── */
const CHN=2200,CHP=.15286624*CNU,PM_=30,WC=[],XC=[];let chn=0;
/* 각성 때 몸에서 튀어나오는 사슬: [관절, 나오는 자리, 뻗는 방향(오른쪽·위·앞), 길이, 나오는 순서] */
for(const s of[1,-1])for(const[j,p,d,L,k]of[['tor',[.95,.5,.1],[1,.1,.5],100,0],['tor',[.9,.95,-.25],[1,.35,-.15],96,0],['pad',[.35,.35,0],[.7,1,.25],100,1],['pad',[.1,.4,-.3],[.35,1.1,-.3],92,1],['th',[.45,-.75,.2],[1,.15,.6],84,2],['sh',[.75,-1.2,.1],[1,.3,.35],78,2]]){const q=s>0?'P':'N';XC.push({j:j==='tor'?j:j+q,p:new THREE.Vector3(p[0]*s,p[1],p[2]),d:[d[0]*s,d[1],d[2]],L,k,s,P:new Float32Array(PM_*3)});}
const c0=new THREE.Vector3(),c1=new THREE.Vector3(),c2=new THREE.Vector3(),c3=new THREE.Vector3(),cq=new THREE.Quaternion(),cr=new THREE.Quaternion(),cm4=new THREE.Matrix4(),cU=new THREE.Vector3(0,1,0),cQ=[0,1].map(i=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),i*PI/2)),cS=new THREE.Vector3();
function layC(P,n,k=1){const pt=CHP*k;let acc=pt*.5,j=0;for(let i=1;i<n;i++){const a=i*3-3,b=i*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],l=Math.hypot(x,y,z);if(l<.01)continue;c1.set(x/l,y/l,z/l);cq.setFromUnitVectors(cU,c1);while(acc<=l){if(chn>=CHN)return;c0.set(P[a]+c1.x*acc,P[a+1]+c1.y*acc,P[a+2]+c1.z*acc);cr.copy(cq).multiply(cQ[j&1]);cm4.compose(c0,cr,cS.set(k,k,k));CNL.setMatrixAt(chn++,cm4);j++;acc+=pt;}acc-=l;}}
function chainSim(o,d){const h=Math.min(d,.05)/3,fr=Math.exp(-1.1*h);for(const c of WC){c0.copy(c.p);CJ.tor.localToWorld(c0);const x=c.x,q=c.o,n=c.n;
  if(!c.on||Math.hypot(x[0]-c0.x,x[1]-c0.y,x[2]-c0.z)>90){c.on=true;for(let i=0;i<n;i++){x[i*3]=q[i*3]=c0.x;x[i*3+1]=q[i*3+1]=Math.max(2,c0.y-c.l*i);x[i*3+2]=q[i*3+2]=c0.z;}}
  const ox=x[0],oy=x[1],oz=x[2];for(let s=1;s<=3;s++){x[0]=mix(ox,c0.x,s/3);x[1]=mix(oy,c0.y,s/3);x[2]=mix(oz,c0.z,s/3);
   for(let i=1;i<n;i++){const a=i*3,vx=(x[a]-q[a])*fr,vy=(x[a+1]-q[a+1])*fr,vz=(x[a+2]-q[a+2])*fr;q[a]=x[a];q[a+1]=x[a+1];q[a+2]=x[a+2];x[a]+=vx+Math.sin(time*1.3+i*.4+c.i)*.6*h*h*20;x[a+1]+=vy-150*h*h;x[a+2]+=vz;}
   for(let it=0;it<5;it++)for(let i=1;i<n;i++){const a=i*3,b=a-3,dx=x[a]-x[b],dy=x[a+1]-x[b+1],dz=x[a+2]-x[b+2],l=Math.hypot(dx,dy,dz)||1e-4,e=(l-c.l)/l,w=i===1?1:.5;x[a]-=dx*e*w;x[a+1]-=dy*e*w;x[a+2]-=dz*e*w;if(i>1){x[b]+=dx*e*.5;x[b+1]+=dy*e*.5;x[b+2]+=dz*e*.5;}}
   const by=o.y||0;for(let i=2;i<n;i++){const a=i*3;if(x[a+1]<1.6){x[a+1]=1.6;q[a]=mix(q[a],x[a],.3);q[a+2]=mix(q[a+2],x[a+2],.3);}if(x[a+1]<by+135){const dx=x[a]-o.x,dz=x[a+2]-o.z,r=Math.hypot(dx,dz),R=x[a+1]>by+80?20:27;if(r<R&&r>.01){x[a]=o.x+dx/r*R;x[a+2]=o.z+dz/r*R;}}}}}}
/* 매달린 사슬을 PM_개 점으로 */
function hang(c,P){const n=c.n;for(let i=0;i<PM_;i++){const u=i/(PM_-1)*(n-1),a=Math.min(n-2,Math.floor(u)),f=u-a;for(let k=0;k<3;k++)P[i*3+k]=mix(c.x[a*3+k],c.x[a*3+3+k],f);}}
const blend=(P,T,k)=>{for(let i=0;i<PM_*3;i++)P[i]=mix(P[i],T[i],k);},TP=new Float32Array(PM_*3),TQ=new Float32Array(PM_*3);
/* 로봇 기준 방향(오른쪽 x·위 y·앞 z)을 세계 방향으로 */
const dirW=(o,d,v)=>{const f=Math.sin(o.h),c=Math.cos(o.h);return v.set(c*d[0]+f*d[2],d[1],-f*d[0]+c*d[2]).normalize();};
/* 꿈틀대는 사슬 */
function tend(A_,dv,L,s,P,w=1){const sx=dv.z,sz=-dv.x;for(let i=0;i<PM_;i++){const u=i/(PM_-1),e=Math.sin(u*5.2-time*4.6+s)*u*13*w,g=Math.sin(u*3.7-time*3.1+s*2.3)*u*15*w-u*u*16;P[i*3]=A_.x+dv.x*L*u+sx*e;P[i*3+1]=Math.max(2,A_.y+dv.y*L*u*.8+g);P[i*3+2]=A_.z+dv.z*L*u+sz*e;}}
/* 채찍: 옆에서 휘어 들어가 상대 몸을 지나간다 */
function lash(A_,dv,T,s,P){const dx=T.x-A_.x,dz=T.z-A_.z,r=Math.hypot(dx,dz)||1,fx=dx/r,fz=dz/r,y=(T.y||0)+58+((s*37)%62),b=30+(s*13)%26;c2.set(A_.x+dv.x*55,A_.y+dv.y*40+16,A_.z+dv.z*55);c3.set(T.x-fx*4+fz*Math.sign(dv.x*fz-dv.z*fx||1)*b,y+26,T.z-fz*4-fx*Math.sign(dv.x*fz-dv.z*fx||1)*b);const sg=-Math.sign(dv.x*fz-dv.z*fx||1),ex=T.x+fx*6+fz*sg*24,ey=y-18,ez=T.z+fz*6-fx*sg*24;
 for(let i=0;i<PM_;i++){const u=i/(PM_-1),v=1-u,a=v*v*v,b_=3*v*v*u,c=3*v*u*u,e=u*u*u;P[i*3]=a*A_.x+b_*c2.x+c*c3.x+e*ex;P[i*3+1]=Math.max(2,a*A_.y+b_*c2.y+c*c3.y+e*ey);P[i*3+2]=a*A_.z+b_*c2.z+c*c3.z+e*ez;}}
/* 상대에게 쏘아 감는 사슬. g 뻗은 정도 wr 감긴 정도 */
function grab(A_,T,g,wr,s,i,P){const y0=(T.y||0)+46+i*21+(s>0?6:0),dx=T.x-A_.x,dz=T.z-A_.z,r=Math.hypot(dx,dz)||1,R=30,ax=T.x-dx/r*R,az=T.z-dz/r*R,a0=Math.atan2(ax-T.x,az-T.z),K=17;
 for(let q=0;q<PM_;q++){let x,y,z;if(q<K){const u=q/(K-1),w=(1-wr)*Math.sin(u*9-time*30+i*2+s)*9*u*(1-u)*2+Math.sin(u*PI)*-7*(1-wr*.75);x=mix(A_.x,ax,u*g);z=mix(A_.z,az,u*g);y=mix(A_.y,y0,u*g)+w;x+=dz/r*Math.sin(u*PI)*s*8*(1-wr*.8);z-=dx/r*Math.sin(u*PI)*s*8*(1-wr*.8);}
  else{const u=(q-K+1)/(PM_-K),a=a0+s*u*PI*2.2*wr;x=mix(mix(A_.x,ax,g)+dx/r*14*u*g*(1-wr),T.x+Math.sin(a)*R,wr);z=mix(mix(A_.z,az,g)+dz/r*14*u*g*(1-wr),T.z+Math.cos(a)*R,wr);y=mix(mix(A_.y,y0,g),y0+u*9-4,wr);}
  P[q*3]=x;P[q*3+1]=Math.max(2,y);P[q*3+2]=z;}}
const cnOwn=()=>S.rb===CN?S:E.rb===CN?E:(S.mode==='title'||S.mode==='pick')?X3:null;
function cnDraw(d){if(!CNL)return;const o=cnOwn();chn=0;const vis=!!o&&CN.root.visible&&S.mode!=='vs';if(!vis){CNL.count=0;for(const c of WC)c.on=false;rkDraw(d);return;}
 CN.root.updateMatrixWorld(true);chainSim(o,d);const T=foe(o),mz=S.mz&&AT===o,wz=S.wz&&AT===o,t=S.lt,aw=o.aw>0&&!mz?Math.min(cl((AW.dur-o.aw)/.3+.6,0,1),cl(o.aw/.5,0,1)):0,wt=o.wt===undefined?9:o.wt,pl=o.pull;
 const hit=wt<.62?ss(.1,.2,wt)*(1-ss(.28,.6,wt)):0,cock=wt<.2?ss(0,.09,wt)*(1-ss(.1,.17,wt)):0;
 for(const c of WC){hang(c,c.P);c0.set(c.P[0],c.P[1],c.P[2]);const A_=c3.clone().copy(c0),sd=c.s*3+c.i*1.7;let k=1;
  if(mz){const up=ss(MT.ri,MT.up,t)*(1-ss(MT.off,MT.off+.9,t));if(up>0){dirW(o,[c.s*(.55+.28*(2-c.i)),.95-.32*(2-c.i)*.6,-.25],c1);const dv=c1.clone();tend(A_,dv,mix(c.L,115,up),sd,TP,1);blend(c.P,TP,up);const g=ss(MT.shot,MT.grab,t+c.i*.03),wr=S.miss?0:ss(MT.grab-.02,MT.grab+.22,t),rel=S.miss?ss(MT.grab+.5,MT.grab+1.1,t):ss(MT.hit-.02,MT.hit+.16,t);if(g>0){const TT=S.miss?S.mg:T;grab(A_,TT,g,wr,c.s,c.i,TP);blend(c.P,TP,ss(MT.shot,MT.shot+.12,t)*(1-rel));}k=1+.45*up;}}
  else if(wz){const up=ss(1.0+c.i*.1,2.2,t);dirW(o,[c.s*(.6+.22*(2-c.i)),.9-.2*(2-c.i),-.3],c1);const dv=c1.clone();tend(A_,dv,mix(c.L,108,up),sd,TP,1.1);blend(c.P,TP,up);k=1+.25*up;}
  else if(aw>0||pl){if(aw>0){dirW(o,[c.s*(.7+.2*(2-c.i)),.72-.2*(2-c.i),-.15],c1);const dv=c1.clone();tend(A_,dv,mix(c.L,100,aw),sd,TP,1);blend(c.P,TP,aw);if(cock||hit){tend(A_,dirW(o,[c.s*.5,1.1,-.8],c1).clone(),90,sd,TP,.5);blend(c.P,TP,cock);lash(A_,dv,T,sd*4+9,TP);blend(c.P,TP,hit);}k=1+.25*aw;}
   if(pl){const g=ss(0,.26,pl.t),wr=ss(.24,.4,pl.t),rel=ss(PLT.rel,PLT.end,pl.t);grab(A_,T,g,wr,c.s,c.i,TP);blend(c.P,TP,ss(0,.1,pl.t)*(1-rel));k=1.35;}}
  layC(c.P,PM_,k);}
 for(const c of XC){const e=wz?ss(1.15+c.k*.62+(c.s>0?0:.12),1.55+c.k*.62+(c.s>0?0:.12),t):aw;if(e<=.01)continue;c0.copy(c.p);CJ[c.j].localToWorld(c0);const A_=c0.clone(),dv=dirW(o,c.d,c1).clone(),sd=c.k*2.1+c.s*1.3+c.L;
  tend(A_,dv,c.L*e*(1+.18*Math.sin(Math.min(1,e)*PI)),sd,c.P,.9*e);if(!wz&&!pl&&(cock||hit)){tend(A_,dirW(o,[c.d[0]*.7,c.d[1]+.7,c.d[2]-.9],c1).clone(),c.L*.9,sd,TP,.5);blend(c.P,TP,cock);lash(A_,dv,T,sd*3+c.k*17,TP);blend(c.P,TP,hit);}layC(c.P,PM_,1.22);}
 CNL.count=chn;CNL.instanceMatrix.needsUpdate=true;rkDraw(d);}
/* ───── 로켓포: 팔의 노란 날에서 한 발씩 번갈아 ───── */
const ROC=[];{const b=new THREE.CylinderGeometry(3.1,3.1,15,14);b.rotateX(PI/2);const n=new THREE.ConeGeometry(3.1,8,14);n.rotateX(PI/2);n.translate(0,0,11.5);const y=mat(0xf0c43c,.5),w=mat(0xe3e6ea,.5),k=mat(0x22468c,.5);for(const m of[y,w,k])m.flatShading=false;
 for(let i=0;i<8;i++){const g=new THREE.Group();g.add(new THREE.Mesh(b,w),new THREE.Mesh(n,y));for(let f=0;f<4;f++){const q=new THREE.Mesh(new THREE.BoxGeometry(.7,8,6),k);q.position.set(0,Math.cos(f*PI/2)*4.4,-6);q.position.x=Math.sin(f*PI/2)*4.4;q.rotation.z=-f*PI/2;g.add(q);}const h=halo();h.position.z=-13;h.scale.setScalar(26);g.add(h);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.visible=false;sc.add(g);ROC.push({g,t:-1,p:new THREE.Vector3(),v:new THREE.Vector3(),o:null,real:false,sm:0});}}
const rkMz=(i,v)=>CJ[i?'faN':'faP'].localToWorld(v.set(i?-.24:.24,-1.13,-.18));
function rkFire(o){if(o.rb!==CN||S.mode!=='play'||S.lz||S.over||o.down>0||o.lk>0||(o.rkc||0)>0||o.shOn||o.lt2<.45)return false;const T=foe(o),dx=T.x-o.x,dz=T.z-o.z,r=Math.hypot(dx,dz)||1,dy=(T.y||0)-(o.y||0);
 let a=wrap(Math.atan2(dx,dz)-o.h);const see=T.down<=0&&Math.abs(a)<.75;o.rkc=RK.cd;o.rki=o.pt<PCD?1-PU[o.pk].a:((o.rki||0)+1)%2;o.rkt=0;o.rkq=1;o.rka=see?a:0;o.rkp=see?cl(Math.atan2(dy-20,Math.max(60,r)),-.7,.9):0;if(o===S&&S.net)nev('k',r2(o.rka),r2(o.rkp),o.rki);return true;}
function rkGo(o,real){const s=ROC.find(q=>q.t<0);if(!s)return;CN.root.updateMatrixWorld(true);rkMz(o.rki,s.p);const T=foe(o),a=o.h+(o.rka||0);s.v.set(Math.sin(a)*Math.cos(o.rkp),Math.sin(o.rkp),Math.cos(a)*Math.cos(o.rkp));if(T.down<=0&&Math.abs(o.rka)>0){c0.set(T.x,(T.y||0)+88,T.z).sub(s.p).normalize();if(c0.dot(s.v)>.55)s.v.copy(c0);}s.t=0;s.o=o;s.real=real;s.sm=0;puff(s.p.x,s.p.y,s.p.z,5,9,26,0xe9ecef,.6,.8);const n=1/(1+Math.pow(Math.hypot(S.x-o.x,S.z-o.z)/420,2));boom(.42*n,120,.35,2000);boom(.2*n,300,.25,3000);if(o===S)S.shake=Math.max(S.shake,.16);}
const RG=8;function rkCharge(o){if(o.rb!==CN||o.rc>=RG)return;o.rc++;if(o===S&&o.rc>=RG)setTimeout(()=>{if(S.mode==='play'&&!S.over&&S.rb===CN&&S.rc>=RG)say(coarse?'모의 준비 완료!':`모의 준비 완료! ${KY('sp')} 키로 써`,2.2);},650);}
function rkHit(o,T,x,y,z,fx,fz){const dx=o.x-T.x,dz=o.z-T.z,r=Math.hypot(dx,dz)||1;if(T.sh>.5&&(Math.sin(T.h)*dx+Math.cos(T.h)*dz)/r>.25){T.shn--;T.bk=1;T.kx=fx*22;T.kz=fz*22;if(T.shn<=0){T.shc=SHC;T.shT=0;say(T===S?`방패 끝! ${SHC}초 재정비`:'상대 방패를 뚫었어!',1.5);}else say(T===S?`로켓을 막았어! 방패 ${T.shn}번 남음`:'상대가 방패로 막았어',.9);return;}
 T.kx=fx*60;T.kz=fz*60;T.st=.45;if(T.lkc<=0){T.lk=.2;T.lkc=1.3;}hurt(T,RK.dmg);if(!S.net)rkCharge(o);if(T.hp<=0)ko(T);else say(T===S?`로켓에 맞았어! ${RK.dmg}`:`로켓 명중! ${RK.dmg}`,.8);}
const rkBoom=(p,k=1)=>{puff(p.x,p.y,p.z,8*k|0,20,46,0xffb25a,.55,.95);puff(p.x,p.y,p.z,6*k|0,26,34,0x6d6a66,1.1,.7);const n=1/(1+Math.pow(Math.hypot(S.x-p.x,S.z-p.z)/420,2));boom(.6*n,64,.6,900);S.shake=Math.max(S.shake,.26*n);};
function rkTick(d){for(const o of[S,E]){if(o.rb!==CN)continue;o.rkc=Math.max(0,(o.rkc||0)-d);if((o.rkt??9)<3)o.rkt=(o.rkt??9)+d;if(o.rkq&&o.rkt>=.15){o.rkq=0;if(!S.lz&&o.down<=0)rkGo(o,!(S.net&&o===E));}}
 for(const s of ROC){if(s.t<0)continue;s.t+=d;const L=RK.speed*d,n=Math.max(1,Math.ceil(L/9)),T=foe(s.o);let end=0;for(let j=0;j<n&&!end;j++){s.p.addScaledVector(s.v,L/n);const y=s.p.y-(T.y||0);
   if(S.lz)end=3;else if(T.down<=0&&Math.hypot(s.p.x-T.x,s.p.z-T.z)<36&&y>0&&y<150){end=1;if(s.real){const h=Math.hypot(s.v.x,s.v.z)||1,fx=s.v.x/h,fz=s.v.z/h;if(S.net)nev('j',r2(fx),r2(fz));else rkHit(s.o,T,s.p.x,s.p.y,s.p.z,fx,fz);}}
   else if(s.p.y<2)end=2;else{let b=0;near(GH,s.p.x,s.p.z,60,q=>{if(!b&&q.alive&&s.p.y<q.top&&Math.hypot(q.x-s.p.x,q.z-s.p.z)<q.r*.75)b=1;});if(b)end=2;else if(s.t*RK.speed>RK.range)end=2;}}
  if(end){if(end<3)rkBoom(s.p);if(end===2)wreck(s.p.x,s.p.z,26,s.v.x,s.v.z,70,s.p.y+18,Math.max(0,s.p.y-40));s.t=-1;continue;}if((s.sm-=d)<0){s.sm=.022;puff(s.p.x-s.v.x*16,s.p.y-s.v.y*16,s.p.z-s.v.z*16,1,6,5,0xdfe3e6,.8,.7);}}}
function rkDraw(){for(const s of ROC){s.g.visible=s.t>=0;if(!s.g.visible)continue;s.g.position.copy(s.p);c0.copy(s.p).add(s.v);s.g.lookAt(c0);}}
/* 가슴 유리창: 위쪽 모서리를 축으로 들려 올라간다 */
function cnGl(k){const g=CJ.glass,a=-k*1.75,y=8.11,z=.5;g.rotation.x=a;g.position.set(0,-CNH.piv.tor[1]+y-(y*Math.cos(a)-z*Math.sin(a)),z-(y*Math.sin(a)+z*Math.cos(a)));}
