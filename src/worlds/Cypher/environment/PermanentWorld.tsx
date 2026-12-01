
import { Suspense } from "react";
import { Model, Collidable, useModel } from "cyengine";

const PLAYER_COLLIDERS_SRC =
  "/CypherVerse-World-Generator-Blender-3.6/exports/shared/world_player_colliders.glb";

/**
 * Loads the permanent world's exported player collision geometry.
 *
 * Keep the original GLB transforms. The collider scene must match
 * the visual world's exported world-space coordinates.
 */
function WorldPlayerColliders() {
  const { scene } = useModel(PLAYER_COLLIDERS_SRC);

  return (
    <Collidable
      triLimit={60000}
      enabled={true}
      hideCollisionMeshes={true}
    >
      <primitive object={scene} />
    </Collidable>
  );
}

/**
 * CypherVerse's permanent environment.
 *
 * Visual GLBs are independent of parcel ownership and published Projects.
 * Collision geometry is loaded separately through CyEngine physics.
 *
 * Do not center or normalize these world-space assets.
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

      {/* PERMANENT WORLD PLAYER COLLISION */}
      <Suspense fallback={null}>
        <WorldPlayerColliders />
      </Suspense>
    </group>
  );
}
