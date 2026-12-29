# 충남고 로봇을 게임용으로: 관절 묶음으로 나누고 윤곽선 껍질을 빼고 면을 줄인다
import os,sys; os.chdir(os.path.dirname(os.path.abspath(sys.argv[0])))
s=open('export_view.py',encoding='utf-8').read(); s=s[:s.index('acc={}; FB=[]')]
exec(compile(s,'x','exec'),globals())
import gzip,struct,trimesh,fast_simplification as fs
STEEL={'#79818d','#8b939e','#474e59','#59626f','#676b76','#66707b','#a4abb5','#aeb5bf','#454d57','#d3d8df','#80858c','#3b4750','#5e636a'}
P={'body':[0,0,0],'tor':[0,6.4,0],'head':[0,8.3,0]}
for q,f in(('P',1),('N',-1)):
    P.update({'th'+q:[f*.57,5.85,-.06],'kn'+q:[f*.68,3.75,-.06],'sh'+q:[f*.68,3.75,-.06],'ft'+q:[f*1.2,.62,-.2],'pad'+q:[f*1.42,7.95,-.1],'ua'+q:[f*1.42,7.72,-.08],'fa'+q:[f*1.45,7.2,-.06],'glass':[0,0,0]})
def joint(i,g,v):
    x,y,z=(v.min(0)+v.max(0))/2; q='P' if x>0 else 'N'; b=g.rstrip('PN')
    if g=='glass': return 'glass'
    if b in('skirt','buckle','gem','redbelt') or b.startswith('link'): return 'body'
    if b in('horn','mark','visor','ear'): return 'head'
    if b in('shoulder','fringe'): return 'pad'+q
    if b=='upper': return 'ua'+q
    if b in('arm','stripe','blade'): return 'fa'+q
    if b in('wing','pack','plaque','collar','rail'): return 'tor'
    if b=='band': return 'th'+q
    if b=='knee': return 'kn'+q
    if b=='body':
        if y>8.17: return 'head'
        if y>6.3: return 'tor'
        if 144<=i<=161 or i==274: return 'body'
        if i<14: return 'th'+q
        if i<32: return 'kn'+q
        if i<96: return 'sh'+q
        return 'ft'+q
    raise SystemExit((i,g))
TH=.35; AL=.2   # 허벅지 늘림, 팔 늘림 (모델 단위)
UP={'body','tor','head','glass','padP','padN','uaP','uaN','faP','faN'}
P0={k:list(v) for k,v in P.items()}
for k in P:
    if k in UP or k in('thP','thN'): P[k]=[P[k][0],P[k][1]+TH,P[k][2]]
P['body']=P['glass']=[0,0,0]
OUT={}
def put(j,kind,col,v,f,ang=32):
    if len(f)==0:return
    v=np.array(v,float).copy(); y=v[:,1].copy()
    if j in('thP','thN'): v[:,1]=y+TH*np.clip((y-3.95)/(5.45-3.95),0,1)
    elif j in UP: v[:,1]=y+TH
    if j in('faP','faN'): v[:,1]-=AL*np.clip((7.1-y)/(7.1-5.9),0,1)
    m=trimesh.Trimesh(v,f,process=False); m.merge_vertices(merge_tex=True,merge_norm=True)
    m=trimesh.graph.smooth_shade(m,angle=np.radians(ang))
    OUT.setdefault((j,kind),[]).append((np.array(m.vertices),np.array(m.vertex_normals),np.array(m.faces),col))
tot=0
for i,((t,col,ol),g) in enumerate(zip(meshes,TAG)):
    if ol or g=='fist': continue
    v=(np.array(t.vertices)+[0,GY,0])*k_; f=np.array(t.faces); j=joint(i,g,v)
    n=len(f)
    tgt=None
    if g.startswith('wing') or g=='wing': tgt=max(24,int(n*(.12 if n>900 else .16 if n>100 else .6)))
    elif g=='fringe' : tgt=max(20,int(n*.35))
    elif n>300: tgt=int(n*(.45 if col!='#17181b' else .3))
    elif g in('collar','visor','ear','mark') and n>60: tgt=int(n*.6)
    if tgt and tgt<n:
        w=trimesh.Trimesh(v,f); w.merge_vertices()
        v2,f2=fs.simplify(np.array(w.vertices,np.float32),np.array(w.faces,np.int32),target_count=max(tgt,12),agg=3)
        if len(f2)>=8: v,f=v2.astype(float),f2
    kind='glass' if '@' in col else 'visor' if g=='visor' and col in('#c2181c','#5c1c22','#d8242e@0.42') else 'steel' if col in STEEL else 'paint'
    put(j,kind,col,v,f); tot+=len(f)
