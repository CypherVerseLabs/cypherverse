import React, { useMemo } from "react";
import { GroupProps } from "@react-three/fiber";
import { createCloudMaterial } from "./materials/cloudMaterial";
import type { ColorRepresentation } from "three";

type CloudFormationProps = GroupProps & {
  scale?: number;
  color?: ColorRepresentation;
  opacity?: number;
};

/**
 * Lightweight procedural cloud cluster. Place it in world coordinates.
 * For large authored cloud banks, replace the cluster geometry with instanced
 * meshes or a custom shader material without changing the public component API.
 */
export function CloudFormation({
  scale = 1,
  color = "#ffffff",
  opacity = 0.82,
  ...props
}: CloudFormationProps) {
  const material = useMemo(() => createCloudMaterial(color, opacity), [color, opacity]);
  const lobes = [
    { p: [-38, 0, 0] as [number, number, number], s: [52, 24, 34] as [number, number, number] },
    { p: [0, 10, 0] as [number, number, number], s: [66, 31, 43] as [number, number, number] },
    { p: [44, 0, 4] as [number, number, number], s: [48, 23, 32] as [number, number, number] },
    { p: [5, -7, 22] as [number, number, number], s: [58, 19, 34] as [number, number, number] },
  ];

  return (
    <group {...props} scale={scale} name="world-cloud-formation">
      {lobes.map((lobe, index) => (
        <mesh key={index} position={lobe.p} scale={lobe.s}>
          <sphereGeometry args={[1, 20, 14]} />
          <primitive object={material} attach="material" />
        </mesh>
      ))}
    </group>
  );
}
