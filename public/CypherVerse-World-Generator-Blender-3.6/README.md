# CypherVerse World Generator — Blender 3.6

Procedural continent-scale island redesign for the CypherVerse permanent world.

## Design target

The generator creates one large, irregular continent-like island inspired by the supplied **CypherVerse World Map Atlas** reference, surrounded by an expansive ocean. The terrain style is an original CypherVerse interpretation of the reference's geography and game-world readability; it does not copy Fortnite's map, assets, or proprietary tools.

- Continuous **9,600 × 9,600** ocean surface.
- Irregular island coast with bays, coves, headlands and peninsulas.
- Shallow underwater continental shelf, beaches and elevated interior terrain.
- Distributed mountain systems, rocky highlands, rolling hills and lowlands.
- Rivers, streams, lakes and ponds.
- Six smaller offshore islets.
- Biome-aware vegetation placement across the island.
- Separate visual and collision collections.

## Coordinate contract — unchanged

- 300 × 300 parcels.
- 16 × 16 world units per parcel.
- 4,800 × 4,800 parcel world.
- Database coordinate origin/center: `(2400, 2400)`.
- Genesis center remains DB `(2400, 2400)` / Blender `(0, 0, 0)`.
- Social District center remains DB `(3900, 2400)` / Blender `(1500, 0, 0)`.
- Unity Boulevard endpoints remain DB `(2640, 2400)` to `(3660, 2400)`.
- Blender ground plane is X/Y and vertical is Z. glTF export performs the Z-up to Y-up conversion.

The ocean extends beyond the parcel world. It does not expand, shift or renumber parcels.

## Run in Blender 3.6

1. Extract the complete ZIP without moving files out of their folders.
2. Open Blender 3.6.
3. Open `blender/cypherverse_world_generator.py` in the Text Editor.
4. Run the script.
5. The script creates the scene, saves `exports/CypherVerse_Permanent_World.blend`, and exports the GLB layers under `exports/`.

Keep the `blender` folder intact; the main script imports sibling modules.

## Collections and exports

| Collection | Export |
|---|---|
| `01_TERRAIN` | `shared/world_terrain.glb` |
| `02_WATER` | `shared/world_ocean.glb` |
| `03_VEGETATION` | `shared/world_vegetation.glb` |
| `04_GENESIS` | `genesis/genesis_architecture.glb` |
| `05_SOCIAL_DISTRICT` | `social_district/social_architecture.glb` |
| `06_UNITY_BOULEVARD` | `infrastructure/unity_boulevard.glb` |
| `10_UNDERWATER_SHELF` | `shared/world_underwater_shelf.glb` |
| `11_HYDROLOGY` | `shared/world_hydrology.glb` |
| `92_PLAYER_COLLIDERS` | `shared/world_player_colliders.glb` |

## Important limitations

This is a procedural blockout, not final production art. Inspect the generated coastlines, terrain transitions, river placement, vegetation density, and landmark clearances in Blender before approving it. The generated collision GLB still needs to be registered with CyEngine's existing player physics/collision system. This script does not change parcel data, CyEngine runtime code, or project deployment behavior.

Blender 3.6 runtime generation and GLB export must be tested in the user's Blender installation; static Python validation alone is not a Blender runtime test.
