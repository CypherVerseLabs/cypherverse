import {
  AdditiveBlending,
  Color,
  DoubleSide,
  MeshBasicMaterial,
  PointsMaterial,
} from "three";

export function createSunMaterial() {
  return new MeshBasicMaterial({
    color: new Color("#fff1c2"),
    toneMapped: false,
  });
}

export function createMoonMaterial() {
  return new MeshBasicMaterial({
    color: new Color("#dce8ff"),
    toneMapped: false,
  });
}

export function createStarMaterial(size = 1.4) {
  return new PointsMaterial({
    color: new Color("#ffffff"),
    size,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: AdditiveBlending,
    sizeAttenuation: true,
  });
}

export { DoubleSide };
