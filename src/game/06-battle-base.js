const S0=o=>o.side||1,oT=new THREE.Vector3(),oA=new THREE.Vector3(),oB=new THREE.Vector3(),oC=new THREE.Vector3(),oN=new THREE.Vector3();
const showR=()=>{const all=S.mode==='title'||S.mode==='pick';for(const R of[A,B,CN,DJ])R.root.visible=all||S.rb===R||E.rb===R;};
function oClear(){awClear();pClear();mClear();djClear();showR();document.body.classList.remove('cine');book.visible=oBeam.visible=oWind.visible=oG1.visible=oG2.visible=rays.visible=false;S.oz=false;Object.assign(ORP,{w:0,a:0,le:0,look:0});for(const o of[S,E]){o.tx=o.fl=0;o.back=0;o.crouch=0;o.att=1;}E.y=0;if(!S.air)S.y=0;AT=S;DF=E;$('cut').style.opacity=0;if(N.elbow_axis_R)hand(0,0);}
function hand(o,tw){N.elbow_axis_R.rotation.y=tw*D;for(let i=0;i<4;i++)for(let j=0;j<3;j++){const f=N[`finger${i}_${j}_1`];f.rotation.z=mix(FB[j],[-5,-7,-4][j],o)*D;f.rotation.x=o*(1.5-i)*(j?0:-7)*D;}N.thumb_R.rotation.z=mix(-7,-34,o)*D;N.thumb_R1.rotation.z=mix(54,6,o)*D;}
const FB=[-81,-87,-31];
function roll(){return S.force!==undefined?S.force:Math.random()<MISS;}
function cineOn(o,name,col){AT=o;DF=foe(o);S.miss=roll();S.lz=true;S.lt=0;for(const p of[S,E]){Object.assign(p,{sp:0,v:0,turn:0,pt:9,pq:0,rd:0,kx:0,kz:0,vy:0,crouch:0,burst:0,shT:0,ds:0,st:0,sh:0,shOn:false,jmp:0});p.rb.shield.visible=false;}S.air=false;
 S.wz=false;S.atk=E.atk=null;const r=Math.hypot(DF.x-o.x,DF.z-o.z),a=Math.atan2(DF.x-o.x,DF.z-o.z);Object.assign(o,{oh:o.h,od:wrap(a-o.h),oa:a,or:r});{const h=o.h;o.h=a;o.side=side();o.h=h;}mt=.01;const c=$('cut');c.textContent=name;c.style.webkitTextStrokeColor=col;document.body.classList.add('cine');return r;}
