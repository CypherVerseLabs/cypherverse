
import React from "react";

/**
 * NightSky
 *
 * The sky background is owned by the sky environment,
 * not by this component.
 *
 * This component intentionally does not write to
 * scene.background, preventing conflicts with a
 * procedural sky dome or another background renderer.
 *
 * Day/night presentation will be driven by the shared
 * WorldTimeContext when the sky material is integrated.
 */

export function NightSky() {
  return null;
}
