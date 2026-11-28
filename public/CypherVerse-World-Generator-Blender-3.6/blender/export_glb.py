"""Export independently loadable GLB layers for CypherVerse / Three.js."""
import os
import bpy
from common import COLLECTIONS, collection_objects


def export_collection(collection_name, filepath):
    objects = [obj for obj in collection_objects(collection_name)
               if obj.type in {"MESH", "CURVE", "FONT", "EMPTY"}]
    if not objects:
        print("Skipping empty collection:", collection_name)
        return False
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_cameras=False,
        export_lights=False,
    )
    bpy.ops.object.select_all(action="DESELECT")
    print("Exported:", filepath)
    return True


def export_world(output_root):
    jobs = [
        (COLLECTIONS["terrain"], os.path.join(output_root, "shared", "world_terrain.glb")),
        (COLLECTIONS["water"], os.path.join(output_root, "shared", "world_ocean.glb")),
        (COLLECTIONS["underwater"], os.path.join(output_root, "shared", "world_underwater_shelf.glb")),
        (COLLECTIONS["hydrology"], os.path.join(output_root, "shared", "world_hydrology.glb")),
        (COLLECTIONS["genesis"], os.path.join(output_root, "genesis", "genesis_architecture.glb")),
        (COLLECTIONS["social"], os.path.join(output_root, "social_district", "social_architecture.glb")),
        (COLLECTIONS["boulevard"], os.path.join(output_root, "infrastructure", "unity_boulevard.glb")),
        (COLLECTIONS["vegetation"], os.path.join(output_root, "shared", "world_vegetation.glb")),
        (COLLECTIONS["colliders"], os.path.join(output_root, "shared", "world_player_colliders.glb")),
    ]
    for collection_name, filepath in jobs:
        export_collection(collection_name, filepath)
