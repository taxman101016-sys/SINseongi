import numpy as np, trimesh, manifold3d as mf, json, struct
from shapely.geometry import LineString
from PIL import Image
# ---- coordinate helpers: traced pixel coords of the illustration -> (x or z, y) ----
def R(*p):  return [((a-616)/4,100+b/4) for a,b in p]      # rear view, upper crop
def RL(*p): return [((a-616)/4,330+b/4) for a,b in p]      # rear view, lower crop
def F(*p):  return [((a-405)*.446,112.5+(b-30)*.446) for a,b in p]  # front design
def S(*p):  return [((360-a)/4,100+b/4) for a,b in p]      # side view upper -> (z,y)
def SL(*p): return [((360-a)/4,330+b/4) for a,b in p]      # side view lower
def W(*p):  return [((a-1092)/3,40+b/3) for a,b in p]      # rear wing crop
def box(a,b,c,d): return [(a,b),(c,b),(c,d),(a,d)]
def mir(p): return [(-x,y) for x,y in p][::-1]
def cs(p):
    p=np.array(p,float)
    if np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1])<0: p=p[::-1]
    return mf.CrossSection([p])
def alongz(p,z0=-500,z1=500):   # outline in (x,y)
    return mf.Manifold.extrude(cs([(x,-y) for x,y in p]),z1-z0).translate([0,0,z0])
def alongx(p,x0=-600,x1=600):   # outline in (z,y)
    return mf.Manifold.extrude(cs([(-z,-y) for z,y in p]),x1-x0).rotate([0,90,0]).translate([x0,0,0])
def chamfer(m,c):
    if not c: return m
    x0,y0,z0,x1,y1,z1=m.bounding_box(); c=min(c,(x1-x0)*.3,(z1-z0)*.3)
    pts=[(x0+c,z0),(x1-c,z0),(x1,z0+c),(x1,z1-c),(x1-c,z1),(x0+c,z1),(x0,z1-c),(x0,z0+c)]
    return m^mf.Manifold.extrude(cs([(x,-z) for x,z in pts]),y1-y0+2).rotate([-90,0,0]).translate([0,y0-1,0])

C=dict(grey="#79818d",grey2="#8b939e",mid="#676b76",dark="#474e59",black="#35363e",red="#a93128",red2="#c4483b",red3="#6e1f1a",
 yel="#dcbb25",yel2="#b8901f",gold="#f0c43c",blue="#22468c",white="#e3e6ea",sky="#8ed0e3",vis="#a92233",vis2="#5e1420",line="#17181b",foot="#3b4750",edge="#aeb5bf")
meshes=[]   # (mesh, colour, is_outline)
def tri(man):
    g=man.to_mesh(); return trimesh.Trimesh(np.array(g.vert_properties)[:,:3],np.array(g.tri_verts),process=True)
def add(t,col,m,outline=False):
    meshes.append((t,col,outline))
    if m:
        u=t.copy(); u.vertices=u.vertices*[-1,1,1]; u.faces=u.faces[:,::-1]; meshes.append((u,col,outline))
def emit(man,col,m=False,ol=0.9):
    if man.is_empty(): print('empty',col); return man
    t=tri(man); add(t,C[col],m)
    if ol:
        h=trimesh.Trimesh(t.vertices+t.vertex_normals*ol,t.faces[:,::-1],process=False); add(h,C['line'],m,True)
    return man
def part(front,side,col,m=False,c=4,ol=0.9):
    return emit(chamfer(alongz(front)^alongx(side),c),col,m,ol)
def paint(solid,outline,col,face='back',m=False,eps=0.7):
    d={'back':(0,0,-eps),'front':(0,0,eps),'side':(-eps,0,0)}[face]
    pr=alongx(outline) if face=='side' else alongz(outline)
    dec=(solid.translate(list(d))-solid)^pr
    if not dec.is_empty(): add(tri(dec),C[col],m)
def segs(p,w):
    return [list(LineString([p[i],p[i+1]]).buffer(w/2,cap_style=3).exterior.coords)[:-1] for i in range(len(p)-1) if p[i]!=p[i+1]]
def lines(solid,pts,face='back',m=False,w=1.1,col='line',eps=1.0):
    for g in segs(pts,w): paint(solid,g,col,face,m,eps)
def zs(p,f,b): return [(z*(f if z>0 else b),y) for z,y in p]
def xs(p,k): return [(x*k,y) for x,y in p]
def move(i0,fn):
    for t,_,_ in meshes[i0:]: t.vertices=fn(np.array(t.vertices))
def hull(pts,col,m=True,ol=0.9): emit(mf.Manifold.hull_points(np.array([(x,-y,z) for x,y,z in pts],float)),col,m,ol)
LY=([0,404,415,446,451,539,566,665,2000],[0,404,427,458,498,586,618,772,2107]); LEG=107
def LM(y): return float(np.interp(y,*LY))
def fat(y): return float(np.interp(y,[404,430,640,685],[1,1.1,1.1,1]))
def ax(y): return -float(np.interp(y,[400,420,550,680],[40,43,60,88]))
def RLg(*p): return [(ax(y)+(x-ax(y))*fat(y),LM(y)) for x,y in RL(*p)]
def Fg(*p):  return [(ax(y)+(x-ax(y))*fat(y),LM(y)) for x,y in F(*p)]
def SLg(*p): return [(5+(z-5)*fat(y),LM(y)) for z,y in SL(*p)]
# ---- school emblem, traced from the supplied image ----
import cv2
def emblem(width):
    im=np.array(Image.open('emblem.png').convert('RGBA')).astype(int)
    m=((im[...,3]>127)&(im[...,2]-im[...,0]>60)).astype(np.uint8)*255; m=cv2.copyMakeBorder(m,4,4,4,4,cv2.BORDER_CONSTANT)
    m=cv2.resize(m,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC); m=(cv2.GaussianBlur(m,(9,9),0)>127).astype(np.uint8)
    cn,hr=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    ok=[q for q in range(len(cn)) if cv2.contourArea(cn[q])>300]; ps=[cv2.approxPolyDP(cn[q],2.2,True)[:,0].astype(float) for q in ok]
    al=np.vstack(ps); mn,mx=al.min(0),al.max(0); sc=width/(mx-mn)[0]; mid_p=(mn+mx)/2
    print('emblem parts',len(ps),[len(p) for p in ps])
    out=mf.CrossSection()
    for hole in (False,True):
        for q,p in zip(ok,ps):
            if (hr[0][q][3]>=0)==hole: c=cs((p-mid_p)*[sc,-sc]); out=out-c if hole else out+c
    return out
