# CypherVerse World Generator — Blender 3.6 LTS

**Target runtime: Blender 3.6.x only.** The script checks `bpy.app.version` and stops
with a clear error if it is run in another major/minor version.

## Run in Blender 3.6

From a terminal in this package folder:

```bash
blender --background --python blender/cypherverse_world_generator.py
```

Or open `blender/cypherverse_world_generator.py` in Blender 3.6's Scripting
workspace and choose **Run Script**.

The Blender 3.6 glTF exporter must be enabled:
**Edit → Preferences → Add-ons → Import-Export: glTF 2.0 format**.
The script attempts to enable `io_scene_gltf2` automatically and reports a clear
error if the exporter is unavailable.

## Outputs

The script writes to `exports/`:

- `cypherverse_genesis_social.blend`
- `cypherverse_genesis_social.glb`

It also sets the render output path to
`exports/cypherverse_genesis_social_preview.png`. The PNG is not rendered
automatically; open the saved `.blend` and press F12 to render.

## Blender 3.6 compatibility changes

- Uses `BLENDER_EEVEE`, the engine identifier in Blender 3.6.
- Uses Filmic rather than assuming the newer AgX view transform.
- Handles the Principled BSDF emission socket names used across versions.
- Enables and verifies Blender 3.6's `io_scene_gltf2` exporter before export.
- Checks the runtime version and fails fast outside Blender 3.6.x.
- Clears scene collections so repeated runs do not leave stale generated objects.

## Coordinate contract

- Database parcel coordinates are already world units; do not multiply by 16.
- Genesis database `(2400, 2400)` maps to Blender `(0, 0, 0)`.
- Landmark coordinates are parcel offsets from Genesis: X*16, Z=-Y*16.
- Social District center `(3900, 2400)` maps to Blender `(1500, 0, 0)`.

## Scope and production status

This remains an **editable procedural blockout**, not a production world.
It uses placeholder building/tree geometry. District footprint, boulevard endpoints,
and object placements still need to be verified against the exact current
CypherVerse source files. It does not yet import AI-generated assets or reproduce
all source roads, parcel polygons, or all 45 landmark identities.

## Test status

The source was syntax-compiled and checked for the Blender 3.6-specific API
settings in the packaging environment. **A Blender executable is not installed
in that environment, so the script has not been run inside Blender 3.6 here.**
No `.blend`, `.glb`, or render is represented as tested or production-ready.
Run the command above on the user's Blender 3.6 installation and share the
complete console output if any error occurs.
