
'use client';

import { useEffect, useRef } from 'react';
import { useWorldStore } from '@/store/useWorldStore';

export function WorldController() {
  const tick = useWorldStore((state) => state.tick);
  const isPaused = useWorldStore((state) => state.isPaused);
  const lastTickRef = useRef<number>(0);

  useEffect(() => {
    let frameId: number;
    let accumulator = 0;
    const FIXED_DT = 0.05; // 与参考项目保持一致
    
    const animate = (time: number) => {
      if (lastTickRef.current !== 0) {
        const deltaTime = (time - lastTickRef.current) / 1000;
        // 限制最大 deltaTime 避免长时间挂起后剧烈跳变
        const clampedDelta = Math.min(deltaTime, 0.25);
        
        accumulator += clampedDelta;

        if (!isPaused) {
          // 固定步长物理更新，确保动力学稳定性
          while (accumulator >= FIXED_DT) {
            tick(FIXED_DT);
            accumulator -= FIXED_DT;
          }
        } else {
          accumulator = 0;
        }
      }
      lastTickRef.current = time;
      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [tick, isPaused]);

  return null;
}
