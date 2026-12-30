// Source-space brush centre and pressure radius. Only the mask receives paint.
export type Point = [number, number, number];
type Context = CanvasRenderingContext2D;
const clamp = (v: number) => Math.max(0, Math.min(1, v));

// Store the first time the wet brush touches each sample. Rewinding therefore
// uses exactly the same grain, pressure, and coverage as painting forwards.
export function wash(width: number, height: number, step: number) {
  const canvas = document.createElement("canvas");
  const w = (canvas.width = Math.ceil(width / step));
  const h = (canvas.height = Math.ceil(height / step));
  const mask = canvas.getContext("2d")!;
  const image = mask.createImageData(w, h);
  const time = new Float32Array(w * h).fill(2);
  const grain = new Float32Array(w * h);
  let seed = 179;
  for (let i = 0; i < grain.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    grain[i] = seed / 4294967296;
  }

  function stroke(begin: number, end: number, ...path: Point[]) {
    let length = 0;
    const distances = path.slice(1).map(([x, y], i) => {
      const distance = Math.hypot(x - path[i][0], y - path[i][1]);
      length += distance;
      return distance;
    });
    let travelled = 0;
    for (let i = 0; i < distances.length; i++) {
      const [x, y, r] = path[i],
        [x1, y1, r1] = path[i + 1];
      const d = distances[i];
      if (!d) continue;
      const dx = (x1 - x) / d,
        dy = (y1 - y) / d;
      // Continuous bristle marks parallel to the hand movement.
      const samples = Math.ceil(d / Math.max(step, Math.min(r, r1) * 0.28));
      for (let j = 0; j <= samples; j++) {
        const t = j / samples,
          progress = (travelled + t * d) / length;
        const at = begin + (end - begin) * progress;
        const cx = (x + (x1 - x) * t) / step,
          cy = (y + (y1 - y) * t) / step;
        const radius = Math.max(
          1,
          ((r + (r1 - r) * t) *
            (1 + 0.054 * Math.sin(progress * 17 + begin * 37))) /
            step,
        );
        const extent = radius * 1.12,
          inv = 1 / radius;
        for (
          let v = Math.max(0, Math.floor(cy - extent));
          v <= Math.min(h - 1, cy + extent);
          v++
        ) {
          for (
            let u = Math.max(0, Math.floor(cx - extent));
            u <= Math.min(w - 1, cx + extent);
            u++
          ) {
            const k = v * w + u;
            if (time[k] <= at) continue;
            const along = ((u - cx) * dx + (v - cy) * dy) * inv;
            const across = (v - cy) * dx - (u - cx) * dy;
            const q = along * along * 1.85 + across * across * inv * inv;
            if (q > 1.23) continue;
            const split =
              Math.sin(across * 1.9 + begin * 137) +
              0.53 * Math.sin(across * 0.57);
            const edge = q + 0.14 * split + 0.18 * (grain[k] - 0.5);
            if (edge > 1.02) continue;
            time[k] = Math.min(
              time[k],
              at +
                0.006 * q +
                0.023 * Math.max(0, edge - 0.55) +
                0.02 * Math.max(0, split - 0.63),
            );
          }
        }
      }
      travelled += d;
    }
  }

  // A capillary pass reaches tiny gaps between strokes without exposing
  // rectangular edges or leaving unpainted pixels on a finished plate.
  function finish(last: number) {
    const cost = step * 0.00048;
    for (let i = 0; i < time.length; i++) {
      if (i % w) time[i] = Math.min(time[i], time[i - 1] + cost);
      if (i >= w) time[i] = Math.min(time[i], time[i - w] + cost);
    }
    for (let i = time.length - 1; i >= 0; i--) {
      if (i % w !== w - 1) time[i] = Math.min(time[i], time[i + 1] + cost);
      if (i + w < time.length) time[i] = Math.min(time[i], time[i + w] + cost);
    }
    for (let i = 0; i < time.length; i++) {
      time[i] = Math.min(last - 0.024, time[i] + grain[i] * 0.008);
    }
  }
  function apply(ctx: Context, p: number, toning = false) {
    for (let i = 0; i < time.length; i++) {
      const age = p - time[i];
      // Diffuse wet fringe, then pigment fills the broken paper fibres.
      const a = clamp(age / (0.01 + 0.014 * grain[i]));
      const opacity = a * a * (3 - 2 * a);
      if (toning) {
        image.data[4 * i] = 242;
        image.data[4 * i + 1] = 230;
        image.data[4 * i + 2] = 210;
      }
      image.data[4 * i + 3] = toning ? 100 * (1 - opacity) : 255 * opacity;
    }
    mask.putImageData(image, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = toning ? "source-atop" : "destination-in";
    ctx.drawImage(canvas, 0, 0, width, height);
    ctx.restore();
  }
  return {
    stroke,
    finish,
    apply,
    time,
    tone: (ctx: Context, p: number) => apply(ctx, p, true),
  };
}
