"""CypherVerse permanent-world blockout generator for Blender 3.6.x.

Run from Blender 3.6: open this file in the Text Editor and click Run Script.
The package's blender folder must remain intact so helper modules can be imported.
"""
import os
import sys
import bpy
from pathlib import Path
from mathutils import Vector

# Blender's Text Editor may expose __file__ as a virtual path such as
# "\\cypherverse_world_generator.py". Prefer the actual filepath stored
# on the open Blender Text datablock when it is available.
_SCRIPT_BASENAME = Path(__file__).name
_SCRIPT_PATH = Path(__file__).resolve()
for _text_block in bpy.data.texts:
    if _text_block.name == _SCRIPT_BASENAME and _text_block.filepath:
        _SCRIPT_PATH = Path(bpy.path.abspath(_text_block.filepath)).resolve()
        break

SCRIPT_DIR = _SCRIPT_PATH.parent
PROJECT_ROOT = SCRIPT_DIR.parent if SCRIPT_DIR.name.lower() == "blender" else SCRIPT_DIR
OUT = PROJECT_ROOT / "exports"

# Make sibling generator modules importable when run from Blender's Text Editor.
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from common import clear_generated_scene, get_collection, COLLECTIONS, point_camera_at
from terrain_generator import build_terrain
from building_generator import build_genesis, build_social_district
from vegetation_generator import build_vegetation
from road_generator import build_unity_boulevard
from export_glb import export_world


def ensure_blender_36():
    version = bpy.app.version
    if version[:2] != (3, 6):
        raise RuntimeError("This generator requires Blender 3.6.x; detected %d.%d.%d." % version[:3])


def ensure_gltf_exporter():
    try:
        bpy.ops.preferences.addon_enable(module="io_scene_gltf2")
    except Exception as exc:
        raise RuntimeError(
            "Could not enable Blender 3.6 glTF exporter. Enable Edit > Preferences > Add-ons > "
            "Import-Export: glTF 2.0 format."
        ) from exc
    if not hasattr(bpy.ops, "export_scene") or not hasattr(bpy.ops.export_scene, "gltf"):
        raise RuntimeError("The Blender glTF 2.0 export operator is unavailable.")


def add_camera_and_lighting():
    # Camera is top-down for a preview only; it is excluded from GLB exports.
    bpy.ops.object.camera_add(location=(0, 0, 3900))
    camera = bpy.context.object
    camera.name = "CypherVerse Top Down Preview Camera"
    point_camera_at(camera, (0, 0, 0))
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 5400
    get_collection(COLLECTIONS["cameras"]).objects.link(camera)
    for old in list(camera.users_collection):
        if old.name != COLLECTIONS["cameras"]:
            old.objects.unlink(camera)
    bpy.context.scene.camera = camera

    sun_data = bpy.data.lights.new("CypherVerse Sun", type="SUN")
    sun_data.energy = 2.0
    sun = bpy.data.objects.new("CypherVerse Sun", sun_data)
    get_collection(COLLECTIONS["lighting"]).objects.link(sun)
    sun.rotation_euler = (0.35, -0.25, -0.45)

    world = bpy.data.worlds.get("CypherVerse Atmosphere") or bpy.data.worlds.new("CypherVerse Atmosphere")
    bpy.context.scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.006, 0.015, 0.035, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.5


def configure_scene():
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1600
    scene.render.resolution_y = 1000
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = "Filmic"
    scene.render.filepath = str(OUT / "shared" / "cypherverse_world_preview.png")
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0


def build():
    ensure_blender_36()
    ensure_gltf_exporter()
    clear_generated_scene()
    build_terrain()
    build_genesis()
    build_social_district()
    build_vegetation()
    build_unity_boulevard()
    add_camera_and_lighting()
    configure_scene()
    OUT.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "CypherVerse_Permanent_World.blend"))
    export_world(str(OUT))
    print("CypherVerse Blender 3.6 world blockout generated.")
    print("Coordinate contract: Blender X/Y ground, Z up; GLB export_yup=True.")
    print("Exports written to:", OUT)


if __name__ == "__main__":
    build()
