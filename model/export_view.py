import re,json,base64,sys,os
os.chdir(os.path.dirname(os.path.abspath(sys.argv[0]))); sys.path.insert(0,'.')
s=open('robot.py',encoding='utf-8').read(); s=s[:s.index('# ================= export')]
def rep(a,b,c=1):
    global s
    assert a in s,a; s=s.replace(a,b,c)
rep("meshes=[]","""CUR=['body']; TAG=[]
def GRP_(n): CUR[0]=n
class ML(list):
    def append(self,x): TAG.append(CUR[0]); super().append(x)
meshes=ML()""")
def tagline(start,g,back='body'):        # tag the single statement line beginning with start
    global s
    i=s.index('\n'+start)+1; j=s.index('\n',i); s=s[:i]+"GRP_('%s'); "%g+s[i:j]+"\nGRP_('%s')"%back+s[j:]
def tagspan(a,b,g,back='body'):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+"GRP_('%s')\n"%g+s[i:j]+"GRP_('%s')\n"%back+s[j:]
tagline("band=part(","band")
tagspan("# front knee pad","# ================= skirt","knee")
tagline("flap=part(","skirt")
i=s.index("for cx,t,hw in ((345"); j=s.index("codpiece=",i); s=s[:i]+"GRP_('skirt')\n"+s[i:j]+"GRP_('body')\n"+s[j:]
tagspan("# ================= belt =","# ================= sky-blue","redbelt")
tagline("buckle=","buckle","redbelt")
rep("hull([(-60,334,38)","GRP_('gem')\nhull([(-60,334,38)")
rep("        def bar(u0","        GRP_('link%02d'%k)\n        def bar(u0")
rep("\nchain()\n","\nchain()\nGRP_('body')\n")
tagspan("# front windows, stripes","for p in (F((297,334)","glass")
i=s.index("for p in (F((297,334)"); j=s.index("\nlines(chest,F((235,238)",i); s=s[:i]+"GRP_('rail')\n"+s[i:j]+"\nGRP_('body')"+s[j:]
i=s.index("paint(chest,TS((55,560)"); j=s.index("\npaint(chest,TS((180,612)",i); s=s[:i]+"GRP_('glass')\n"+s[i:j]+"\nGRP_('rail')"+s[j:]
rep("part([(-46,322)","GRP_('body')\npart([(-46,322)")
tagspan("coll=loft(","emit(loft([(172","collar")
tagspan("el=np.radians(22)","# ---- plain red","mark","visor")
i=s.index("# ---- ears"); s=s[:i]+"GRP_('ear')\n"+s[i:]
rep("# horns: one","GRP_('horn')\n# horns: one"); rep("hull([(0,127.5,38)","GRP_('horn')\nhull([(0,127.5,38)")
rep("i_sh=len(meshes)","GRP_('shoulder'); i_sh=len(meshes)"); rep("# epaulette fringe","GRP_('fringe')\n# epaulette fringe")
rep("i_arm=len(meshes)","GRP_('upper'); i_arm=len(meshes)"); rep("stem=part(","GRP_('arm')\nstem=part(")
i=s.index("for o,so in ((R((120,746)"); j=s.index("part(R((118,1000)",i); s=s[:i]+"GRP_('stripe')\n"+s[i:j]+"GRP_('fist')\n"+s[j:]
rep("i_bl=len(meshes)","GRP_('blade'); i_bl=len(meshes)")
rep("move(i_arm,longer)","GRP_('pack'); move(i_arm,longer)")
rep("pq=[(-19,216)","GRP_('plaque')\npq=[(-19,216)")
rep("# ================= wings","GRP_('wing')\n# ================= wings")
exec(compile(s,'b','exec'),globals())
assert len(TAG)==len(meshes)
k_=10/785.; GY=833
SPLIT={'band','knee','skirt','gem','shoulder','fringe','upper','arm','stripe','blade','wing','ear'}|{t for t in TAG if t.startswith('link')}
acc={}; FB=[]
for (t,col,ol),g in zip(meshes,TAG):
    v=np.array(t.vertices)
    if g=='fist':
        FB.append(v); continue
    if g in SPLIT: g+='P' if v[:,0].mean()>1 else 'N' if v[:,0].mean()<-1 else ''
    f=np.array(t.faces); c='outline' if ol else col
    if g in('redbelt','collar'):
        ax_=2 if g=='redbelt' else 0; ce=v[f][:,:,ax_].mean(1); 
        if g=='redbelt': ce=np.full(len(f),v[:,2].mean())
        for sg,q in(('P',ce>=0),('N',ce<0)):
            if q.any(): acc.setdefault((g+sg,c),[]).append((v,f[q]))
        continue
    acc.setdefault((g,c),[]).append((v,f))
