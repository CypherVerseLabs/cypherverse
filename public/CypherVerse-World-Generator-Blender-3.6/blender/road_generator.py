"""Unity Boulevard and connecting infrastructure."""
from common import db_to_blender, make_cube, make_collision_box, COLLECTIONS
from vegetation_generator import tree


def build_unity_boulevard():
    col = COLLECTIONS["boulevard"]
    x1, y1, _ = db_to_blender(2640, 2400)
    x2, _, _ = db_to_blender(3660, 2400)
    mid_x = (x1 + x2) / 2
    length = abs(x2 - x1)
    make_cube("Unity Boulevard Roadbed", (mid_x, y1, 0.8),
              (length, 32, 1.2), "navy", col, 0.6)
    make_collision_box("COLLIDER_Unity_Boulevard", (mid_x, y1, 0.8), (length, 32, 1.2))
    make_cube("Unity Boulevard Landscape Median", (mid_x, y1, 1.55),
              (length, 3.0, 0.25), "grass", col, 0.1)
    make_cube("Unity Boulevard Gold Centerline", (mid_x, y1, 1.72),
              (length, 0.6, 0.12), "goldglow", col, 0.04)
    for side in (-1, 1):
        make_cube("Boulevard Cyan Edge", (mid_x, y1 + side * 15.2, 1.55),
                  (length, 0.65, 0.2), "cyan", col, 0.04)
        for index in range(1, int(length // 96)):
            # Trees are in their own vegetation collection, not embedded in road GLB.
            tree(2640 + index * 96, 2400 - side * 27, 0.65)
