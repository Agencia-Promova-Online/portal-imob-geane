import { useEffect, useMemo, useState } from 'react';

interface UseCountUpOptions {
  duration?: number;
  start?: number;
  enabled?: boolean;
}

export function useCountUp(
  target: number,
  { duration = 1600, start = 0, enabled = true }: UseCountUpOptions = {}
) {
  const safeTarget = useMemo(() => Math.max(0, target), [target]);
  const [value, setValue] = useState(start);

  useEffect(() => {
    if (!enabled) {
      setValue(safeTarget);
      return;
    }

    let frameId = 0;
    let startTime = 0;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;

      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = Math.round(start + (safeTarget - start) * eased);

      setValue(nextValue);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      }
    };

    frameId = window.requestAnimationFrame(step);

    return () => window.cancelAnimationFrame(frameId);
  }, [duration, enabled, safeTarget, start]);

  return value;
}
