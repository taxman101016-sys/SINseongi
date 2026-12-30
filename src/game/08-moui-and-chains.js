/* ═════ 충남고 필살기: 모의 ═════ 날개 사슬로 상대를 코앞까지 끌어와 주먹 한 방 */
const MT={ri:.1,up:1.2,shot:1.4,grab:1.72,yank:2.2,near:2.72,hit:3.3,land:4.45,off:4.3,out:5.7},MN=60;
const hS=halo();hS.material=hS.material.clone();hS.material.map=pufT;hS.material.color.set(0xd8e8ff);hS.visible=false;sc.add(hS);
function mClear(){S.mz=false;hS.visible=false;ORP.yaw=0;S.mg=null;}
function mFire(){const r=Math.hypot(E.x-S.x,E.z-S.z);if(E.down>0){say('상대가 일어나면 쓰자',1.4);return;}if(S.y>2){say('땅에 내려와서 쓰자',1.2);return;}if(S.net&&E.y>2){say('상대가 땅에 내려오면 쓰자',1.4);return;}if(r>520){say(`${E.rb.name} 로봇한테 더 가까이 가자`,1.4);return;}mStart(S);}
function mStart(o){cineOn(o,'모의','#0b2f7d');S.mz=true;o.lc=0;o.rc=0;o.or=Math.max(o.or,70);S.mg={x:DF.x,z:DF.z,y:DF.y||0};S.oy=DF.y||0;boom(.3,70,.6,900);if(S.net&&o===S)netSp('m');}
function moui(d){if(!S.mz)return;const o=S.lt;S.lt+=d;const t=S.lt,at=k=>o<k&&t>=k,fx=Math.sin(AT.oa),fz=Math.cos(AT.oa),ms=S.miss;AT.h=AT.oh+AT.od*ss(0,.35,t);AT.lc=0;
 const cu=$('cut');cu.style.opacity=ss(2.82,2.94,t)*(1-ss(3.5,3.75,t))*(ms?0:1);cu.style.transform=`skewX(-9deg) translateX(${(1-ss(2.82,3.02,t))*-60}px)`;
 if(at(.15)){S.shake=.2;boom(.3,150,.5,2600);}if(at(.7))rise();if(at(MT.shot)){boom(.5,210,.4,2800);S.shake=.25;}
 if(at(MT.grab)&&!ms){S.shake=.3;boom(.5,120,.4,2400);for(let i=0;i<4;i++)puff(DF.x,(DF.y||0)+50+i*22,DF.z,2,10,22,0xdfe8f2,.4,.9);}
 if(at(MT.yank)&&!ms){boom(.55,76,.7,1500);S.shake=.32;puff(DF.x,5,DF.z,10,30,50);}
 /* 상대 자리: 묶임 → 확 끌려옴 → 한 방 맞고 멀리 날아감 */
 const oy=S.oy,yk=cl((t-MT.yank)/(MT.near-MT.yank),0,1),ye=yk*yk*(3-2*yk),fly=cl((t-MT.hit)/(MT.land-MT.hit),0,1),push=1-Math.pow(1-fly,1.7);let hd=mix(AT.or,MN,ms?0:ye)+(ms?0:push*330),lat=ms?-S0(AT)*104*ss(MT.shot+.12,MT.grab+.1,t):0,y=0,x=AT.x+fx*hd+fz*lat,z=AT.z+fz*hd-fx*lat;const R=Math.hypot(x,z);if(R>FR-60){x*=(FR-60)/R;z*=(FR-60)/R;}
 DF.x=x;DF.z=z;DF.h=AT.oa+PI;S.ohd=hd;
 if(ms){DF.y=oy*(1-ss(.2,1,t))+Math.sin(PI*cl((t-MT.shot-.1)/.75,0,1))*34;DF.fl=Math.sin(PI*cl((t-MT.shot-.1)/.75,0,1));DF.tx=0;if(at(MT.grab+.75)){puff(DF.x,4,DF.z,8,30,40);boom(.35,50,.5,500);say(AT===S?'모의가 빗나갔어! 상대가 피했어':'모의를 피했어!',2.2);}}
 else if(t<MT.hit){DF.y=oy*(1-ye)+Math.sin(PI*yk)*26;DF.st=t>MT.grab?.35:0;DF.tx=t>MT.grab?mix(.07*Math.sin(t*34)*(1-ye),.26*Math.sin(PI*yk),yk>0?1:0):0;DF.fl=Math.sin(PI*yk)*.6;}
 else if(t<MT.land){DF.y=Math.sin(PI*Math.pow(fly,.8))*64;DF.fl=ss(0,.12,fly)*(1-ss(.8,1,fly));DF.tx=-(.75*ss(0,.15,fly)*(1-ss(.75,1,fly)));DF.st=.5;const v=wreck(DF.x,DF.z,60,fx,fz,140,DF.y+130,DF.y);if(v)S.shake=Math.max(S.shake,.3);}
 else{DF.y=DF.tx=DF.fl=0;if(at(MT.land)){wreck(DF.x,DF.z,100,fx,fz,90);trample(DF.x,DF.z,150);S.shake=.4;boom(.6,44,.9,420);puff(DF.x,4,DF.z,16,42,56);if(DF.hp<=0){DF.kn=.35;ko(DF);}else{DF.kn=.75;DF.st=.6;say(AT===S?`모의 명중! ${SD.모의}`:`모의에 맞았어! ${SD.모의}`,2.2);}}}
 if(at(MT.hit)&&!ms){S.shake=.6;boom(.9,52,1,1100);boom(.6,130,.5,2600);hurt(DF,SD.모의);const X=AT.x+fx*48,Z=AT.z+fz*48;puff(X,100,Z,14,26,80,0xffffff,.45,1);puff(X,100,Z,8,18,52,0x9cc6ff,.6,.9);puff(AT.x-fx*10,5,AT.z-fz*10,12,30,52);}
 /* 자세: 사슬을 펼치며 버티고, 끌어당기며 오른 주먹을 뒤로, 온몸으로 내지른다 */
 const w=ss(0,.35,t)*(1-(ms?ss(2.7,3.3,t):ss(4.9,5.6,t))),pull=ms?0:ss(MT.yank-.12,MT.near,t),p=ms?0:Math.pow(cl((t-(MT.hit-.13))/.13,0,1),2),out=ms?1:ss(4.5,5.3,t);
 ORP.w=w;ORP.a=ss(0,.25,t)*(ms?1-ss(2.6,3.2,t):1-out);ORP.look=0;const rec=ss(MT.shot,MT.shot+.1,t)*(1-ss(MT.shot+.25,MT.shot+.5,t));
 ORP.rx=mix(mix(24,58,pull),-90,p);ORP.ry=mix(mix(26,6,pull),-14,p);ORP.el=mix(mix(-34,-104,pull),0,p);ORP.le=(mix(mix(.02,-.13,pull),.24,p)-.08*rec)*(1-out);ORP.yaw=mix(mix(0,-.62,pull),.6,p)*(1-out);
 AT.crouch=(ms?.12*w:mix(mix(.18,.5,pull),.16,p))*w;AT.back=ms?0:0;
 if(t>(ms?3.4:MT.out)){oClear();S.lz=false;S.lt=0;S.vj=1;}}
