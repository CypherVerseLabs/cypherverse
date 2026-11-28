
import React, {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";

import {
  useFrame,
  useThree,
} from "@react-three/fiber";

import {
  getWorldTimeState,
  WorldTimeState,
} from "./worldTime";

type WorldTimeContextValue = WorldTimeState & {
  clockRef: MutableRefObject<WorldTimeState>;
  setStep: (step: number) => void;
  paused: boolean;
  setPaused: (paused: boolean) => void;
};

const WorldTimeContext =
  createContext<WorldTimeContextValue | null>(null);

type WorldTimeProviderProps = PropsWithChildren<{
  initialStep?: number;
  /** Real seconds required to advance one numbered step. */
  secondsPerStep?: number;
  paused?: boolean;
}>;

const SNAPSHOT_INTERVAL = 0.25;
const ENVIRONMENT_FPS = 30;

export function WorldTimeProvider({
  children,
  initialStep = 1,
  secondsPerStep = 60,
  paused: initiallyPaused = false,
}: WorldTimeProviderProps) {
  const initialTotalSteps = Math.max(0, initialStep - 1);

  const totalStepsRef = useRef(initialTotalSteps);

  const clockRef = useRef<WorldTimeState>(
    getWorldTimeState(initialTotalSteps)
  );

  const snapshotElapsedRef = useRef(0);

  const [snapshot, setSnapshot] = useState<WorldTimeState>(
    () => getWorldTimeState(initialTotalSteps)
  );

  const [paused, setPaused] = useState(initiallyPaused);

  const { invalidate } = useThree();

  /**
   * =====================================================
   * SHARED ENVIRONMENT FRAME SCHEDULER
   * =====================================================
   *
   * Demand rendering does not continuously request frames.
   * This single scheduler requests approximately 30 FPS
   * while the WorldTimeProvider is mounted.
   */

  useEffect(() => {
    invalidate();

    const interval = setInterval(
      invalidate,
      1000 / ENVIRONMENT_FPS
    );

    return () => {
      clearInterval(interval);
    };
  }, [invalidate]);

  /**
   * =====================================================
   * LIVE CLOCK
   * =====================================================
   *
   * Update the mutable clock every rendered frame.
   * Do not call React state setters every frame.
   */

  useFrame((_, delta) => {
    if (!paused && secondsPerStep > 0) {
      totalStepsRef.current += delta / secondsPerStep;
    }

    const nextState = getWorldTimeState(
      totalStepsRef.current
    );

    clockRef.current = nextState;

    /**
     * React consumers only need periodic snapshots.
     * The live clock remains available through clockRef.
     */

    snapshotElapsedRef.current += delta;

    if (snapshotElapsedRef.current >= SNAPSHOT_INTERVAL) {
      snapshotElapsedRef.current = 0;
      setSnapshot(nextState);
    }
  });

  /**
   * =====================================================
   * SET WORLD STEP
   * =====================================================
   *
   * Set both the live clock and React snapshot immediately.
   */

  const setStep = (step: number) => {
    const totalSteps = Math.max(
      0,
      Math.floor(step) - 1
    );

    totalStepsRef.current = totalSteps;

    const nextState = getWorldTimeState(totalSteps);

    clockRef.current = nextState;
    snapshotElapsedRef.current = 0;

    setSnapshot(nextState);

    invalidate();
  };

  const value = useMemo<WorldTimeContextValue>(
    () => ({
      ...snapshot,
      clockRef,
      paused,
      setStep,
      setPaused,
    }),
    [snapshot, paused]
  );

  return (
    <WorldTimeContext.Provider value={value}>
      {children}
    </WorldTimeContext.Provider>
  );
}

/**
 * =========================================================
 * REACT SNAPSHOT HOOK
 * =========================================================
 *
 * Use for components that need periodic React state.
 */

export function useWorldTime(): WorldTimeContextValue {
  const value = useContext(WorldTimeContext);

  if (!value) {
    throw new Error(
      "useWorldTime must be used inside WorldTimeProvider."
    );
  }

  return value;
}

/**
 * =========================================================
 * LIVE CLOCK HOOK
 * =========================================================
 *
 * Use inside useFrame-driven components such as Sun and Moon.
 */

export function useWorldTimeClock(): MutableRefObject<WorldTimeState> {
  const value = useContext(WorldTimeContext);

  if (!value) {
    throw new Error(
      "useWorldTimeClock must be used inside WorldTimeProvider."
    );
  }

  return value.clockRef;
}
