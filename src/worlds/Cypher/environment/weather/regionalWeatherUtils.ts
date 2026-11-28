import { WeatherCondition, WeatherState, WeatherRegion } from "./weatherTypes";

export const DEFAULT_WEATHER_STATE: WeatherState = {
  condition: "clear",
  intensity: 0,
  wind: [0, 0, 0],
  cloudiness: 0.12,
};

/** Data validation only; scheduling and persistence belong to the server. */
export function normalizeWeatherState(input: Partial<WeatherState>): WeatherState {
  const clamp01 = (value: number | undefined, fallback: number) =>
    Math.max(0, Math.min(1, Number.isFinite(value) ? value as number : fallback));

  const allowed: WeatherCondition[] = ["clear", "cloudy", "rain", "storm", "snow", "wind"];
  const condition = allowed.includes(input.condition as WeatherCondition)
    ? input.condition as WeatherCondition
    : DEFAULT_WEATHER_STATE.condition;

  return {
    condition,
    intensity: clamp01(input.intensity, DEFAULT_WEATHER_STATE.intensity),
    cloudiness: clamp01(input.cloudiness, DEFAULT_WEATHER_STATE.cloudiness),
    wind: input.wind ?? DEFAULT_WEATHER_STATE.wind,
    updatedAt: input.updatedAt,
    durationSeconds: input.durationSeconds,
  };
}

export function isPositionInsideRegion(
  position: [number, number, number],
  region: WeatherRegion
): boolean {
  const dx = position[0] - region.center[0];
  const dz = position[2] - region.center[2];
  return dx * dx + dz * dz <= region.radius * region.radius;
}