function mDraw(){const t=S.lt,on=S.mz&&!S.miss&&t>MT.hit&&t<MT.hit+.4;hS.visible=on;if(on){const u=(t-MT.hit)/.4;hS.position.set(AT.x+Math.sin(AT.oa)*50,102,AT.z+Math.cos(AT.oa)*50);hS.scale.setScalar(90+u*240);hS.material.opacity=1-u*u;}}
function mCam(d,sy){const t=S.lt,g=AT.side||1,w=Math.max(1,1.3/cam.aspect),hd=S.ohd||200,P=(x,y,z)=>loc(oC,x,y,z);let k=0,hide=0;
 if(t<1.28){const u=ss(0,1.28,t);k=1;hide=1;cam.position.copy(P(g*mix(74,40,u)*w,mix(14,24,u),mix(150,186,u)*w));cam.lookAt(P(0,mix(100,122,u),0));cam.fov=64;}
 else if(t<2.78||S.miss){const e=S.miss?AT.or:hd,m=Math.max(240,e*.94);cam.position.copy(P(g*m*w,mix(96,74,ss(MT.yank,MT.near,t)),e*.5-mix(70,30,ss(MT.yank,MT.near,t))));cam.lookAt(P(0,92,e*.5));cam.fov=54;}
 else if(t<MT.hit-.1){const u=ss(2.78,MT.hit,t);cam.position.copy(P(mix(-118,-92,u)*w,mix(70,80,u),mix(-62,-46,u)*w));cam.lookAt(P(-6,mix(96,100,u),16));cam.fov=56;}
 else if(t<MT.hit+.42){const u=ss(MT.hit-.1,MT.hit+.42,t);cam.position.copy(P(g*mix(186,214,u)*w,mix(84,92,u),mix(48,66,u)));cam.lookAt(P(0,100,mix(42,74,u)));cam.fov=54;}
 else{const u=ss(MT.hit+.42,MT.land+.1,t);cam.position.copy(P(g*mix(165,190,u)*w,mix(104,100,u),-mix(120,150,u)*w));cam.lookAt(P(0,mix(100,72,u),mix(120,250,u)));cam.fov=56;}
 cam.position.y=Math.max(5,cam.position.y+sy*1.6);DF.rb.root.visible=!hide;/* 뒤에 쏟아지는 아우라: 처음부터 상대가 날아갈 때까지 이어진다 */const au=S.miss?1-ss(MT.grab+.5,MT.grab+1,t):1-ss(MT.hit+.75,MT.hit+1.15,t);rays.visible=au>.01;if(rays.visible)raysAt(t,2,ss(0,.15,t)*au,k||t>=2.78?1:.75);}
