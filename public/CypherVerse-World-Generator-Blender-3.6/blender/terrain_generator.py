"""Procedural continent-scale CypherVerse island world for Blender 3.6.

Blender ground plane is X/Y, vertical is Z. DB coordinates remain unchanged:
DB (2400, 2400) is Blender origin; DB Y increases south.
The 4,800 x 4,800 parcel world is surrounded by a 9,600 x 9,600 ocean.
"""
import math
import bpy
from common import (db_to_blender, make_mesh, make_cylinder, make_collision_box,
                    get_collection, COLLECTIONS, MATERIALS, move_to_collection)

WORLD_HALF = 2400.0
OCEAN_SIZE = 9600.0
GRID = 181
ISLAND_RX = 2240.0
ISLAND_RY = 2160.0


def _noise(x, y):
    return (0.48 * math.sin(x / 245.0 + math.sin(y / 390.0)) * math.cos(y / 285.0)
            + 0.25 * math.sin(x / 91.0 + y / 157.0)
            + 0.15 * math.cos(x / 53.0 - y / 119.0)
            + 0.12 * math.sin((x + y) / 37.0))


def _coast_radius(angle):
    # Broad bays, peninsulas and headlands; deliberately not a square boundary.
    return (1.0 + 0.045 * math.sin(3.0 * angle + 0.4)
            + 0.030 * math.cos(5.0 * angle - 0.8)
            + 0.020 * math.sin(9.0 * angle + 1.2)
            + 0.012 * math.cos(15.0 * angle))


def _shore_metric(x, y):
    angle = math.atan2(y / ISLAND_RY, x / ISLAND_RX)
    radial = math.sqrt((x / ISLAND_RX) ** 2 + (y / ISLAND_RY) ** 2)
    return radial / _coast_radius(angle)


def terrain_height(x, y):
    """Deterministic elevation function shared by terrain and vegetation placement."""
    shore = _shore_metric(x, y)
    if shore >= 1.0:
        return -2.0
    inland = max(0.0, 1.0 - shore)
    base = 2.0 + 13.0 * min(1.0, inland * 3.0) + 3.2 * _noise(x, y)
    # Major mountain systems distributed around the island's northern and western arc.
    peaks = [
        (-1450, 1120, 105, 410), (-820, 1510, 145, 470), (-120, 1430, 125, 390),
        (620, 1370, 155, 470), (1430, 1050, 120, 390),
        (-1650, 260, 95, 300), (1660, 280, 90, 300),
        (-1050, -1120, 80, 300), (1050, -1280, 90, 340)
    ]
    mountain = 0.0
    for px, py, amplitude, spread in peaks:
        d2 = ((x - px) ** 2 + (y - py) ** 2) / float(spread * spread)
        mountain += amplitude * math.exp(-d2 * 1.35)
    hills = (15.0 * math.exp(-((x + 760) / 620.0) ** 2 - ((y - 150) / 700.0) ** 2)
             + 18.0 * math.exp(-((x - 1120) / 560.0) ** 2 - ((y + 480) / 650.0) ** 2)
             + 13.0 * math.exp(-((x + 250) / 760.0) ** 2 - ((y + 1050) / 480.0) ** 2))
    height = max(0.0, base + mountain + hills)
    # Keep established urban landmarks and Unity Boulevard on buildable low terraces.
    flat = 1.0
    for cx, cy, radius in ((0, 0, 270), (1500, 0, 245)):
        d = math.sqrt((x - cx) ** 2 + (y - cy) ** 2)
        if d < radius:
            flat = min(flat, max(0.0, d / radius))
    if 210 <= x <= 1290 and abs(y) < 95:
        flat = min(flat, max(0.0, abs(y) / 95.0))
    return height * flat