function oFire(){const r=Math.hypot(E.x-S.x,E.z-S.z);if(S.og<OG){say(`오량까지 주먹 ${OG-S.og}번 더`,1.2);return;}if(E.down>0){say('상대가 일어나면 쏘자',1.4);return;}if(S.y>2){say('땅에 내려와서 쏘자',1.2);return;}if(S.net&&E.y>2){say('상대가 땅에 내려오면 쏘자',1.4);return;}if(r>620){say(`${E.rb.name} 로봇한테 더 가까이 가자`,1.4);return;}oStart(S);}
function oStart(o){const r=cineOn(o,'오량','#0b3a29');S.oz=true;o.og=0;o.ogt=0;o.oR=cl(r,185,235);S.oe=undefined;DF.y=0;boom(.2,60,.5,300);if(S.net&&o===S)netSp('o');}
/* 이야기 진행: 시간표대로 상대와 카메라를 움직인다 */
function oryang(d){if(!S.oz){if(S.ogt>0&&(S.ogt-=d)<=0&&S.og>=OG&&S.rb===A)say(coarse?'오량 준비 완료!':`오량 준비 완료! ${KY('sp')} 키로 써`,2.2);return;}
 const o=S.lt;S.lt+=d;const t=S.lt,at=k=>o<k&&t>=k;AT.h=AT.oh+AT.od*ss(0,.4,t);const fx=Math.sin(AT.oa),fz=Math.cos(AT.oa);
 if(at(OT.up)){S.shake=.4;boom(.5,58,.9,700);puff(DF.x,5,DF.z,14,34,60,0xd9f7e6,1.2,.8);puff(DF.x,5,DF.z,8,26,40,0x4fcf90,1,.7);}
 if(at(1.25))for(const p of PF)p.t=1;const fly=1-Math.pow(1-cl((t-OT.up)/1.25,0,1),3),push=ss(OT.hit,OT.end,t)*46,Y=300*fly+Math.sin(t*2.2)*4*ss(1.6,2,t)+push,fa=cl((t-OT.end-.1)/(OT.land-OT.end-.1),0,1),hd=mix(AT.or,AT.oR,ss(OT.up,OT.up+1.2,t))+push*.5;
 /* 빗나갈 때: 빛이 닿기 직전에 옆으로 미끄러져 피한다 */const ms=S.miss?ss(OT.fire-.12,OT.fire+.2,t):0,lat=-S0(AT)*100*ms;oT.set(AT.x+fx*hd,Y+84,AT.z+fz*hd);
 DF.x=AT.x+fx*hd+fz*lat;DF.z=AT.z+fz*hd-fx*lat;DF.h=AT.oa+PI;if(t<OT.land){DF.y=t<OT.up?0:(Y-ms*62)*(1-fa*fa);DF.fl=ss(OT.up,OT.up+.3,t)*(1-ss(.75,1,fa));DF.tx=-(ss(OT.up,OT.up+.5,t)*.42+Math.sin(t*3)*.05*fly+(S.miss?0:ss(OT.hit,OT.hit+.2,t)*.35))*(1-ss(.35,.95,fa))*(1-ms);if(at(OT.hit)&&!S.miss)hurt(DF,SD.오량);}
 else{DF.y=DF.tx=DF.fl=0;if(at(OT.land)){wreck(DF.x,DF.z,100,0,0,90);trample(DF.x,DF.z,150);S.shake=.38;boom(.55,46,.8,420);puff(DF.x,4,DF.z,S.miss?9:16,40,50);if(S.miss)say(AT===S?'오량이 빗나갔어! 상대가 피했어':'오량을 피했어!',2.2);else if(DF.hp<=0){DF.kn=.35;ko(DF);}else{DF.kn=.75;DF.st=.6;say(AT===S?`오량 명중! ${SD.오량}`:`오량에 맞았어! ${SD.오량}`,2.2);}}}
 /* 자세 */
 const L=ss(0,.35,t)*(1-ss(5.7,6.5,t)),ey=oT.y+2,el=Math.atan2(ey-128,hd)/D,wind=ss(0,.4,t),up=ss(OT.sw,OT.up+.08,t),aim=ss(OT.aim,OT.aim+.5,t),rec=ss(OT.fire,OT.fire+.08,t)*(1-ss(OT.end,OT.end+.4,t)),out=ss(5.2,6.1,t);
 ORP.w=L;ORP.le=(.1*wind*(1-up)-.13*up*(1-out)-.05*rec);ORP.look=el*.45*D*up*(1-out);ORP.a=ss(0,.2,t)*(1-out);
 const aimR=-(90+S.oe),lv=ORP.le/D;if(t<OT.end||S.oe===undefined)S.oe=damp(S.oe??40,el,t<OT.aim?30:12,d);
 ORP.rx=mix(mix(mix(-10,44,wind),-158,up),aimR-lv+rec*5,aim);ORP.el=mix(mix(mix(-46,-96,wind),-34,up),-3-rec*8,aim);ORP.ry=mix(0,-9,aim);
 hand(ss(OT.aim+.1,OT.aim+.6,t)*(1-ss(5.2,5.8,t)),-90*aim*(1-out));
 AT.crouch=wind*(1-up)*.7;
 if(at(OT.bk))boom(.22,90,.5,1200);if(at(OT.op)){boom(.2,70,.6,2400);rise();}if(at(OT.fire)){wreck(AT.x,AT.z,150,0,0,80);trample(AT.x,AT.z,220);S.shake=.38;boom(.5,70,1.4,1500);}
 if(t>OT.fire&&t<OT.end)S.shake=Math.max(S.shake,.1);
 const c=$('cut');c.style.opacity=ss(1.35,1.5,t)*(1-ss(2.35,2.6,t));c.style.transform=`skewX(-9deg) translateX(${(1-ss(1.35,1.6,t))*-60}px)`;
 if(t>OT.out){oClear();S.lz=false;S.lt=0;S.vj=1;}}
