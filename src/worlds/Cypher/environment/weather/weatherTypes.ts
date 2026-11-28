export type WeatherCondition =
  | "clear"
  | "cloudy"
  | "rain"
  | "storm"
  | "snow"
  | "wind";

export type WorldVector3 = [number, number, number];

export type WeatherState = {
  condition: WeatherCondition;
  /** Normalized intensity, 0..1. */
  intensity: number;
  /** World-space wind vector. */
  wind: WorldVector3;
  /** Normalized cloud coverage, 0..1. */
  cloudiness: number;
  /** Optional ISO timestamp supplied by the authoritative server. */
  updatedAt?: string;
  /** Optional duration in seconds supplied by the authoritative scheduler. */
  durationSeconds?: number;
};

export type WeatherRegion = {
  id: string;
  center: WorldVector3;
  radius: number;
};