def _build_main_island():
    verts, faces, face_materials = [], [], []
    step = (WORLD_HALF * 2.0) / (GRID - 1)
    for j in range(GRID):
        y = -WORLD_HALF + j * step
        for i in range(GRID):
            x = -WORLD_HALF + i * step
            shore = _shore_metric(x, y)
            z = terrain_height(x, y)
            if shore > 0.965:
                # A gentle sandy shelf rises from the water to the land interior.
                t = max(0.0, min(1.0, (1.0 - shore) / 0.035))
                z = -0.35 + t * (z + 0.35)
            wx, wy, _ = db_to_blender(2400 + x, 2400 - y, z)
            verts.append((wx, wy, z))
    for j in range(GRID - 1):
        for i in range(GRID - 1):
            a = j * GRID + i
            quad = (a, a + 1, a + GRID + 1, a + GRID)
            cx = -WORLD_HALF + (i + 0.5) * step
            cy = -WORLD_HALF + (j + 0.5) * step
            shore = _shore_metric(cx, cy)
            if shore < 1.0:
                faces.append(quad)
                h = terrain_height(cx, cy)
                if shore > 0.955:
                    face_materials.append(3)  # sand beach
                elif h > 115:
                    face_materials.append(4)  # alpine snow/ice
                elif h > 68:
                    face_materials.append(2)  # exposed rock
                elif h > 28:
                    face_materials.append(1)  # upland grass
                else:
                    face_materials.append(0)  # lowland grass
    mesh = bpy.data.meshes.new("CypherVerse Continent Terrain Mesh")
    mesh.from_pydata(verts, [], faces)
    for key in ("grass", "grass2", "rock", "sand", "ice"):
        mesh.materials.append(MATERIALS[key])
    mesh.update()
    obj = bpy.data.objects.new("CypherVerse Main Continent Island", mesh)
    get_collection(COLLECTIONS["terrain"]).objects.link(obj)
    for poly, index in zip(mesh.polygons, face_materials):
        poly.material_index = index
    obj["cv_surface"] = "walkable_terrain"
    obj["cv_world_contract"] = "4800x4800; DB coordinates unchanged"
    # A dedicated collision copy remains separate from the render mesh.
    cmesh = mesh.copy()
    cmesh.name = "CypherVerse Continent Collision Mesh"
    cmesh.materials.clear()
    collider = bpy.data.objects.new("COLLIDER_TERRAIN_MainContinent", cmesh)
    get_collection(COLLECTIONS["colliders"]).objects.link(collider)
    collider.display_type = "WIRE"
    collider.hide_render = True
    collider["cv_collision"] = True
    return obj


def _build_ocean_and_shelf():
    # Ocean surface is 2x the complete parcel-world width and extends beyond every edge.
    bpy.ops.mesh.primitive_plane_add(size=OCEAN_SIZE, location=(0, 0, -3.5))
    ocean = bpy.context.object
    ocean.name = "CypherVerse Expansive Deep Ocean 9600"
    ocean.data.materials.append(MATERIALS["water"])
    move_to_collection(ocean, COLLECTIONS["water"])
    ocean["cv_ocean_size"] = OCEAN_SIZE

    # A submerged, irregular shelf follows the island coastline and fades into deep water.
    segments, rings = 256, 5
    verts, faces = [], []
    for ring in range(rings):
        t = ring / float(rings - 1)
        scale = 1.0 + 0.16 * t
        z = -0.65 - 5.0 * t
        for i in range(segments):
            a = math.tau * i / segments
            radius = _coast_radius(a)
            x = math.cos(a) * ISLAND_RX * radius * scale
            y = math.sin(a) * ISLAND_RY * radius * scale
            wx, wy, _ = db_to_blender(2400 + x, 2400 - y, z)
            verts.append((wx, wy, z))
    for ring in range(rings - 1):
        for i in range(segments):
            a = ring * segments + i
            b = ring * segments + (i + 1) % segments
            c = (ring + 1) * segments + (i + 1) % segments
            d = (ring + 1) * segments + i
            faces.append((a, b, c, d))
    shelf = make_mesh("CypherVerse Underwater Continental Shelf", verts, faces,
                      "cyan", COLLECTIONS["underwater"])
    shelf["cv_surface"] = "underwater_shallow_shelf"


