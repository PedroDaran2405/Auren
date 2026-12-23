from common import *
s=reset(int(sys.argv[3]),int(sys.argv[3]),int(sys.argv[4]))
T=lambda P:[((x-250)/250,(250-y)/250) for x,y in P]
# bull outline measured from the original Auren mark
hornL=[(90,34)]+[(132-82*math.cos(math.radians(a))*1.0,100+82*math.sin(math.radians(a))) for a in range(-52,91,8)]
inL=[(90+42-42*math.cos(math.radians(a)),98+41*math.sin(math.radians(a))) for a in range(90,-1,-9)]
left=hornL+[(132,182),(181,182),(231,215),(231,355),(249.5,369)]
right=[(500-x,y) for x,y in reversed(left[:-1])]
top=left+right+[(500-x,y) for x,y in reversed(inL)]+inL
low=[(85,226),(170,226),(193,243),(193,380),(250,418),(307,380),(307,243),(330,226),(417,226),(382,267),(347,267),(347,404),(250,469),(153,404),(153,267),(119,267)]
blue=mat('blue',(.01,.33,.95),.22,.35,(.01,.42,1),.55,1)
blue2=mat('blue2',(.0,.12,.85),.24,.35,(.0,.17,1),.5,1)
black=mat('blk',(.006,.010,.018),.28,.7,coat=.6); edge=mat('edge',(.5,.75,1),.2,1); dark=mat('dk',(.02,.05,.1),.3,.9)
sc=.60
a=poly([[(x*sc,y*sc) for x,y in T(top)]],.05,.012,blue,.30); b=poly([[(x*sc,y*sc) for x,y in T(low)]],.05,.012,blue2,.30)
def dia(r): return [(0,r),(r,0),(0,-r),(-r,0)]
poly([dia(1.02)],.05,.008,black,.05)
for i,r in enumerate((1.22,1.16,1.10,1.04)): poly([dia(r),dia(r-.026)],.05,.004,edge if i in(0,3) else dark,.08+.022*i)
# bright notched edge, top right
def seg(r0,r1,t0,t1): P=lambda r,t:(r*t,r*(1-t)); return [P(r0,t0),P(r0,t1),P(r1,t1),P(r1,t0)]
w=mat('w',(1,1,1),.3,0,(.75,.92,1),5)
poly([seg(1.0,.93,.03,.56)],.03,.002,w,.17); poly([seg(1.0,.955,.60,.80)],.03,.002,w,.17); poly([seg(1.0,.975,.84,.93)],.03,.002,w,.17)
poly([seg(-1.0,-.975,.05,.45)],.03,.002,mat('c',(0,0,0),.3,0,(.05,.55,1),5),.17)
bpy.ops.mesh.primitive_torus_add(major_radius=1.09,minor_radius=.052,major_segments=200,minor_segments=24,location=(0,0,-.06)); o=bpy.context.object; smooth(o); o.data.materials.append(mat('n',(1,1,1),.3,0,(.62,.86,1),9))
area((-2.5,2.5,3),(0,0,0),2.2,70,(.6,.85,1)); area((2.6,-1.5,2.5),(0,0,0),2,70,(.1,.45,1)); area((0,3,1.2),(0,0,.2),1.6,70,(1,1,1)); 
bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1)
c=cam((0,0,7.2),(0,0,0),88); c.rotation_euler=(0,0,0); s.view_settings.view_transform='Standard'; s.view_settings.look='None'
s.render.filepath=sys.argv[1]; bpy.ops.render.render(write_still=True)
