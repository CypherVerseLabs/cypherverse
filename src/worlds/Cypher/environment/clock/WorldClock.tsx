import { useWorldTime } from "./WorldTimeContext";

/**
 * Hook-friendly clock controller/readout.
 * Use `useWorldTime()` in UI code to display step/progress and control pause/setStep.
 * This component exists as a named mount point in the 3D scene and renders no geometry.
 */
export function WorldClock() {
  useWorldTime();
  return null;
}
