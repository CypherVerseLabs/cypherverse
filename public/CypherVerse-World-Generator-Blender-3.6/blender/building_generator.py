"""Reusable Z-up architectural primitives and district buildings."""
import bpy
import math
from common import (make_cube, make_cylinder, make_light, db_to_blender,
                    COLLECTIONS, make_collision_box, make_collision_cylinder)


def building(name, x, y, width, depth, height, body, accent, collection_name):
    base_x, base_y, _ = db_to_blender(x, y, 0)
    make_cube(name + " Podium", (base_x, base_y, 1.5),
              (width * 1.18, depth * 1.18, 3), "stone", collection_name, 0.35)
    make_collision_box("COLLIDER_" + name + "_Podium", (base_x, base_y, 1.5),
                       (width * 1.18, depth * 1.18, 3))
    make_cube(name + " Mass", (base_x, base_y, 3 + height / 2),
              (width, depth, height), body, collection_name, 0.8)
    make_collision_box("COLLIDER_" + name + "_Building", (base_x, base_y, 3 + height / 2),
                       (width, depth, height))
    for side in (-1, 1):
        make_cube(name + " Light Spine", (base_x + side * (width / 2 + 0.15), base_y, 3 + height * 0.52),
                  (0.25, depth * 0.78, height * 0.82), accent, collection_name, 0.06)
    make_cube(name + " Crown", (base_x, base_y, 3 + height + 0.4),
              (width * 0.72, depth * 0.72, 0.8), accent, collection_name, 0.12)
    make_cylinder(name + " Beacon", (base_x, base_y, 3 + height + 2),
                  0.55, 3, accent, collection_name, 24)


def build_genesis():
    col = COLLECTIONS["genesis"]
    x, y, _ = db_to_blender(2400, 2400)
    make_cylinder("Genesis Garden Island", (x, y, 1), 205, 2, "grass", col)
    make_collision_cylinder("COLLIDER_Genesis_Garden_Island", (x, y, 1), 205, 2)
    make_cylinder("Genesis Outer Promenade", (x, y, 2.0), 166, 1.0, "stone", col)
    make_collision_cylinder("COLLIDER_Genesis_Outer_Promenade", (x, y, 2.0), 166, 1.0)
    make_cylinder("Genesis Gold Ring", (x, y, 2.8), 132, 1, "gold", col)
    make_collision_cylinder("COLLIDER_Genesis_Gold_Ring", (x, y, 2.8), 132, 1)
    make_cylinder("Genesis Inner Plaza", (x, y, 3.5), 108, 0.8, "navy", col)
    make_collision_cylinder("COLLIDER_Genesis_Inner_Plaza", (x, y, 3.5), 108, 0.8)
    make_cylinder("Genesis CypherCoin Core", (x, y, 4.1), 58, 0.8, "goldglow", col)
    make_cylinder("Genesis Monument Base", (x, y, 19), 25, 30, "gold", col)
    make_cylinder("Genesis Monument Shaft", (x, y, 44), 15, 24, "goldglow", col)
    make_cylinder("Genesis Monument Crown", (x, y, 63), 8, 18, "ice", col)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=8, location=(x, y, 77))
    orb = bpy.context.object
    orb.name = "Genesis Energy Orb"
    orb.data.materials.append(__import__("common").MATERIALS["goldglow"])
    __import__("common").move_to_collection(orb, col)
    for index in range(12):
        angle = math.tau * index / 12
        bx, by, _ = db_to_blender(2400 + math.cos(angle) * 155, 2400 + math.sin(angle) * 155)
        building("Genesis Civic Pavilion %02d" % (index + 1),
                 2400 + math.cos(angle) * 155, 2400 + math.sin(angle) * 155,
                 24, 28, 22 + (index % 3) * 5, "navy", "goldglow", col)
        make_light("Genesis Pavilion Glow", (bx, by, 18), (1.0, 0.55, 0.12), 1200)
    for index in range(24):
        angle = math.tau * index / 24
        lx, ly, _ = db_to_blender(2400 + math.cos(angle) * 118, 2400 + math.sin(angle) * 118)
        make_light("Genesis Ring Light", (lx, ly, 5), (1.0, 0.62, 0.2), 220, 2)


def build_social_district():
    col = COLLECTIONS["social"]
    x, y, _ = db_to_blender(3900, 2400)
    make_cube("Social District Landscape", (x, y, 0), (480, 384, 1.2), "grass", col, 8)
    make_collision_box("COLLIDER_Social_District_Ground", (x, y, 0), (480, 384, 1.2))
    make_cube("Social Promenade", (x, y, 1.0), (330, 54, 0.5), "stone", col, 4)
    make_collision_box("COLLIDER_Social_Promenade", (x, y, 1.0), (330, 54, 0.5))
    make_cylinder("Social Gathering Plaza", (x, y, 1.7), 74, 1, "navy", col)
    make_collision_cylinder("COLLIDER_Social_Gathering_Plaza", (x, y, 1.7), 74, 1)
    make_cylinder("Social Plaza Cyan Rim", (x, y, 2.4), 82, 0.8, "cyan", col)
    make_collision_cylinder("COLLIDER_Social_Plaza_Rim", (x, y, 2.4), 82, 0.8)
    make_cylinder("Social Plaza Water Feature", (x, y, 3.0), 52, 0.7, "water", col)
    specs = [(-145, -105, 58, 48, 62), (0, -135, 70, 54, 82), (145, -95, 52, 48, 58),
             (-150, 75, 54, 48, 52), (0, 130, 76, 52, 72), (150, 80, 58, 48, 64)]
    for index, (dx, dy, width, depth, height) in enumerate(specs):
        building("Social Pavilion %02d" % (index + 1), 3900 + dx, 2400 + dy,
                 width, depth, height, "navy", "ice", col)
        bx, by, _ = db_to_blender(3900 + dx, 2400 + dy)
        make_light("Social Pavilion Glow", (bx, by, 28), (0.05, 0.55, 1.0), 1300)
