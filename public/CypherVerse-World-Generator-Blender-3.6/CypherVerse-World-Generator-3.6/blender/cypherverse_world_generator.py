import bpy, math
from pathlib import Path
from mathutils import Vector

# CypherVerse coordinate contract
PARCEL_SIZE, GRID_SIZE = 16, 300
WORLD_SIZE, CITY_CENTER = PARCEL_SIZE*GRID_SIZE, (PARCEL_SIZE*GRID_SIZE)/2
OUT = Path(__file__).resolve().parents[1] / "exports"

def db_to_blender(x,y):
    # Database coordinates are already world units.
    return (x-CITY_CENTER, 0.0, y-CITY_CENTER)

def landmark_to_blender(x,y):
    # Landmark coordinates are parcel offsets relative to Genesis.
    return (x*PARCEL_SIZE, 0.0, -y*PARCEL_SIZE)

def collection(name):
    c=bpy.data.collections.get(name)
    if not c:
        c=bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c)
    return c

def move(obj, col):
    for old in list(obj.users_collection): old.objects.unlink(obj)
    collection(col).objects.link(obj)

def mat(name, color, metallic=0.15, emission=0):
    m=bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*color,1)
    p.inputs["Metallic"].default_value=metallic
    p.inputs["Roughness"].default_value=0.38
    if emission:
        # Principled BSDF socket names differ between Blender 3.6 and 4.x.
        emission_socket = p.inputs.get("Emission")
        if emission_socket is None:
            emission_socket = p.inputs.get("Emission Color")
        if emission_socket is not None:
            emission_socket.default_value = (*color, 1)
        strength_socket = p.inputs.get("Emission Strength")
        if strength_socket is not None:
            strength_socket.default_value = emission
    return m

M={
 "navy":mat("CV Deep Navy",(0.012,.025,.055)),
 "gold":mat("CV Genesis Gold",(.83,.48,.10),.7),
 "goldglow":mat("CV Gold Energy",(1,.68,.22),.45,1.2),
 "cyan":mat("CV Social Cyan",(.025,.48,.72),.55,.7),
 "ice":mat("CV Cyan Light",(.25,.82,1),.3,1.5),
 "stone":mat("CV Stone",(.18,.23,.29)),
 "grass":mat("CV Garden Green",(.045,.20,.11)),
 "grass2":mat("CV Leaf Green",(.10,.32,.16)),
 "water":mat("CV Water",(.015,.20,.34),.25,.25)
}

def bevel(obj, amount=.5):
    b=obj.modifiers.new("Soft bevel","BEVEL"); b.width=amount; b.segments=3
    obj.modifiers.new("Weighted normals","WEIGHTED_NORMAL")

def cube(name, loc, dims, material, col, edge=.4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o=bpy.context.object; o.name=name; o.dimensions=dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(M[material]); bevel(o,edge); move(o,col); return o

def cyl(name, loc, radius, depth, material, col, verts=64):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=radius,depth=depth,location=loc)
    o=bpy.context.object; o.name=name; o.data.materials.append(M[material])
    bevel(o,min(.7,depth*.08)); move(o,col); return o

def light(name, loc, color, power):
    d=bpy.data.lights.new(name,"POINT"); d.energy=power; d.color=color
    o=bpy.data.objects.new(name,d); collection("90_LIGHTING").objects.link(o); o.location=loc

def building(name,x,z,w,d,h,body,accent,col):
    cube(name+"_Podium",(x,1.5,z),(w*1.18,3,d*1.18),"stone",col)
    cube(name+"_Mass",(x,3+h/2,z),(w,h,d),body,col,1.0)
    for s in (-1,1):
        cube(name+"_LightSpine",(x+s*(w/2+.15),3+h*.52,z),(.25,h*.82,.35),accent,col,.08)
    cube(name+"_Crown",(x,3+h+.4,z),(w*.72,.8,d*.72),accent,col,.15)
    cyl(name+"_Beacon",(x,3+h+2,z),.55,3,accent,col,24)