/* 로봇 자세가 정해진 다음 책과 빛을 놓는다 */
function oDraw(){if(!S.oz)return;const t=S.lt;oB.copy(oT);
 if(t>.6&&t<1.25){const k=ss(OT.up-.05,OT.up+.1,t)*(1-ss(1.05,1.25,t));oWind.visible=k>.01;oWind.position.set(DF.x,0,DF.z);oWind.rotation.set(-PI/2,0,0);oWind.scale.set(1.1-k*.1,1.1-k*.1,Math.max(1,DF.y+60));for(const m of[oWind.a,oWind.b]){m.material.uniforms.o.value=k*(m===oWind.b?.7:.85);}oWind.a.material.uniforms.t.value=t;oWind.a.material.uniforms.k.value=2;}else oWind.visible=false;
 const bk=ss(OT.bk,OT.bk+.3,t)*(1-ss(4.95,5.3,t));book.visible=bk>.01;if(book.visible){A.fist(1,oA);oC.copy(oB).sub(oA).normalize();oN.set(0,1,0).addScaledVector(oC,-oC.y).normalize();
  const c1=1+Math.sin(PI*ss(OT.bk,OT.bk+.45,t))*.14;book.position.copy(oA).addScaledVector(oN,46+Math.sin(t*2.6)*1.6).addScaledVector(oC,10-ss(OT.fire,OT.fire+.06,t)*(1-ss(OT.fire+.1,OT.fire+.5,t))*7);if(t<OT.end+.1||!book.userData.q){book.up.copy(oN);book.lookAt(oB);book.userData.q=1;}
  const sp=1-ss(OT.bk,OT.op+.1,t);if(t<OT.end)book.rotateY(sp*PI*2.5);book.scale.setScalar(Math.max(.01,bk*c1));const op=ss(OT.op,OT.op+.5,t)*(1-ss(4.65,4.95,t));bookPose(op,t,t>OT.op+.35&&t<4.7);BP.pm.emissiveIntensity=op*(.25+.9*ss(OT.op+.2,OT.fire,t));}
 const f=ss(OT.fire,OT.fire+.08,t)*(1-ss(OT.end-.25,OT.end,t)),ch=ss(OT.op+.15,OT.fire,t)*(1-ss(OT.end-.1,OT.end+.2,t));
 oG1.visible=ch>.01;if(ch>.01){oG1.position.copy(book.position).addScaledVector(oC,8);oG1.material.opacity=ch*.85;oG1.scale.setScalar(20+ch*62+f*34+Math.sin(t*50)*4*f);}
 oBeam.visible=f>.01;if(f>.01){oBeam.position.copy(book.position).addScaledVector(oC,5);oBeam.lookAt(oB);const D1=oBeam.position.distanceTo(oB),rc=cl((t-OT.fire)/(OT.hit-OT.fire),0,1),ln=rc<1?D1*rc:D1+ss(OT.hit,OT.hit+.35,t)*900,r=(.35+.65*f)*(1+Math.sin(t*60)*.03);oBeam.scale.set(r,r,Math.max(1,ln));oBeam.a.material.uniforms.t.value=t;oBeam.a.material.uniforms.k.value=ln/150;oBeam.a.material.uniforms.o.value=f;oBeam.b.material.uniforms.o.value=f;}
 const h=(S.miss?0:1)*ss(OT.hit,OT.hit+.12,t)*(1-ss(OT.end,OT.end+.45,t));oG2.visible=h>.01;if(h>.01){oG2.position.copy(oB);oG2.material.opacity=h*.7;oG2.scale.setScalar(150+90*ss(OT.end-.3,OT.end+.3,t)+Math.random()*16);if(t<OT.end&&Math.random()<.5)puff(DF.x,DF.y+80,DF.z,1,20,50,Math.random()<.5?0xffffff:0x4fdc98,.8,.8);}}
function oCam(d,sy){const t=S.lt,g=AT.side||1,w=Math.max(1,1.35/cam.aspect),fx=Math.sin(AT.oa),fz=Math.cos(AT.oa),P=(x,y,z)=>oC.set(AT.x+fx*z+fz*x,y,AT.z+fz*z-fx*x),hd=Math.hypot(DF.x-AT.x,DF.z-AT.z);let k=0;
 if(t<1.25){const u=ss(.5,1.25,t);cam.position.copy(P(g*mix(300,430,u)*w,mix(70,50,u),hd*.5-60));cam.lookAt(P(0,mix(78,168,u),hd*.5));cam.fov=52;}
 else if(t<OT.fire-.1){const u=(t-1.25)/1.7,w=Math.max(1,.8/cam.aspect);k=1;cam.position.copy(P(mix(66,44,u)*w,mix(10,16,u),mix(158,190,u)*w));cam.lookAt(P(-14,mix(118,150,u),20));cam.fov=61;}
 else if(t<OT.end+.12){const u=ss(OT.fire,OT.end,t);cam.position.copy(P(g*mix(285,325,u)*w,mix(52,40,u),hd*.5-mix(150,120,u)*w));cam.lookAt(P(0,mix(232,250,u),hd*.56));cam.fov=60;}
 else{const u=ss(OT.end,OT.land,t);cam.position.copy(P(g*mix(440,350,u)*w,mix(70,60,u),hd*.5+50));cam.lookAt(P(0,mix(225,78,u),hd*.56));cam.fov=mix(60,52,u);}
 cam.position.y=Math.max(5,cam.position.y+sy*1.5);DF.rb.root.visible=!k;rays.visible=k>0;if(k){rays.position.copy(cam.position);rays.quaternion.copy(cam.quaternion);rays.translateZ(-1000);const H=2000*Math.tan(cam.fov*D/2)*1.02;rays.scale.set(H*cam.aspect,H,1);const q=rays.material.uniforms;q.t.value=calm?1:t;q.o.value=ss(1.25,1.4,t);q.a.value=cam.aspect;q.r.value=0;q.m.value=1;}}