function raysAt(t,r,o,m=1){rays.position.copy(cam.position);rays.quaternion.copy(cam.quaternion);rays.translateZ(-1000);const H=2000*Math.tan(cam.fov*D/2)*1.02;rays.scale.set(H*cam.aspect,H,1);const q=rays.material.uniforms;q.t.value=calm?1:t;q.o.value=o;q.a.value=cam.aspect;q.r.value=r;q.m.value=m;}
/* ═════ 충남고 각성: 풀 사슬라이즈 ═════ 가까우면 1초마다 한꺼번에 채찍질, 10초마다 어디 있든 코앞으로 */
const WH={cd:1,dmg:35,r:150,push:70},PLT={go:.3,near:.82,rel:.84,end:1.15,cd:10,first:.7,d:76};
function cnTick(o,d,live){if((o.wt??9)<3)o.wt=(o.wt??9)+d;const T=foe(o),me_=!(S.net&&o===E);if(!live)return;
 if(me_)o.plc-=d;if(me_&&!o.pull){if(o.plc<=0&&T.down<=0){o.plc=Math.max(PLT.cd-.5,o.plc+PLT.cd);pullGo(o);if(S.net)nev('u');}
  o.whc=Math.max(0,(o.whc||0)-d);const r=Math.hypot(T.x-o.x,T.z-o.z,((T.y||0)-(o.y||0))*.9);if(o.whc<=0&&T.down<=0&&r<WH.r&&o.lk<=0){o.whc=WH.cd;whipGo(o);if(S.net)nev('w');}}
 if(me_&&o.whh&&o.wt>=.19){o.whh=0;const r=Math.hypot(T.x-o.x,T.z-o.z);if(T.down<=0&&r<WH.r+30&&Math.abs((T.y||0)-(o.y||0))<150)whipHit(o,T);}}
function whipGo(o){o.wt=0;o.whh=1;const n=1/(1+Math.pow(Math.hypot(S.x-o.x,S.z-o.z)/420,2));boom(.28*n,420,.16,4200);}
function whipHit(o,T){const dx=T.x-o.x,dz=T.z-o.z,r=Math.hypot(dx,dz)||1,fx=dx/r,fz=dz/r,bl=T.sh>.5&&(-Math.sin(T.h)*fx-Math.cos(T.h)*fz)>.25;for(let i=0;i<4;i++)puff(T.x-fx*24,(T.y||0)+52+i*24,T.z-fz*24,3,11,30,bl?0xdfe8f2:i&1?0xffffff:0xa9ccff,.4,.95);boom(.6,150,.35,3000);boom(.4,70,.4,900);S.shake=Math.max(S.shake,.34);if(S.net){nev('l',r2(fx),r2(fz));return;}whipTake(T,fx,fz,bl);}
function whipTake(T,fx,fz,bl){if(bl){T.shn--;T.bk=1;T.kx=fx*30;T.kz=fz*30;if(T.shn<=0){T.shc=SHC;T.shT=0;say(T===S?`방패 끝! ${SHC}초 재정비`:'상대 방패를 뚫었어!',1.5);}else say(T===S?'사슬을 막았어!':'상대가 막았어',.9);return;}T.kx=fx*WH.push;T.kz=fz*WH.push;T.st=.45;dealt(T,WH.dmg);}
/* 끌어오기: 당하는 쪽 위치를 직접 옮긴다 */
function pullGo(o){const T=foe(o);o.pull={t:0,x:T.x,y:T.y||0,z:T.z,h:0};boom(.4,220,.4,2800);if(T===S)say('사슬에 걸렸어!',1);else if(o===S)say('끌어온다!',1);}
function pullTick(o,d,live){const p=o.pull;if(!p)return;if(!live||o.down>0){o.pull=null;return;}p.t+=d;const T=foe(o);if(T.down>0){o.pull=null;return;}if(p.t<PLT.go){p.x=T.x;p.y=T.y||0;p.z=T.z;if(p.t>.2){T.lk=Math.max(T.lk||0,.15);}return;}
 if(p.t<PLT.rel){if(!p.h){p.h=1;boom(.45,80,.6,1500);S.shake=Math.max(S.shake,.25);puff(T.x,(T.y||0)+4,T.z,6,24,40);T.atk=null;T.web=null;T.ds=0;}
  const u=cl((p.t-PLT.go)/(PLT.near-PLT.go),0,1),e=u*u*(3-2*u),a=Math.atan2(p.x-o.x,p.z-o.z),hx=Math.sin(o.h),hz=Math.cos(o.h),bx_=o.x+hx*PLT.d,bz_=o.z+hz*PLT.d,oy=o.y||0;T.x=mix(p.x,bx_,e);T.z=mix(p.z,bz_,e);T.y=Math.max(0,mix(p.y,oy,e)+Math.sin(PI*u)*16);T.vy=0;T.kx=T.kz=0;T.lk=Math.max(T.lk||0,.12);T.pt=9;T.pq=0;T.st=.35;if(T===S){S.sp=0;S.air=S.y>0;S.fly=damp(S.fly,0,6,d);}else{T.v=0;if(S.net)T.hold=.8;}T.pl=1;return;}
 if(T.pl){T.pl=0;if((T.y||0)<18&&!(o.y>2)){T.y=0;T.vy=0;if(T===S)S.air=false;puff(T.x,4,T.z,6,24,34);}}
 if(p.t>PLT.end)o.pull=null;}
