"""Shared Blender 3.6 helpers for the CypherVerse world generator."""
import bpy
from mathutils import Vector

PARCEL_SIZE = 16.0
GRID_SIZE = 300
WORLD_SIZE = PARCEL_SIZE * GRID_SIZE
CITY_CENTER = WORLD_SIZE / 2.0

COLLECTIONS = {
    "terrain": "01_TERRAIN",
    "water": "02_WATER",
    "underwater": "10_UNDERWATER_SHELF",
    "hydrology": "11_HYDROLOGY",
    "vegetation": "03_VEGETATION",
    "genesis": "04_GENESIS",
    "social": "05_SOCIAL_DISTRICT",
    "boulevard": "06_UNITY_BOULEVARD",
    "lighting": "90_LIGHTING",
    "cameras": "91_CAMERAS",
    "colliders": "92_PLAYER_COLLIDERS",
}

MATERIAL_SPECS = {
    "navy": ((0.012, 0.025, 0.055, 1), 0.15, 0.38, 0.0),
    "gold": ((0.83, 0.48, 0.10, 1), 0.70, 0.30, 0.0),
    "goldglow": ((1.0, 0.68, 0.22, 1), 0.45, 0.25, 1.2),
    "cyan": ((0.025, 0.48, 0.72, 1), 0.55, 0.30, 0.7),
    "ice": ((0.25, 0.82, 1.0, 1), 0.30, 0.25, 1.5),
    "stone": ((0.18, 0.23, 0.29, 1), 0.15, 0.50, 0.0),
    "grass": ((0.045, 0.20, 0.11, 1), 0.0, 0.85, 0.0),
    "grass2": ((0.10, 0.32, 0.16, 1), 0.0, 0.8, 0.0),
    "water": ((0.015, 0.20, 0.34, 1), 0.25, 0.22, 0.25),
    "sand": ((0.48, 0.36, 0.20, 1), 0.0, 0.9, 0.0),
    "rock": ((0.20, 0.23, 0.25, 1), 0.05, 0.92, 0.0),
    "cliff": ((0.12, 0.16, 0.19, 1), 0.0, 0.95, 0.0),
    "riverbed": ((0.12, 0.22, 0.22, 1), 0.0, 0.9, 0.0),
}

MATERIALS = {}


def db_to_blender(db_x, db_y, height=0.0):
    """Database world-unit coordinates -> Blender Z-up coordinates.

    DB X increases east; DB Y increases south. Blender Y is negated here
    because glTF's Blender-to-Y-up conversion maps Blender -Y to Three.js +Z.
    This yields Three.js (x, height, db_y - CITY_CENTER).
    """
    return (float(db_x) - CITY_CENTER, CITY_CENTER - float(db_y), float(height))


def landmark_to_blender(offset_x, offset_y, height=0.0):
    """Parcel-offset landmark coordinates -> Blender Z-up coordinates.

    Landmark +Y is north. After glTF conversion this becomes Three.js -Z.
    """
    return (float(offset_x) * PARCEL_SIZE,
            float(offset_y) * PARCEL_SIZE,
            float(height))


def get_collection(name):
    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
    if col.name not in [c.name for c in bpy.context.scene.collection.children]:
        bpy.context.scene.collection.children.link(col)
    return col


def move_to_collection(obj, collection_name):
    target = get_collection(collection_name)
    for old in list(obj.users_collection):
        old.objects.unlink(obj)
    target.objects.link(obj)
    return obj


def create_materials():
    for key, (color, metallic, roughness, emission) in MATERIAL_SPECS.items():
        mat = bpy.data.materials.get("CV " + key)
        if mat is None:
            mat = bpy.data.materials.new("CV " + key)
        mat.diffuse_color = color
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf:
            bsdf.inputs["Base Color"].default_value = color
            bsdf.inputs["Metallic"].default_value = metallic
            bsdf.inputs["Roughness"].default_value = roughness
            if emission:
                socket = bsdf.inputs.get("Emission") or bsdf.inputs.get("Emission Color")
                if socket:
                    socket.default_value = color
                strength = bsdf.inputs.get("Emission Strength")
                if strength:
                    strength.default_value = emission
        MATERIALS[key] = mat


def assign_material(obj, key):
    if key in MATERIALS:
        obj.data.materials.append(MATERIALS[key])
    return obj


def bevel(obj, amount=0.25, segments=3):
    if amount > 0:
        mod = obj.modifiers.new("Soft architectural edges", "BEVEL")
        mod.width = amount
        mod.segments = segments
        obj.modifiers.new("Weighted corner normals", "WEIGHTED_NORMAL")


def make_mesh(name, vertices, faces, material, collection_name):
    mesh = bpy.data.meshes.new(name + " Mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(MATERIALS[material])
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    get_collection(collection_name).objects.link(obj)
    return obj


def make_collision_box(name, location, dimensions, collection_name=None):
    """Create a simple GLB-exportable collision proxy; runtime must register it."""
    col = collection_name or COLLECTIONS["colliders"]
    obj = make_cube(name, location, dimensions, "rock", col, 0.0)
    obj.display_type = "WIRE"
    obj.hide_render = True
    obj["cv_collision"] = True
    return obj


def make_cube(name, location, dimensions, material, collection_name, edge=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    assign_material(obj, material)
    bevel(obj, edge)
    return move_to_collection(obj, collection_name)


def make_cylinder(name, location, radius, depth, material, collection_name, vertices=64):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location)
    obj = bpy.context.object
    obj.name = name
    assign_material(obj, material)
    bevel(obj, min(0.35, depth * 0.04))
    return move_to_collection(obj, collection_name)


def make_collision_cylinder(name, location, radius, depth, vertices=48):
    obj = make_cylinder(name, location, radius, depth, "rock", COLLECTIONS["colliders"], vertices)
    obj.display_type = "WIRE"
    obj.hide_render = True
    obj["cv_collision"] = True
    return obj


def make_cone(name, location, radius_bottom, radius_top, depth, material, collection_name, vertices=16):
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=radius_bottom,
                                    radius2=radius_top, depth=depth, location=location)
    obj = bpy.context.object
    obj.name = name
    assign_material(obj, material)
    return move_to_collection(obj, collection_name)


def make_light(name, location, color, energy, radius=5.0):
    data = bpy.data.lights.new(name, type="POINT")
    data.energy = energy
    data.color = color
    data.shadow_soft_size = radius
    obj = bpy.data.objects.new(name, data)
    get_collection(COLLECTIONS["lighting"]).objects.link(obj)
    obj.location = location
    return obj


def make_label(body, location, size, material, collection_name):
    curve = bpy.data.curves.new(body, type="FONT")
    curve.body = body
    curve.size = size
    curve.extrude = 0.025
    obj = bpy.data.objects.new(body, curve)
    get_collection(collection_name).objects.link(obj)
    obj.location = location
    # Text lies on the ground plane and faces upward for overhead viewing.
    curve.materials.append(MATERIALS[material])
    return obj


def clear_generated_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col)
    create_materials()


def collection_objects(collection_name):
    col = bpy.data.collections.get(collection_name)
    if col is None:
        return []
    result = list(col.objects)
    for child in col.children:
        result.extend(list(child.all_objects))
    return result


def point_camera_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
