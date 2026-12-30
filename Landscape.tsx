import { memo, useLayoutEffect, useRef } from "react";
import { catalog, completed, letters, type Page } from "./model";

// All parts share a single timeline. A stroke grows from its root to its tip.
const stage = (start: number, duration: number) =>
  `clamp(0, (var(--growth) - ${start}) / ${duration}, 1)`;
const draw = (start: number, duration: number) => ({
  strokeDashoffset: `calc(1 - ${stage(start, duration)})`,
});
const ink = "#493e35",
  red = "#a43c32",
  ivory = "#fffaf0";
const list = (n: number) => Array.from({ length: n }, (_, i) => i);
function Stroke({
  d,
  width,
  start,
  duration,
}: {
  d: string;
  width: number;
  start: number;
  duration: number;
}) {
  return (
    <path
      d={d}
      strokeWidth={width}
      pathLength="1"
      strokeDasharray="1"
      style={{ ...draw(start, duration), opacity: stage(start, 0.018) }}
    />
  );
}

function Temple({ snow }: { snow: boolean }) {
  return (
    <g stroke={ink} strokeLinejoin="round">
      <path
        d="M44 324H350M60 316H334M70 308H324"
        strokeWidth="6"
        pathLength="1"
        strokeDasharray="1"
        style={draw(0.36, 0.13)}
      />
      {[0, 1, 2].map((i) => {
        const t = 0.43 + i * 0.13;
        return (
          <g
            key={i}
            transform={`translate(196 ${306 - i * 79}) scale(${1 - i * 0.09} 1)`}
          >
            <g style={{ transform: "scaleY(" + stage(t + 0.05, 0.08) + ")" }}>
              <rect x="-104" y="-64" width="208" height="64" fill="#e9dcc4" />
              {list(23).map((j) => (
                <path key={j} d={`M${j * 9 - 99} -60v55`} opacity=".45" />
              ))}
              <path d="M-104 -12H104M-104 -42H104" />
            </g>
            {[-108, -66, -24, 24, 66, 108].map((x, j) => (
              <Stroke
                key={x}
                d={`M${x} 0v-70`}
                width={8}
                start={t + j * 0.006}
                duration={0.08}
              />
            ))}
            <g fill="none" stroke={red}>
              <Stroke
                d="M-129 -57H129M-135 -66H135"
                start={t + 0.08}
                duration={0.08}
                width={6}
              />
            </g>
            {[-1, 1].map((dir) => (
              <g key={dir} transform={`translate(0 -67) scale(${dir} 1)`}>
                <g
                  style={{
                    transform: "scaleX(" + stage(t + 0.12, 0.115) + ")",
                  }}
                >
                  <path
                    fill={snow ? ivory : "#6d6459"}
                    d="M0 -53Q76 -5 165 -22Q144 5 107 2H0Z"
                  />
                  {list(13).map((n) => (
                    <path
                      key={n}
                      d={`M${n * 7} ${-51 + n * 2.64} Q${n * 9} -9 ${n * 11} -3`}
                      stroke="#e5d8be"
                      strokeWidth=".9"
                    />
                  ))}
                  <path d="M0 1Q147 7 166 -22" strokeWidth="5" fill="none" />
                </g>
              </g>
            ))}
          </g>
        );
      })}
      <Stroke d="M196 32V1" start={0.9} duration={0.075} width={4} />
      <g style={{ opacity: stage(0.94, 0.06) }}>
        {[8, 14, 20, 26].map((y) => (
          <ellipse key={y} cx="196" cy={y} rx={y * 0.35} ry="2" fill={ink} />
        ))}
      </g>
    </g>
  );
}
function Tree({ season, offset }: { season: number; offset: number }) {
  const foliage = [ivory, "#e3b1a4", "#88866e", "#b66647"][season];
  return (
    <g fill="none" stroke={ink} strokeLinecap="round">
      <Stroke
        d="M64 365Q101 294 76 241Q52 189 113 132"
        width={22}
        start={0.035}
        duration={0.23}
      />
      <Stroke
        d="M60 365Q94 299 70 240Q54 193 109 132"
        width={3}
        start={0.035}
        duration={0.23}
      />
      {[
        [79, 248, 214, 131],
        [72, 222, 14, 103],
        [74, 186, 158, 46],
        [94, 155, 65, 44],
        [111, 132, 256, 80],
      ].map(([x, y, tx, ty], i) => {
        const start = 0.145 + i * 0.03;
        const end = tx + offset;
        return (
          <g key={i}>
            <Stroke
              d={`M${x} ${y} Q${x} ${ty + 29} ${end} ${ty}`}
              width={8 - i}
              start={start}
              duration={0.17}
            />
            {list(6).map((j) => {
              const u = 0.28 + j * 0.137;
              const a = x + (end - x) * u * u,
                b = (1 - u) ** 2 * y + 2 * u * (1 - u) * (ty + 29) + u * u * ty;
              const dx = (j % 2 ? 1 : -1) * (16 + 4 * j),
                dy = -18 - ((i + j) % 3) * 9;
              const t = start + 0.16 * u;
              return (
                <g key={j} transform={`translate(${a} ${b})`}>
                  <Stroke
                    d={`M0 0q${dx * 0.8} -4 ${dx} ${dy}`}
                    width={2.6}
                    start={t}
                    duration={0.08}
                  />
                  <g transform={`translate(${dx} ${dy})`}>
                    <g
                      stroke="none"
                      fill={foliage}
                      style={{
                        transform:
                          "scale(" + stage(t + 0.08 + j * 0.013, 0.115) + ")",
                      }}
                    >
                      {season === 1 ? (
                        <>
                          {list(5).map((k) => (
                            <ellipse
                              key={k}
                              cy="-7"
                              rx="5.2"
                              ry="8"
                              transform={`rotate(${72 * k})`}
                            />
                          ))}
                          <circle r="3" fill={red} />
                          <circle cx="10" cy="8" r="5" fill="#f4d4c5" />
                        </>
                      ) : season === 0 ? (
                        <path d="M-9 2Q0 -10 11 1Z" />
                      ) : (
                        <path d="M0 0Q-26 0 -19 -22Q0 -19 0 0Q0 -32 23 -28Q24 -4 0 0Q24 -10 27 6Q11 14 0 0" />
                      )}
                    </g>
                  </g>
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}
const Panorama = memo(function Panorama({ day }: { day: string }) {
  let seed = Number(day.replaceAll("-", ""));
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const season = Math.floor((Number(day.slice(5, 7)) % 12) / 3);
  return (
    <>
      <svg
        className="distance"
        viewBox="0 0 1200 800"
        preserveAspectRatio="none"
      >
        {list(3).map((i) => (
          <path
            key={i}
            fill={["#dfd8c8", "#cfc7b6", "#bdb5a4"][i]}
            d={
              "M-10 440 " +
              list(14)
                .map((j) => `L${j * 100} ${190 + i * 100 + random() * 150}`)
                .join(" ") +
              " V810H-10Z"
            }
            style={{ opacity: stage(i * 0.05, 0.25) }}
          />
        ))}
        <path
          fill={season === 0 ? ivory : "#e8e1d1"}
          d="M0 545Q300 654 635 531T1200 532V810H0Z"
        />
        {list(20).map((i) => (
          <path
            key={i}
            d={`M${random() * 1200} ${600 + random() * 200}h${30 + random() * 180}`}
            stroke="#b5ab97"
            opacity=".65"
          />
        ))}
      </svg>
      <svg className="temple" viewBox="0 0 390 355" fill="none">
        <circle
          cx={100 + random() * 140}
          cy="78"
          r="47"
          fill={red}
          style={{ opacity: stage(0.1, 0.35) }}
        />
        <g transform={`translate(${random() * 27 - 14} 16)`}>
          <Temple snow={season === 0} />
        </g>
      </svg>
      <svg className="boughs" viewBox="0 0 300 380">
        <Tree season={season} offset={random() * 30 - 15} />
      </svg>
      <svg
        className="meadow"
        viewBox="0 0 1200 130"
        preserveAspectRatio="none"
        fill="none"
        stroke={season === 0 ? "#aca596" : "#766d59"}
      >
        {list(60).map((i) => (
          <g key={i} transform={`translate(${i * 21} 132)`}>
            <Stroke
              d={`M0 0q-3 -32 -20 -${40 + random() * 70}M0 0q4 -40 23 -${40 + random() * 80}M0 0l-3 -${random() * 120}`}
              width={2 + random() * 3}
              start={random() * 0.14}
              duration={0.2}
            />
          </g>
        ))}
      </svg>
      {list(22).map((i) => (
        <i
          key={i}
          className="petal"
          style={{
            left: random() * 98 + "%",
            top: random() * 55 + "%",
            background: [ivory, red, "#78775d", red][season],
            animationDelay: -random() * 10 + "s",
            opacity: stage(0.72 + random() * 0.22, 0.06),
          }}
        />
      ))}
    </>
  );
});

export function Landscape({
  day,
  values,
  kind,
  today,
}: {
  day: string;
  values: Page["values"];
  kind: number;
  today: string;
}) {
  const fields = catalog[kind].fields;
  const ratio =
    fields.reduce(
      (sum, f) => sum + letters(values[f.id] ?? "").length / f.limit,
      0,
    ) / fields.length;
  const target = completed(kind, day, values, today)
    ? 1
    : 0.94 * Math.sqrt(ratio);
  const scene = useRef<HTMLDivElement>(null);
  const current = useRef(target);
  useLayoutEffect(() => {
    const node = scene.current!;
    const from = current.current;
    const start = performance.now();
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : Math.abs(target - from) * 1450;
    let frame = 0;
    function paint(time: number) {
      const fraction = duration ? Math.min(1, (time - start) / duration) : 1;
      current.current = from + (target - from) * fraction;
      node.style.setProperty("--growth", String(current.current));
      if (fraction < 1) frame = requestAnimationFrame(paint);
    }
    paint(start);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return (
    <div className="landscape" ref={scene} aria-hidden="true">
      <Panorama day={day} />
    </div>
  );
}
