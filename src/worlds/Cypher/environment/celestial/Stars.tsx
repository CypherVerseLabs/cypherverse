
import React, { useMemo } from "react";

import {
  GroupProps,
  useFrame,
} from "@react-three/fiber";

import {
  BufferGeometry,
  Float32BufferAttribute,
} from "three";

import {
  createStarMaterial,
} from "./materials/celestialMaterials";

import {
  useWorldTimeClock,
} from "../clock/WorldTimeContext";

type StarsProps = GroupProps & {
  count?: number;
  radius?: number;
};

export function Stars({
  count = 1800,
  radius = 8500,
  ...props
}: StarsProps) {
  const clockRef = useWorldTimeClock();

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();

      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);

      positions[i * 3] =
        radius * Math.sin(phi) * Math.cos(theta);

      positions[i * 3 + 1] =
        Math.abs(radius * Math.cos(phi));

      positions[i * 3 + 2] =
        radius * Math.sin(phi) * Math.sin(theta);
    }

    const result = new BufferGeometry();

    result.setAttribute(
      "position",
      new Float32BufferAttribute(positions, 3)
    );

    return result;
  }, [count, radius]);

  const material = useMemo(
    () => createStarMaterial(),
    []
  );

  useFrame(() => {
    const cycle = clockRef.current.cycle;

    material.opacity = Math.max(
      0,
      Math.min(
        1,
        (cycle - 0.45) * 5,
        (0.98 - cycle) * 5
      )
    );
  });

  return (
    <group {...props} name="world-stars">
      <points geometry={geometry}>
        <primitive
          object={material}
          attach="material"
        />
      </points>
    </group>
  );
}
