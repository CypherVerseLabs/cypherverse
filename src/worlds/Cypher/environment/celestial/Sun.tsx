
import React, { useMemo } from "react";

import {
  GroupProps,
  useFrame,
} from "@react-three/fiber";

import { Group } from "three";

import {
  createSunMaterial,
} from "./materials/celestialMaterials";

import {
  useWorldTimeClock,
} from "../clock/WorldTimeContext";

type SunProps = GroupProps & {
  orbitRadius?: number;
  size?: number;
  phaseOffset?: number;
};

export function Sun({
  orbitRadius = 7000,
  size = 180,
  phaseOffset = 0,
  ...props
}: SunProps) {
  const group = React.useRef<Group>(null);

  const material = useMemo(
    () => createSunMaterial(),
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
      name="world-sun"
    >
      <mesh>
        <sphereGeometry args={[size, 32, 24]} />

        <primitive
          object={material}
          attach="material"
        />
      </mesh>

      <pointLight
        intensity={1.2}
        distance={orbitRadius * 2}
        color="#fff0cf"
      />
    </group>
  );
}
