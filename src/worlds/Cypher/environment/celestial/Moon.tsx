
import React, { useMemo } from "react";

import {
  GroupProps,
  useFrame,
} from "@react-three/fiber";

import { Group } from "three";

import {
  createMoonMaterial,
} from "./materials/celestialMaterials";

import {
  useWorldTimeClock,
} from "../clock/WorldTimeContext";

type MoonProps = GroupProps & {
  orbitRadius?: number;
  size?: number;
  phaseOffset?: number;
};

export function Moon({
  orbitRadius = 6800,
  size = 135,
  phaseOffset = Math.PI,
  ...props
}: MoonProps) {
  const group = React.useRef<Group>(null);

  const material = useMemo(
    () => createMoonMaterial(),
    []
  );

  const clockRef = useWorldTimeClock();

  useFrame(() => {
    if (!group.current) return;

    const cycle = clockRef.current.cycle;

    const angle =
      cycle * Math.PI * 2 + phaseOffset;

    group.current.position.set(
      Math.cos(angle) * orbitRadius,
      Math.sin(angle) * orbitRadius,
      0
    );

    group.current.visible =
      group.current.position.y > -orbitRadius * 0.15;
  });

  return (
    <group
      ref={group}
      {...props}
      name="world-moon"
    >
      <mesh>
        <sphereGeometry args={[size, 32, 24]} />

        <primitive
          object={material}
          attach="material"
        />
      </mesh>
    </group>
  );
}