def tree(x,z,scale=1):
    col="03_LANDSCAPING"
    cyl("Tree_Trunk",(x,2.5*scale,z),.5*scale,5*scale,"stone",col,12)
    for r,y in [(3,5),(2.3,7.5),(1.5,9.5)]:
        bpy.ops.mesh.primitive_cone_add(vertices=12,radius1=r*scale,radius2=.1*scale,
            depth=4.5*scale,location=(x,y*scale,z))
        o=bpy.context.object; o.name="Stylized Tree Canopy"; o.data.materials.append(M["grass2"]); move(o,col)

def label(text,loc,size,material,col):
    c=bpy.data.curves.new(text,"FONT"); c.body=text; c.size=size; c.extrude=.025
    o=bpy.data.objects.new(text,c); collection(col).objects.link(o); o.location=loc
    o.rotation_euler[0]=math.radians(90); c.materials.append(M[material])

def clear():
    # Remove scene objects and all child collections, including the default
    # "Collection", so rerunning the generator is deterministic.
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    scene_root = bpy.context.scene.collection
    for c in list(bpy.data.collections):
        if c.users == 0:
            bpy.data.collections.remove(c)
        elif c.name in [child.name for child in scene_root.children]:
            scene_root.children.unlink(c)
            bpy.data.collections.remove(c)

def genesis():
    col="04_GENESIS"; x,y,z=db_to_blender(2400,2400)
    cyl("Genesis Garden Island",(x,.2,z),205,2,"grass",col)
    cyl("Genesis Outer Promenade",(x,1.4,z),166,1.0,"stone",col)
    cyl("Genesis Gold Ring",(x,2.1,z),132,1,"gold",col)
    cyl("Genesis Inner Plaza",(x,2.7,z),108,.8,"navy",col)
    cyl("Genesis Core",(x,3.3,z),58,1,"goldglow",col)
    cyl("Genesis Monument Base",(x,18,z),25,30,"gold",col)
    cyl("Genesis Monument Shaft",(x,43,z),15,24,"goldglow",col)
    cyl("Genesis Monument Crown",(x,62,z),8,18,"ice",col)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=8,location=(x,77,z))
    o=bpy.context.object; o.name="Genesis Energy Orb"; o.data.materials.append(M["goldglow"]); move(o,col)
    for i in range(12):
        a=math.tau*i/12; bx=x+math.cos(a)*155; bz=z+math.sin(a)*155
        building(f"Genesis Civic Pavilion {i+1:02}",bx,bz,24,28,22+(i%3)*5,"navy","goldglow",col)
        light("Genesis Pavilion Glow",(bx,18,bz),(1,.55,.12),1200)
    for i in range(24):
        a=math.tau*i/24; light("Genesis Ring Light",(x+math.cos(a)*118,5,z+math.sin(a)*118),(1,.62,.2),220)
    label("GENESIS",(x-45,92,z-230),22,"goldglow",col)

def social():
    col="05_SOCIAL_DISTRICT"; x,y,z=db_to_blender(3900,2400)
    cube("Social District Landscape",(x,-.2,z),(480,1.2,384),"grass",col,8)
    cube("Social Promenade",(x,.55,z),(330,.5,54),"stone",col,4)
    cyl("Social Gathering Plaza",(x,1.2,z),74,1,"navy",col)
    cyl("Social Plaza Cyan Rim",(x,1.8,z),82,.8,"cyan",col)
    cyl("Social Plaza Water Feature",(x,2.3,z),52,.7,"water",col)
    specs=[(-145,-105,58,48,62),(0,-135,70,54,82),(145,-95,52,48,58),
           (-150,75,54,48,52),(0,130,76,52,72),(150,80,58,48,64)]
    for i,(dx,dz,w,d,h) in enumerate(specs):
        bx,bz=x+dx,z+dz
        building(f"Social Pavilion {i+1:02}",bx,bz,w,d,h,"navy","ice",col)
        light("Social Pavilion Glow",(bx,28,bz),(.05,.55,1),1300)
    label("SOCIAL DISTRICT",(x-105,100,z-220),18,"ice",col)