C['navy']='#0b3191'
# ================= legs =================
thigh=part(RLg((320,275),(590,300),(585,440),(565,465),(528,640),(470,665),(300,610),(285,540),(300,420)),
           SLg((195,285),(475,283),(490,360),(475,550),(420,640),(335,665),(260,640),(215,520),(205,430)),'grey',True,9)
band=part(RLg((292,340),(595,380),(590,442),(286,402)),SLg((190,365),(490,350),(494,414),(194,428)),'blue',True,9)
for f in ('back','front'): lines(thigh,RLg((298,425),(580,460)),f,True)
lines(thigh,SLg((212,440),(480,430)),'side',True)
joint=part(RLg((300,560),(520,585),(505,775),(300,745)),SLg((262,640),(475,580),(490,660),(470,720),(265,720)),'black',True,8)
cap=part(RLg((352,575),(458,590),(496,740),(422,800),(308,775),(300,700)),SLg((300,600),(490,600),(500,720),(300,720)),'mid',True,6)
for p in (RLg((375,590),(430,597),(424,632),(372,626),(375,590)),RLg((352,720),(408,727),(402,762),(346,755),(352,720))): lines(cap,p,'back',True)
shin=part(RLg((290,695),(470,735),(496,790),(455,1000),(440,1200),(430,1415),(350,1425),(300,1385),(190,1370),(120,1420),(62,1410),(130,1200),(200,950),(230,820)),
          SLg((335,708),(430,700),(500,745),(550,870),(540,1030),(565,1200),(612,1340),(535,1440),(360,1440),(210,1365),(255,1190),(265,1030),(248,860),(270,780)),'grey',True,13)
paint(shin,RLg((265,905),(412,920),(365,1240),(190,1215)),'grey2','back',True,0.5)
for f in ('back','front'):
    lines(shin,RLg((232,825),(268,872),(190,1215),(150,1350)),f,True)
    lines(shin,RLg((265,905),(412,920),(468,762)),f,True)
    lines(shin,RLg((190,1215),(366,1242),(392,1282),(386,1422)),f,True)
lines(shin,RLg((298,920),(368,928),(364,947),(296,938),(298,920)),'back',True)
lines(shin,SLg((325,880),(440,820),(500,852),(510,1040),(542,1235),(575,1215)),'side',True)
lines(shin,SLg((325,880),(340,1250),(372,1290),(366,1438)),'side',True)
ankle=part(RLg((185,1355),(330,1370),(330,1430),(175,1420)),SLg((270,1390),(560,1390),(555,1460),(280,1460)),'black',True,6)
foot=part(RLg((170,1400),(340,1405),(346,1470),(380,1585),(0,1585),(0,1546),(90,1495),(130,1430)),
          SLg((20,1583),(30,1548),(180,1475),(300,1392),(562,1418),(585,1470),(622,1585),(450,1585),(438,1550),(402,1550),(382,1585)),'grey',True,9)
for f,o in (('back',RLg((182,1470),(356,1470),(400,1600),(155,1600))),('side',SLg((455,1520),(580,1465),(640,1590),(445,1590))),('side',SLg((0,1545),(385,1550),(375,1600),(0,1600)))):
    paint(foot,o,'foot',f,True)
lines(foot,SLg((190,1480),(300,1420)),'side',True); lines(foot,SLg((440,1440),(380,1545)),'side',True)
lines(foot,RLg((182,1470),(356,1470)),'back',True)
# front knee pad
pad=part(Fg((188,822),(280,790),(366,850),(346,946),(270,986),(186,915)),SLg((175,510),(322,590),(337,742),(250,855),(165,692)),'black',True,5)
for k in (0,20,40):
    lines(pad,Fg((198,902+k-8),(268,880+k-8),(338,928+k-8)),'front',True,0.9,'edge')
    lines(pad,SLg((170,700+k*2.1),(300,752+k*2.1)),'side',True,0.9,'edge')
for fx,fy in ((277,808),(270,884)): paint(pad,Fg(*[(fx+7*np.cos(a),fy+7*np.sin(a)) for a in np.linspace(0,6.28,9)[:-1]]),'gold','front',True,1.2)

# ================= skirt / hips =================
skS=zs(SL((105,80),(540,60),(590,330),(565,356),(520,285),(165,280),(105,245)),.8,1)
flap=part(RL((352,88),(478,74),(474,285),(308,276),(326,165)),skS,'mid',True,7)
pelv=part(RL((478,72),(754,72),(772,292),(620,362),(466,292)),zs(SL((125,70),(530,60),(545,320),(470,372),(175,372),(125,250)),.8,1),'mid',False,12)
lines(pelv,RL((550,75),(550,110),(522,142),(522,200),(550,226),(550,300)),'back'); lines(pelv,RL((684,75),(684,110),(712,142),(712,200),(684,226),(684,300)),'back')
lines(pelv,RL((550,110),(590,155),(645,155),(684,110)),'back'); lines(pelv,RL((478,262),(618,335),(764,262)),'back'); lines(pelv,RL((616,170),(616,330)),'back',False,1.0,'edge')
def arch(cx,top,bot,hw): return [(cx-hw,bot),(cx-hw,top+hw*1.4),(cx-hw*.6,top+hw*.4),(cx,top),(cx+hw*.6,top+hw*.4),(cx+hw,top+hw*1.4),(cx+hw,bot)]
for cx,t,hw in ((345,212,18),(430,175,27)):
    for f in ('back','front'):
        paint(flap,RL(*arch(cx,t,280,hw)),'black',f,True); lines(flap,RL(*arch(cx,t,280,hw)),f,True,0.9)
for cx,t,hw in ((228,180,22),(318,212,24),(422,212,18),(492,182,16)):
    paint(flap,SL(*arch(cx,t,284,hw)),'black','side',True); lines(flap,SL(*arch(cx,t,284,hw)),'side',True,0.9)
codpiece=part(F((362,590),(405,570),(450,590),(455,640),(405,668),(355,640)),[(30,353),(55,362),(55,395),(30,400)],'grey',False,3)

