from common import *
import random, bmesh
out,thr,which=sys.argv[1],sys.argv[2],int(sys.argv[3]); S=int(sys.argv[4]) if len(sys.argv)>4 else 32
P=[dict(skin=(.55,.30,.19),hair=(.012,.008,.006),top=(.02,.06,.16),style='short',beard=1,phones=0,turn=8),
   dict(skin=(.72,.44,.31),hair=(.05,.018,.008),top=(.55,.62,.72),style='bun',beard=0,phones=0,turn=-10),
   dict(skin=(.62,.36,.24),hair=(.02,.012,.01),top=(.02,.02,.03),style='cap',beard=1,phones=0,turn=10),
   dict(skin=(.26,.12,.07),hair=(.006,.005,.005),top=(.03,.22,.62),style='curly',beard=0,phones=1,turn=-7),
   dict(skin=(.68,.42,.30),hair=(.01,.007,.006),top=(.05,.07,.10),style='long',beard=0,phones=0,turn=9),
   dict(skin=(.48,.26,.16),hair=(.015,.01,.008),top=(.30,.36,.44),style='quiff',beard=0,phones=1,turn=-9)][which]
random.seed(which+3)
s=reset(int(660*float(sys.argv[5]) if len(sys.argv)>5 else 660),int(1000*float(sys.argv[5]) if len(sys.argv)>5 else 1000),S)
root=bpy.data.objects.new('r',None); bpy.context.collection.objects.link(root); head=bpy.data.objects.new('h',None); bpy.context.collection.objects.link(head); head.parent=root
def ball(loc,sc,m,par=head,seg=64,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=sc; smooth(o); o.data.materials.append(m); o.parent=par; return o
skin=mat('s',P['skin'],.48,0,sss=.25,coat=.08); hair=mat('h',P['hair'],.42,0,coat=.25); top=mat('t',P['top'],.8); 
def shape(o):
    for v in o.data.vertices:
        z=v.co.z
        if z<0: v.co.x*=1-.26*z*z; v.co.y*=1-.12*z*z
        if v.co.y<0 and z<-.2: v.co.y*=1.04
# front is -Y
h=ball((0,0,0),(.76,.84,1.0),skin); shape(h)
for sx in(-1,1):
    ball((sx*.76,.06,-.04),(.10,.17,.22),skin)
    ball((sx*.27,-.775,.06),(.078,.05,.112),mat('ei',(.008,.012,.02),.06,0,coat=1)); ball((sx*.27+.026,-.822,.105),(.020,.010,.024),mat('eh',(1,1,1),.1,0,(1,1,1),2.5))
    cu=bpy.data.curves.new('b','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.028; sp=cu.splines.new('BEZIER'); sp.bezier_points.add(2)
    for bp,(x,y,z) in zip(sp.bezier_points,((.15,-.805,.295),(.28,-.79,.335),(.42,-.715,.295))): bp.co=(sx*x,y,z); bp.handle_left_type=bp.handle_right_type='AUTO'
    o=bpy.data.objects.new('b',cu); bpy.context.collection.objects.link(o); cu.materials.append(hair); o.parent=head
ball((0,-.86,-.09),(.085,.10,.085),skin); ball((0,-.80,.04),(.05,.07,.16),skin)
cu=bpy.data.curves.new('m','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.020; sp=cu.splines.new('BEZIER'); sp.bezier_points.add(2)
for bp,co in zip(sp.bezier_points,((-.19,-.752,-.33),(0,-.812,-.395),(.19,-.752,-.33))): bp.co=co; bp.handle_left_type=bp.handle_right_type='AUTO'
o=bpy.data.objects.new('m',cu); bpy.context.collection.objects.link(o); cu.materials.append(mat('lip',tuple(c*.42 for c in P['skin']),.4)); o.parent=head
def shell(grow,keep,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=220,ring_count=150,radius=1); o=bpy.context.object; o.data.materials.append(m)
    shape(o); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not keep(v.co)],context='VERTS'); bm.to_mesh(o.data); bm.free()
    o.scale=(.76*grow,.84*grow,1*grow); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.055; so.offset=1; sm=o.modifiers.new('sm','SMOOTH'); sm.iterations=14; sm.factor=.6; smooth(o); o.parent=head; return o
line=lambda c:(c.z>.44+.10*math.cos(c.x*3) if c.y<-.25 else c.z>.30-.95*(c.y+.25))
if P['beard']: shell(1.0,lambda c:c.y<.10 and c.z<-.12-.36*math.cos(min(1.57,abs(c.x)*2.2))**.8,hair)
st=P['style']
if st!='cap': shell(1.03,line,hair)
if st=='bun': ball((0,.35,1.17),(.34,.34,.30),hair)
if st=='long':
    for sx in(-1,1):
        for i in range(7): ball((sx*(.70+.03*math.sin(i)),.12+.05*(i%2),.35-.30*i),(.20,.36,.30),hair)
    ball((0,.55,-.5),(.72,.36,1.1),hair)
if st=='curly':
    for i in range(170):
        a=random.uniform(0,2*math.pi); z=random.uniform(.32,1); r=math.sqrt(1-z*z); x,y=r*math.cos(a),r*math.sin(a)
        if y<-.25 and z<.55: continue
        q=random.uniform(.13,.2); ball((x*.84,y*.92,z*1.10),(q,q,q),hair,seg=20)
if st=='quiff':
    for i in range(9): ball((-.44+.11*i,-.42-.05*math.sin(i),.90+.10*math.sin(i*.4)),(.17,.40,.17),hair,rot=(math.radians(-18),0,math.radians(6)))
if st=='short':
    for i in range(12): ball((-.40+.072*i,-.30,.86+.07*math.sin(i*.28)),(.17,.42,.15),hair,rot=(math.radians(-10),0,0))
if st=='cap':
    cm=mat('cap',(.015,.03,.07),.75); shell(1.05,lambda c:c.z>.36,cm); b=ball((0,-.90,.42),(.60,.52,.045),cm,rot=(math.radians(10),0,0)); ball((0,0,1.12),(.05,.05,.03),cm)
    ball((0,-.80,.66),(.10,.05,.10),mat('lg',(.02,.4,1),.3,0,(.05,.5,1),2.5)); shell(1.02,lambda c:c.z<.42 and c.z>-.05 and c.y>.10,hair)
if P['phones']:
    pm=mat('pm',(.02,.025,.035),.3,.3,coat=.6); bpy.ops.mesh.primitive_torus_add(major_radius=.98,minor_radius=.055,major_segments=96,rotation=(math.pi/2,0,0),location=(0,.06,.12)); o=bpy.context.object; o.scale=(.92,1.16,1); smooth(o); o.data.materials.append(pm); o.parent=head
    for sx in(-1,1): ball((sx*.87,.05,-.02),(.13,.25,.30),pm); bpy.ops.mesh.primitive_torus_add(major_radius=.15,minor_radius=.013,rotation=(0,math.pi/2,0),location=(sx*1.0,.05,-.02)); o=bpy.context.object; o.data.materials.append(mat('gl',(0,0,0),.3,0,(.05,.55,1),9)); o.parent=head
# neck and torso
bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.33,depth=1.0,location=(0,.10,-1.0)); o=bpy.context.object; smooth(o); o.data.materials.append(skin); o.parent=root
mb=bpy.data.metaballs.new('mb'); mb.resolution=.09; mb.render_resolution=.05; o=bpy.data.objects.new('mb',mb); bpy.context.collection.objects.link(o); mb.materials.append(top); o.parent=root
for (x,y,z),r in (((0,.15,-2.35),1.35),((-.85,.15,-2.35),.95),((.85,.15,-2.35),.95),((-1.25,.12,-2.85),.85),((1.25,.12,-2.85),.85),((0,.05,-3.4),1.7),((-1.0,.05,-3.6),1.3),((1.0,.05,-3.6),1.3)):
    e=mb.elements.new(); e.co=(x,y,z+.42); e.radius=r*1.15
