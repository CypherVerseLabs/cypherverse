"""Biome-aware procedural vegetation for the CypherVerse continent island."""
import math
import random
from common import make_cylinder, make_cone, db_to_blender, make_collision_box, COLLECTIONS
from terrain_generator import terrain_height, _shore_metric


def tree(db_x, db_y, scale=1.0, collection_name=None):
    col = collection_name or COLLECTIONS["vegetation"]
    lx, ly = db_x - 2400.0, 2400.0 - db_y
    ground_z = terrain_height(lx, ly)
    x, y, _ = db_to_blender(db_x, db_y, ground_z)
    trunk_height = 5.0 * scale
    make_cylinder("Tree Trunk", (x, y, ground_z + trunk_height / 2), 0.5 * scale,
                  trunk_height, "stone", col, 12)
    make_collision_box("COLLIDER_Tree_Trunk", (x, y, ground_z + trunk_height / 2),
                       (1.0 * scale, 1.0 * scale, trunk_height))
    foliage = "ice" if ground_z > 110 else ("rock" if ground_z > 75 else "grass2")
    for radius, center_z in ((3, 5), (2.3, 7.5), (1.5, 9.5)):
        make_cone("Stylized Tree Canopy", (x, y, ground_z + center_z * scale),
                  radius * scale, 0.1 * scale, 4.5 * scale,
                  foliage, col, 12)


def _clear_of_landmarks(db_x, db_y):
    if math.hypot(db_x - 2400, db_y - 2400) < 285:
        return False
    if math.hypot(db_x - 3900, db_y - 2400) < 265:
        return False
    if 2620 < db_x < 3660 and abs(db_y - 2400) < 90:
        return False
    return True


def build_vegetation():
    rng = random.Random(20261125)
    # Distribute forests and groves across the continent; reject sea, cliffs and urban pads.
    planted = 0
    attempts = 0
    while planted < 185 and attempts < 5000:
        attempts += 1
        db_x = rng.uniform(160, 4640)
        db_y = rng.uniform(160, 4640)
        lx, ly = db_x - 2400.0, 2400.0 - db_y
        if _shore_metric(lx, ly) > 0.91 or not _clear_of_landmarks(db_x, db_y):
            continue
        height = terrain_height(lx, ly)
        if height > 150:
            continue
        # Leave river corridors and steep rocky peaks open.
        if height > 95 and rng.random() < 0.82:
            continue
        scale = rng.uniform(0.65, 1.25)
        tree(db_x, db_y, scale)
        planted += 1

    # Grass tufts are concentrated in lowlands and clearings, not on cliffs or beaches.
    for _ in range(430):
        db_x = rng.uniform(180, 4620)
        db_y = rng.uniform(180, 4620)
        lx, ly = db_x - 2400.0, 2400.0 - db_y
        if _shore_metric(lx, ly) > 0.94 or not _clear_of_landmarks(db_x, db_y):
            continue
        height = terrain_height(lx, ly)
        if height > 85:
            continue
        x, y, _ = db_to_blender(db_x, db_y, height + 0.35)
        size = rng.uniform(0.45, 1.15)
        make_cone("Regional Grass Tuft", (x, y, height + 0.35),
                  0.38 * size, 0.02, 0.7 * size,
                  "grass2", COLLECTIONS["vegetation"], 5)