def _river(name, points, width):
    curve = bpy.data.curves.new(name + " Curve", type="CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 3
    curve.bevel_depth = width / 2.0
    curve.bevel_resolution = 4
    spline = curve.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for p, (x, y) in zip(spline.points, points):
        z = terrain_height(x, y) + 0.45
        wx, wy, _ = db_to_blender(2400 + x, 2400 - y, z)
        p.co = (wx, wy, z, 1.0)
    obj = bpy.data.objects.new(name, curve)
    get_collection(COLLECTIONS["hydrology"]).objects.link(obj)
    obj.data.materials.append(MATERIALS["water"])
    return obj


def _lake(name, x, y, radius):
    z = max(0.5, terrain_height(x, y) - 1.0)
    wx, wy, _ = db_to_blender(2400 + x, 2400 - y, z)
    make_cylinder(name + " Basin", (wx, wy, z - 1.1), radius * 1.12, 2.2,
                  "riverbed", COLLECTIONS["hydrology"], 64)
    make_cylinder(name + " Water", (wx, wy, z), radius, 0.25,
                  "water", COLLECTIONS["hydrology"], 64)


def _offshore_islets():
    # Small sculpted islands add scale and give the coast a natural archipelago edge.
    for idx, (cx, cy, rx, ry, peak) in enumerate((
        (-2250, 780, 115, 78, 22), (-2050, -1180, 95, 70, 17),
        (2140, 1080, 125, 88, 25), (2240, -620, 82, 62, 15),
        (380, 2240, 100, 72, 18), (-780, -2210, 130, 80, 20),
    )):
        verts, faces = [], []
        rings, segs = 8, 32
        for r in range(rings):
            t = r / float(rings - 1)
            radial = 1.0 - t
            z = -0.3 + peak * (t ** 1.5)
            for s in range(segs):
                a = math.tau * s / segs
                irregular = 1.0 + 0.10 * math.sin(s * 2.3 + idx)
                x = cx + math.cos(a) * rx * radial * irregular
                y = cy + math.sin(a) * ry * radial * irregular
                wx, wy, _ = db_to_blender(2400 + x, 2400 - y, z)
                verts.append((wx, wy, z))
        for r in range(rings - 1):
            for s in range(segs):
                a = r * segs + s
                b = r * segs + (s + 1) % segs
                c = (r + 1) * segs + (s + 1) % segs
                d = (r + 1) * segs + s
                faces.append((a, b, c, d))
        faces.append(tuple(range((rings - 1) * segs, rings * segs)))
        island = make_mesh("Offshore Islet %02d" % (idx + 1), verts, faces,
                           "grass2", COLLECTIONS["terrain"])
        island["cv_surface"] = "offshore_island"


def build_terrain():
    _build_ocean_and_shelf()
    _build_main_island()
    _offshore_islets()
    # Rivers descend from the mountain belts toward lakes, bays and the ocean.
    _river("Northwest River", [(-1450, 1120), (-1260, 850), (-1050, 610), (-850, 360), (-620, 110), (-430, -220)], 18)
    _river("Northstar River", [(-350, 1450), (-300, 1160), (-170, 900), (-70, 620), (90, 360), (220, 180)], 15)
    _river("Eastern River", [(1430, 1050), (1320, 790), (1180, 520), (1060, 260), (940, -30), (760, -340)], 17)
    _river("Southwest Stream", [(-1050, -1120), (-900, -900), (-720, -720), (-510, -510), (-340, -300)], 10)
    _river("South Gardens Stream", [(1050, -1280), (950, -1050), (820, -830), (690, -610), (550, -400)], 10)
    _lake("Northstar Lake", -620, 940, 105)
    _lake("Western Highland Lake", -1370, 120, 72)
    _lake("South Gardens Lake", 900, -900, 88)
    _lake("Eastern Basin Lake", 1260, 360, 64)
    _lake("Genesis Outer Lake", -250, 190, 48)
    _lake("Social District Pond", 1500, 140, 34)
