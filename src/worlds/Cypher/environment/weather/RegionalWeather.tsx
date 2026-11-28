import React from "react";
import { CloudFormation } from "../clouds/CloudFormation";
import { LocalizedRain } from "./LocalizedRain";
import { WeatherRegion, WeatherState } from "./weatherTypes";

type RegionalWeatherProps = {
  region: WeatherRegion;
  weather: WeatherState;
};

/**
 * Visual adapter for one region. The parent supplies authoritative weather state.
 * It intentionally does not invent or randomly schedule weather on each client.
 */
export function RegionalWeather({ region, weather }: RegionalWeatherProps) {
  const cloudScale = 0.65 + weather.cloudiness * 1.2;
  const cloudCount = weather.cloudiness > 0.05 ? 1 : 0;
  const shouldRain = weather.condition === "rain" || weather.condition === "storm";
  const rainIntensity = shouldRain
    ? Math.max(0.05, weather.intensity) * (weather.condition === "storm" ? 1.35 : 1)
    : 0;

  return (
    <group name={`regional-weather-${region.id}`}>
      {Array.from({ length: cloudCount }, (_, index) => (
        <CloudFormation
          key={index}
          position={[
            region.center[0] + (index - 0.5) * region.radius * 0.35,
            260,
            region.center[2],
          ]}
          scale={cloudScale}
          opacity={0.35 + weather.cloudiness * 0.5}
        />
      ))}
      {shouldRain && (
        <LocalizedRain
          center={[region.center[0], region.center[1] + 120, region.center[2]]}
          radius={region.radius * 0.7}
          intensity={rainIntensity}
          count={Math.round(1200 + 3800 * rainIntensity)}
          fallSpeed={18 + 20 * rainIntensity}
        />
      )}
    </group>
  );
}
