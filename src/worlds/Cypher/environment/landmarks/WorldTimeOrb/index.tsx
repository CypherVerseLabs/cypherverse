import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { GroupProps } from "@react-three/fiber";
import {
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
  TorusGeometry,
  Vector3,
} from "three";

import { useWorldTime } from "../../clock/WorldTimeContext";

export type WorldTimeOrbProps = GroupProps & {
  /** Radius of the central time sphere. */
  size?: number;
  /** Radius of the orbiting time markers. */
  orbitRadius?: number;
  /** Height of the monument above its placement point. */
  floatHeight?: number;
};

const CYAN = new Color("#55dfff");
const GOLD = new Color("#e9bd69");
const DARK = new Color("#102b42");

/**
 * A standalone floating monument driven by the existing WorldTimeProvider.
 *
 * This component does not create or advance a separate clock.
 * Mount it inside the existing StandardReality / R3F Canvas.
 */
export function WorldTimeOrb({
  size = 3.2,
  orbitRadius = 5.2,
  floatHeight = 8,
  ...groupProps
}: WorldTimeOrbProps) {
  const root = useRef<Group>(null);
  const core = useRef<Mesh>(null);
  const innerCore = useRef<Mesh>(null);
  const ringA = useRef<Mesh>(null);
  const ringB = useRef<Mesh>(null);
  const ringC = useRef<Mesh>(null);

  const { step, progress, cycle, paused } = useWorldTime();

  const coreMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#b9f5ff",
        emissive: CYAN.clone(),
        emissiveIntensity: 2.1,
        metalness: 0.35,
        roughness: 0.16,
      }),
    []
  );

  const innerMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#ffffff",
        emissive: "#55dfff",
        emissiveIntensity: 3.2,
        metalness: 0.1,
        roughness: 0.08,
      }),
    []
  );

  const markerMaterials = useMemo(
    () =>
      Array.from({ length: 9 }, (_, index) =>
        new MeshStandardMaterial({
          color: index === 0 ? GOLD : "#47758b",
          emissive: index === 0 ? GOLD : "#12364a",
          emissiveIntensity: index === 0 ? 1.8 : 0.25,
          metalness: 0.55,
          roughness: 0.25,
        })
      ),
    []
  );

  const markerPositions = useMemo(
    () =>
      Array.from({ length: 9 }, (_, index) => {
        const angle = (index / 9) * Math.PI * 2 - Math.PI / 2;
        return new Vector3(
          Math.cos(angle) * orbitRadius,
          Math.sin(angle) * orbitRadius * 0.34,
          Math.sin(angle) * orbitRadius * 0.72
        );
      }),
    [orbitRadius]
  );

  const ringGeometryA = useMemo(
    () => new TorusGeometry(size * 1.55, 0.055, 12, 128),
    [size]
  );
  const ringGeometryB = useMemo(
    () => new TorusGeometry(size * 1.82, 0.035, 10, 128),
    [size]
  );
  const ringGeometryC = useMemo(
    () => new TorusGeometry(size * 2.08, 0.025, 8, 128),
    [size]
  );

  const ringMaterialA = useMemo(
    () =>
      new MeshStandardMaterial({
        color: CYAN,
        emissive: CYAN,
        emissiveIntensity: 1.6,
        metalness: 0.75,
        roughness: 0.22,
      }),
    []
  );
  const ringMaterialB = useMemo(
    () =>
      new MeshStandardMaterial({
        color: GOLD,
        emissive: GOLD,
        emissiveIntensity: 1.1,
        metalness: 0.8,
        roughness: 0.2,
      }),
    []
  );
  const ringMaterialC = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#8b75ff",
        emissive: "#5544bb",
        emissiveIntensity: 1.25,
        metalness: 0.65,
        roughness: 0.25,
      }),
    []
  );

  useEffect(() => {
    return () => {
      coreMaterial.dispose();
      innerMaterial.dispose();
      markerMaterials.forEach((material) => material.dispose());
      ringGeometryA.dispose();
      ringGeometryB.dispose();
      ringGeometryC.dispose();
      ringMaterialA.dispose();
      ringMaterialB.dispose();
      ringMaterialC.dispose();
    };
  }, [
    coreMaterial,
    innerMaterial,
    markerMaterials,
    ringGeometryA,
    ringGeometryB,
    ringGeometryC,
    ringMaterialA,
    ringMaterialB,
    ringMaterialC,
  ]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const activeIndex = step - 1;

    if (root.current) {
      root.current.position.y =
        floatHeight + Math.sin(t * 0.7) * 0.22;
      root.current.rotation.y += delta * (paused ? 0.025 : 0.07);
    }

    if (core.current) {
      const pulse = 1 + Math.sin(t * 1.7) * 0.035;
      core.current.scale.setScalar(pulse);
      coreMaterial.emissiveIntensity =
        1.8 + progress * 0.9 + Math.sin(t * 2.2) * 0.18;
      coreMaterial.emissive.lerpColors(
        DARK,
        CYAN,
        0.55 + 0.45 * Math.sin(cycle * Math.PI * 2) ** 2
      );
    }

    if (innerCore.current) {
      innerCore.current.rotation.y = -t * 0.35;
      innerCore.current.rotation.x = t * 0.22;
    }

    if (ringA.current) ringA.current.rotation.set(t * 0.12, t * 0.2, 0.25);
    if (ringB.current) ringB.current.rotation.set(1.05, -t * 0.16, t * 0.11);
    if (ringC.current) ringC.current.rotation.set(-0.72, t * 0.1, -t * 0.14);

    markerMaterials.forEach((material, index) => {
      const isActive = index === activeIndex;
      const isPassed = index < activeIndex;
      material.emissiveIntensity = isActive
        ? 2.2 + progress * 1.4
        : isPassed
          ? 0.75
          : 0.2;
      material.emissive.copy(isActive ? GOLD : isPassed ? CYAN : DARK);
      material.color.copy(isActive ? GOLD : isPassed ? CYAN : new Color("#47758b"));
    });
  });

  return (
    <group {...groupProps} name="cypherverse-world-time-orb">
      <group
        ref={root}
        position={[0, floatHeight, 0]}
        name="world-time-orb-floating-assembly"
      >
      {/* Central luminous time sphere */}
      <mesh ref={core} material={coreMaterial}>
        <icosahedronGeometry args={[size, 5]} />
      </mesh>

      <mesh ref={innerCore} material={innerMaterial} scale={0.42}>
        <icosahedronGeometry args={[size, 3]} />
      </mesh>

      {/* Three orbit rings: the visual 3-6-9 motif */}
      <mesh
        ref={ringA}
        geometry={ringGeometryA}
        material={ringMaterialA}
      />
      <mesh
        ref={ringB}
        geometry={ringGeometryB}
        material={ringMaterialB}
      />
      <mesh
        ref={ringC}
        geometry={ringGeometryC}
        material={ringMaterialC}
      />

      {/* Nine markers around the orb represent steps 1 through 9 */}
      {markerPositions.map((position, index) => (
        <mesh
          key={index}
          position={position}
          material={markerMaterials[index]}
        >
          <sphereGeometry args={[index === step - 1 ? 0.3 : 0.19, 20, 16]} />
        </mesh>
      ))}

      <pointLight
        color="#55dfff"
        intensity={3.5}
        distance={size * 12}
        decay={2}
      />
      <pointLight
        color="#e9bd69"
        intensity={1.2}
        distance={size * 7}
        decay={2}
      />
      </group>
    </group>
  );
}