# ---- 손 (main.js 와 같은 치수, 주먹 쥔 모양)
from scipy.spatial import ConvexHull
def cham(x0,x1,y0,y1,z0,z1,b):
    b=min(b,(x1-x0)*.4,(y1-y0)*.4,(z1-z0)*.4); p=[]
    for i in(0,1):
        for j in(0,1):
            for k in(0,1):
                a=-b if i else b;c=-b if j else b;d=-b if k else b;X=(x0,x1)[i];Y=(y0,y1)[j];Z=(z0,z1)[k]
                p+=[(X+a,Y+c,Z),(X+a,Y,Z+d),(X,Y+c,Z+d)]
    return trimesh.convex.convex_hull(np.array(p,float))
def E(x,y,z):
    cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    Rx=np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);Ry=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);Rz=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]]); return Rx@Ry@Rz
def M4(p,r=(0,0,0)): m=np.eye(4); m[:3,:3]=E(*r); m[:3,3]=p; return m
HC={'S':('steel','#79818d'),'W':('paint','#e3e6ea'),'J':('paint','#35363e'),'B':('paint','#22468c')}
HS=.0071
navy=[(np.array(t.vertices),np.array(t.faces)) for (t,c,ol),g in zip(meshes,TAG) if g=='plaque' and c=='#0b3191' and not ol]
nv=np.vstack([v for v,_ in navy]); off=np.cumsum([0]+[len(v) for v,_ in navy]); nf=np.vstack([f+o for (_,f),o in zip(navy,off)])
nv=nv*k_; nv=nv-(nv.min(0)+nv.max(0))/2; a=-np.arctan(.286); nv=nv@E(a,0,0).T@E(0,-np.pi/2,0).T
for f_,q in((1,'P'),(-1,'N')):
    base=np.diag([f_*HS*1.12,HS,HS,1.]); base[:3,3]=[f_*1.475,5.76,.02]
    def hb(M,x0,x1,y0,y1,z0,z1,c,b=3):
        m=cham(x0,x1,y0,y1,z0,z1,b); m.apply_transform(base@M); 
        if f_<0 and m.volume<0: m.invert()
        put('fa'+q,HC[c][0],HC[c][1],np.array(m.vertices),np.array(m.faces),20)
    def pin(M,r,l,ax):
        m=trimesh.creation.cylinder(r,l,sections=10)
        if ax=='x': m.apply_transform(M4((0,0,0),(0,np.pi/2,0)))
        m.apply_transform(base@M); 
        if m.volume<0: m.invert()
        put('fa'+q,'paint','#35363e',np.array(m.vertices),np.array(m.faces))
    I=np.eye(4)
    hb(I,-24,26,-6,22,-30,30,'J',6);hb(I,-22,28,-1,4,-36,36,'B',3);hb(I,-9,31,-66,-3,-50,50,'S',7);hb(I,-15,-7,-56,-14,-38,38,'J');hb(I,28,39,-61,-7,-44,44,'W',5)
    ev=nv*112+[39.4,-34,0]; ev=(np.column_stack([ev,np.ones(len(ev))])@base.T)[:,:3]; put('fa'+q,'paint','#0b3191',ev,nf[:,::-1] if f_<0 else nf)
    for i,z in enumerate([37,12.5,-12,-36]):
        M=np.eye(4)
        L=[[29,23,17],[31,25,18],[29,23,17],[24,19,15]][i]; pos=(19,-64,z); R=[-(.06+1.36),-(.08+1.44),-(.08+.46)]
        for k,l in enumerate(L):
            M=M@M4(pos,(0,0,R[k])); w=10.8-k*.7
            pin(M,8.6-k*.6,w*2-1,'z');hb(M,-9.4+k*.6,9.2-k*.6,-l,-3,-w,w,'S',2.4);hb(M,8.4-k*.6,11.4-k*.6,-l+3,-6,-w*.7,w*.7,'W',1); pos=(0,-l-1,0)
    T=M4((2,-16,50),(-.05,0,-.12)); pin(T,9,20,'x');hb(T,-9,9,-30,-2,-3,14,'S');hb(T,-6,6,-26,-7,13,16.4,'W',1)
    T2=T@M4((0,-31,5),(0,0,.95)); pin(T2,8,17,'x');hb(T2,-8,8,-25,-2,-7,9,'S');hb(T2,-5,5,-21,-6,8,11.4,'W',1)
    def rod(j,a,b,r,c):
        m=trimesh.creation.cylinder(r,segment=[a,b],sections=16); put(j,'steel',c,np.array(m.vertices),np.array(m.faces))
    rod('tor',(f_*.86,8.0,-.1),(f_*1.42,7.72,-.08),.2,'#676b76'); rod('ua'+q,(f_*1.42,7.75,-.08),(f_*1.45,7.15,-.06),.21,'#676b76'); rod('fa'+q,(f_*1.45,7.55,-.06),(f_*1.45,6.8,-.06),.17,'#a4abb5')
    m=trimesh.creation.icosphere(2,.31); m.apply_translation((f_*1.42,7.72,-.08)); put('ua'+q,'steel','#454d57',np.array(m.vertices),np.array(m.faces))
