import { memo, useLayoutEffect, useRef, type RefObject } from "react";
import { artwork, type Paint } from "./paint";
import "./april.css";

export const April = memo(function April({
  timeline,
}: {
  timeline: RefObject<Paint | null>;
}) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = root.current!;
    const lake = node
      .querySelector<HTMLCanvasElement>(".lake")!
      .getContext("2d")!;
    const tree = node
      .querySelector<HTMLCanvasElement>(".sakura")!
      .getContext("2d")!;
    tree.setTransform(1, 0, 0, 1, 0, 80);
    const tower = node
      .querySelector<HTMLCanvasElement>(".pagoda")!
      .getContext("2d")!;
    let live = true;
    let progress = 0;
    timeline.current = (p) => {
      progress = p;
    };
    artwork().then((art) => {
      if (!live) return;
      node
        .querySelectorAll<HTMLCanvasElement>(".drift canvas")
        .forEach((canvas, i) => {
          const c = canvas.getContext("2d")!;
          if (i % 2) c.drawImage(art.sheet, 1432, 923, 70, 70, 0, 0, 70, 70);
          else c.drawImage(art.sheet, 1440, 839, 70, 70, 0, 0, 70, 70);
        });
      let last = -1;
      timeline.current = (p) => {
        // Completed static washes need no work during the following strokes.
        if (last === p) return;
        if (last < 0.2 || p < 0.2) art.lake(lake, p);
        if (last < 0.566 || p < 0.566 || last > 0.844 || p > 0.844)
          art.tree(tree, p);
        if (last < 0 || last > 0.51 || p > 0.51) art.tower(tower, p);
        last = p;
      };
      timeline.current(progress);
    });
    return () => {
      live = false;
      timeline.current = null;
    };
  }, [timeline]);
  return (
    <div className="april" ref={root}>
      <canvas className="lake" width={1774} height={887} />
      <canvas className="pagoda" width={700} height={805} />
      <canvas className="sakura" width={1024} height={1104} />
      {Array.from({ length: 22 }, (_, i) => {
        const period = 7 + ((i * 13) % 11);
        return (
          <div
            key={i}
            className="drift"
            style={{
              left: ((i * 31) % 88) + "%",
              width: 7 + ((i * 7) % 15),
              animationDuration: period + "s",
              animationDelay: -((i * 0.73) % period) + "s",
              opacity: `clamp(0,(var(--growth) - ${0.55 + ((i * 19) % 36) / 100}) * 10,1)`,
            }}
          >
            <canvas
              width={70}
              height={70}
              style={{
                animationDuration: 1.8 + i * 0.17 + "s",
                animationDelay: -i * 0.58 + "s",
              }}
            />
          </div>
        );
      })}
    </div>
  );
});