# ================= belt =================
beltF=zs(S((100,905),(150,885),(280,835),(500,860),(528,990),(470,1012),(160,1010),(100,960)),.78,.95)
bb=chamfer(alongz(R((385,860),(415,830),(617,915),(818,830),(852,955),(765,952),(700,996),(616,972),(532,996),(470,952),(382,955)))^alongx(beltF,),16)
bf=bb^alongz(box(-70,290,70,370),0,200); br=bb^alongz(box(-70,290,70,370),-200,0)
ff=alongz(F((283,470),(405,522),(527,470),(548,540),(470,568),(405,548),(340,568),(262,540)))^alongx(beltF)
belt=emit(chamfer(ff,14)^alongz(box(-70,290,70,370),-6,200),'red')
emit(br,'red')
lines(br,R((418,858),(617,942),(815,858)),'back'); lines(br,R((390,920),(470,930),(532,975),(616,925),(700,975),(765,930),(845,920)),'back')
lines(belt,F((278,500),(405,548),(532,500)),'front')
buckle=part(F((372,562),(405,545),(440,562),(405,583)),[(34,340),(57,345),(57,362),(34,366)],'grey',False,2)
hull([(-60,334,38),(-62,360,38),(-36,348,50),(-82,347,36),(-72,347,6)],'gold')
hull([(-60,337,-36),(-60,358,-36),(-37,347,-47),(-80,347,-34),(-72,347,-6)],'gold')

