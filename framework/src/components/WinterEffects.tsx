import { useEffect } from 'react';
import { initGarland, initSnow } from '../winter';

export function WinterEffects() {
  useEffect(() => {
    const stopSnow = initSnow();
    const stopGarland = initGarland();

    return () => {
      stopSnow();
      stopGarland();
    };
  }, []);

  return (
    <>
      <canvas id="snow-canvas" className="snow-canvas" aria-hidden="true" />
      <div id="garland" className="garland" aria-hidden="true" />
      <canvas id="repair-cat" className="repair-cat" width={16} height={16} aria-hidden="true" />
    </>
  );
}