blob=bytearray(); parts=[]; Q=32767/7
def pack(v,f,world=True):
    p=np.round(((v+[0,GY,0]) if world else v)*k_*Q).astype(np.int16) if not world else np.round(np.column_stack([v[:,0]*k_,(v[:,1]+GY)*k_-5,v[:,2]*k_])*Q).astype(np.int16)
    p=p[np.unique(f)] if False else p; us=np.unique(f); mp=np.zeros(len(p),int); mp[us]=np.arange(len(us)); p=p[us]; f=mp[f]; u,inv=np.unique(p,axis=0,return_inverse=True); f=inv.reshape(-1)[f]; f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
    big=len(u)>65535; 
    while len(blob)%4: blob.append(0)
    o=len(blob); blob.extend(u.tobytes()); 
    while len(blob)%4: blob.append(0)
    io=len(blob); blob.extend(f.astype(np.uint32 if big else np.uint16).tobytes())
    return [o,len(u),io,int(f.size),int(big)]
tot=0
for (g,c),l in acc.items():
    V_=[];F_=[];n=0
    for v,f in l: V_.append(v);F_.append(f+n);n+=len(v)
    r=pack(np.vstack(V_),np.vstack(F_)); tot+=r[3]//3; parts.append([g,c,*r])
LK={}
for name,yz,gap in (('A',False,None),('B',True,None),('endA',False,9.0),('endB',True,9.0)):
    t=stadium(**LINK,yz=yz,gap=gap,ns=20,nr=6); LK[name]=[pack(np.array(t.vertices),np.array(t.faces),False),pack(np.array(t.vertices+t.vertex_normals*.65),np.array(t.faces[:,::-1]),False)]
chains_=[]
for (side,w),n in COUNT.items():
    x,y,z=ANCH[w]; chains_.append(dict(side=side,pivot=[(x if side<0 else -x)*k_,(GY-(y-8))*k_,z*k_],n=n))
hdr=dict(q=7/32767,parts=parts,links=LK,chains=chains_,pitch=PITCH*k_,off=8*k_)
open('../views/chungnam/robot.js','w',encoding='utf-8').write('/* 충남고 로봇 모델: 부위별 꼭짓점(Int16)과 면 번호. build: export.py */\nexport const HDR='+json.dumps(hdr,separators=(',',':'))+';\nexport const BIN="'+base64.b64encode(bytes(blob)).decode()+'";\n')
from collections import defaultdict
bb=defaultdict(list)
for (g,c),l in acc.items(): bb[g]+= [v for v,_ in l]
for g,v in sorted(bb.items()):
    v=np.vstack(v); lo,hi=v.min(0),v.max(0); print(g.ljust(10),np.round([lo[0]*k_,(lo[1]+GY)*k_,lo[2]*k_],2),np.round([hi[0]*k_,(hi[1]+GY)*k_,hi[2]*k_],2))
print('tris',tot,'bytes',len(blob),os.path.getsize('../views/chungnam/robot.js'))

q=np.vstack([v for v in FB if v[:,0].mean()>0]); print('옛 주먹',(q.min(0)+[0,GY,0])*k_,(q.max(0)+[0,GY,0])*k_)
q=np.vstack([v for v,_ in sum([l for (g,c),l in acc.items() if g=='armP'],[])]); w=q[q[:,1]<q[:,1].min()+3]; print('팔 끝',(w.min(0)+[0,GY,0])*k_,(w.max(0)+[0,GY,0])*k_)
