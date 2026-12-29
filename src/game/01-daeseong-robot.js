
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const RV=(()=>{const PI=Math.PI,D=PI/180,$=i=>document.getElementById(i),cl=x=>Math.min(1,Math.max(0,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
/* 단위: 2D 도면과 같음. x=오른쪽, y=아래로, z=앞 */
const H=1525;
const COL={W:0xf1eee6,V:0xc9c6c0,BR:0xffffff,RD:0xa8483a,RX:0x6f2b24,G:0x9b9ea3,GD:0x6d7177,K:0x23262c,KL:0x454a53,GL:0x2f5666,Y:0xe9ab20,GN:0x3b6b32,CORE:0x5a1f1b,EYE:0xffc22e,SL:0xdedbd3};
const M={};for(const k in COL)M[k]=new THREE.MeshStandardMaterial({name:k,color:COL[k],roughness:k==='GL'?.18:k==='K'?.4:.62,metalness:k==='GL'?.3:k==='Y'?.3:.06,flatShading:true,side:THREE.DoubleSide});
M.EYE.emissive.set(0xffa800);M.EYE.emissiveIntensity=.55;
{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#a45639';g.fillRect(0,0,256,256);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let j=0;j<16;j++)for(let i=-1;i<8;i++){const v=r();g.fillStyle=`rgb(${186+v*14|0},${101+v*12|0},${66+v*10|0})`;g.fillRect(i*32+(j%2)*16+1,j*16+1,30,14);}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;M.BR.map=t;}
/* ── 도형 도우미: 삼각형을 그룹과 재질별로 모아 마지막에 합침 ── */
let MX=null;
const add=(g,m,tr)=>{const b=(g.userData.buf??={});const a=(b[m]??=[]);for(const v of tr){const p=new THREE.Vector3(v[0],-v[1],v[2]);if(MX)p.applyMatrix4(MX);a.push(p);}};
const within=(m,f)=>{const o=MX;MX=o?o.clone().multiply(m):m;f();MX=o;};
const quad=(o,a,b,c,d)=>o.push(a,b,c,a,c,d);
const cap=(o,r)=>{for(const f of THREE.ShapeUtils.triangulateShape(r.map(v=>new THREE.Vector2(v[0],-v[1])),[]))o.push(...f.map(i=>r[i]));};
function loft(g,m,p,z0,z1,b=4){const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),cx=(x0+x1)/2,cy=(y0+y1)/2;
 b=Math.min(b,(z1-z0)*.45,(x1-x0)*.4,(y1-y0)*.4);const sx=1-2*b/(x1-x0),sy=1-2*b/(y1-y0);
 const R=[[z0,sx,sy],[z0+b,1,1],[z1-b,1,1],[z1,sx,sy]].map(([z,a,c])=>p.map(([x,y])=>[cx+(x-cx)*a,cy+(y-cy)*c,z])),o=[];
 for(let r=0;r<3;r++)for(let i=0;i<p.length;i++){const j=(i+1)%p.length;quad(o,R[r][i],R[r][j],R[r+1][j],R[r+1][i]);}cap(o,R[0]);cap(o,R[3]);add(g,m,o);}
const sym=p=>[...p,...p.filter(a=>a[0]!==0).reverse().map(([x,y])=>[-x,y])];
const box=(g,m,x0,x1,y0,y1,z0,z1,b=2)=>loft(g,m,[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],z0,z1,b);
/* 옆모습(z,y)을 좌우로 두께 줌 */
const SIDE=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(0,1,0),new THREE.Vector3(1,0,0));
const prof=(g,m,p,x0,x1,b=4)=>within(SIDE,()=>loft(g,m,p,x0,x1,b));
/* 가로 단면을 높이마다 쌓음: [y,x0,x1,z0,z1,모서리 깎기] */
const sect=([y,x0,x1,z0,z1,c=.3])=>{const a=(x1-x0)/2*c,b=(z1-z0)/2*c;return[[x0+a,y,z1],[x1-a,y,z1],[x1,y,z1-b],[x1,y,z0+b],[x1-a,y,z0],[x0+a,y,z0],[x0,y,z0+b],[x0,y,z1-b]];};
function stack(g,m,rows){const R=rows.map(sect),o=[];for(let r=0;r<R.length-1;r++)for(let i=0;i<8;i++){const j=(i+1)%8;quad(o,R[r][i],R[r][j],R[r+1][j],R[r+1][i]);}
 for(const k of[R[0],R.at(-1)])for(let i=1;i<7;i++)o.push(k[0],k[i],k[i+1]);add(g,m,o);}
const at=(rows,y)=>{let i=0;while(i<rows.length-2&&rows[i+1][0]<y)i++;const a=rows[i],b=rows[i+1],t=(y-a[0])/(b[0]-a[0]);return a.map((v,k)=>k===5?v:v+(b[k]-v)*t).concat(a.length<6?[.3]:[]);};
const ring=(g,m,rows,y0,y1,e)=>{const f=y=>{const r=at(rows,y);return[y,r[1]-e,r[2]+e,r[3]-e,r[4]+e,r[5]];};stack(g,m,[f(y0),f(y1)]);};
/* 면을 따라 붙는 띠: [y,x0,x1,z] */
function strap(g,m,rows,th){const o=[],A=rows.map(([y,a,b,z])=>[[a,y,z],[b,y,z],[b,y,z+th],[a,y,z+th]]);for(let i=0;i<A.length-1;i++)for(let k=0;k<4;k++)quad(o,A[i][k],A[i][(k+1)%4],A[i+1][(k+1)%4],A[i+1][k]);for(const c of[A[0],A.at(-1)])quad(o,...c);add(g,m,o);}
function cyl(g,m,x,y,z,r,l,ax='x',r2=r,n=20){const c=new THREE.CylinderGeometry(r2,r,l,n).toNonIndexed(),p=c.attributes.position,o=[];for(let i=0;i<p.count;i++){let a=p.getX(i),b=p.getY(i),d=p.getZ(i);if(ax==='x')[a,b]=[b,a];if(ax==='z')[b,d]=[d,b];o.push([x+a,y-b,z+d]);}add(g,m,o);}
/* p1(위)→p2(아래) 선 위, n 방향을 보는 판 */
const face=(p1,p2,n,f)=>{const a=new THREE.Vector3(p1[0],-p1[1],p1[2]),b=new THREE.Vector3(p2[0],-p2[1],p2[2]),up=a.clone().sub(b).normalize();const N=new THREE.Vector3(n[0],-n[1],n[2]);N.addScaledVector(up,-N.dot(up)).normalize();const X=up.clone().cross(N);
 within(new THREE.Matrix4().makeBasis(X,up,N).setPosition(a.add(b).multiplyScalar(.5)),f);};
const archP=(w,h,n=12)=>{const r=w/2,p=[[-r,h/2]];for(let i=0;i<=n;i++)p.push([-r*Math.cos(i*PI/n),-h/2+r-r*Math.sin(i*PI/n)]);p.push([r,h/2]);return p;};
function archWin(g,w,h){loft(g,'W',archP(w+7,h+7),-2,3,1);loft(g,'GL',archP(w,h),0,4.5,1);const r=w/2,ys=-h/2+r;for(const x of[-w*.17,w*.17])box(g,'W',x-.9,x+.9,ys,h/2,2,6,.3);for(let k=0;k<3;k++){const y=ys+(h/2-ys)*k/3;box(g,'W',-r,r,y-.9,y+.9,2,6,.3);}
 for(const a of[45,90,135]){const c=Math.cos(a*D),s=Math.sin(a*D);loft(g,'W',[[-s*.9,ys-c*.9],[s*.9,ys+c*.9],[c*r+s*.9,ys-s*r+c*.9],[c*r-s*.9,ys-s*r-c*.9]],2,6,.2);}}
function archBar(g,w,h,t){const a=archP(w,h),b=archP(w-2*t,h-t).map(([x,y])=>[x,y+t/2]);for(let i=0;i<a.length-1;i++)loft(g,'W',[a[i],a[i+1],b[i+1],b[i]],-1,5,.5);}
function win(g,w,h,n){box(g,'W',-w/2-2.5,w/2+2.5,-h/2-2.5,h/2+2.5,-2,2.5,.5);box(g,'GL',-w/2,w/2,-h/2,h/2,0,4,.5);for(let i=1;i<n;i++)box(g,'W',-w/2+w*i/n-.9,-w/2+w*i/n+.9,-h/2,h/2,2,5.5,.3);box(g,'W',-w/2,w/2,-h*.12-.8,-h*.12+.8,2,5.5,.3);}
const disc=(g,x,y,z,r,l,ax='x')=>{cyl(g,'G',x,y,z,r,l,ax);cyl(g,'W',x,y,z,r*.72,l+5,ax);cyl(g,'GL',x,y,z,r*.5,l+8,ax);};
const grp=(p,n,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=n;g.position.set(x,-y,z);p.add(g);return g;};
const chev=(g,w,y,z,s=1)=>{for(const k of[0,15])loft(g,'RD',[[-w,y+k],[0,y+11+k],[w,y+k],[w,y+6+k],[0,y+17+k],[-w,y+6+k]],Math.min(z,z+3*s),Math.max(z,z+3*s),.5);};

const robot=new THREE.Group();robot.name='daeseong_robot';robot.scale.setScalar(.01);const R=grp(robot,'root',0,-H);
/* ───── 몸통 ───── */
const torso=grp(R,'torso');
stack(torso,'W',[[350,-122,122,-52,40,.3],[476,-87,87,-46,36,.3]]);
loft(torso,'RX',sym([[104,352],[74,468]]),30,47,1);
for(let i=-5;i<=5;i++)loft(torso,'RD',[[i*18-5,352],[i*18+5,352],[i*13.2+4,467],[i*13.2-4,467]],44,56,1.5);
{ // 가슴: 바깥 테두리에서 안쪽 판으로 솟는 면
 const O=[[0,249,46],[62,218,24],[124.5,218,8],[155.6,247,0],[155.6,313,6],[65.5,417,36],[0,417,42]],
 I=[[0,250,80],[43,251,79],[85,270,74],[119,284,66],[119,293,66],[64,389,80],[0,389,84]],P=I.map(([x,y,z])=>[x*.94,318+(y-318)*.93,z-10]),B=[[0,232,-58],[62,222,-60],[118,222,-58],[146,250,-52],[146,310,-50],[62,410,-50],[0,410,-52]];
 for(const s of[1,-1]){const f=a=>a.map(([x,y,z])=>[x*s,y,z]),o=f(O),i=f(I),p=f(P),b=f(B),w=[],k=[],e=[];
  for(let j=0;j<6;j++){quad(w,o[j],o[j+1],i[j+1],i[j]);quad(k,i[j],i[j+1],p[j+1],p[j]);quad(w,o[j],o[j+1],b[j+1],b[j]);}
  for(let j=1;j<6;j++){e.push(p[0],p[j],p[j+1]);w.push(b[0],b[j],b[j+1]);}add(torso,'W',w);add(torso,'K',k);add(torso,'KL',e);}
}
loft(torso,'RD',sym([[59,196],[78,217],[0,243]]),-46,58,9);loft(torso,'RX',sym([[72,214],[76,218],[0,244],[0,239]]),50,61,.5);
/* 문양: 학교 마크에서 高를 뺀 모양 */
const PO=[[310,138],[432,138],[492,208],[552,138],[674,138],[717,195],[717,308],[691,343],[293,343],[267,308],[267,195]],PI_=[[328,171],[425,171],[480,246],[504,246],[559,171],[656,171],[677,200],[677,293],[656,316],[537,316],[537,287],[447,287],[447,316],[328,316],[307,293],[307,200]];
const eK=.2236,eY=311.3,emb=grp(torso,'emblem',0,eY,78);
const rot=(p,a)=>p.map(([x,y])=>{x-=492;y-=493;const c=Math.cos(a*D),s=Math.sin(a*D);return[(x*c-y*s)*eK,(x*s+y*c)*eK];});
for(const a of[0,120,240]){loft(emb,'Y',rot(PO,a),-16,8,2);loft(emb,'GN',rot(PI_,a),4,11,1.5);}
loft(emb,'Y',rot([[235,343],[749,343],[492,792]],0),-14,12,2);loft(emb,'CORE',rot([[282,369],[702,369],[492,735]],0),8,15,1.5);
for(const q of[.62,.3]){const t=rot([[282,369],[702,369],[492,735]],0).map(([x,y])=>[x*q,y*q]);for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3];loft(emb,'Y',[a,b,[b[0]*.9,b[1]*.9],[a[0]*.9,a[1]*.9]],14,16.5,.2);}}
/* 등 */
box(torso,'K',-128,128,252,306,-74,-56,5);for(const y of[258,296])box(torso,'Y',-124,124,y,y+4,-76,-72,.8);
for(let i=0;i<9;i++)cyl(torso,'RD',-104+i*26,222,-54,13,20,'z',13,16);
stack(torso,'W',[[232,-42,42,-112,-60,.25],[366,-46,46,-142,-60,.25],[398,-31,31,-138,-60,.25]]);
face([0,232,-112],[0,366,-142],[0,0,-1],()=>{for(const[a,b,c,d]of[[-4.5,4.5,-54,26],[-22,22,-33,-24]])box(torso,'GL',a,b,c,d,-3,3,1);for(const y of[42,66])cyl(torso,'GL',0,y,0,8.5,7,'z');});
/* ───── 머리 ───── */
const head=grp(torso,'head',0,203,8);head.scale.setScalar(.552);
{const h=y=>y-264,S=[[52,24,-44,30],[66,50,-64,50],[112,68,-80,68],[140,74,-84,74],[186,74,-82,74],[198,66,-76,74],[240,54,-60,68],[264,32,-40,56]].map(([y,w,a,b])=>[h(y),-w,w,a,b,.42]);stack(head,'W',S);
 cyl(head,'KL',0,8,-8,40,70,'y',36);
 const zf=y=>at(S,h(y))[4];
 strap(head,'K',[[h(100),-14,14,zf(100)-6],[h(190),-19,19,zf(190)-6],[h(262),-12,12,zf(262)-6]],11);
 prof(head,'RD',[[74,h(116)],[58,h(40)],[18,h(8)],[-52,h(14)],[-96,h(72)],[-100,h(150)],[-80,h(150)],[-60,h(80)],[0,h(56)],[54,h(74)],[66,h(116)]],-11,11,3);
 const wrap=(m,P,a,b,c,d,th)=>{const o=[],L=P.map(([x,z])=>{const u=Math.min(1,Math.abs(x)/80);return[[x,h(mix(a,b,u)),z],[x,h(mix(c,d,u)),z],[x*(1+th/80),h(mix(c,d,u)),z+th*(z>0?1:0)],[x*(1+th/80),h(mix(a,b,u)),z+th*(z>0?1:0)]];});
  for(let i=0;i<L.length-1;i++)for(let k=0;k<4;k++)quad(o,L[i][k],L[i][(k+1)%4],L[i+1][(k+1)%4],L[i+1][k]);for(const e of[L[0],L.at(-1)])quad(o,...e);add(head,m,o);};
 const PV=[[-76,-86],[-76,44],[-50,76],[0,84],[50,76],[76,44],[76,-86]];
 wrap('K',PV,160,138,204,180,7);wrap('EYE',PV.slice(1,-1).map(([x,z])=>[x*1.02,z+3]),173,152,190,168,8);box(head,'K',-78,78,h(140),h(180),-92,-78,2);
 for(const s of[1,-1])for(const y of[212,226,240])face([s*46,h(y-6),66],[s*46,h(y+6),64],[s*.35,0,1],()=>box(head,'GD',-14,14,-2,2,0,4,.5));
 const bz=(a,b,c,d,n)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push([0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k]));}return o;};
 const inn=bz([60,128],[104,108],[116,58],[90,-12],10),out=bz([60,190],[150,142],[164,44],[126,-20],10);
 for(const s of[1,-1]){for(let i=0;i<10;i++)loft(head,'K',[inn[i],inn[i+1],out[i+1],out[i]].map(([x,y])=>[x*s,h(y)]),-26+i*1.6,8-i*.4,5);
  for(const i of[7,8]){const a=inn[i],b=inn[i+1],c=out[i+1],d=out[i],e=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];const q=[a,e(a,b,.3),e(d,c,.3),d].map(([x,y])=>{const mx=(a[0]+d[0])/2,my=(a[1]+d[1])/2;return[(mx+(x-mx)*1.06)*s,h(my+(y-my)*1.06)];});loft(head,'Y',q,-27+i*1.6,9-i*.4,1);}}
}
/* ───── 벨트와 허리 판 ───── */
const hipG=grp(R,'hip');
stack(hipG,'K',[[472,-99,99,-54,50,.35],[526,-104,104,-58,54,.35]]);const BL=[[472,-99,99,-54,50,.35],[526,-104,104,-58,54,.35]];ring(hipG,'Y',BL,480,484,1.5);ring(hipG,'Y',BL,515,519,1.5);
loft(hipG,'Y',sym([[51,464],[59,499],[51,535]]),46,66,4);box(hipG,'K',-44,44,473,526,60,69,2);
stack(hipG,'KL',[[524,-92,92,-44,44,.3],[600,-94,94,-46,46,.3],[690,-44,44,-34,34,.3]]);
loft(hipG,'G',sym([[36,538],[43,640],[0,682]]),42,64,4);loft(hipG,'K',sym([[23,556],[28,632],[0,660]]),58,67,2);for(const x of[-13,0,13])box(hipG,'GL',x-1.2,x+1.2,560,640,66,69,.3);
loft(hipG,'W',sym([[40,532],[44,640],[27,684]]),-72,-46,5);loft(hipG,'G',sym([[26,552],[28,630],[16,658]]),-76,-68,2);
const plates=[],rear=[];
for(const b of[1,-1])for(const s of[1,-1]){const g=grp(hipG,'skirt',0,532,b*48),w=grp(g,'m');w.scale.set(s,1,b);const y=v=>v-532;
 loft(w,'W',[[46,530],[95,528],[111,556],[114,648],[97,680],[60,684],[48,662]].map(([a,c])=>[a,y(c)]),-4,16,5);loft(w,'RX',[[54,560],[94,558],[96,650],[60,654]].map(([a,c])=>[a,y(c)]),12,18,.5);
 for(const u of[0,.36,.72])loft(w,'RD',[[54+40*u,560],[54+40*(u+.28),559],[60+36*(u+.28),651],[60+36*u,653]].map(([a,c])=>[a,y(c)]),16,22,1.5);box(w,'Y',52,94,y(541),y(546),13,18,.5);(b>0?plates:rear).push(g);}
