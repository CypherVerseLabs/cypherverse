import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  Points,
  Vector3,
} from "three";
import type { ColorRepresentation } from "three";
import { createRainMaterial } from "./materials/rainMaterial";

type LocalizedRainProps = {
  center?: [number, number, number];
  count?: number;
  radius?: number;
  height?: number;
  fallSpeed?: number;
  intensity?: number;
  color?: ColorRepresentation;
  size?: number;
};

/**
 * Rain volume bounded around an explicit world-space center.
 * Pass a player-relative center only after wiring a verified player-position source.
 */
export function LocalizedRain({
  center = [0, 0, 0],
  count = 2500,
  radius = 180,
  height = 220,
  fallSpeed = 18,
  intensity = 1,
  color = "#d9edff",
  size = 0.12,
}: LocalizedRainProps) {
  const pointsRef = useRef<Points>(null);
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() * 2 - 1) * radius;
      positions[i * 3 + 1] = Math.random() * height;
      positions[i * 3 + 2] = (Math.random() * 2 - 1) * radius;
    }
    const value = new BufferGeometry();
    value.setAttribute("position", new BufferAttribute(positions, 3));
    return value;
  }, [count, radius, height]);

  const material = useMemo(() => createRainMaterial(color, size), [color, size]);

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  useFrame((_, delta) => {
    const attribute = geometry.getAttribute("position") as BufferAttribute;
    const values = attribute.array as Float32Array;
    const speed = Math.max(0, fallSpeed) * Math.max(0, intensity);
    for (let i = 1; i < values.length; i += 3) {
      values[i] -= speed * delta;
      if (values[i] < 0) values[i] += height;
    }
    attribute.needsUpdate = true;
    if (pointsRef.current) {
      pointsRef.current.position.set(center[0], center[1], center[2]);
    }
  });

  return (
    <points
      ref={pointsRef}
      geometry={geometry}
      material={material}
      position={new Vector3(...center)}
      frustumCulled={false}
    />
  );
}
