
import React, { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Points,
  PointsMaterial,
  SphereGeometry,
  Vector3,
} from "three";

import {
  createDomeMaterial,
  createGeyserMaterial,
  createWaterMaterial,
} from "./materials";

import type {
  FountainOfLifeProps,
  FountainProximityState,
} from "./types";

export type {
  FountainOfLifeProps,
  FountainProximityState,
} from "./types";

const STONE = "#777f82";
const STONE_DARK = "#303c43";
const GOLD = "#d6b56b";

function makeMistGeometry(count: number) {
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 2 + Math.random() * 8;

    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.random() * 19;
    positions[i * 3 + 2] = Math.sin(angle) * radius;

    phases[i] = Math.random() * Math.PI * 2;
  }

  const geometry = new BufferGeometry();

  geometry.setAttribute(
    "position",
    new BufferAttribute(positions, 3)
  );

  geometry.setAttribute(
    "aPhase",
    new BufferAttribute(phases, 1)
  );

  return geometry;
}

function StoneRing({ radius }: { radius: number }) {
  const blocks = useMemo(() => {
    const items = [];
    const count = 32;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;

      items.push({
        key: i,
        position: [
          Math.cos(angle) * radius,
          0.42,
          Math.sin(angle) * radius,
        ] as [number, number, number],
        rotation: [0, -angle, 0] as [number, number, number],
      });
    }

    return items;
  }, [radius]);

  const stone = useMemo(
    () =>
      new MeshStandardMaterial({
        color: STONE,
        roughness: 0.88,
        metalness: 0.08,
      }),
    []
  );

  useEffect(() => {
    return () => stone.dispose();
  }, [stone]);

  return (
    <group>
      {blocks.map((block) => (
        <mesh
          key={block.key}
          position={block.position}
          rotation={block.rotation}
          material={stone}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1.9, 0.9, 2.8]} />
        </mesh>
      ))}
    </group>
  );
}