for(const s of[1,-1]){const g=grp(hipG,'side',s*104,534,0);g.scale.x=s;g.rotation.z=s*7*D;prof(g,'W',[[-34,0],[34,0],[48,28],[48,112],[34,132],[-34,132],[-48,112],[-48,28]],0,30,7);prof(g,'G',[[-28,30],[28,30],[28,104],[-28,104]],26,33,1);for(const y of[54,79])box(g,'GD',31,35,y,y+3,-28,28,.5);box(g,'Y',26,33,13,18,-30,30,.5);}
/* ───── 다리 ───── */
const legs=[];
function leg(s){const g=grp(R,'leg',s*80,642);const w=grp(g,'thigh');w.scale.x=s;const K=1.21,Y=y=>y*K;
 stack(w,'W',[[Y(-6),-58,58,-50,46,.3],[Y(90),-58,60,-56,54,.3],[Y(236),-45,49,-38,40,.3],[Y(262),-42,46,-34,36,.3]]);cyl(w,'KL',-10,10,0,34,96,'x');
 const TR=[[Y(-6),-58,58,-50,46],[Y(90),-58,60,-56,54],[Y(236),-45,49,-38,40]];for(const z of[1,-1]){const q=(y,a,b)=>{const r=at(TR,Y(y));return[Y(y),a,b,z>0?r[4]:r[3]];};strap(w,'V',[q(46,-30,24),q(90,-34,28),q(185,-24,18)],z*3);}
 for(const z of[1,-1])face([1,Y(204),z*44],[1,Y(236),z*39],[0,0,z],()=>chev(w,46,-14,0));
 stack(w,'KL',[[Y(258),-32,34,-26,26,.3],[363,-30,32,-22,24,.3]]);
 const k=grp(w,'knee',0,363);const Q=y=>(y-300)*K;
 cyl(k,'KL',0,0,0,31,88,'x');for(const x of[-50,52]){prof(k,'G',[[-22,-34],[22,-34],[32,-22],[32,22],[22,34],[-22,34],[-32,22],[-32,-22]],x-9,x+9,3);disc(k,x+(x>0?7:-7),0,0,22,8);}
 const SR=[[318,-38,38,-32,34],[346,-57,69,-64,43],[384,-67,83,-87,48],[430,-69,85,-93,48],[500,-61,75,-86,42],[560,-51,59,-65,36],[612,-45,51,-46,30]].map(([y,a,b,c,d])=>[Q(y),a,b,c,d,.24]);
 stack(k,'BR',SR);for(const y of[406,484,560])ring(k,'W',SR,Q(y),Q(y)+8,2);
 const zf=y=>at(SR,Q(y))[4],zb=y=>at(SR,Q(y))[3];
 strap(k,'W',[[Q(372),-22,22,zf(372)-6],[Q(450),-26,26,zf(450)-6],[Q(604),-17,17,zf(604)-6]],16);strap(k,'RD',[[Q(520),-2.5,2.5,zf(520)+6],[Q(596),-2.5,2.5,zf(596)+6]],6);
 for(const[y,h]of[[446,38],[523,36],[587,24]]){const r=at(SR,Q(y)),dy=h/2,a=at(SR,Q(y)-dy),b=at(SR,Q(y)+dy);
  for(const[i,sg]of[[2,1],[1,-1]])face([a[i],Q(y)-dy,(a[3]+a[4])/2],[b[i],Q(y)+dy,(b[3]+b[4])/2],[sg,0,0],()=>win(k,(r[4]-r[3])*.62,h,3));
  const ww=(r[2]*.8-30);face([31+ww/2,Q(y)-dy,a[4]],[31+ww/2,Q(y)+dy,b[4]],[0,0,1],()=>win(k,ww,h,2));const wl=(-r[1]*.78-29);if(wl>10)face([-30-wl/2,Q(y)-dy,a[4]],[-30-wl/2,Q(y)+dy,b[4]],[0,0,1],()=>win(k,wl,h,wl>18?2:1));}
 strap(k,'W',[[Q(412),-50,62,zb(412)+4],[Q(470),-46,57,zb(470)+4],[Q(550),-34,40,zb(550)+4]],-11);
 for(const x of[-18,28])face([x,Q(424),zb(424)-6],[x*.8+1,Q(538),zb(538)-6],[0,0,-1],()=>archWin(k,31,118));
 const c=grp(k,'kneecap');loft(c,'RD',sym([[24,-80],[42,-38],[44,22],[24,78]]),30,72,13);loft(c,'KL',sym([[30,-60],[34,40]]),16,34,2);cyl(c,'W',0,-2,69,23,10,'z');cyl(c,'GL',0,-2,71,16,10,'z');loft(c,'K',sym([[12,42],[8,60]]),68,74,1);loft(k,'W',sym([[22,44],[30,78],[15,128]]),32,56,6);
 const pl=[];for(let i=0;i<7;i++){const p=grp(w,'pleat',0,363);const y=-54+i*18;stack(p,i%2?'V':'W',[[y,-36,38,-42,-14,.3],[y+9,-42,44,-52,-14,.3],[y+18,-36,38,-42,-14,.3]]);pl.push(p);}
 const AR=[[594,-57,61,-54,42],[627,-69,75,-68,62],[650,-49,53,-52,42]].map(([y,a,b,c,d])=>[Q(612)+y-612,a,b,c,d,.35]);stack(k,'W',AR);ring(k,'Y',AR,AR[1][0]-2,AR[1][0]+3,1.5);for(const x of[-66,72])disc(k,x,AR[1][0]-2,-4,15,8);
 const f=grp(k,'foot',0,Q(612)+44);const F=y=>y-656;cyl(f,'KL',0,0,-4,25,64,'x');
 stack(f,'W',[[F(664),-36,38,-42,36,.3],[F(690),-46,50,-64,68,.3],[F(716),-56,60,-68,132,.3],[F(746),-64,68,-76,146,.3]]);stack(f,'G',[[F(676),-26,28,-70,-40,.3],[F(746),-36,40,-86,-50,.3]]);
 strap(f,'BR',[[F(666),-20,22,40],[F(690),-23,25,70],[F(716),-28,30,133]],5);
 stack(f,'K',[[F(703),-40,43,92,124,.35],[F(722),-58,62,86,158,.35],[F(748),-68,72,82,176,.35]]);const SO=[[F(744),-72,76,-86,178,.22],[F(764),-74,78,-90,184,.22]];stack(f,'K',SO);ring(f,'RD',SO,F(752),F(757),1);
 g.rotation.z=s*6*D;f.rotation.z=-6*D;legs.push({g,k,c,f,pl,s});}