# ================= sky-blue frame chain (from the school gate) =================
from shapely.geometry import MultiPoint
C['gate']='#36a3db'; C['gate2']='#2787bb'
BY,BH=368,10           # belt centre height, half height
def chain():
    pts=[]
    for m in (flap,pelv,codpiece):
        q=np.array((m^mf.Manifold.cube([400,2*BH,400],True).translate([0,-BY,0])).to_mesh().vert_properties)[:,[0,2]]; pts+=[q,q*[-1,1]]
    H=np.array(MultiPoint(np.vstack(pts)).convex_hull.exterior.coords); ring=MultiPoint(H).convex_hull.buffer(2).exterior
    P=ring.length; n=4*round(P/17/4); pitch=P/n; th=2.4
    p0=ring.project(__import__('shapely').geometry.Point(0,200)); at=lambda d:np.array(ring.interpolate((p0+d)%P).coords[0])
    sgn=1 if at(5)[0]>0 else -1
    for k in range(n//2+1):
        big=k%2==0; half=pitch/2+(3.4 if big else 3.0); bh=BH if big else BH-2.4      # large frames ride over small ones
        d=sgn*k*pitch; a,b=at(d-sgn*half),at(d+sgn*half); t=(b-a)/np.linalg.norm(b-a); c=(a+b)/2
        nrm=np.array([t[1],-t[0]]); nrm*=np.sign(nrm@(c-[0,5]))
        near=[h for h in H if abs((h-c)@t)<half+1]; push=max([0]+[(h-c)@nrm for h in near])+.6
        lo=hi=(th+.5 if big else 0)
        def bar(u0,u1,v0,v1):      # u along the belt, v vertical
            P_=[]
            for u in (u0,u1):
                o=push+lo+(hi-lo)*(u+half)/(2*half)
                for v in (v0,v1):
                    for w in (o,o+th): q=c+t*u+nrm*w; P_.append((q[0],-(BY+v),q[1]))
            return mf.Manifold.hull_points(np.array(P_,float))
        fr=2.5
        link=bar(-half,half,-bh,-bh+fr)+bar(-half,half,bh-fr,bh)+bar(-half,-half+fr,-bh,bh)+bar(half-fr,half,-bh,bh)
        emit(link,'gate' if big else 'gate2',0<k<n//2,.8)
    print('links',n,'pitch',round(pitch,1))
chain()

# ================= torso =================
TS=lambda *p: zs(S(*p),.76,.66)
torsoS=TS((40,535),(120,470),(215,425),(330,382),(520,372),(560,450),(560,660),(535,850),(535,960),(165,960),(140,820),(72,640))
fc=alongz(xs(F((205,232),(340,205),(470,205),(605,232),(600,300),(540,312),(516,482),(405,532),(294,482),(270,312),(210,298)),.95),-4,300)
rc=alongz(xs(R((385,395),(445,368),(790,368),(850,395),(850,600),(815,690),(800,900),(435,900),(420,690),(385,600)),.95),-300,-4)
cz=lambda y: float(np.interp(y,[233.7,260,305,340],[60.8,54.7,41.8,37]))   # chest front depth
bw=lambda y: float(np.interp(y,[250,313,340],[35.5,25.5,22]))                 # belly half width between the white rails
yy=[250,260,275,290,305,318]
pocket=alongz([(-bw(y),y) for y in yy]+[(0,338)]+[(bw(y),y) for y in yy[::-1]])
slab=lambda d0,d1:alongx([(cz(y)+d1,y) for y in (248,260,275,290,305,322,342)]+[(cz(y)+d0,y) for y in (342,322,305,290,275,260,248)])
chest=emit(chamfer(fc^alongx(torsoS),12)-(pocket^slab(-10,60)),'dark')
emit(pocket^slab(-13,-9),'line',False,0)
SOFT=set()
def plate(ct,st,cb,sb,ridge=8.5,lip=9.0,nx=25,ny=13):
    """one armour segment: V shaped, swelling toward its lower lip, keeled along the centre"""
    front=[];rear=[]
    for t in np.linspace(0,1,ny):
        for q in np.linspace(-1,1,nx):
            a=abs(q); y=(ct+(cb-ct)*t)*(1-a)+(st+(sb-st)*t)*a
            swell=np.interp(t,[0,.1,.35,.6,.8,.9,.95,1],[-1.5,2,.55*lip,.82*lip,lip,lip,.8*lip,-1.5])
            z=cz(y)-8+swell*(1-.30*a**2)+ridge*(1-a**.95)*(.55+.45*t)-3.5*a**5
            front.append((q*bw(y),-y,z)); rear.append((q*bw(y),-y,cz(y)-11))
    v=np.array(front+rear); N=nx*ny; f=[]
    g=lambda r,c:r*nx+c
    for r in range(ny-1):
        for c in range(nx-1):
            A,B,C_,D=g(r,c),g(r,c+1),g(r+1,c),g(r+1,c+1)
            f+=[(A,C_,B),(B,C_,D),(A+N,B+N,C_+N),(B+N,D+N,C_+N)]
    rim=[g(0,c) for c in range(nx)]+[g(r,nx-1) for r in range(1,ny)]+[g(ny-1,c) for c in range(nx-2,-1,-1)]+[g(r,0) for r in range(ny-2,0,-1)]
    for a,b in zip(rim,rim[1:]+rim[:1]): f+=[(a,b,a+N),(b,b+N,a+N)]
    t=trimesh.Trimesh(v,f,process=False)
    if t.volume<0: t.invert()
    SOFT.add(id(t)); meshes.append((t,'#59626f',False))
plate(251.5,251.5,275,258)
plate(278.5,261.5,297,279)
plate(300.5,282.5,317,298)
plate(320.5,301.5,336,314)
back=emit(chamfer(rc^alongx(torsoS),12),'dark')
paint(back,R((548,730),(690,730),(722,790),(704,920),(530,920),(512,790)),'white','back')
lines(back,R((520,790),(550,920)),'back'); lines(back,R((712,790),(690,920)),'back')
# front windows, stripes, chevrons
paint(chest,F(*box(304,286,504,338)),'line','front',False,0.9)
for i in range(6): paint(chest,F(*box(310+i*32,291,338+i*32,333)),'sky','front',False,1.4)
for p in (F((297,334),(321,334),(345,476),(322,480)),F((513,334),(489,334),(465,476),(488,480))):
    paint(chest,p,'white','front',False,3.0)
lines(chest,F((235,238),(405,262),(575,238)),'front')
lines(chest,TS((65,640),(150,590),(290,570)),'side'); 
C['plate']='#59626f'
fz=lambda b: np.interp(b,[640,820,900],[60,130,150]); sz=lambda b: np.interp(b,[612,866],[176,206])
for a0,a1 in ((652,697),(709,752),(764,806),(818,850)):      # the same segments carried round the flank
    p=TS((fz(a0)-30,a0+8),(sz(a0-44),a0-36),(sz(a1-44),a1-36),(fz(a1)-30,a1+8)); paint(chest,p,'plate','side',True,3.0)
paint(chest,TS((55,560),(200,525),(215,600),(70,628)),'sky','side',True)
for a in (100,150): lines(chest,TS((a,550),(a+8,615)),'side',True)
paint(chest,TS((180,612),(208,606),(236,862),(212,866)),'white','side',True)
part([(-46,322),(46,322),(50,352),(-50,352)],[(34,322),(34,352),(-34,352),(-32,322)],'black',False,8,0)
# collar + head : lofted from the traced front/side profiles
def loft(tab,off=0.0,ex=2.5,n=64,ripple=0.0,k=22,m=30):
    """tab rows: y, half width, z front, z back"""
    tab=np.array(tab,float); ys=np.unique(np.round(np.r_[np.linspace(tab[0,0],tab[-1,0],m),tab[:,0]],2))
    a=np.linspace(0,2*np.pi,n,endpoint=False); vs=[]
    for y in ys:
        hw,zf,zb=[np.interp(y,tab[:,0],tab[:,q])+(off if q<3 else -off) for q in (1,2,3)]
        c,q=np.cos(a),np.sin(a); r=1+ripple*np.cos(k*a)
        x=hw*np.sign(c)*np.abs(c)**(2/ex)*r; z=(zf+zb)/2+(zf-zb)/2*np.sign(q)*np.abs(q)**(2/ex)*r
        vs.append(np.column_stack([x,np.full(n,-y),z]))
    v=np.vstack(vs+[[[0,-ys[0],vs[0][:,2].mean()]],[[0,-ys[-1],vs[-1][:,2].mean()]]]); L=len(ys); f=[]
    for r_ in range(L-1):
        for i in range(n):
            p,q=r_*n+i,r_*n+(i+1)%n; f+=[(p,p+n,q),(q,p+n,q+n)]
    for i in range(n): f+=[(L*n,i,(i+1)%n),(L*n+1,(L-1)*n+(i+1)%n,(L-1)*n+i)]
    t=trimesh.Trimesh(v,f,process=False)
    if t.volume<0: t.invert()
    return mf.Manifold(mf.Mesh(vert_properties=np.array(t.vertices,np.float32),tri_verts=np.array(t.faces,np.uint32)))
NECK=1.5     # how far the head is lifted off the shoulders
def HX(*p): return [(38-(a-100)*.055,121.6+(b-290)*.055) for a,b in p]     # new head sheet, side
def HY(*p): return [((a-805)*.055,121.6+(b-290)*.055) for a,b in p]        # new head sheet, front
C.update(slate='#66707b',slate2='#454d57',crown='#a4abb5',white2='#d3d8df',frame='#5c1c22',mask='#c2181c',mask2='#8f1016',eye='#ff8a70')
SOFT2=set()
def soft(man,col,m=False,ol=.9):
    n0=len(meshes); emit(man,col,m,ol)
    for t,_,o in meshes[n0:]:
        if not o: SOFT2.add(id(t))
    return man
# ---- original pleated collar, almost no neck ----
coll=loft([(178,30,27,-24),(192,32,32,-27),(212,34,40,-30)],ex=2.8)
coll=coll^alongx([(60,188),(20,186),(-10,180),(-60,178),(-60,212),(60,212)])
emit(coll,'white')
for x in (-19,-7,7,19): lines(coll,[(x,176),(x*1.08,214)],'front')
emit(loft([(172,15,14,-15),(192,15,14,-15)],ex=2),'mid')
i_hd=len(meshes)
# ---- full-face helmet ----
HT=[(122.5,3,8,-4),(123.5,9,16,-11),(126,14,23,-16),(129.5,18.7,28,-20),(134,22,32,-23.5),(139,24.2,34.7,-25.7),(147.5,25.4,36.8,-27),(158,25.6,37.8,-26.5),(167,24.5,37.2,-24.5),(175,21,35.8,-24),(180,18,34.6,-23),(185,13.5,32,-20),(189,8,29.5,-16)]
under=alongx(HX((-300,-200),(1600,-200),(1600,1120),(1230,1120),(870,1235),(690,1272),(640,1385),(470,1455),(270,1530),(-300,1530)))
vis=HX((-300,760),(640,760),(600,830),(618,940),(640,1050),(570,1160),(430,1240),(160,1345),(-300,1345))
inner=HX((-300,815),(495,815),(540,880),(530,1010),(450,1175),(200,1285),(-300,1285))
skull=loft(HT,n=96)^under
helm=soft(skull-(alongx(vis)-loft(HT,-9)),'slate')
sh=lambda o0,o1: loft(HT,o1,n=96)-loft(HT,o0,n=96)
def stroke(pts,col='line',w=.9,o=.45,cut=None):
    for g in segs(pts,w):
        q=(sh(-.4,o)^alongx(g))^under
        if cut is not None: q=q^cut
        if not q.is_empty(): add(tri(q),C[col],False)
stroke(HX((455,750),(480,640),(560,530),(680,465),(820,450),(990,495)))                # temple ring
stroke(HX((770,470),(800,650),(725,690),(722,745)),w=.7)
stroke(HX((465,1250),(460,1320),(410,1360),(400,1445)),w=.7)                          # chin panel
stroke(HX((165,1352),(430,1250),(575,1170)),w=.8)
stroke(HX((1290,800),(1200,790),(1180,980),(1220,1045)),w=.7)
for p in ([(-7.4,126),(-9.5,148)],[(7.4,126),(9.5,148)],[(-16,128),(-19,148)],[(16,128),(19,148)]): lines(helm,p,'front',False,.7)
for p in ([(-7.6,122),(-7.6,163)],[(7.6,122),(7.6,163)],[(-24,150),(24,150)]): lines(helm,p,'back',False,.8)
# flared guard at the nape
GT=[(164,24.2,16,-24.5),(174,26.2,16,-28.6),(180,25.4,16,-27.5)]
soft((loft(GT,ex=2.6)-loft(GT,-2.6,ex=2.6))^alongx(HX((870,1240),(895,1185),(1110,1135),(1235,1090),(1400,1090),(1400,1240),(1290,1262),(1010,1350))),'slate')
# crest with the camera housing
crest=part([(-7.4,150),(-7.4,127),(-5,116),(5,116),(7.4,127),(7.4,150)],HX((175,385),(200,355),(330,285),(480,235),(700,205),(850,222),(1000,280),(1130,370),(1230,500),(1285,640),(1290,760),(1000,760),(300,700),(225,560)),'crown',False,0)
lines(crest,HX((845,225),(850,290),(830,335)),'side',True,.8)
for f in ('front',): paint(crest,HY((735,375),(870,375),(905,560),(700,560)),'line',f,False,.7); paint(crest,HY((765,410),(845,410),(865,520),(745,520)),'slate2',f,False,1.0); paint(crest,HY((780,435),(830,435),(840,500),(770,500)),'white2',f,False,1.3)
el=np.radians(22)
pr=mf.Manifold.extrude(emblem(9.4),80).rotate([-22,0,0]).translate([0,-121.9-0*el,22]).translate([0,-20*np.sin(el),-20*np.cos(el)])
mk=(crest.translate([0,.55,.55])-crest)^pr
print('helmet mark empty?',mk.is_empty()); emit(mk,'navy',False,0)
# ---- plain red backing behind the glass ----
emit(loft(HT,-1.2,n=96)^alongx(vis),'mask',False,0)
# glass: alpha blended, drawn last
G=sh(-.2,.9)^alongx(vis)
def glass(man,col):
    t=tri(man); c=t.triangles_center; keep=(t.face_normals*(c-[0,-160,4])).sum(1)>0; t.update_faces(keep); meshes.append((t,col,False))
glass(G,'#d8242e@0.42')
glass((sh(.6,1.15)^alongx(vis))^alongz(HY((495,770),(615,770),(640,1300),(560,1240)),0,100),'#ffffff@0.30')
stroke(HX((110,760),(640,760),(600,830),(618,940),(640,1050),(570,1160),(430,1240),(160,1345),(100,1368)),w=.9,o=1.1)
soft((sh(-.3,1.9)^alongx(HX((325,1310),(345,1272),(425,1240),(430,1262),(400,1300),(335,1322))))^alongz(box(0,100,60,220)),'frame',False,.4)
# ---- ears ----
EC=(-157.9,-3.0)
def disc(x0,x1,r,col,ol=.9): emit(mf.Manifold.cylinder(x1-x0,r,r,48).rotate([0,90,0]).translate([x0,*EC]),col,True,ol)
soft(mf.Manifold.cylinder(6,11.9,11.9,48).rotate([0,90,0]).translate([22,*EC])+mf.Manifold.cylinder(2.8,11.9,9.6,48).rotate([0,90,0]).translate([28,*EC]),'white',True)
disc(30,31.1,8.1,'line',0); disc(30,31.7,7.1,'white2',0)
bar=mf.Manifold.cube([1.2,1.9,13.4],True).rotate([-36,0,0]).translate([31.6,*EC]); emit(bar,'line',True,0)
emit(mf.Manifold.cube([1.3,1.3,5.4],True).rotate([-36,0,0]).translate([31.9,*EC]),'white2',True,0)
for p,x1 in ((HX((645,738),(728,780),(700,830),(640,935),(622,930),(595,820)),29),(HX((640,1048),(728,1128),(585,1192),(562,1160)),28)):
    emit(alongx(p,21,x1),'slate2',True)
# swept ear blades: white fin, gold leading edge, short lower fin
def fin(pts,col,x0,x1):
    m=alongx(HX(*pts),x0,x1).refine(4).warp_batch(lambda v:np.column_stack([v[:,0]+(148+v[:,1])*.42+np.clip(-10-v[:,2],0,40)*.16,v[:,1],v[:,2]]))
    emit(m,col,True,.8)
fin(((1380,155),(1490,35),(1505,50),(1490,180),(1440,250),(1300,570),(1140,680),(985,790),(960,700)),'white',26.2,28.4)
fin(((835,760),(905,600),(1385,150),(1390,215),(1050,610),(1030,720),(960,800)),'gold',25.4,29.6)
fin(((1040,850),(1130,740),(1280,610),(1225,760),(1050,935)),'white',26,28)
fin(((965,790),(1030,710),(1105,675),(1140,695),(1125,750),(1010,850)),'blue',25.6,29)
for p in (((1215,425),(1305,405),(1440,250)),):
    pass
# horns: one curved ribbon rising from the brow
from scipy.interpolate import CubicSpline
hp=np.array([(0,142,39.5),(-11,140.5,37),(-20.5,136.5,29.5),(-27,129.5,19.5),(-31.3,121,11.5),(-33.6,111.5,6)],float)
sp=CubicSpline(np.r_[0,np.cumsum(np.linalg.norm(np.diff(hp,axis=0),axis=1))],hp,bc_type=((1,(-1,0,0)),'not-a-knot'))
T=np.linspace(0,sp.x[-1],30); rows=[]
for t_ in T:
    p=sp(t_)*[1,-1,1]; d=sp(t_,1)*[1,-1,1]; d/=np.linalg.norm(d)
    o=np.array([p[0]*1.3,0,p[2]]); o-=d*(o@d); o/=np.linalg.norm(o); w=np.cross(d,o); h=3.9-.5*t_/T[-1]
    rows.append([p+w*h+o*2,p-w*h+o*2,p-w*h-o*2.4,p+w*h-o*2.4])
v=np.array(rows).reshape(-1,3); f=[]
for r_ in range(29):
    for q in range(4):
        a_,b_=r_*4+q,r_*4+(q+1)%4; f+=[(a_,b_,a_+4),(b_,b_+4,a_+4)]
f+=[(0,2,1),(0,3,2),(116,117,118),(116,118,119)]
hm=trimesh.Trimesh(v,f,process=False)
if hm.volume<0: hm.invert()
add(hm,C['blue'],True); add(trimesh.Trimesh(hm.vertices+hm.vertex_normals*.9,hm.faces[:,::-1],process=False),C['line'],True,True)
hull([(0,127.5,38),(4.6,135.5,40),(-4.6,135.5,40),(0,145.5,41.5),(0,136,44.5),(0,136,34)],'gold',False)

move(i_hd,lambda v:v+[0,NECK,0])
# ================= shoulders =================
i_sh=len(meshes)
shS=S((292,420),(330,320),(385,248),(520,240),(592,360),(602,440),(560,452),(515,408),(380,408),(305,447))
sho=part(F((32,134),(118,126),(252,160),(248,232),(212,236),(58,228),(52,170)),shS,'yel',True,10)
paint(sho,S((290,380),(610,380),(610,460),(290,460)),'yel2','side',True)
paint(sho,F((40,185),(260,215),(260,250),(40,225)),'yel2','front',True)
for f,o in (('front',F((55,165),(240,200))),('front',F((112,150),(175,162),(172,176),(110,165),(112,150))),('side',S((298,425),(380,385),(520,385),(596,440))),('side',S((340,320),(400,300),(515,300),(560,350))),('back',R((150,268),(345,330)))):
    lines(sho,o,f,True)
def rod(p0,p1,r,col,m=False,ol=0.6,n=14):
    a,b=np.array(p0,float),np.array(p1,float); t=trimesh.creation.cylinder(radius=r,segment=[a,b],sections=n); add(t,C[col],m)
    if ol:
        h=trimesh.Trimesh(t.vertices+t.vertex_normals*ol,t.faces[:,::-1],process=False); add(h,C['line'],m,True)
V=lambda x,y,z:(x,-y,z)
# epaulette fringe: separate tassels with clear gaps, hanging in front of a dark core
part([(-139,192),(-84,198),(-84,230),(-139,226)],[(-45,192),(-1,192),(-1,230),(-45,230)],'black',True,5,0)
ring=[(x,5) for x in np.linspace(-146,-80,7)]+[(x,-51) for x in np.linspace(-146,-80,7)]+[(-147,z) for z in (-39.8,-28.6,-17.4,-6.2)]
for x,z in ring:
    y1=239+(x+147)*.09
    rod(V(x,199,z),V(x,y1,z),3.5,'white',True)
    t=trimesh.creation.icosphere(2,3.5); t.apply_translation(V(x,y1,z)); add(t,C['white'],True)
    add(trimesh.Trimesh(t.vertices+t.vertex_normals*.6,t.faces[:,::-1],process=False),C['line'],True,True)
move(i_sh,lambda v:v+[0,0,10])

# ================= arms =================
i_arm=len(meshes)
upper=part(F((124,296),(202,298),(190,362),(128,358)),S((372,550),(522,558),(516,662),(388,662)),'white',True,8)
stem=part(R((165,620),(235,620),(240,700),(165,700)),S((385,640),(500,645),(505,715),(380,712)),'mid',True,6)
fore=part(R((165,680),(248,682),(262,1020),(86,1005)),S((352,686),(522,690),(496,1010),(322,992)),'grey',True,9)
for o,so in ((R((120,746),(252,758),(253,795),(114,783)),S((300,745),(540,765),(540,800),(300,780))),(R((106,858),(256,870),(257,906),(100,894)),S((290,848),(540,868),(540,906),(290,886)))):
    for f in ('back','front'): paint(fore,o,'blue',f,True)
    paint(fore,so,'blue','side',True)
    for a,b in ((0,1),(3,2)):
        for f in ('back','front'): lines(fore,[o[a],o[b]],f,True,0.9)
        lines(fore,[so[a],so[b]],'side',True,0.9)
part(R((118,1000),(232,1010),(236,1075),(200,1120),(140,1120),(106,1070)),S((325,1000),(462,1008),(456,1085),(330,1078)),'grey',True,7)
for k in range(4):           # curled fingers
    z0=6.5-k*8.2; part([(-126,364),(-120,360),(-101,360),(-96,366),(-97,380),(-104,386),(-118,386),(-126,379)],[(z0,360),(z0-7.4,360),(z0-7.4,386),(z0,386)],'grey2',True,2.5,.7)
part([(-108,352),(-97,354),(-95,368),(-102,376),(-110,372)],[(2,352),(13,356),(13,374),(2,376)],'grey',True,2,.7)
i_bl=len(meshes)
blade=part([(x+6,y) for x,y in F((85,318),(124,358),(131,412),(106,497),(80,452),(78,412),(92,372))],S((478,592),(496,690),(478,815),(420,916),(415,790),(436,665)),'gold',True,5)

def longer(v):                # forearm stretched, hand only moved down
    y=-v[:,1]; y=np.where(y<246,y,np.where(y<350,246+(y-246)*1.25,y+26)); return np.column_stack([v[:,0],-y,v[:,2]+10])
def thick(v):                 # bulk up around the arm's own axis, forearm most
    y=-v[:,1]; g=np.interp(y,[245,262,275,345,352,390],[1.22,1.22,1.36,1.36,1.28,1.28]); sg=np.sign(v[:,0].mean())
    return np.column_stack([sg*115+(v[:,0]-sg*110)*g,v[:,1],-20+(v[:,2]+20)*g])
for t,_,_ in meshes[i_arm:i_bl]: t.vertices=thick(np.array(t.vertices))
for t,_,_ in meshes[i_bl:]:
    v=np.array(t.vertices); sg=np.sign(v[:,0].mean()); t.vertices=np.column_stack([v[:,0]+sg*3,v[:,1],-20+(v[:,2]+20)*1.2])
move(i_arm,longer); i_bp=len(meshes)
# ================= backpack =================
C.update(packr='#7d211b',packr2='#651812')
pod=part(R((445,360),(562,360),(572,385),(570,668),(452,668),(428,640),(428,385)),S((520,340),(678,368),(692,430),(752,640),(640,708),(560,690)),'packr',True,6)
mid_=part(R((560,415),(672,415),(672,660),(560,660)),S((520,360),(660,400),(700,640),(560,690)),'packr2',False,3)
cpl=part(R((575,418),(660,418),(662,625),(645,645),(590,645),(574,625)),[(-95,200),(-80,200),(-88,262),(-70,262)],'packr2',False,3)
# arched windows of the gym, one on each side of the emblem
def rarch(cx,top,bot,w): return [(cx-w/2,bot)]+[(cx-w/2*np.cos(a),top+w/2-w/2*np.sin(a)) for a in np.linspace(0,np.pi,15)]+[(cx+w/2,bot)]
wx=-33.2
paint(pod,rarch(wx,208,252,19),'line','back',True,1.0); paint(pod,rarch(wx,209.2,250.8,16.6),'white','back',True,1.7); paint(pod,rarch(wx,211.6,248.6,12.2),'sky','back',True,2.3)
for sg in ([(wx-2.1,212),(wx-2.1,249)],[(wx+2.1,212),(wx+2.1,249)],[(wx-6.4,218),(wx+6.4,218)],[(wx-6.4,228),(wx+6.4,228)],[(wx-6.4,238),(wx+6.4,238)]): lines(pod,sg,'back',True,1.0,'white',2.9)
for x,y in ((590,485),(645,485),(590,605),(645,605)): paint(cpl,R((x-6,y-9),(x+6,y-9),(x+6,y+9),(x-6,y+9)),'dark','back')
nx=(495-616)/4
for k,(r,col) in enumerate(((13,'mid'),(12,'grey'),(13.5,'mid'),(12,'grey'),(14.5,'dark'))):
    a=np.array(V(nx,262,-76)); d=np.array(V(nx,296,-103))-a
    rod(a+d*k/5,a+d*(k+1)/5,r,col,True)
rod(a+d*.99,a+d*1.03,9.5,'line',True,0)
mount=part(R((308,440),(432,440),(432,595),(355,595),(308,545)),S((590,440),(660,450),(665,600),(590,600)),'mid',True,4)
for y in (475,560): lines(mount,R((355,y),(430,y)),'back',True)

lean=lambda y: -83-(y-207.5)*.286
def onpack(m): return m.warp_batch(lambda v: np.column_stack([v[:,0],v[:,1],v[:,2]+lean(-v[:,1])]))
pq=[(-19,216),(-16,213),(16,213),(19,216),(19,250),(12,257),(-12,257),(-19,250)]
emit(onpack(alongz(pq,-2.2,6)),'white',False,.9)
eb=mf.Manifold.extrude(emblem(31),1.6).mirror([1,0,0]).translate([0,-234.3,-3.6]); emit(onpack(eb),'navy',False,0)
move(i_bp,lambda v:v+[0,0,14])
# ================= wings (swept back toward the tips) =================
def sweep(x): return -52-(np.abs(x)-45)*0.52
def wsolid(poly,th,off=0.0):
    m=alongz(poly,-th/2+off,th/2+off).refine(6)
    return m.warp_batch(lambda v: np.column_stack([v[:,0],v[:,1],v[:,2]+sweep(v[:,0])]))
def wlay(poly,col,th=9,off=0.0,ol=0): emit(wsolid(poly,th,off),col,True,ol)
ARCH=((365,285),(470,337.5),(575,390))          # cx, top of every recess (inner two moved outward, clear of the shoulder)
wing_=alongz(W((40,16),(922,487),(918,657),(245,350)),-4.5,4.5)
for cx,t in ARCH:
    a=W(*arch(cx,t,t+63,22)); wing_=wing_-alongz(a,1.4,9)-alongz(a,-9,-1.4)
wing_=wing_.refine(5).warp_batch(lambda v: np.column_stack([v[:,0],v[:,1],v[:,2]+sweep(v[:,0])]))
emit(wing_,'red',True,.9)
for off in (-4.9,4.9):
    wlay(W((270,140),(720,381),(724,414),(276,183)),'red2',1,off)
    wlay(W((40,16),(112,58),(278,253),(98,112)),'white',1,off*1.08)
    for p in (W((40,16),(112,58),(278,253),(98,112),(40,16)),W((270,140),(276,186),(724,415),(740,470),(916,565)),W((722,382),(724,415)),W((770,495),(770,590)),W((775,520),(918,598))):
        [wlay(g,'line',0.8,off*1.2) for g in segs(p,1.0)]
    for cx,t in ARCH:
        a=W(*arch(cx,t,t+63,22)); wlay(a,'red3',.8,off*.31); [wlay(g,'line',0.8,off*1.2) for g in segs(a+a[:1],1.0)]

# ---- chain anchors: bolted plate over the sill of the recess + eyelet ----
C.update(steel='#80858c',steel2='#5e636a')
def stadium(outer,width,r,yz=False,gap=None,ns=28,nr=8):
    """closed (or cut open) link; long axis = y, centred on the origin"""
    R_=width/2-r; h=outer/2-width/2; pts=[]
    m=ns//2
    for q in range(m): a=np.pi*q/(m-1); pts.append((R_*np.cos(a),h+R_*np.sin(a)))
    for q in range(m): a=np.pi+np.pi*q/(m-1); pts.append((R_*np.cos(a),-h+R_*np.sin(a)))
    p=np.array(pts)
    if gap:                                   # torn last link: drop part of one side
        g=LineString(np.vstack([p,p[:1]])); L=g.length; p=np.array([g.interpolate(d).coords[0] for d in np.linspace(0,L-gap,ns+4)])
    N=len(p); tg=np.gradient(p,axis=0) if gap else np.roll(p,-1,0)-np.roll(p,1,0); tg/=np.linalg.norm(tg,axis=1)[:,None]
    nm=np.column_stack([tg[:,1],-tg[:,0]]); v=[]
    for q in range(N):
        for w in range(nr):
            a=2*np.pi*w/nr; v.append((p[q,0]+nm[q,0]*r*np.cos(a),p[q,1]+nm[q,1]*r*np.cos(a),r*np.sin(a)))
    f=[]
    for q in range(N-1 if gap else N):
        for w in range(nr):
            A,B=q*nr+w,q*nr+(w+1)%nr; C_,D=((q+1)%N)*nr+w,((q+1)%N)*nr+(w+1)%nr; f+=[(A,B,C_),(B,D,C_)]
    if gap: f+=[(0,w+1,w) for w in range(1,nr-1)]+[((N-1)*nr,(N-1)*nr+w,(N-1)*nr+w+1) for w in range(1,nr-1)]
    t=trimesh.Trimesh(v,f,process=False)
    if t.volume<0: t.invert()
    if yz: t.vertices=t.vertices[:,[2,1,0]]*[-1,1,1]
    return t
LINK=dict(outer=20,width=13.6,r=2.0); PITCH=12.0
ANCH=[]
for cx,t in ARCH:
    x=(cx-1092)/3; yb=40+(t+63)/3; z0=float(sweep(x))+4.5
    plate_=wsolid([(x-8.2,yb-6),(x-6,yb-9),(x+6,yb-9),(x+8.2,yb-6),(x+8.2,yb+10),(x+5.5,yb+13),(x-5.5,yb+13),(x-8.2,yb+10)],3.4,6)
    emit(plate_,'steel',True,.7)
    for dx,dy in ((-5.2,-5),(5.2,-5),(0,9.6)):
        bolt=mf.Manifold.cylinder(1.4,1.3,1.1,10).translate([x+dx,-(yb+dy),float(sweep(x+dx))+7.6]); emit(bolt,'line',True,0)
    yc=yb+2; eye=stadium(16.9,16.9,1.9,yz=True); eye.vertices+=[x,-yc,z0+11.6]; SOFT2.add(id(eye)); add(eye,C['steel2'],True)
    e2=trimesh.Trimesh(eye.vertices+eye.vertex_normals*.6,eye.faces[:,::-1],process=False); add(e2,C['line'],True,True)
    ANCH.append((x,yc+6.55-3.9+8,z0+11.6))          # centre of the first link
# number of links: every chain different, left and right not mirrored
COUNT={(-1,0):30,(-1,1):39,(-1,2):33,(1,0):36,(1,1):28,(1,2):41}
# ================= export =================
light=np.array([-0.35,0.5,0.79]); groups={}
for t,col,ol in meshes:
    tris=t.vertices[t.faces]
    if ol or '@' in col: groups.setdefault((col,ol),[]).append(tris); continue
    n=t.face_normals
    sh=np.where(n[:,1]<-0.5,0.7,np.where(np.abs(n[:,2])>0.75,1.0,np.where(n[:,1]>0.5,1.1,0.84)))
    if id(t) in SOFT2: sh=np.round(np.clip(.55+.56*(n@np.array([-.3,.6,.74]))+.1*np.abs(n[:,0]),.62,1.14)*12)/12
    if id(t) in SOFT: sh=np.round(np.clip(.12+1.2*(n@np.array([-.45,.58,.68])),.38,1.4)*8)/8
    for s in np.unique(sh):
        rgb=np.clip(np.array([int(col[i:i+2],16) for i in (1,3,5)])*s,0,255).astype(int)
        groups.setdefault(('#%02x%02x%02x'%tuple(rgb),False),[]).append(tris[sh==s])
k=10/(726+LEG-48)
def lin(c): c=np.array([int(c[i:i+2],16) for i in (1,3,5)])/255; return np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4)
scene=trimesh.Scene(); final=[]
for (col,ol),l in sorted(groups.items(),key=lambda q:('@' in q[0][0], q[0][0]=='#ffffff@0.30')):
    tr=(np.concatenate(l)+[0,726+LEG,0])*k; final.append((tr,col,ol))
    m=trimesh.Trimesh(tr.reshape(-1,3),np.arange(len(tr)*3).reshape(-1,3),process=False)
    name=('outline' if ol else 'glass'+col[1:7] if '@' in col else 'c'+col[1:])
    m.visual=trimesh.visual.TextureVisuals(material=trimesh.visual.material.PBRMaterial(name=name,baseColorFactor=[*(lin(col)*255).round().astype(np.uint8),int(255*float((col+'@1').split('@')[1]))],metallicFactor=0.0,roughnessFactor=1.0,doubleSided=not ol and '@' not in col,alphaMode='BLEND' if '@' in col else 'OPAQUE'))
    scene.add_geometry(m,node_name=name,geom_name=name)
b=scene.export(file_type='glb')
n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); rest=b[20+n:]
for mat in j['materials']: mat.setdefault('extensions',{})['KHR_materials_unlit']={}
from chains import build as build_chains
ENV=dict(ANCH=ANCH,COUNT=COUNT,PITCH=PITCH,LINK=LINK,stadium=stadium,k=k,ground=726+LEG,lin=lin,steel=C['steel'],line=C['line'])
j,rest,pose=build_chains(j,rest,ENV)
j['extensionsUsed']=['KHR_materials_unlit']
js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
open('chungnam_knight_v13.glb','wb').write(b'glTF'+struct.pack('<II',2,20+len(js)+len(rest))+struct.pack('<I',len(js))+b'JSON'+js+rest)

