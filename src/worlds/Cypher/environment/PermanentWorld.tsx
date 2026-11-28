import { Suspense } from "react";
import { Model } from "cyengine";

/**
 * CypherVerse's permanent environment.
 *
 * These GLBs are served from /public and are loaded independently of
 * parcel ownership and published Project scenes. Keep the exported
 * transforms: do not center or normalize these world-space assets.
 *
 * world_ocean.glb is intentionally not loaded yet because the supplied
 * export inventory reports that file as 0 bytes.
 *
 * world_player_colliders.glb is intentionally not rendered here. It is a
 * physics asset and must be connected through CyEngine's verified collider
 * API rather than displayed as ordinary scene geometry.
 */
export default function PermanentWorld() {
  return (
    <group name="CypherVersePermanentWorld">
      <Suspense fallback={null}>
        <Model
          src="/CypherVerse-World-Generator-Blender-3.6/exports/shared/world_underwater_shelf.glb"
          center={false}
          normalize={false}
        />
      </Suspense>

      <Suspense fallback={null}>
        <Model
          src="/CypherVerse-World-Generator-Blender-3.6/exports/shared/world_terrain.glb"
          center={false}
          normalize={false}
        />
      </Suspense>

      <Suspense fallback={null}>
        <Model
          src="/CypherVerse-World-Generator-Blender-3.6/exports/shared/world_hydrology.glb"
          center={false}
          normalize={false}
        />
      </Suspense>

      <Suspense fallback={null}>
        <Model
          src="/CypherVerse-World-Generator-Blender-3.6/exports/shared/world_vegetation.glb"
          center={false}
          normalize={false}
        />
      </Suspense>

      <Suspense fallback={null}>
        <Model
          src="/CypherVerse-World-Generator-Blender-3.6/exports/genesis/genesis_architecture.glb"
          center={false}
          normalize={false}
        />
      </Suspense>

      <Suspense fallback={null}>
        <Model
          src="/CypherVerse-World-Generator-Blender-3.6/exports/social_district/social_architecture.glb"
          center={false}
          normalize={false}
        />
      </Suspense>

      <Suspense fallback={null}>
        <Model
          src="/CypherVerse-World-Generator-Blender-3.6/exports/infrastructure/unity_boulevard.glb"
          center={false}
          normalize={false}
        />
      </Suspense>
    </group>
  );
}