# ---- 쓰기
blob=bytearray(); parts=[]; pal=[]; T=0
def add(a):
    while len(blob)%4: blob.append(0)
    o=len(blob); blob.extend(a.tobytes()); return o
Qs=8/32767
for (j,kind),l in sorted(OUT.items()):
    V_=[];N_=[];C_=[];F_=[];n=0
    for v,nn_,f,c in l:
        if c not in pal: pal.append(c)
        V_.append(v-np.array(P[j]));N_.append(nn_);C_.append(np.full(len(v),pal.index(c),np.uint8));F_.append(f+n);n+=len(v)
    V_=np.vstack(V_);N_=np.vstack(N_);F_=np.vstack(F_);C_=np.concatenate(C_); T+=len(F_)
    assert abs(V_).max()<12.0
    q=12/32767 
    parts.append(dict(j=j,k=kind,n=n,t=int(F_.size),p=add(np.round(V_/q).astype(np.int16)),m=add(np.clip(np.round(N_*127),-127,127).astype(np.int8)),c=add(C_),i=add(F_.astype(np.uint32 if n>65535 else np.uint16)),big=int(n>65535)))
LKv={}
for name,yz in(('A',False),('B',True)):
    t=stadium(**LINK,yz=yz,gap=None,ns=11,nr=5); v=np.array(t.vertices)*k_; f=np.array(t.faces); m=trimesh.Trimesh(v,f); print('link',len(m.faces),m.extents)
    if name=='A': LKv=dict(n=len(m.vertices),t=int(m.faces.size),p=add(np.array(m.vertices,np.float32)),m=add(np.array(m.vertex_normals,np.float32)),i=add(np.array(m.faces,np.uint16)))
hdr=dict(q=12/32767,parts=parts,pal=pal,piv=P,link=LKv,chains=[dict(p=[(x if sd<0 else -x)*k_,(GY-(y-8))*k_+TH,z*k_],n=n) for (sd,w),n in COUNT.items() for x,y,z in [ANCH[w]]],pitch=PITCH*k_)
# 방패: 로고
from shapely.geometry import Polygon,MultiPolygon
from shapely.ops import unary_union
import shapely.affinity as AF
em=emblem(100); polys=[]
from shapely import make_valid
cs_=em.to_polygons(); sh=None
for p in cs_:
    a=Polygon(p); 
    sg=np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1])>0
    sh=a if sh is None else (sh.union(a) if sg else sh.difference(a))
print(sh.geom_type,sh.bounds)
plate=sh.buffer(16).buffer(-8); plate=unary_union([Polygon(g.exterior) for g in(plate.geoms if plate.geom_type=='MultiPolygon' else [plate])]).simplify(.25); print(plate.geom_type,len(plate.exterior.coords),plate.bounds)
R1=lambda r:[[round(x,1),round(y,1)] for x,y in list(r.coords)[:-1]]
sh=sh.simplify(.12)
hdr['sha']=dict(p=R1(plate.exterior),g=[dict(o=R1(g.exterior),h=[R1(h) for h in g.interiors]) for g in(sh.geoms if sh.geom_type=='MultiPolygon' else [sh])])
j=json.dumps(hdr,separators=(',',':')).encode()
while len(j)%4: j+=b' '
raw=struct.pack('<I',len(j))+j+bytes(blob); gz=gzip.compress(raw,9,mtime=0)
open('../assets/CNM.bin.gz','wb').write(gz); print('tris',T,'raw',len(raw),'gz',len(gz),'parts',len(parts))
for p in parts: print(p['j'],p['k'],p['t']//3,end=' | ')
