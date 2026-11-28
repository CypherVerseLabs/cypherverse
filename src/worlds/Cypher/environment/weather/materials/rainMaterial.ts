import { Color, PointsMaterial } from "three";
import type { ColorRepresentation } from "three";

export function createRainMaterial(color: ColorRepresentation = "#d9edff", size = 0.12) {
  return new PointsMaterial({
    color: new Color(color as ColorRepresentation),
    size,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
    sizeAttenuation: true,
  });
}