leg(1);leg(-1);
/* ───── 어깨와 팔 ───── */
const arms=[],TX={};
for(const s of[1,-1]){const c=document.createElement('canvas');c.width=128;c.height=200;const g=c.getContext('2d');g.fillStyle='#e9ab20';g.fillRect(0,0,128,200);g.fillStyle='#23262c';g.fillRect(9,9,110,182);if(s<0){g.translate(128,0);g.scale(-1,1);}g.fillStyle='#f4f1ea';g.font='900 96px "Noto Serif CJK KR","Noto Serif KR","Nanum Myeongjo",Batang,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('聖',64,104);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;TX[s]=new THREE.MeshStandardMaterial({name:'plate'+s,map:t,roughness:.6});}
function arm(s){
 const o=grp(torso,'shoulder',s*150,285,0);o.rotation.z=-s*7*D;const g=grp(o,'m');g.scale.x=s;
 cyl(g,'KL',2,0,0,30,40,'x');
 const T=x=>-29-33*(x-3)/119;loft(g,'BR',[[3,T(3)],[122,T(122)],[137,T(122)+6],[135,36],[3,36]],-56,56,7);
 loft(g,'SL',[[3,T(3)+1],[28,-74],[90,-88],[122,-86],[138,T(122)+7],[122,T(122)+1]],-50,50,12);loft(g,'W',[[2,T(3)-2],[123,T(122)-2],[138,T(122)+5],[138,T(122)+11],[123,T(122)+4],[2,T(3)+4]],-58,58,2);
 loft(g,'W',[[1,35],[137,35],[135,43],[1,43]],-59,59,2);loft(g,'W',[[6,43],[132,43],[118,62],[30,62]],-50,50,8);for(const z of[-51,51])box(g,'RD',28,122,49,53,z-2,z+2,.5);
 for(const z of[1,-1]){const Z=z*56;
  loft(g,'W',[[9,T(9)+10],[116,T(116)+10],[116,T(116)+37],[9,T(9)+37]],Z-3,Z+3,.5);
  for(let i=0;i<5;i++){const a=12+i*20.4,b=a+18.4;loft(g,'GL',[[a,T(a)+13],[b,T(b)+13],[b,T(b)+34],[a,T(a)+34]],Z-4.5,Z+4.5,.5);}
  for(const x of[36,90])within(new THREE.Matrix4().makeRotationY(z>0?0:PI).setPosition(x,-13,Z),()=>archBar(g,42,42,5));}
 face([137,-42,0],[136,30,0],[1,0,0],()=>archWin(g,44,66));
 face([92,-88.5,0],[30,-74.5,0],[0,-1,0],()=>archWin(g,40,58));
 const a=grp(torso,'arm',s*214,341,0),w=grp(a,'m');w.scale.x=s;a.rotation.z=s*6*D;
 stack(w,'KL',[[-24,-24,24,-24,24,.3],[104,-27,27,-26,26,.3]]);for(const z of[1,-1])face([0,14,z*24],[0,86,z*26],[0,0,z],()=>{box(w,'W',-17,17,-40,38,0,4,1.5);chev(w,16,-16,3);});box(w,'W',22,30,16,84,-15,15,2);
 const e=grp(w,'elbow',0,111,0);
 loft(e,'K',[[-38,-28],[38,-28],[49,-17],[49,17],[38,28],[-38,28],[-49,17],[-49,-17]],-37,37,5);for(const z of[1,-1]){const L=[[-38,-28],[38,-28],[49,-17],[49,17],[38,28],[-38,28],[-49,17],[-49,-17]];for(let i=0;i<8;i++){const p=L[i],q=L[(i+1)%8],k=.86,j=.79;loft(e,'Y',[[p[0]*k,p[1]*k],[q[0]*k,q[1]*k],[q[0]*j,q[1]*j],[p[0]*j,p[1]*j]],z*37-1.5,z*37+1.5,.3);}}
 for(const x of[-52,52])disc(e,x,0,0,20,9);within(new THREE.Matrix4().makeRotationZ(PI).setPosition(0,0,36.5),()=>archWin(e,30,38));
 const FR=[[4,-42,50,-34,34],[196,-41,80,-45,45]].map(r=>[...r,.16]);stack(e,'BR',FR);for(let i=1;i<9;i++){const y=4+192*i/9;ring(e,'W',FR,y-2.2,y+2.2,1.2);}
 for(const z of[1,-1])for(const[u,v]of[[.09,.27],[.73,.91]]){const X=(r,t)=>r[1]+(r[2]-r[1])*t,a0=at(FR,28),b0=at(FR,184),Z=r=>z>0?r[4]:r[3];strap(e,'GL',[[28,X(a0,u),X(a0,v),Z(a0)],[184,X(b0,u),X(b0,v),Z(b0)]],z*3);
  for(let i=1;i<10;i++){const y=28+156*i/10,r=at(FR,y);strap(e,'W',[[y-.8,X(r,u),X(r,v),Z(r)],[y+.8,X(r,u),X(r,v),Z(r)]],z*4);}const m=(u+v)/2;strap(e,'W',[[28,X(a0,m)-.8,X(a0,m)+.8,Z(a0)],[184,X(b0,m)-.8,X(b0,m)+.8,Z(b0)]],z*4);}
 {const p=new THREE.Mesh(new THREE.BoxGeometry(37,58,5),[M.Y,M.Y,M.Y,M.Y,TX[s],M.Y]);p.position.set(11,-102,42.5);p.rotation.x=3.3*D*-1;p.name='plate';e.add(p);}
 face([64,40,0],[76,170,0],[1,0,0],()=>{for(const x of[-18,18])box(e,'GL',x-7,x+7,-62,62,-2,4,1);});
 const CR=[[176,-49,86,-51,51,.18],[208,-50,89,-52,52,.18],[218,-44,82,-47,47,.18]];stack(e,'W',CR);ring(e,'Y',CR,196,201,1.2);
 /* 손: 손등이 바깥쪽 */
 const h=grp(e,'hand',19,216,0);cyl(h,'GD',0,2,0,24,22,'y');stack(h,'GD',[[4,-20,22,-30,30,.3],[22,-24,28,-37,37,.3],[56,-22,27,-37,37,.3],[62,-18,22,-34,34,.3]]);prof(h,'G',[[-28,14],[28,14],[33,26],[31,54],[-31,54],[-33,26]],24,33,3);
 const fg=[];for(let i=0;i<4;i++){let p=h,L=[27,21,17],q=[];for(let j=0;j<3;j++){p=grp(p,'f'+i+j,j?0:4,j?L[j-1]:60,j?0:-28+i*18.6);const r=8.2-j*.7;cyl(p,'KL',0,0,0,r*.9,15,'z');stack(p,j===1?'G':'GD',[[1,-r,r,-7.6,7.6,.3],[L[j]-1,-r*.92,r*.92,-7,7,.3]]);q.push(p);}fg.push(q);}
 const t1=grp(h,'t1',2,24,38),t2=grp(t1,'t2',0,27,0);cyl(t1,'KL',0,0,0,10,18,'x');stack(t1,'G',[[-2,-9,9,-8,9,.3],[27,-8,8,-8,8,.3]]);cyl(t2,'KL',0,0,0,8,16,'x');stack(t2,'G',[[0,-8,8,-7,8,.3],[24,-6,6,-6,6,.3]]);
 arms.push({a,e,h,fg,t1,t2,s});}
arm(1);arm(-1);
/* 합치기 */
function bake(o){o.traverse(g=>{const b=g.userData.buf;if(!b)return;for(const m in b){const v=b[m],n=v.length,p=new Float32Array(n*3),u=new Float32Array(n*2),a=new THREE.Vector3(),c=new THREE.Vector3();
  for(let i=0;i<n;i+=3){a.subVectors(v[i+1],v[i]);c.subVectors(v[i+2],v[i]).cross(a);const x=Math.abs(c.x),y=Math.abs(c.y),z=Math.abs(c.z);for(let k=0;k<3;k++){const q=v[i+k];p.set([q.x,q.y,q.z],(i+k)*3);u.set(x>y&&x>z?[q.z/80,q.y/80]:y>z?[q.x/80,q.z/80]:[q.x/80,q.y/80],(i+k)*2);}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('uv',new THREE.BufferAttribute(u,2));G.computeVertexNormals();const e=new THREE.Mesh(G,M[m]);e.name=g.name+'_'+m;e.castShadow=e.receiveShadow=true;(g.userData.m??={})[m]=e;(g.userData.add??=[]).push(e);}delete g.userData.buf;});
 const L=[];o.traverse(g=>g.userData.add&&L.push(g));for(const g of L){g.add(...g.userData.add);delete g.userData.add;}}
/* ───── 기둥 12개: 3단으로 늘어남 ───── */
const pil=[],SEG=325;
for(let i=0;i<12;i++){const t=-1+2*i/11,g=grp(torso,'pillar',118*t,282,-86),st=[];cyl(torso,'GD',118*t,282,-78,11,16,'z');
 for(let j=0;j<3;j++){const p=grp(g,'stage'+j),r=8.6-j*1.5;cyl(p,'W',0,SEG/2,0,r,SEG,'y',r,14);cyl(p,'K',0,SEG-6,0,r+1.8,12,'y',r+1.8,14);if(j===2){cyl(p,'K',0,SEG+4,0,8.5,10,'y',8.5,14);cyl(p,'Y',0,SEG+26,0,.5,34,'y',8,14);}st.push(p);}pil.push({t,g,st});}
bake(robot);
/* 문양 재질은 따로: 빛나게 */
const glow={};for(const k of['Y','GN','CORE']){const e=emb.userData.m[k];e.material=glow[k]=M[k].clone();}
glow.Y.emissive.set(0xffb52e);glow.GN.emissive.set(0x4cff3a);glow.CORE.emissive.set(0xffd95e);
/* ───── 망토 천 ───── */
const NU=88,NV=26,cg=new THREE.PlaneGeometry(1,1,NU,NV),cp=cg.attributes.position;
let clothM;{const c=document.createElement('canvas');c.width=64;c.height=1024;const g=c.getContext('2d');g.fillStyle='#8f2a24';g.fillRect(0,0,64,1024);g.fillStyle='#1f2127';g.fillRect(0,976,64,48);g.fillRect(0,0,64,18);g.fillStyle='#e9ab20';g.fillRect(0,962,64,7);g.fillRect(0,996,64,7);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;clothM=new THREE.MeshStandardMaterial({name:'cloth',map:t,roughness:.92,side:THREE.DoubleSide});}
const cloth=new THREE.Mesh(cg,clothM);cloth.name='cape';cloth.castShadow=cloth.receiveShadow=true;cloth.frustumCulled=false;torso.add(cloth);
const tip=(t,o)=>{const a=Math.abs(t),c=[330*t,1175-85*t*t,-215+70*t*t],b=[800*t,1165-770*a**1.7,-470+60*a];return c.map((v,i)=>mix(v,b[i],o));},base=t=>[118*t,282,-86];
const vv=new THREE.Vector3(),DOWN=new THREE.Vector3(0,-1,0);
let tilt=0;const setTilt=t=>{tilt=t;};
function setCape(ext,att,open,time){
 const E=[];for(const p of pil){const b=base(p.t),e=tip(p.t,open*ss(.6,1,ext));let d=[e[0]-b[0],e[1]-b[1],e[2]-b[2]];{const c=Math.cos(tilt),n=Math.sin(tilt);d=[d[0],d[1]*c+d[2]*n,d[2]*c-d[1]*n];}const L=Math.hypot(...d),l=mix(SEG,L,ext);d=d.map(v=>v/L);const f=1-.75*(1-ext);const u=vv.set(d[0]*f,-d[1],d[2]*f).normalize();p.g.quaternion.setFromUnitVectors(DOWN,u);
  p.st.forEach((q,j)=>q.position.y=-j*(l-SEG)/2);E.push([b,[u.x,-u.y,u.z],l]);}
 cloth.visible=att>0;if(!att)return;
 for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const u=i/NU*11,k=Math.min(10,u|0),f=u-k,v=j/NV,A=E[k],B=E[k+1],P=[0,1,2].map(n=>mix(A[0][n]+A[1][n]*A[2]*v*.985,B[0][n]+B[1][n]*B[2]*v*.985,f));
  const sag=Math.sin(f*PI),w=Math.sin(time*1.6+u*.9-v*5)*.5+Math.sin(time*2.3+u*1.7-v*3)*.3;
  P[2]-=15+sag*v*(26-10*open)+sag*w*v*13;P[1]+=sag*v*v*(22+14*open);P[2]-=Math.cos(f*PI*4)*3*v;
  const a=ss(0,1,cl(att*1.7-v*.45-Math.abs(u/11-.5)*.5));
  if(a<1){const q=1-a,x=(i/NU-.5)*720,y=v*900,g=1+q*.7,fx=-820*g+x*.9+Math.sin(v*5+time*5)*60,fy=-150*g+y*.45+Math.sin(i/NU*7+time*6)*70*(.3+v),fz=-420*g-y*.7+Math.cos(i/NU*6-time*5+v*4)*90,ar=Math.sin(PI*a);
   P[0]=mix(P[0],fx,q)-ar*60*Math.sin(v*4);P[1]=mix(P[1],fy,q)-ar*110*v;P[2]=mix(P[2],fz,q)-ar*200*v;}
  cp.setXYZ(j*(NU+1)+i,P[0],-P[1],P[2]);}
 cp.needsUpdate=true;cg.computeVertexNormals();}
/* ───── 자세 ───── */
function setKnee(k){const a=62*D*k,L=legs[0];L.g.rotation.x=-a;L.k.rotation.x=a;L.c.rotation.x=-a*.28;L.pl.forEach((p,i)=>p.rotation.x=a*i/6);plates[0].rotation.x=-a*1.02;plates[1].rotation.x=0;L.g.rotation.z=L.s*mix(6,2,k)*D;}
function setHand(o){for(const r of arms){r.fg.forEach((q,i)=>q.forEach((p,j)=>p.rotation.z=-mix([88,96,70][j],[6+i,10,8][j],o)*D));r.t1.rotation.set(mix(8,28,o)*-D,0,mix(-62,-6,o)*D);r.t2.rotation.z=mix(-34,-8,o)*D;}}
function setArms(k){for(const r of arms){r.a.rotation.z=r.s*mix(6,16,k)*D;r.e.rotation.x=-mix(6,16,k)*D;r.a.rotation.x=mix(2,6,k)*D;}}
return{robot,legs,arms,head,torso,plates,rear,setTilt,pil,cloth,setCape,setHand,glow,emb,rot};})();
const $=i=>document.getElementById(i),PI=Math.PI,D=PI/180,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);
const damp=(a,b,k,d)=>mix(a,b,1-Math.exp(-k*d)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
