/** GSAP dentro Remotion: nessun orologio proprio, il tempo lo decide il fotogramma. */
import React from 'react';
import gsap from 'gsap';

/** valore 0→1 con una curva GSAP (es. 'back.out(1.8)', 'elastic.out(1,0.45)', 'power3.inOut') */
export const gp = (t: number, t0: number, dur: number, ease = 'back.out(1.7)') => gsap.parseEase(ease)(Math.max(0, Math.min(1, (t - t0) / dur)));

/** timeline GSAP in pausa, portata al secondo richiesto a ogni fotogramma */
export const useTimeline = <T extends object>(init: T, build: (tl: gsap.core.Timeline, o: T) => void, t: number): T => {
  const ref = React.useMemo(() => {
    const o = {...init};
    const tl = gsap.timeline({paused: true});
    build(tl, o);
    return {o, tl};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  ref.tl.seek(Math.max(0, t), false);
  return {...ref.o};
};