def boulevard():
    col="06_UNITY_BOULEVARD"
    x1,_,z=db_to_blender(2640,2400); x2,_,_=db_to_blender(3660,2400)
    mid=(x1+x2)/2; length=x2-x1
    cube("Unity Boulevard Roadbed",(mid,.8,z),(length,1.2,32),"navy",col,.8)
    cube("Unity Boulevard Gold Centerline",(mid,1.5,z),(length,.15,.6),"goldglow",col,.05)
    for side in (-1,1):
        cube("Boulevard Cyan Edge",(mid,1.4,z+side*15.2),(length,.2,.65),"cyan",col,.05)
        for i in range(1,int(length//96)):
            tree(x1+i*96,z+side*27,.65)

def environment():
    cube("Local Prototype Ground",(600,-3,0),(2200,6,1100),"navy","01_WORLD_FOUNDATION",8)
    cube("Water Surround",(600,-7,0),(2400,1,1300),"water","02_WATER",12)
    # Genesis garden ring trees
    for i in range(24):
        a=math.tau*i/24; tree(math.cos(a)*255,math.sin(a)*255,.8)
    sx,_,sz=db_to_blender(3900,2400)
    for ix in range(7):
        for iz in range(5):
            tree(sx-205+ix*68,sz-155+iz*76,.5)

def camera_lights():
    bpy.ops.object.camera_add(location=(600,1900,-1500))
    cam=bpy.context.object; cam.name="CypherVerse Overview Camera"
    cam.rotation_euler=(Vector((600,0,0))-cam.location).to_track_quat("-Z","Y").to_euler()
    cam.data.type="ORTHO"; cam.data.ortho_scale=2450; bpy.context.scene.camera=cam
    move(cam,"90_LIGHTING")
    d=bpy.data.lights.new("CypherVerse Sun","SUN"); d.energy=2
    sun=bpy.data.objects.new("CypherVerse Sun",d); collection("90_LIGHTING").objects.link(sun)
    sun.rotation_euler=(math.radians(28),math.radians(-22),math.radians(-28))
    world=bpy.data.worlds.new("CypherVerse Atmosphere")
    bpy.context.scene.world=world; world.use_nodes=True
    world.node_tree.nodes["Background"].inputs[0].default_value=(.006,.015,.035,1)
    world.node_tree.nodes["Background"].inputs[1].default_value=.5

def ensure_blender_36():
    version = bpy.app.version
    if version[:2] != (3, 6):
        raise RuntimeError(
            "This generator is explicitly targeted at Blender 3.6.x; "
            "detected Blender %d.%d.%d." % version[:3]
        )

def ensure_gltf_exporter():
    # Blender 3.6 ships the glTF 2.0 exporter as the io_scene_gltf2 add-on.
    try:
        bpy.ops.preferences.addon_enable(module="io_scene_gltf2")
    except Exception as exc:
        raise RuntimeError(
            "Could not enable Blender 3.6's io_scene_gltf2 exporter. "
            "In Edit > Preferences > Add-ons, enable 'Import-Export: glTF 2.0 format'."
        ) from exc
    if not hasattr(bpy.ops, "export_scene") or not hasattr(bpy.ops.export_scene, "gltf"):
        raise RuntimeError("The glTF 2.0 export operator is unavailable.")

def build():
    ensure_blender_36()
    ensure_gltf_exporter()
    clear()
    environment()
    genesis()
    social()
    boulevard()
    camera_lights()

    s = bpy.context.scene
    # Blender 3.6 uses BLENDER_EEVEE (not the Blender 4.x EEVEE_NEXT id).
    s.render.engine = "BLENDER_EEVEE"
    s.render.resolution_x = 1600
    s.render.resolution_y = 1000
    s.render.resolution_percentage = 100
    # Filmic is available in Blender 3.6; AgX is not assumed.
    s.view_settings.view_transform = "Filmic"

    OUT.mkdir(parents=True, exist_ok=True)
    s.render.filepath = str(OUT / "cypherverse_genesis_social_preview.png")
    bpy.ops.wm.save_as_mainfile(
        filepath=str(OUT / "cypherverse_genesis_social.blend")
    )

    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / "cypherverse_genesis_social.glb"),
        export_format="GLB",
        use_selection=True,
    )
    print("Generated CypherVerse Genesis + Social District blockout for Blender 3.6.")

if __name__=="__main__":
    build()
