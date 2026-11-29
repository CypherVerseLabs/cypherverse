
/**
 * =========================================================
 * CYPHERVERSE PARCEL COORDINATES
 * =========================================================
 *
 * WORLD
 *
 * 300 × 300 parcels
 * 16 × 16 Three.js world units per parcel
 * 4,800 × 4,800 total world dimensions
 *
 * DATABASE COORDINATES
 *
 * Valid parcel origins:
 * 0, 16, 32, 48, ... 4784
 *
 * Genesis:
 * Database (2400, 2400)
 *
 * THREE.JS COORDINATES
 *
 * Genesis:
 * Three.js (0, 0, 0)
 *
 * X maps to Three.js X.
 * Database Y maps to Three.js Z.
 *
 * North is negative Three.js Z.
 * South is positive Three.js Z.
 *
 * IMPORTANT:
 * Existing database parcel coordinates are authoritative.
 * Do not multiply parcel database coordinates by 16.
 * They are already expressed in world units.
 * =========================================================
 */

export const PARCEL_SIZE = 16;

export const GRID_SIZE = 300;

export const WORLD_MIN = 0;

export const WORLD_SIZE =
  GRID_SIZE * PARCEL_SIZE;

export const WORLD_MAX =
  WORLD_SIZE - PARCEL_SIZE;

export const CITY_CENTER =
  WORLD_SIZE / 2;

/**
 * Convert a database parcel coordinate into Three.js.
 *
 * Database (2400, 2400) -> Three.js (0, 0, 0)
 *
 * Database Y increases southward, so Three.js Z
 * increases southward as well.
 */
export function parcelToWorldPosition(
  x: number,
  y: number,
  _tileSize: number = PARCEL_SIZE,
  origin: [number, number, number] = [0, 0, 0],
): [number, number, number] {
  return [
    origin[0] + x - CITY_CENTER,
    origin[1],
    origin[2] + y - CITY_CENTER,
  ];
}

/**
 * Convert a Three.js world position into the nearest
 * database parcel origin.
 *
 * The returned coordinates are aligned to the
 * 16-unit parcel grid.
 */
export function worldPositionToDatabaseCoordinates(
  worldX: number,
  worldZ: number,
  _tileSize: number = PARCEL_SIZE,
  origin: [number, number, number] = [0, 0, 0],
): {
  x: number;
  y: number;
} {
  return {
    x:
      Math.round(
        (
          worldX -
          origin[0] +
          CITY_CENTER
        ) / PARCEL_SIZE,
      ) * PARCEL_SIZE,

    y:
      Math.round(
        (
          worldZ -
          origin[2] +
          CITY_CENTER
        ) / PARCEL_SIZE,
      ) * PARCEL_SIZE,
  };
}

/**
 * Convert a landmark offset into Three.js world position.
 *
 * CityLandmarks.ts defines x/y as PARCEL OFFSETS
 * relative to Genesis, not as world-unit distances.
 *
 * One parcel = 16 world units.
 *
 * Landmark X:
 *   Positive = east
 *   Negative = west
 *
 * Landmark Y:
 *   Positive = north
 *   Negative = south
 *
 * Three.js:
 *   Positive X = east
 *   Negative X = west
 *   Negative Z = north
 *   Positive Z = south
 *
 * Therefore:
 *
 *   world X = x * PARCEL_SIZE
 *   world Z = -y * PARCEL_SIZE
 *
 * Genesis (0, 0) remains Three.js (0, 0, 0).
 */
export function landmarkToWorldPosition(
  x: number,
  y: number,
  origin: [number, number, number] = [0, 0, 0],
): [number, number, number] {
  return [
    origin[0] + x * PARCEL_SIZE,
    origin[1],
    origin[2] - y * PARCEL_SIZE,
  ];
}

/**
 * Convert a Three.js world position into database
 * coordinates.
 *
 * The optional origin must match the origin used when
 * converting the position into Three.js coordinates.
 */
export function worldPositionToDatabaseCoordinates(
  worldX: number,
  worldZ: number,
  origin: [number, number, number] = [0, 0, 0],
): {
  x: number;
  y: number;
} {
  return {
    x:
      worldX -
      origin[0] +
      CITY_CENTER,

    y:
      worldZ -
      origin[2] +
      CITY_CENTER,
  };
}