def view(ang,W_=800,H=760,ss=2,zoom=70,cy=0,pitch=0):
    w,h=W_*ss,H*ss; img=np.full((h,w,3),246,np.uint8); zb=np.full((h,w),-1e9)
    a=np.radians(ang); Rm=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]); e_=np.radians(pitch); Rm=np.array([[1,0,0],[0,np.cos(e_),-np.sin(e_)],[0,np.sin(e_),np.cos(e_)]])@Rm
    for tr,col,ol in final:
        rgb=np.array([int(col[i:i+2],16) for i in (1,3,5)],np.uint8); al=float((col+'@1').split('@')[1])
        for t in tr@Rm.T:
            if (ol or al<1) and np.cross(t[1]-t[0],t[2]-t[0])[2]<0: continue
            x=t[:,0]*zoom*ss+w/2; y=h-25*ss-(t[:,1]-cy)*zoom*ss
            den=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
            if abs(den)<1e-9: continue
            x0,x1=max(int(x.min()),0),min(int(x.max())+1,w-1); y0,y1=max(int(y.min()),0),min(int(y.max())+1,h-1)
            if x1<x0 or y1<y0: continue
            X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1))
            u=((y[1]-y[2])*(X-x[2])+(x[2]-x[1])*(Y-y[2]))/den; v=((y[2]-y[0])*(X-x[2])+(x[0]-x[2])*(Y-y[2]))/den; q=1-u-v
            z=u*t[0,2]+v*t[1,2]+q*t[2,2]
            ok=(u>=-1e-6)&(v>=-1e-6)&(q>=-1e-6)&(z>zb[Y,X])
            if al<1: img[Y[ok],X[ok]]=(img[Y[ok],X[ok]]*(1-al)+rgb*al).astype(np.uint8); continue
            zb[Y[ok],X[ok]]=z[ok]; img[Y[ok],X[ok]]=rgb
    return Image.fromarray(img).resize((W_,H),3)
static=list(final); final[:]=static+pose(None)
ims=[view(a) for a in (270,180,0,35)]
p=Image.new('RGB',(1600,1520),(246,246,246))
for i,m in enumerate(ims): p.paste(m,((i%2)*800,(i//2)*760))
p.save('preview13.png'); print(sum(len(t) for t,_,_ in final))

p=Image.new('RGB',(1800,700),(246,246,246))
p.paste(view(180,600,700,2,190,5.9),(0,0)); p.paste(view(215,600,700,2,230,6.2),(600,0)); p.paste(view(330,600,700,2,420,6.6,30),(1200,0)); p.save('pack13.png')