export function FountainOfLife({
  activationRadius = 20,
  domeRadius = 34,
  basinRadius = 12,
  onProximityChange,
  ...groupProps
}: FountainOfLifeProps) {
  const root = useRef<Group>(null);
  const dome = useRef<Mesh>(null);
  const geyser = useRef<Mesh>(null);
  const geyserGlow = useRef<Mesh>(null);
  const outerRing = useRef<Mesh>(null);
  const innerRing = useRef<Mesh>(null);
  const mist = useRef<Points>(null);
  const waterSurface = useRef<Mesh>(null);

  const visualTimeRef = useRef(0);

  const { camera } = useThree();

  // Materials
  const domeMaterial = useMemo(
    () => createDomeMaterial(),
    []
  );

  const waterMaterial = useMemo(
    () => createWaterMaterial(),
    []
  );

  const geyserMaterial = useMemo(
    () => createGeyserMaterial(),
    []
  );

  const stoneMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: STONE_DARK,
        roughness: 0.9,
        metalness: 0.12,
      }),
    []
  );

  const trimMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: GOLD,
        roughness: 0.32,
        metalness: 0.78,
        emissive: new Color("#76511a"),
        emissiveIntensity: 0.45,
      }),
    []
  );

  // Protective spherical dome geometry
  const domeGeometry = useMemo(
    () => new SphereGeometry(domeRadius, 64, 48),
    [domeRadius]
  );

  // Mist particles
  const mistGeometry = useMemo(
    () => makeMistGeometry(260),
    []
  );

  const mistMaterial = useMemo(
    () =>
      new PointsMaterial({
        color: "#9ceeff",
        size: 0.28,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        blending: AdditiveBlending,
        sizeAttenuation: true,
      }),
    []
  );

  const localCamera = useMemo(
    () => new Vector3(),
    []
  );

  const worldCenter = useMemo(
    () => new Vector3(),
    []
  );

  const lastCallbackState =
    useRef<FountainProximityState | null>(null);

  // Dispose resources when the fountain is removed.
  useEffect(() => {
    return () => {
      domeMaterial.dispose();
      waterMaterial.dispose();
      geyserMaterial.dispose();
      stoneMaterial.dispose();
      trimMaterial.dispose();
      domeGeometry.dispose();
      mistGeometry.dispose();
      mistMaterial.dispose();
    };
  }, [
    domeMaterial,
    waterMaterial,
    geyserMaterial,
    stoneMaterial,
    trimMaterial,
    domeGeometry,
    mistGeometry,
    mistMaterial,
  ]);

  useFrame((_, delta) => {
    if (!root.current) return;

    root.current.getWorldPosition(worldCenter);
    localCamera.copy(camera.position);

    const distance = localCamera.distanceTo(worldCenter);

    const influence = MathUtils.clamp(
      1 - distance / Math.max(domeRadius, 0.001),
      0,
      1
    );

    const geyserActive = distance <= activationRadius;

    const suggestedTimeScale = MathUtils.lerp(
      1,
      0.15,
      MathUtils.smoothstep(influence, 0, 1)
    );

    // Notify only when proximity changes meaningfully.
    const previous = lastCallbackState.current;

    if (
      !previous ||
      Math.abs(previous.influence - influence) > 0.015 ||
      previous.geyserActive !== geyserActive
    ) {
      const next: FountainProximityState = {
        distance,
        influence,
        geyserActive,
        suggestedTimeScale,
      };

      lastCallbackState.current = next;
      onProximityChange?.(next);
    }

    // Local visual time dilation.
    visualTimeRef.current += delta * suggestedTimeScale;

    const t = visualTimeRef.current;

    // Dome animation
    domeMaterial.uniforms.uTime.value = t;
    domeMaterial.uniforms.uInfluence.value = influence;

    // Water animation
    waterMaterial.uniforms.uTime.value = t * 1.4;
    waterMaterial.uniforms.uIntensity.value =
      0.45 + influence * 0.5;

    // Geyser activation and strength
    const geyserStrength = MathUtils.smoothstep(
      activationRadius - distance,
      0,
      activationRadius
    );

    geyserMaterial.uniforms.uTime.value = t;
    geyserMaterial.uniforms.uStrength.value = geyserStrength;

    if (dome.current) {
      dome.current.visible = true;

      dome.current.scale.setScalar(
        1 + Math.sin(t * 0.7) * 0.003
      );
    }

    if (geyser.current) {
      geyser.current.visible = geyserStrength > 0.01;

      geyser.current.scale.set(
        1 + Math.sin(t * 2.4) * 0.06 * geyserStrength,
        0.65 + geyserStrength * 0.55,
        1 + Math.cos(t * 2.1) * 0.06 * geyserStrength
      );
    }

    if (geyserGlow.current) {
      geyserGlow.current.visible = geyserStrength > 0.01;

      geyserGlow.current.scale.setScalar(
        0.75 + geyserStrength * 0.55
      );
    }

    // Rotating energy rings
    if (outerRing.current) {
      outerRing.current.rotation.y = t * 0.12;
    }

    if (innerRing.current) {
      innerRing.current.rotation.y = -t * 0.2;
    }

    // Water surface
    if (waterSurface.current) {
      waterSurface.current.rotation.z = t * 0.025;
    }

    // Floating mist
    if (mist.current) {
      mist.current.rotation.y = t * 0.035;
      mist.current.position.y =
        Math.sin(t * 0.45) * 0.25;
    }
  });

  return (
    <group
      ref={root}
      {...groupProps}
      name="fountain-of-life"
    >
      {/* Foundation */}
      <mesh
        position={[0, -0.42, 0]}
        material={stoneMaterial}
        receiveShadow
      >
        <cylinderGeometry
          args={[
            basinRadius + 2.2,
            basinRadius + 3.1,
            1.1,
            64,
          ]}
        />
      </mesh>

      {/* Outer gold trim */}
      <mesh
        position={[0, 0.12, 0]}
        material={trimMaterial}
      >
        <torusGeometry
          args={[basinRadius + 0.25, 0.22, 12, 96]}
        />
      </mesh>

      {/* Circular basin wall */}
      <mesh
        position={[0, 0.16, 0]}
        material={stoneMaterial}
      >
        <cylinderGeometry
          args={[
            basinRadius,
            basinRadius + 0.25,
            0.55,
            64,
            1,
            true,
          ]}
        />
      </mesh>

      {/* Individual stone blocks */}
      <StoneRing radius={basinRadius + 1.05} />

      {/* Water basin */}
      <mesh
        ref={waterSurface}
        position={[0, 0.48, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={waterMaterial}
      >
        <circleGeometry
          args={[basinRadius - 0.65, 96]}
        />
      </mesh>

      {/* Inner well */}
      <mesh
        position={[0, 0.55, 0]}
        material={stoneMaterial}
      >
        <torusGeometry args={[2.5, 0.42, 16, 64]} />
      </mesh>

      <mesh
        position={[0, 0.61, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={trimMaterial}
      >
        <ringGeometry args={[2.35, 2.72, 64]} />
      </mesh>

      {/* Transparent protective spherical time dome */}
      <mesh
        ref={dome}
        position={[0, domeRadius * 0.48, 0]}
        geometry={domeGeometry}
        material={domeMaterial}
      />

      {/* Outer rotating energy ring */}
      <mesh
        ref={outerRing}
        position={[0, domeRadius * 0.48, 0]}
        rotation={[Math.PI / 2.7, 0, 0]}
        material={trimMaterial}
      >
        <torusGeometry
          args={[domeRadius * 0.99, 0.055, 8, 160]}
        />
      </mesh>

      {/* Inner rotating energy ring */}
      <mesh
        ref={innerRing}
        position={[0, domeRadius * 0.48, 0]}
        rotation={[Math.PI / 3.2, Math.PI / 2.4, 0]}
        material={trimMaterial}
      >
        <torusGeometry
          args={[domeRadius * 0.96, 0.035, 8, 160]}
        />
      </mesh>

      {/* Central animated water geyser */}
      <mesh
        ref={geyser}
        position={[0, 7.8, 0]}
        material={geyserMaterial}
      >
        <cylinderGeometry
          args={[0.55, 2.2, 15, 48, 1, true]}
        />
      </mesh>

      {/* Geyser base glow */}
      <mesh
        ref={geyserGlow}
        position={[0, 1.1, 0]}
        material={geyserMaterial}
      >
        <sphereGeometry args={[2.2, 32, 24]} />
      </mesh>

      {/* Suspended spray and mist particles */}
      <points
        ref={mist}
        geometry={mistGeometry}
        material={mistMaterial}
        position={[0, 1.5, 0]}
      />

      {/* Fountain lighting */}
      <pointLight
        position={[0, 3.5, 0]}
        color="#50dfff"
        intensity={1.8}
        distance={domeRadius * 1.2}
        decay={2}
      />

      <pointLight
        position={[0, 0.8, 0]}
        color="#d8faff"
        intensity={2.2}
        distance={18}
        decay={2}
      />
    </group>
  );
}
