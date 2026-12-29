import { useEffect, useRef } from "react";

/* The panel behind the hero window, inked like the impact lines of a manga
   frame: tapered strokes that start at the panel's outer edge and all point at
   the middle of the window, uneven in weight and spacing the way a pen makes
   them. The window covers the middle, so what shows is their thick ends along
   its left and bottom edges.

   Texture, not content: hidden from assistive tech, still, and redrawn only
   when its box changes size. The unevenness is seeded, so it is the same
   drawing on every load. */
const INK = "#b9b9b9";

export default function Dither({ style }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const ctx = canvas.getContext("2d");
      ctx.scale(dpr, dpr);
      ctx.fillStyle = INK;
      // Aim at the middle of the part of the panel that is on screen.
      const cx = Math.min(w, 760) * 0.5;
      const cy = h * 0.46;
      const reach = 900; // past the visible edge of the panel; the canvas clips the rest
      let seed = 7;
      const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
      for (let a = 0; a < Math.PI * 2; ) {
        a += 0.002 + rand() * 0.007; // uneven gaps, some lines nearly touching
        const width = 0.002 + rand() * rand() * 0.011; // mostly fine, a few heavy
        const tip = 0.08 + rand() * 0.34; // how far in the stroke runs before its point
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a - width) * reach, cy + Math.sin(a - width) * reach);
        ctx.lineTo(cx + Math.cos(a + width) * reach, cy + Math.sin(a + width) * reach);
        ctx.lineTo(cx + Math.cos(a) * reach * tip, cy + Math.sin(a) * reach * tip);
        ctx.fill();
        a += width;
      }
    };
    draw();
    const watch = new ResizeObserver(draw);
    watch.observe(canvas);
    return () => watch.disconnect();
  }, []);

  return <canvas className="dither" style={style} ref={ref} aria-hidden="true" />;
}
