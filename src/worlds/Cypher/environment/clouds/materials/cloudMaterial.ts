import { Color, MeshStandardMaterial } from "three";
import type { ColorRepresentation } from "three";

export function createCloudMaterial(color: ColorRepresentation = "#ffffff", opacity = 0.82) {
  return new MeshStandardMaterial({
    color: new Color(color as ColorRepresentation),
    transparent: true,
    opacity,
    roughness: 1,
    metalness: 0,
    depthWrite: false,
  });
}
