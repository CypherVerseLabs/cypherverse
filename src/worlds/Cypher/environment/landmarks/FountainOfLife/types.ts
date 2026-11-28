import type { GroupProps } from "@react-three/fiber";

export type FountainProximityState = {
  /** Camera distance from the fountain center, in Three.js world units. */
  distance: number;
  /** 0 = outside influence, 1 = at the fountain center. */
  influence: number;
  /** True when distance <= activationRadius. */
  geyserActive: boolean;
  /** Suggested player-local time multiplier. 1 = normal, lower = slower. */
  suggestedTimeScale: number;
};

export type FountainOfLifeProps = GroupProps & {
  /** Geyser activation distance in Three.js world units. */
  activationRadius?: number;
  /** Radius of the transparent energy sphere. */
  domeRadius?: number;
  /** Outer radius of the stone basin. */
  basinRadius?: number;
  /** Optional callback for connecting to a verified player-local time system. */
  onProximityChange?: (state: FountainProximityState) => void;
};
