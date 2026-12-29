import numpy as np, struct
LOOP=4.0; KEYS=49
def quat(ax,az):   # small swing about x (fore-aft) then z (sideways)
    cx,sx,cz,sz=np.cos(ax/2),np.sin(ax/2),np.cos(az/2),np.sin(az/2)
    return np.stack([sx*cz,-sx*sz*-1*0+sx*sz*0+0*cx,cx*sz,cx*cz],-1) if False else np.stack([sx*cz,-sx*sz,cx*sz,cx*cz],-1)
def mat(q):
    x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def build(j,rest,E):
    k=E['k']; blen=struct.unpack('<I',rest[:4])[0]; buf=bytearray(rest[8:8+blen])
    def acc(a,ctype,typ,target=None,mm=False):
        while len(buf)%4: buf.append(0)
        bv=dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes)
        if target: bv['target']=target
        j['bufferViews'].append(bv); buf.extend(a.tobytes())
        d=dict(bufferView=len(j['bufferViews'])-1,componentType=ctype,count=len(a),type=typ)
        if mm: d['min']=np.atleast_1d(a.min(0)).tolist(); d['max']=np.atleast_1d(a.max(0)).tolist()
        j['accessors'].append(d); return len(j['accessors'])-1
    def material(name,hexc,ds):
        j['materials'].append(dict(name=name,doubleSided=ds,pbrMetallicRoughness=dict(baseColorFactor=[*map(float,E['lin'](hexc)),1.0],metallicFactor=0.0,roughnessFactor=1.0),extensions=dict(KHR_materials_unlit={}))); return len(j['materials'])-1
    base=np.array([int(E['steel'][i:i+2],16) for i in (1,3,5)]); tones=(.62,.82,1.0,1.22)
    hexes=['#%02x%02x%02x'%tuple(np.clip(base*t,0,255).astype(int)) for t in tones]
    mats=[material('chain_%d'%i,h,True) for i,h in enumerate(hexes)]; mline=material('chain_outline',E['line'],False)
    kinds={}
    for name,yz,gap in (('A',False,None),('B',True,None),('endA',False,9.0),('endB',True,9.0)):
        t=E['stadium'](**E['LINK'],yz=yz,gap=gap); n=t.face_normals; lum=.6+.5*(n@np.array([-.35,.55,.75]))
        idx=np.digitize(lum,[.48,.78,1.02]); tr=t.vertices[t.faces]; out=(t.vertices+t.vertex_normals*.65)[t.faces[:,::-1]]
        groups=[(tr[idx==q],hexes[q],mats[q],False) for q in range(4) if (idx==q).any()]+[(out,E['line'],mline,True)]
        prims=[]
        for g,_,m,_o in groups:
            v=(g.reshape(-1,3)*k).astype(np.float32); prims.append(dict(attributes=dict(POSITION=acc(v,5126,'VEC3',34962,True)),material=m,mode=4))
        j['meshes'].append(dict(name='link_'+name,primitives=prims)); kinds[name]=(len(j['meshes'])-1,groups)
    tt=np.linspace(0,LOOP,KEYS).astype(np.float32); tacc=acc(tt,5126,'SCALAR',None,True)
    anim=dict(name='chain_sway',samplers=[],channels=[]); chains=[]; roots=j['scenes'][j.get('scene',0)]['nodes']
    def angles(ci,i,n,u):      # u in 0..1 over the loop; every chain has its own phase / size, whole cycles so it loops
        ph=ci*1.9; a=2*np.pi*u
        if i==0: return np.radians(-4+5*np.sin(a+ph)),np.radians(7*np.sin(a+ph*1.3))
        g=.55+.9*i/n
        return np.radians(.75*g*np.sin(2*a+ph-.21*i)),np.radians(1.05*g*np.sin(a*(1+ci%2)+ph*1.3-.19*i))
    for ci,((side,w),n) in enumerate(E['COUNT'].items()):
        x,y,z=E['ANCH'][w]; x*=-side*-1*-1 if False else (1 if side<0 else -1)
        pivot=np.array([x,E['ground']-(y-8),z])*k; parent=None; label='chain_%s_%d'%('R' if side<0 else 'L',w+1)
        for i in range(n):
            kind=('end' if i==n-1 else '')+('A' if i%2==0 else 'B')
            joint=dict(name='%s_%02d'%(label,i+1),translation=(pivot if i==0 else np.array([0,-E['PITCH'],0])*k).tolist(),children=[])
            j['nodes'].append(joint); me=len(j['nodes'])-1
            j['nodes'].append(dict(name=joint['name']+'_mesh',mesh=kinds[kind][0],translation=[0,-8*k,0])); joint['children'].append(me+1)
            if parent is None: roots.append(me)
            else: j['nodes'][parent]['children'].append(me)
            parent=me
            ax,az=angles(ci,i,n,tt/LOOP); q=quat(ax,az).astype(np.float32)
            anim['samplers'].append(dict(input=tacc,output=acc(q,5126,'VEC4'),interpolation='LINEAR')); anim['channels'].append(dict(sampler=len(anim['samplers'])-1,target=dict(node=me,path='rotation')))
        chains.append((ci,n,pivot))
    j.setdefault('animations',[]).append(anim)
    while len(buf)%4: buf.append(0)
    j['buffers'][0]['byteLength']=len(buf)
    def pose(u):
        out={}
        for ci,n,pivot in chains:
            R=np.eye(3); p=pivot.copy()
            for i in range(n):
                if i: p=p+R@(np.array([0,-E['PITCH'],0])*k)
                if u is not None: R=R@mat(quat(*[np.float64(a) for a in angles(ci,i,n,u)]))
                kind=('end' if i==n-1 else '')+('A' if i%2==0 else 'B')
                for g,h,_,o in kinds[kind][1]: out.setdefault((h,o),[]).append((g*k+[0,-8*k,0])@R.T+p)
        return [(np.concatenate(v),h,o) for (h,o),v in out.items()]
    return j,struct.pack('<I',len(buf))+b'BIN\0'+bytes(buf),pose
