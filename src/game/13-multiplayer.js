/* ───── 멀티플레이: 각자 자기 로봇을 계산하고 상태를 1초에 20번 보낸다. 때린 쪽이 맞힘을 알리고, 맞은 쪽이 체력과 방패를 처리한다 ───── */
const NT={api:undefined,room:null,code:'',me:'',peer:null,rp:null,host:true,j:0,pick:null,rd:0,mn:0,map:'city',ev:[],eid:0,seen:0,q:[],r:null,pn:0,dn:0,rpn:-1,rdn:-1,sent:0,acc:0,gone:0,rx:0,bn:null,bq:[],full:false,rot:0,lost:0,okko:false,un:[],wait:0};
const nn=(v,a,b,f=0)=>typeof v==='number'&&isFinite(v)?Math.min(b,Math.max(a,v)):f,r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const roomKey=s=>{let a=2166136261,b=5381;for(const c of s.normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ')){const k=c.codePointAt(0);a=Math.imul(a^k,16777619)>>>0;b=(Math.imul(b,33)+k)>>>0;}return'g'+a.toString(36)+'-'+b.toString(36);};
const nst=t=>{$('nst').textContent=t;};
/* 연결 준비 */
(async()=>{const slow=setTimeout(()=>{if(NT.api===undefined)nst('연결을 확인하는 중이야. 오래 걸리면 Claude에 로그인했는지 봐줘.');},7000);let a=null;try{a=self.claude&&claude.use?await claude.use('room'):null;}catch(e){}clearTimeout(slow);NT.api=a||null;netUI();})();
function netUI(){const ok=!!NT.api,b=NT.wait;$('njoin').disabled=$('nnew').disabled=!ok||!!b;if(NT.api===null)nst('이 브라우저에서는 멀티플레이를 쓸 수 없어. 크롬이나 사파리로 열어줘.');else if(ok&&!b)nst('친구도 이 파일을 열고 같은 방 이름을 넣으면 만나. 계정은 필요 없어.');}
async function join(name){name=String(name).trim().slice(0,24);if(!name){nst('방 이름을 먼저 적어줘.');$('nname').focus();return;}if(!NT.api||NT.wait)return;audio();NT.wait=1;netUI();nst('방에 들어가는 중이야.');
 try{const R=await NT.api.join(roomKey(name));NT.wait=0;Object.assign(NT,{room:R,code:name,j:Date.now(),peer:null,rp:null,r:null,pick:null,rd:0,mn:0,ev:[],q:[],bq:[],full:false,gone:0,lost:0,host:true,map:mapId});
  for(const u of NT.un)u();NT.un=[R.onPeers(()=>peersCh(),()=>{if(NT.room===R)dropped();})];netUI();$('rcode').textContent=name;toPick();netSend(true);peersCh();}
 catch(e){NT.wait=0;netUI();const c=e&&e.code;nst(e&&e.text||(c==='not_permitted'||c==='not_granted'||c==='revoked'?'이 계정은 멀티플레이 방에 들어갈 수 없어. 페이지 주인이 공유에서 너를 초대해야 해.':c==='limit_reached'?'지금은 방을 더 열 수 없어. 조금 뒤에 다시 해줘.':'방에 못 들어갔어. 다시 눌러줘.'));}}
function leaveRoom(msg){const R=NT.room;NT.room=null;for(const u of NT.un)u();NT.un=[];if(R)try{const p=R.presence({d:{bye:1}});if(p&&p.catch)p.catch(()=>{});setTimeout(()=>{const q=R.leave();if(q&&q.catch)q.catch(()=>{});},250);}catch(e){}NT.peer=NT.rp=NT.r=null;S.net=0;setFull(false);lobby();mode(2);if(msg)nst(msg);}
function dropped(){leaveRoom('연결이 끊겨서 방에서 나왔어. 다시 들어가줘.');}
/* 상대 찾기: 짝이 없는 사람이나 나를 짝으로 정한 사람. 이미 둘이 짝이면 꽉 찬 방 */
function peersCh(){const R=NT.room;if(!R)return;const L=R.peers().filter(p=>p.kind!=='agent'),me=L.find(p=>p.sameTab);if(me)NT.me=me.peer;
 const D=p=>p.presence&&p.presence.d&&typeof p.presence.d==='object'?p.presence.d:null;
 if(NT.peer){const p=L.find(p=>p.peer===NT.peer),d=p&&D(p);if(!p){if(!NT.gone)NT.gone=performance.now();}else{NT.gone=0;if(d&&d.bye){unpair();return peersCh();}if(d&&d.w&&d.w!==NT.me){unpair();return peersCh();}if(d)rxState(d);}return;}
 let busy=false;for(const p of L){if(p.sameTab)continue;const d=D(p);if(!d||d.bye||NT.ghost&&NT.ghost[0]===p.peer&&NT.ghost[1]===JSON.stringify(p.presence))continue;if(d.w&&d.w!==NT.me){busy=true;continue;}
  Object.assign(NT,{peer:p.peer,rp:null,r:null,ev:[],q:[],bq:[],rd:0,mn:0,seen:0,gone:0,rpn:-1,rdn:-1,full:false,rx:performance.now()});if(d.w===NT.me||true)rxState(d);boom(.3,300,.18,1800);netSend(true);roomUI();return;}
 if(NT.full!==busy){NT.full=busy;roomUI();}}
function unpair(){const was=S.net&&S.mode!=='pick';NT.peer=NT.rp=NT.r=null;NT.rd=NT.mn=0;NT.ev=[];NT.q=[];NT.gone=0;if(was){NT.lost=1;S.over=S.over||1;S.ot=9;oClear();S.lz=false;S.lt=0;$('eh').textContent='상대가 나갔어';$('ep').textContent='방은 그대로 있어. 대기실에서 다시 기다릴 수 있어.';$('er').classList.add('off');$('end').classList.remove('off');}netSend(true);roomUI();}
/* 받기. 남이 보낸 값이라 하나하나 범위를 확인한다 */
function rxState(d){const o=NT.rp||{};if(d.w!==NT.me){NT.rp={pick:null,rd:0,mn:0,ph:0,j:nn(d.j,0,9e15),map:null,w:null};NT.host=NT.j<NT.rp.j||(NT.j===NT.rp.j&&NT.me<NT.peer);return;}
 const fresh_=!NT.rp||NT.rp.w!==NT.me;NT.rx=performance.now();NT.rp={w:NT.me,pick:d.k==='A'||d.k==='B'||d.k==='C'||d.k==='D'?d.k:null,rd:nn(d.rd,0,1e6),mn:nn(d.mn,0,1e6),ph:nn(d.ph,0,3),j:nn(d.j,0,9e15),map:MAPS[d.mp]&&Object.hasOwn(MAPS,d.mp)?d.mp:null,hid:!!d.hd,hm:nn(d.hm,100,2000)||500};NT.host=NT.j<NT.rp.j||(NT.j===NT.rp.j&&NT.me<NT.peer);
 if(fresh_&&NT.pick&&NT.pick===NT.rp.pick&&!NT.host)NT.pick=null;if(!NT.host&&NT.pick&&NT.pick===NT.rp.pick&&S.mode==='pick'){NT.pick=null;NT.rd=NT.mn;}
 if(Array.isArray(d.ev))for(const e of d.ev.slice(0,16)){if(!Array.isArray(e)||!(nn(e[0],0,1e9)>NT.seen))continue;NT.seen=e[0];NT.q.push(e);}
 const a=d.s;if(Array.isArray(a)&&NT.rp.mn===NT.mn&&NT.mn>0){const t=nn(a[0],0,1e9),p=NT.r;if(!p||t>p.t){const q={t,at:time,x:nn(a[1],-FR,FR),y:nn(a[2],0,400),z:nn(a[3],-FR,FR),h:nn(a[4],-1e4,1e4),v:nn(a[5],-600,600),pk:nn(a[6],0,3)|0,pn:nn(a[7],0,1e9),dn:nn(a[8],0,1e9),sh:!!a[9],shn:nn(a[10],0,SHN)|0,shc:nn(a[11],0,SHC),hp:nn(a[12],0,HPM),fly:nn(a[13],0,1),lean:nn(a[14],-1,1),st:nn(a[15],0,1),kn:nn(a[16],0,1),lw:nn(a[17],0,1),cz:!!a[18],over:!!a[19],fire:!!a[20],aim:[nn(a[21],-9000,9000),nn(a[22],-9000,9000),nn(a[23],-9000,9000)],web:!!a[24],vx:0,vy:0,vz:0};
   if(p&&t-p.t<.6&&!p.cz&&!q.cz){const k=1/(t-p.t);q.vx=cl((q.x-p.x)*k,-600,600);q.vz=cl((q.z-p.z)*k,-600,600);q.vy=cl((q.y-p.y)*k,-600,560);}NT.off=p?Math.min(NT.off+.0015,time-t):time-t;q.at=t+NT.off;NT.r=q;}
  if(Array.isArray(d.b)&&S.mode==='play')for(let i=0;i+1<Math.min(160,d.b.length);i+=2){const b=BL[nn(d.b[i],0,1e6)|0],k=nn(d.b[i+1],0,99)|0;if(b&&b.alive&&b.n>k)smash(b,(k+.4)*b.sh,Math.random()-.5,Math.random()-.5,40,2);}}
 if(NT.un.ui!==[NT.rp.pick,NT.rp.rd,NT.rp.map,NT.rp.ph,NT.rp.hm,NT.pick].join()){NT.un.ui=[NT.rp.pick,NT.rp.rd,NT.rp.map,NT.rp.ph,NT.rp.hm,NT.pick].join();roomUI();}}
/* 보내기 */
const nev=(...a)=>{NT.ev.push({e:[++NT.eid,NT.mn,...a],t:performance.now()});netSend(true);};
function netSend(now){const R=NT.room;if(!R)return;const n=performance.now();if(!now&&n-NT.sent<46)return;NT.sent=n;NT.ev=NT.ev.filter(e=>n-e.t<4000).slice(-14);
 const d={w:NT.peer,j:NT.j,k:NT.pick,rd:NT.rd,mn:NT.mn,mp:NT.map,hm:HPM,hd:document.hidden?1:0,ph:S.mode==='play'?(S.over?3:2):S.mode==='ready'?1:S.mode==='pick'?0:.5,ev:NT.ev.map(e=>e.e)};
 if(S.net&&S.mode!=='pick'){d.s=[r2(time),r1(S.x),r1(S.y),r1(S.z),r2(S.h),r1(S.sp),S.pk,NT.pn,NT.dn,S.shOn?1:0,S.shn,r1(S.shc),S.hp,r2(cl(S.fly)),r2(S.lean),r2(cl(S.st)),r2(cl(S.kn)),r2(cl(S.lw||0)),S.lz?1:0,S.over?1:0,S.fire?1:0,r1(S.aimP?S.aimP.x:0),r1(S.aimP?S.aimP.y:0),r1(S.aimP?S.aimP.z:0),S.web?1:0];
  if(S.mode==='play'&&NT.bn){for(let i=0;i<BL.length;i++)if(BL[i].n<NT.bn[i]){NT.bn[i]=BL[i].n;NT.bq.push([i,BL[i].n,9]);}if(NT.bq.length){const L=NT.bq.slice(0,70);d.b=[];for(const e of L){d.b.push(e[0],BL[e[0]].n);e[2]--;}NT.bq=NT.bq.filter(e=>e[2]>0);}}}
 try{const p=R.presence({d});if(p&&p.catch)p.catch(()=>{});}catch(e){}}
/* 때린 순간 알리기 */
function netHit(P,fx,fz,x,y,z){const bl=E.shOn&&E.sh>.5&&(Math.sin(E.h)*(S.x-E.x)+Math.cos(E.h)*(S.z-E.z))/(Math.hypot(S.x-E.x,S.z-E.z)||1)>.25;puff(x,y,z,6,14,30,bl?(E.rb===A?0xbdf3d8:E.rb===B?0xffd98a:0xbcd4ff):0xffffff,.5,.9);boom(.48,bl?74:95,.4,1200);S.shake=Math.max(S.shake,.26);if(bl)E.bk=1;else E.st=Math.max(E.st,.35);nev('h',P.pk,r2(fx),r2(fz));}
function netSp(k){nev('s',k,S.miss?1:0,r1(S.x),r1(S.z),r1(E.x),r1(E.z));}
function netEvents(){while(NT.q.length){const e=NT.q[0],k=e[2];if(nn(e[1],0,1e6)<NT.mn||S.over){NT.q.shift();continue;}if(e[1]>NT.mn||S.mode!=='play')return;
  if(k==='s'){if(S.lz&&AT===E)return;NT.q.shift();if(S.lz){if(NT.host)continue;/* 동시에 쓰면 방장 것이 먼저 */const w=S.rb,mine=S.wz;oClear();S.lz=false;S.lt=0;if(mine)S.awu=0;else if(w===A)S.og=OG;else{S.lc=1;S.rc=RG;}say('상대 필살기가 더 빨랐어',1.2);}
   if(S.hp<=0)continue;E.x=nn(e[5],-FR,FR);E.z=nn(e[6],-FR,FR);S.x=nn(e[7],-FR,FR);S.z=nn(e[8],-FR,FR);/* 정시와 각성은 떠 있는 나에게도 오므로 내 높이를 남겨 둔다 */E.y=0;if(!(e[3]==='w'||e[3]==='p'))S.y=0;S.vy=0;S.air=false;S.up=0;S.force=!!e[4];if(e[3]==='w')wStart(E);else if(E.rb===A)oStart(E);else if(E.rb===B)pStart(E);else if(E.rb===DJ){S.szf=[0,1,2,3].map(i=>String(e[9])[i]==='1'?1:0);djStart(E);}else mStart(E);S.force=undefined;continue;}
  NT.q.shift();
  if(k==='g'){if(S.lz||S.down>0||!(E.aw>0)||E.rb!==A)continue;const fx=nn(e[4],-1,1),fz=nn(e[5],-1,1);if(e[3]){S.bul=(S.bul||0)+1;shieldChip(S);}else dealt(S,AW.dmg);continue;}
  if(k==='a'){if(E.rb===B&&E.aw>0){E.atk=null;E.acd=0;slashStart(E,e[3]?'pow':'dash');if(E.atk)E.atk.hook=!!e[4];}continue;}
  if(k==='c'){if(S.lz||S.down>0||!(E.aw>0)||E.rb!==B)continue;const n=nn(e[3],0,AW.slash3),fx=nn(e[4],-1,1),fz=nn(e[5],-1,1),bl=S.sh>.5&&(-Math.sin(S.h)*fx-Math.cos(S.h)*fz)>.25;puff(S.x-fx*30,(S.y||0)+95,S.z-fz*30,8,16,36,0xffc0b0,.5,.95);boom(.55,80,.5,1100);S.shake=Math.max(S.shake,.34);takeSlash(S,n,fx,fz,nn(e[6],0,330),bl);continue;}
  if(k==='k'){if(E.rb===CN){E.rka=nn(e[3],-1,1);E.rkp=nn(e[4],-.7,.9);E.rki=nn(e[5],0,1)|0;E.rkt=0;E.rkq=1;}continue;}
  if(k==='j'){if(S.lz||S.down>0||E.rb!==CN)continue;{const hp=S.hp;rkHit(E,S,0,0,0,nn(e[3],-1,1),nn(e[4],-1,1));nev('r',S.hp<hp?4:S.shc>0&&S.shn<=0?3:2);}continue;}
  if(k==='w'){if(E.rb===CN&&E.aw>0){whipGo(E);E.whh=0;}continue;}
  if(k==='l'){if(S.lz||S.down>0||!(E.aw>0)||E.rb!==CN)continue;const fx=nn(e[3],-1,1),fz=nn(e[4],-1,1),bl=S.sh>.5&&(-Math.sin(S.h)*fx-Math.cos(S.h)*fz)>.25;boom(.6,150,.35,3000);S.shake=Math.max(S.shake,.34);whipTake(S,fx,fz,bl);continue;}
  if(k==='u'){if(S.lz||S.down>0||!(E.aw>0)||E.rb!==CN)continue;pullGo(E);continue;}
  if(k==='q'){if(E.rb===DJ){const x=nn(e[3],-FR,FR),z=nn(e[4],-FR,FR);waveFx(x,z);swHit(S,x,z);}continue;}
  if(k==='b'){if(S.lz||S.down>0||!(E.aw>0)||E.rb!==DJ)continue;lzHit(S,!!e[3]);continue;}
  if(k==='h'){if(S.lz||S.down>0)continue;const pk=nn(e[3],0,3)|0,fx=nn(e[4],-1,1),fz=nn(e[5],-1,1),o=E.pk;E.pk=pk;const hp=S.hp,sn=S.shn;landHit(E,S,S.x-fx*20,(S.y||0)+95,S.z-fz*20,fx,fz);E.pk=o;nev('r',S.hp<hp?1:S.shc>0&&S.shn<=0?3:2);}
  else if(k==='r'){const v=e[3];if(v===4){rkCharge(S);say(`로켓 명중! ${RK.dmg}`,.8);}else if(v===1){charge(S);say(`명중! ${PD[S.rb.name]}`,.7);}else say(v===3?'상대 방패를 뚫었어!':'상대가 방패로 막았어',v===3?1.5:.9);}
  else if(k==='p'){if(S.lz||S.down>0)continue;const fx=nn(e[3],-1,1),fz=nn(e[4],-1,1);Object.assign(S,{kx:fx*330,kz:fz*330,st:.5,lk:.4,pt:9,pq:0});puff(S.x-fx*30,92,S.z-fz*30,7,18,34,0xffffff,.5,.85);boom(.55,56,.6,1100);S.shake=Math.max(S.shake,.34);say('밀렸어!',.8);}}}
/* 상대 로봇 움직이기 */
function netRival(d){const cin=S.oz||S.pz||S.mz||S.sz||S.wz,r=NT.r,g=r&&NT.rp&&!NT.lost;E.st=Math.max(0,E.st-d);/* 경직 시간도 여기서 줄인다. 안 줄이면 한 번 맞은 상대의 레이저·기관총이 안 보인다 */E.lk=Math.max(0,(E.lk||0)-d);E.lkc=Math.max(0,(E.lkc||0)-d);E.rd=Math.max(0,E.rd-d);E.bk=Math.max(0,(E.bk||0)-d*4);E.hold=Math.max(0,(E.hold||0)-d);let fl=0,ln=0;
 if(g)E.hp=cin?Math.min(E.hp,r.hp):r.hp;
 E.web=g&&r.web&&!cin?E.web||{t:1,side:1,age:0}:null;
 if(g&&!cin&&S.mode!=='vs'){const a=Math.min(.3,time-r.at);
  if(E.hold>0){E.x+=E.kx*d;E.z+=E.kz*d;E.kx*=Math.exp(-3*d);E.kz*=Math.exp(-3*d);}else{E.kx=E.kz=0;if(!r.cz){const x=r.x+r.vx*a,z=r.z+r.vz*a;if(Math.hypot(x-E.x,z-E.z)>260){E.x=x;E.z=z;}E.x=damp(E.x+r.vx*d,x,11,d);E.z=damp(E.z+r.vz*d,z,11,d);}}
  if(!r.cz){const y=Math.max(0,r.y+r.vy*a),o=E.y;E.y=damp(E.y+r.vy*d,y,14,d);if(r.y<=0&&E.y<1.5||E.y<0)E.y=0;NT.top=E.y>0?Math.max(NT.top||0,E.y):NT.top;if(o>0&&E.y===0){if(NT.top>40){wreck(E.x,E.z,48,0,0,60);trample(E.x,E.z,80);boom(.4,44,.8,360);puff(E.x,4,E.z,12,38,56);}NT.top=0;}E.h+=wrap(r.h-E.h)*(1-Math.exp(-14*d));}
  if(r.pn!==NT.rpn){if(NT.rpn>=0){E.pk=r.pk;E.pt=0;E.hitP=0;E.rd=1.5;boom(.1,[120,120,100,82][E.pk],.2,1600);}NT.rpn=r.pn;}
  if(r.dn!==NT.rdn){if(NT.rdn>=0){E.ds=DT;E.ph=DPH;E.pt=9;boom(.28,64,.45,1500);for(const q of[1,-1])puff(E.x+Math.cos(E.h)*16*q,5,E.z-Math.sin(E.h)*16*q,3,20,34,0xcdbb98,.7,.6);}NT.rdn=r.dn;}
  E.nfire=r.fire;if(r.fire)E.aimP=av(...r.aim);E.shOn=r.sh;E.shn=r.shn;E.shc=r.shc;E.st=Math.max(E.st,r.st);fl=r.fly;ln=r.lean;E.lw=damp(E.lw||0,r.lw,20,d);E.v=damp(E.v,r.cz?0:r.v,14,d);E.kn=damp(E.kn,Math.max(r.kn,E.down>0?1:0),6,d);}
 else{E.v=damp(E.v,0,4,d);E.shOn=false;if(!cin)E.kn=damp(E.kn,E.down>0?1:0,E.down>0?3.4:2.4,d);}
 E.sh=damp(E.sh,E.shOn?1:0,E.shOn?17:13,d);if(E.pt<3)E.pt+=d*psp(E);if(!cin){E.fl=damp(E.fl||0,fl,12,d);E.tx=E.rb!==DJ&&E.fl<.3&&E.y>0?-.22*cl(E.y/13,0,1):0;E.back=damp(E.back,0,5,d);E.crouch=damp(E.crouch,0,6,d);}
 const eo=E.ph;if(E.ds>0){E.ds-=d;E.ph+=d*9;E.amp=damp(E.amp,1,48,d);}else{E.amp=damp(E.amp,E.y>2?0:cl(Math.abs(E.v)/26,0,1),8,d);E.ph+=d*Math.sign(E.v||1)*cad(E.rb,Math.abs(E.v),0);if(!cin&&!(E.y>0)&&E.down<=0&&E.amp>.25&&Math.floor(eo/PI)!==Math.floor(E.ph/PI))stepS(SV*.75*E.amp/(1+Math.pow(Math.hypot(S.x-E.x,S.z-E.z)/260,2)));}
 if(E.atk&&!cin)atkTick(E,d,false);place(E,d,{fly:E.fl||0,lean:cin?0:ln,sp:E.ds>0?VR:E.v});hitTick(E);
 if(g&&S.mode==='play'&&!S.over&&!S.lz&&r.over&&r.hp<=0){NT.okko=true;ko(E);NT.okko=false;}}
/* 매 순간: 이벤트 처리, 보내기, 끊김 확인, 시작 확인 */
function netTick(d){if(!NT.room)return;const n=performance.now();if(NT.peer&&(NT.gone&&n-NT.gone>5000||n-NT.rx>15000&&NT.rp&&NT.rp.w)){const g=NT.room.peers().find(q=>q.peer===NT.peer);NT.ghost=g?[g.peer,JSON.stringify(g.presence)]:null;unpair();peersCh();}
 if(S.net)netEvents();netSend();const p=NT.rp;if(!p||!NT.peer)return;const idle=S.mode==='pick'||(S.net&&S.over&&!NT.lost);
 if(!NT.host&&p.map&&p.map!==NT.map&&S.mode==='pick'){NT.map=p.map;pickMap(p.map);roomUI();}
 if(!NT.host&&p.hm&&p.hm!==HPM&&S.mode==='pick'){NT.rd=NT.mn;setHp(p.hm);roomUI();}
 if(idle&&(p.hm||500)===HPM&&NT.pick&&p.pick&&p.pick!==NT.pick&&p.map===NT.map&&NT.rd===NT.mn+1&&(p.rd===NT.mn+1||p.mn===NT.mn+1))netStart();
 else if(S.net&&S.over&&S.ot>2.7&&!NT.lost){if(p.ph===0&&NT.rd===NT.mn+1)toPick();else{const t=p.ph===0?'상대가 로봇을 다시 고르고 있어.':p.rd===NT.mn+1?(NT.rd===NT.mn+1?'':'상대가 다시 하자고 기다리고 있어.'):NT.rd===NT.mn+1?'상대가 누르면 바로 시작해.':'';if($('en2').textContent!==t)$('en2').textContent=t;}}
 if(S.net&&S.mode==='play'&&!S.over&&mt<=0&&n-NT.rx>2500)say('상대 연결을 기다리는 중이야',1);}
function netStart(){NT.mn++;NT.r=null;NT.rpn=NT.rdn=-1;NT.pn=NT.dn=0;NT.lost=0;NT.bq=[];NT.top=0;S.net=1;S.ai=1;$('rm').classList.add('off');document.body.classList.remove('pk');begin(RBK[NT.pick],1);if(!NT.host){fresh(S,0,560,PI);fresh(E,0,0,0);S.lc=0;}NT.bn=Uint8Array.from(BL,b=>b.n);NT.q=NT.q.filter(e=>e[1]>=NT.mn);$('bx').textContent='나가기';$('en2').textContent='';$('er').classList.remove('off');netSend(true);}
const netBoth=()=>!!(NT.rp&&NT.rp.mn===NT.mn&&NT.rp.ph>=1);
/* ───── 대기실: 두 로봇을 보면서 고른다 ───── */
function setFull(v){if(FULL===v)return;FULL=v;if(LOW){const k=mapId;mapId=null;setMap(k);}}
function toPick(){S.net=0;setFull(true);lobby();NT.rd=NT.mn;NT.lost=0;NT.rot=0;S.mode='pick';NT.map=mapId;$('start').classList.add('off');$('rm').classList.remove('off');document.body.classList.add('pk');roomUI();size();netSend(true);}
function choose(k){if(S.mode!=='pick'||(NT.rp&&NT.rp.pick===k))return;NT.pick=k;NT.rd=NT.mn;if(k==='C'||k==='D')Object.assign(k==='C'?X3:X4,{pk:Math.random()*2|0,pt:0});else{const o=k==='A'?S:E;o.pk=1+Math.floor(Math.random()*2);o.pt=9;punchOf(o);}roomUI();netSend(true);}
function roomUI(){const p=NT.rp,on=!!NT.peer,rdy=NT.rd===NT.mn+1,or=p&&p.rd===NT.mn+1;for(const k of['A','B','C','D']){const b=$('pk'+k),c=$('cd'+k),mine=NT.pick===k,his=!!p&&p.pick===k;c.classList.toggle('me',mine);c.classList.toggle('his',his);b.disabled=his;b.textContent=his?'상대가 골랐어':mine?'내 로봇':RBK[k].name+' 고르기';b.setAttribute('aria-pressed',mine);}
 for(const i of['city','hell','school']){const b=$('rm_'+i);b.setAttribute('aria-pressed',NT.map===i);b.disabled=on&&!NT.host;}
 $('rst').textContent=NT.full&&!on?'이 방은 벌써 두 명이 하고 있어. 다른 방 이름으로 들어가줘.':!on?'친구를 기다리는 중이야. 방 이름을 보내줘.':!NT.pick?(p&&p.pick?'상대가 먼저 골랐어. 남은 로봇을 골라줘.':'친구가 들어왔어! 로봇을 골라줘.'):!(p&&p.pick)?'상대가 로봇을 고르는 중이야.':rdy&&or?'시작할게!':rdy?'상대가 준비하면 시작해.':or?'상대는 준비됐어!':'둘 다 준비를 누르면 시작해.';
 const g=$('rgo');g.disabled=!on||!NT.pick;g.textContent=rdy?'준비 취소':'준비';g.classList.toggle('on',rdy);for(const e of document.querySelectorAll('#rm .hpc input'))e.disabled=on&&!NT.host;$('rmn').textContent=on?(NT.host?'맵':'맵 (방장이 골라)'):'맵';}
function setHp(v){HPM=cl(Math.round(v/50)*50||500,100,2000);for(const e of document.querySelectorAll('.hpc')){e.querySelector('input').value=HPM;e.querySelector('b').textContent=HPM;}for(const e of document.querySelectorAll('#rm .cd dl>div:first-child b'))e.textContent=HPM;}
for(const e of document.querySelectorAll('.hpc input'))e.oninput=()=>{if(NT.peer&&!NT.host){setHp(HPM);return;}setHp(+e.value);if(NT.peer){NT.rd=NT.mn;roomUI();netSend(true);}};
$('pkA').onclick=()=>choose('A');$('pkB').onclick=()=>choose('B');$('pkC').onclick=()=>choose('C');$('pkD').onclick=()=>choose('D');$('rgo').onclick=()=>{audio();if(ac&&ac.state==='suspended')ac.resume();NT.rd=NT.rd===NT.mn+1?NT.mn:NT.mn+1;roomUI();netSend(true);};$('rout').onclick=()=>leaveRoom();
for(const i of['city','hell','school'])$('rm_'+i).onclick=()=>{if(NT.peer&&!NT.host)return;NT.map=i;NT.rd=NT.mn;pickMap(i);roomUI();netSend(true);};
$('nnew').onclick=()=>{const c=String(100000+Math.floor(Math.random()*900000));$('nname').value=c;join(c);};$('nf').onsubmit=e=>{e.preventDefault();join($('nname').value);};
const invite=()=>/^https?:$/.test(location.protocol)?location.href.split('#')[0]+'#'+encodeURIComponent(NT.code):NT.code;
$('rcp').onclick=async()=>{const b=$('rcp');let ok=false;try{await navigator.clipboard.writeText(invite());ok=true;}catch(e){const t=document.createElement('textarea');t.value=invite();document.body.append(t);t.select();try{ok=document.execCommand('copy');}catch(e){}t.remove();}b.textContent=ok?'복사했어':'직접 적어줘';setTimeout(()=>b.textContent='복사',1600);};
/* 로봇 돌려보기 */
{let id=null,x0=0;cv.addEventListener('pointerdown',e=>{if(S.mode!=='pick')return;id=e.pointerId;x0=e.clientX;cv.setPointerCapture(id);});cv.addEventListener('pointermove',e=>{if(e.pointerId!==id||S.mode!=='pick')return;NT.rot+=(e.clientX-x0)*.012;x0=e.clientX;});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId===id)id=null;});}
const stacked=()=>innerWidth<640||innerWidth<900&&innerHeight>560;
function pickCam(d){S.h=.16+NT.rot+Math.sin(time*.5)*.1;E.h=-.16+NT.rot+Math.sin(time*.5)*.1;X3.h=NT.rot+Math.sin(time*.5)*.1;X4.h=-.1+NT.rot+Math.sin(time*.5)*.1;const nr=stacked(),f=nr?1:Math.max(.3,1-(innerHeight-$('cdA').getBoundingClientRect().top)/innerHeight),T=2*Math.tan(15*D),Hv=Math.max(510/cam.aspect,184/f);cam.position.set(0,96,Hv/T);cam.lookAt(0,75,0);cam.fov=30;if(f<1)cam.setViewOffset(innerWidth,innerHeight,0,Math.round((1-f)/2*innerHeight),innerWidth,innerHeight);else cam.clearViewOffset();}
/* 다른 창을 보고 있어도 1초마다 이어서 계산한다 */
setInterval(()=>{if(NT.room&&document.hidden&&!self.__still){for(let i=0;i<30;i++){step(1/30);camera(1/30);}netSend(true);}},1000);
const mode=k=>{S.ai=k===1?1:0;for(let i=0;i<3;i++)$('m'+i).setAttribute('aria-pressed',i===k);$('start').classList.toggle('mp',k===2);if(k===2&&NT.api!==undefined)netUI();if(S.mode==='title'&&self.game)size();};$('m2').onclick=()=>mode(2);{let c='';try{c=decodeURIComponent(location.hash.slice(1)).slice(0,24);}catch(e){}if(c){$('nname').value=c;setTimeout(()=>{if(S.mode==='title')mode(2);},0);}}$('m0').onclick=()=>mode(0);$('m1').onclick=()=>mode(1);mode(0);
/* 맵 고르기: 누르면 뒤 배경이 바로 바뀐다 */
const pickMap=k=>{setMap(k);for(const i of['city','hell','school'])$('mp_'+i).setAttribute('aria-pressed',i===k);try{localStorage.setItem('robotMap',k);}catch(e){}};for(const i of['city','hell','school'])$('mp_'+i).onclick=()=>pickMap(i);
{let k='city';try{k=localStorage.getItem('robotMap')||k;}catch(e){}pickMap(MAPS[k]?k:'city');}
function showEnd(){const dr=S.net&&S.hp<=0&&E.hp<=0;$('er').textContent='다시 대결';$('ex').textContent=S.net?'로봇 다시 고르기':'로봇 바꾸기';$('eh').textContent=dr?'무승부':S.won?'승리!':'패배';$('ep').textContent=S.won?`${S.rb.name} 로봇이 체력을 ${S.hp} 남기고 이겼어.`:`상대 ${E.rb.name} 로봇은 체력이 ${E.hp} 남았어.`;$('end').classList.remove('off');$('er').focus({preventScroll:true});}
$('er').onclick=()=>{if(!S.net){begin(S.rb,1);return;}if(NT.rp&&NT.rp.ph===0){toPick();return;}NT.rd=NT.mn+1;$('er').textContent='기다리는 중';netSend(true);};$('ex').onclick=()=>S.net?toPick():lobby();
/* 변신 보기: 전에 만든 변신 페이지를 화면 가득 연다. 그동안 게임은 멈춘다 */
let seeing=false;const see=k=>{seeing=!!k;const w=$('see'),f=$('seef');w.classList.toggle('off',!k);if(k){/* 대전고는 페이지가 커서 따로 연다 */f.title=({daesin:'대신고',daeseong:'대성고',chungnam:'충남고',daejeon:'대전고'}[k])+' 로봇 변신';if(k==='daejeon')f.src='views/daejeon.html';else(async()=>{try{await self.SEEL();}catch(e){return;}if(!seeing)return;if(k==='chungnam'){const h=await new Response(new Blob([Uint8Array.from(atob(self.SEEZ),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();if(seeing)f.srcdoc=h;}else f.srcdoc=new TextDecoder().decode(Uint8Array.from(atob(self.SEE[k]),c=>c.charCodeAt(0)));})();$('seex').focus();}else{f.removeAttribute('srcdoc');f.src='about:blank';last=performance.now();if(!self.__still)requestAnimationFrame(frame);$('start').querySelector('#seA').focus({preventScroll:true});}};$('seA').onclick=()=>see('daesin');$('seB').onclick=()=>see('daeseong');$('seC').onclick=()=>see('chungnam');$('seD').onclick=()=>see('daejeon');$('seex').onclick=()=>see(null);addEventListener('keydown',e=>{if(seeing&&e.code==='Escape')see(null);});
$('goA').onclick=()=>begin(A);$('goB').onclick=()=>begin(B);$('goC').onclick=()=>begin(CN);$('goD').onclick=()=>begin(DJ);$('bx').onclick=()=>S.net?leaveRoom():lobby();
/* 1초에 25장도 못 그리면 해상도를 한 단계씩 낮춘다 */
let sl=0,sn=0;function pace(ms){if(S.mode!=='play'||document.hidden||ms>400||self.__still)return;sl+=ms;if(++sn<50)return;const a=sl/sn;sl=sn=0;if(a>40&&PQL>.5&&SET.q==='auto'){PQL=Math.max(.5,PQL*.78);size();}}
let logoL=0;function placeLogo(w,h){const g=$('logo');if(!g)return;const R=2000/667;let gw,x,y;if(w/h>2.6){gw=Math.min(w*.3,h*.8*R);x=Math.max(10,w*.03)+gw/2;y=(h-gw/R)/2;logoL=0;}else{gw=Math.min(w*.94,640,h*.4*R);x=w/2;y=Math.max(4,h*.025);logoL=(y+gw/R)/h;}g.style.width=gw+'px';g.style.left=x+'px';g.style.top=y+'px';}
function size(){const w=innerWidth,h=Math.max(60,innerHeight-(S.mode==='title'?$('start').offsetHeight:S.mode==='pick'&&stacked()?$('rm').offsetHeight:0));cv.style.height=h+'px';if(S.mode==='title')placeLogo(w,h);ren.setPixelRatio(Math.min(coarse?1.5:2,devicePixelRatio)*PQL);ren.setSize(w,h,false);cam.aspect=cc.aspect=w/h;cc.fov=w<h?78:62;cam.updateProjectionMatrix();cc.updateProjectionMatrix();}
addEventListener('resize',size);if(self.ResizeObserver)new ResizeObserver(()=>{if(S.mode==='title')size();}).observe($('start'));
let hudt=0;function draw(d){camera(d);setCut();cntDraw(d);$('vs').classList.toggle('off',S.mode!=='vs');$('hurt').style.opacity=hurtA*(S.view===0?.3:.55);const inside=S.mode==='play'&&S.view===0&&!S.lz;ck.visible=inside;$('hud').classList.toggle('in',inside);ren.clear();ren.render(sc,cam);if(inside){cockpit(d);ren.clearDepth();ren.render(cs,cc);}else hol=0;glitch(d,inside);if((hudt+=d)>.1){hudt=0;$('hs').textContent=Math.round(Math.abs(S.sp)*3.6)+' km/h';$('hh').textContent=Math.round(S.y)+' m';$('ht').textContent=`${S.broken}채`;$('hw').textContent=S.wins+'번';for(const[i,o]of[['s',S],['e',E]]){$(i+'v').textContent=o.hp;$(i+'b').style.transform=`scaleX(${o.hp/HPM})`;}$('hq').textContent=S.dc>0?`${Math.ceil(S.dc)}초`:'준비';$('bq').classList.toggle('on',S.dc<=0);$('hd').textContent=S.shc>0?`${Math.ceil(S.shc)}초 재정비`:'●'.repeat(S.shn)+'○'.repeat(SHN-S.shn);$('hp').style.transform=`scaleX(${S.pw})`;$('hl').style.transform=`scaleX(${S.rb===A?S.og/OG:S.lc})`;$('bz').classList.toggle('on',S.rb===A?S.og>=OG:S.lc>=1);}}
let last=0;function frame(n){pace(n-last);let d=Math.min(.1,(n-last)/1000||0);last=n;const k=Math.max(1,Math.ceil(d/.034));if(flT&&S.empty){flT=false;upd();}if(SETON&&!S.net&&(S.mode==='play'||S.mode==='ready'))d=0;else for(let i=0;i<k;i++)step(d/k);draw(d);if(!self.__still&&!seeing)requestAnimationFrame(frame);}