bpy.ops.mesh.primitive_torus_add(major_radius=.47,minor_radius=.13,major_segments=80,minor_segments=24,location=(0,.04,-1.13),rotation=(math.radians(14),0,0)); o=bpy.context.object; o.scale=(1.1,1,1); smooth(o); o.data.materials.append(top); o.parent=root
head.rotation_euler=(math.radians(3),math.radians(P['turn']*.4),math.radians(P['turn'])); root.rotation_euler=(0,0,math.radians(P['turn']*.6))
# trading room, out of focus
def plane(loc,sx,sz,m):
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc,rotation=(math.pi/2,0,0)); o=bpy.context.object; o.scale=(sx,sz,1); o.data.materials.append(m)
plane((0,7,0),30,20,mat('wall',(.012,.028,.055),.8))
up=mat('u',(0,0,0),.5,0,(.03,.50,1),3.2); dn=mat('d',(0,0,0),.5,0,(.25,.36,.55),1.1); scr=mat('scr',(.004,.01,.02),.3,0,(.003,.012,.03),1)
for bx,bz,n in((-2.6,1.5,13),(2.7,.7,13)):
    plane((bx,6.2,bz),4.2,2.7,scr); y=bz-.7
    for i in range(n):
        d=random.uniform(-.32,.48); q=max(.12,abs(d)); plane((bx-1.8+i*.3,6.1,y+d/2),.15,q,up if d>0 else dn); plane((bx-1.8+i*.3,6.12,y+d/2),.03,q+.3,up if d>0 else dn); y=min(bz+1.0,max(bz-1.1,y+d))
area((-2.8,-4.2,2.6),(0,0,-.2),2.4,230,(1,.90,.80)); area((3.4,1.6,1.6),(0,0,-.3),1.5,420,(.06,.42,1)); area((-3.2,2.2,1.0),(0,0,-.5),1.3,240,(.25,.75,1)); area((1.8,-4,-.8),(0,0,-.6),2.5,55,(.35,.6,1))
cam((0,-9.6,.05),(0,0,-.62),82,1.0,8.9)
s.render.filepath=out; bpy.ops.render.render(write_still=True)
