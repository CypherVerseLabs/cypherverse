export const WORLD_TIME_STEPS = 9;

export type WorldTimeState = {
  /** Integer step in the repeating 1..9 cycle. */
  step: number;
  /** Fractional progress from this step to the next, in [0, 1). */
  progress: number;
  /** Normalized cycle position in [0, 1). */
  cycle: number;
};

export function normalizeWorldStep(step: number): number {
  const normalized = ((Math.floor(step) - 1) % WORLD_TIME_STEPS + WORLD_TIME_STEPS) % WORLD_TIME_STEPS;
  return normalized + 1;
}

export function getWorldTimeState(totalSteps: number): WorldTimeState {
  const safe = Math.max(0, totalSteps);
  const wholeSteps = Math.floor(safe);
  const progress = safe - wholeSteps;

  return {
    step: normalizeWorldStep(wholeSteps + 1),
    progress,
    cycle: ((wholeSteps % WORLD_TIME_STEPS) + progress) / WORLD_TIME_STEPS,
  };
}
