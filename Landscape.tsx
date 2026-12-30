import { April } from "./april/April";
import type { Paint } from "./april/paint";
import { memo, useLayoutEffect, useRef } from "react";
import { catalog, letters, type Page } from "./model";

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

import { themes, type Theme } from "./themes";

function Hall({
  snow,
  lights,
  start,
}: {
  snow: boolean;
  lights: boolean;
  start: number;
}) {
  return (
    <g stroke={ink} strokeWidth="1" strokeLinejoin="round">
      <g style={{ transform: "scaleY(" + stage(start + 0.045, 0.12) + ")" }}>
        <path d="M-110 0v-64H110V0z" fill="#d9ccb3" />
        {[-75, -25, 25, 75].map((x) => (
          <g key={x} transform={`translate(${x} -51)`}>
            <path
              d="M-19 46V9Q-17 3 0 0Q17 3 19 9V46Z"
              fill={lights ? "#dfa076" : ivory}
            />
            <path
              d="M-17 15H17M-17 26H17M-17 37H17M0 1V46M-9 4V46M9 4V46"
              fill="none"
            />
          </g>
        ))}
        <path d="M-135 0H135L126 6H-126ZM-135 -10H135V-7H-135Z" fill={ink} />
        <path d="M-132 -23H132V-20H-132Z" fill={red} />
        {list(23).map((i) => (
          <path key={i} d={`M${i * 11.6 - 128} -22v18`} strokeWidth="2" />
        ))}
      </g>
      {[-110, -52, 0, 52, 110].map((x, i) => (
        <g key={x} transform={`translate(${x} 0)`} style={{ color: red }}>
          <Stroke
            d="M0 0V-66"
            width={9}
            start={start + i * 0.008}
            duration={0.105}
          />
          <g style={{ transform: "scaleY(" + stage(start + 0.07, 0.07) + ")" }}>
            <path d="M-2 0V-64" stroke="#b59276" strokeWidth="2" />
            <path d="M-17 -62h34v5h-6v6H-11v-6h-6Z" fill={red} />
          </g>
        </g>
      ))}
      <g transform="translate(0 -62)" fill="none">
        <Stroke
          d="M-142 0H142"
          width={7}
          start={start + 0.11}
          duration={0.065}
        />
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <g
              style={{
                transform: "scaleX(" + stage(start + 0.13, 0.135) + ")",
              }}
            >
              <path
                d="M0 -69 C43 -39 94 -14 172 -29 Q160 -14 131 -9 Q84 -1 0 -3Z"
                fill={snow ? ivory : "#918477"}
              />
              <path
                d="M0 -65Q67 -12 165 -25M0 -7 Q152 -5 172 -29"
                strokeWidth="2.5"
              />
              <path
                d="M0 -2 Q153 -1 172 -29 Q161 -4 111 0 L0 4"
                fill="#53483e"
              />
              {list(21).map((n) => {
                const u = n / 21,
                  x = u * 166,
                  y = -9 - 16 * u ** 4;
                return (
                  <path
                    key={n}
                    d={`M${x * 0.13} ${-61 + u * 16} Q${x * 0.64} ${-16 - u * 8} ${x} ${y} q4 5 7 -1`}
                    strokeWidth=".95"
                  />
                );
              })}
              <path
                d="M0 -69Q83 -8 172 -29l-3 -6q-7 6 -17 5Q62 -22 14 -74H0"
                fill={snow ? ivory : ink}
              />
              <path d="M0 -68Q74 -15 153 -26" stroke={ivory} />
              <path d="M0 -7 Q140 -4 168 -24" stroke="#e2d1b4" />
            </g>
          </g>
        ))}
      </g>
    </g>
  );
}

function Architecture({ theme: t }: { theme: Theme }) {
  const hall = (start: number) => (
    <Hall
      start={start}
      snow={t.ground === "snow"}
      lights={t.ground === "snow" || t.motion === "moon"}
    />
  );
  return (
    <g fill="none" stroke={ink} strokeLinejoin="round">
      <g
        style={{
          transformOrigin: "190px 308px",
          transform: "scaleX(" + stage(0.21, 0.19) + ")",
        }}
      >
        <path
          d="M4 325Q45 310 80 306L135 296 248 300Q316 288 390 312Q311 305 261 326L205 319 136 328Q74 314 4 325Z"
          fill="#d8cbb5"
          stroke="none"
        />
        {list(8).map((i) => (
          <path
            key={i}
            d={`M${16 + i * 17} ${328 + i * 3} q54 -15 112 -12 l${109 - i * 13} -4 q82 -14 127 6`}
            strokeWidth=".65"
          />
        ))}
      </g>
      {t.building === "bridge" ? (
        <g>
          <g transform="translate(270 213) scale(.6)">{hall(0.43)}</g>
          <Stroke
            d="M9 319Q180 149 380 304"
            width={16}
            start={0.38}
            duration={0.28}
          />
          <Stroke
            d="M9 316Q180 146 380 301"
            width={7}
            start={0.4}
            duration={0.28}
          />
          {list(15).map((i) => {
            const u = i / 14;
            return (
              <Stroke
                key={i}
                d={`M${10 + u * 368} ${315 - 334 * u + 320 * u * u}v-39`}
                width={4}
                start={0.48 + u * 0.27}
                duration={0.09}
              />
            );
          })}
          <g stroke={red}>
            <Stroke
              d="M8 275Q180 105 379 260"
              width={7}
              start={0.69}
              duration={0.27}
            />
          </g>
        </g>
      ) : t.building === "town" ? (
        <>
          {[
            [90, 254, 0.49],
            [275, 269, 0.71],
            [118, 310, 0.84],
          ].map(([x, y, k], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
              <g transform="translate(0 -78)">{hall(0.43 + i * 0.1)}</g>
              {hall(0.29 + i * 0.1)}
              <g style={{ opacity: stage(0.82, 0.15) }}>
                <path
                  d="M78 -54v14m-8 0q-9 12 0 24h16q10 -13 0 -24Z"
                  fill={red}
                />
                <path d="M68 -34h20M68 -29h20M68 -24h20" stroke={ivory} />
              </g>
            </g>
          ))}
        </>
      ) : (
        <>
          {list(t.building === "pagoda" ? 3 : 1).map((i) => (
            <g
              key={i}
              transform={`translate(194 ${303 - 76 * i}) scale(${1 - i * 0.12} ${t.building === "pagoda" ? 0.82 : 1})`}
            >
              {hall(0.32 + i * 0.15)}
            </g>
          ))}
          {t.building === "pagoda" ? (
            <g>
              <Stroke d="M194 50V3" width={3} start={0.87} duration={0.1} />
              <path
                d="M185 36h18m-17 -5h16m-15 -5h14m-13 -5h12m-11 -5h10"
                style={{ opacity: stage(0.94, 0.06) }}
              />
            </g>
          ) : (
            <g strokeWidth="4">
              <Stroke
                d="M51 316H335M69 310H317"
                width={4}
                start={0.6}
                duration={0.2}
              />
            </g>
          )}
          {t.building === "shrine" && (
            <g stroke={red}>
              <Stroke
                d="M63 331L71 145M208 331L199 145"
                width={14}
                start={0.56}
                duration={0.25}
              />
              <Stroke
                d="M34 182H237M22 140Q133 158 247 140"
                width={10}
                start={0.75}
                duration={0.17}
              />
              <g stroke={ink}>
                <Stroke
                  d="M14 129Q133 152 256 129"
                  width={9}
                  start={0.82}
                  duration={0.16}
                />
              </g>
            </g>
          )}
        </>
      )}
      <g style={{ opacity: stage(0.86, 0.14) }}>
        <path d="M94 107q11 -3 17 6q4 -11 14 -12M68 91q8 -2 13 4q5 -8 12 -8M268 69q9 1 13 6q5 -8 11 -9" />
      </g>
    </g>
  );
}

function Specimen({ theme: t }: { theme: Theme }) {
  const flower =
    t.plant === "cherry" || t.plant === "plum" || t.plant === "hydrangea";
  return (
    <g fill={t.color} stroke={ink} strokeWidth=".65" strokeLinejoin="round">
      {flower ? (
        <>
          <path d="M0 0Q-13 -1 -25 12Q-5 13 0 0" fill="#978b72" />
          <path d="M-20 10L-3 3" />
          {list(t.plant === "hydrangea" ? 6 : 2).map((i) => (
            <g
              key={i}
              transform={`rotate(${i * 137}) translate(0 ${i ? -12 : 0}) scale(${t.plant === "hydrangea" ? 0.55 : i ? 0.65 : 1})`}
            >
              {list(5).map((j) => (
                <g key={j} transform={`rotate(${72 * j})`}>
                  <path
                    d="M0 0C-9 -8 -6 -16 -2 -15L0 -13L3 -16Q9 -8 0 0Z"
                    fill={i % 2 ? ivory : t.color}
                  />
                  <path d="M0 0L-2 -8M0 0L2 -6" strokeWidth=".55" />
                </g>
              ))}
            </g>
          ))}
        </>
      ) : t.plant === "pine" ? (
        list(15).map((i) => (
          <path
            key={i}
            transform={`rotate(${i * 11 - 75})`}
            d={`M0 0q-3 -14 0 -${20 + (i % 4) * 4}Z`}
          />
        ))
      ) : t.plant === "maple" ? (
        <>
          <path d="M0 4L-17 6 -12 0 -24 -7 -10 -6 -15 -21 -4 -12 0 -30 5 -12 16 -21 11 -6 25 -7 13 0 18 6Z" />
          <path
            d="M0 7V-24M-12 -17L0 2 12 -17M-19 -5L0 2 19 -5"
            fill="none"
            stroke={ivory}
          />
        </>
      ) : (
        list(3).map((i) => (
          <g
            key={i}
            transform={`rotate(${i * 52 - 49}) scale(${t.plant === "willow" ? 0.48 : 1} 1)`}
          >
            <path d="M0 0Q-19 -14 1 -37C-2 -25 17 -16 0 0Z" />
            <path
              d="M0 0Q-4 -15 1 -32M-1 -8l7 -9M-2 -13l-6 -7M-2 -17l5 -6"
              stroke={ivory}
              fill="none"
            />
          </g>
        ))
      )}
    </g>
  );
}
function Canopy({ theme: t, offset }: { theme: Theme; offset: number }) {
  const willow = t.plant === "willow";
  const shrub = t.plant === "hydrangea";
  return (
    <g stroke={ink} fill="none" strokeLinecap="round">
      <defs>
        <g id="botanical">
          <Specimen theme={t} />
        </g>
      </defs>
      {t.plant !== "reed" && (
        <>
          <g
            style={{
              clipPath: `inset(calc((1 - ${stage(0.02, 0.29)}) * 100%) 0 0 0)`,
            }}
          >
            <path
              d="M-12 373C106 314 18 266 60 212Q112 151 55 105L20 33Q46 69 79 104L99 120L114 74L108 137C126 206 46 241 85 301L113 365Q55 342 -12 373Z"
              fill="#b9a58d"
              strokeWidth="2.4"
            />
            <path
              d="M14 358C121 299 9 275 83 196Q102 157 75 111M59 338Q87 315 67 274Q51 247 89 199M94 212Q56 254 81 307L85 333M37 352Q118 307 58 258M65 221Q105 169 90 132M58 264Q41 242 68 216M64 118L41 74"
              strokeWidth="2"
            />
            {list(8).map((i) => (
              <path
                key={i}
                transform={`translate(${i * 2} ${-i})`}
                d="M32 346q33 -23 24 -47M71 326l-7 -32M77 207q21 -24 13 -65M55 249l6 -24M56 104l-12 -26"
                strokeDasharray="16 3 9 1 1 4"
                strokeWidth=".75"
              />
            ))}
            <path
              d="M60 293q-15 -46 2 -30q9 22 -2 30q3 -37 -4 -22Z"
              fill={ink}
            />
          </g>
          {[
            [68, 275, 237, 212],
            [62, 235, 16, 143],
            [95, 185, 185, 51],
            [90, 146, 41, 34],
            [102, 159, 263, 106],
            [154, 135, 273, 20],
          ].map(([x, y, ex, ey], i) => {
            const dx = ex + offset - x,
              dy = ey - y,
              s = 0.1 + i * 0.05;
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <Stroke
                  d={`M0 0q${dx * 0.33} ${dy * 0.92} ${dx} ${dy}`}
                  width={i > 3 ? 4 : 7}
                  start={s}
                  duration={0.21}
                />
                {list(7).map((j) => {
                  const u = 0.19 + j * 0.132,
                    a = dx * (0.66 * u + 0.34 * u * u),
                    b = dy * (1.84 * u - 0.84 * u * u);
                  const h = willow
                    ? 50 + (j % 3) * 22
                    : -18 - ((j * 13 + i * 9) % 38);
                  const w = (j % 2 ? 1 : -1) * (17 + j * 3);
                  const begin = s + 0.19 * u;
                  return (
                    <g key={j} transform={`translate(${a} ${b})`}>
                      <Stroke
                        d={`M0 0q${w} 0 ${w} ${h}`}
                        width={1.9}
                        start={begin}
                        duration={0.1}
                      />
                      <g
                        transform={`translate(${w} ${h}) rotate(${willow ? 180 : w}) scale(${shrub ? 1.32 : 0.48 + ((i + j) % 4) * 0.14})`}
                      >
                        <use
                          href="#botanical"
                          style={{
                            transform:
                              "scale(" + stage(begin + 0.08, 0.145) + ")",
                          }}
                        />
                      </g>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </>
      )}
      {list(11).map((i) => (
        <g
          key={i}
          transform={`translate(${12 + i * 22} 385) rotate(${((i * 37) % 43) - 20}) scale(${t.plant === "reed" ? 1 : 0.22 + ((i * 17) % 23) / 44})`}
        >
          <g
            style={{
              transform: "scaleY(" + stage(0.04 + i * 0.04, 0.35) + ")",
            }}
          >
            <path
              d="M0 0Q-1 -69 -37 -106Q-4 -86 0 0Q7 -94 55 -130Q21 -103 0 0"
              fill={t.plant === "reed" ? t.color : "#95886d"}
            />
            {t.plant === "reed" && (
              <>
                <path d="M0 0Q5 -201 37 -266" />
                {list(19).map((j) => (
                  <path
                    key={j}
                    transform={`translate(${12 + j * 1.38} ${-194 - j * 4})`}
                    d="M0 0q-8 -13 0 -37M0 0q21 -17 20 -32"
                  />
                ))}
              </>
            )}
          </g>
        </g>
      ))}
    </g>
  );
}

const Panorama = memo(function Panorama({ day }: { day: string }) {
  const theme = themes[Number(day.slice(5, 7)) - 1];
  let seed = Number(day.replaceAll("-", ""));
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const snow = theme.ground === "snow";
  return (
    <>
      <svg
        className="distance"
        viewBox="0 0 1200 800"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          <pattern
            id="etch"
            width="7"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(28)"
          >
            <path d="M0 0V5M2 0V3" stroke={ink} strokeWidth=".6" />
          </pattern>
        </defs>
        {list(3).map((i) => {
          const points = list(10).map((j) => [
            j * 147,
            190 + i * 103 + random() * 135,
          ]);
          const ridge =
            "M-100 440" +
            points
              .map(
                ([x, y]) =>
                  ` Q${x - 92} ${y + 104} ${x - 66} ${y + 48}l16 -6 12 -16 8 1 14 -19L${x} ${y}`,
              )
              .join(" ");
          return (
            <g
              key={i}
              style={{
                opacity:
                  "calc(" +
                  stage(i * 0.06, 0.24) +
                  " * " +
                  (theme.ground === "mist" ? 0.62 : 1) +
                  ")",
              }}
            >
              <path
                d={ridge + "V801H-100Z"}
                fill={snow ? ivory : ["#e5decf", "#d8cebb", "#c3b7a4"][i]}
                stroke="#ab9e8c"
              />
              {points.map(([x, y], j) => (
                <path
                  key={j}
                  d={`M${x} ${y}q-32 64 -143 142l112 -38 -36 59 145 -60Z`}
                  fill="url(#etch)"
                  opacity={0.28 + i * 0.14}
                />
              ))}
              {theme.ground === "grove" &&
                points.map(([x, y], j) => (
                  <path
                    key={"p" + j}
                    transform={`translate(${x} ${y + 82})`}
                    fill="#958b79"
                    d="M-88 0l36 -96 12 35 20 -59 14 52 29 -96 46 164Z"
                  />
                ))}
            </g>
          );
        })}
        <path
          d="M0 570Q202 627 514 545T1200 527V800H0Z"
          fill={snow ? ivory : "#e8e1d1"}
        />
        {list(42).map((i) => (
          <path
            key={i}
            d={`M${random() * 1200} ${579 + random() * 210} q${80 + random() * 88} ${theme.ground === "river" ? 2 : -19} ${100 + random() * 170} -4`}
            stroke="#988873"
            strokeWidth=".8"
            pathLength="1"
            strokeDasharray="1"
            style={draw(i * 0.016, 0.28)}
          />
        ))}
      </svg>
      <svg className="temple" viewBox="0 0 390 355">
        <circle
          cx={110 + random() * 150}
          cy="83"
          r={theme.motion === "moon" ? 72 : 44}
          fill={theme.motion === "moon" ? ivory : red}
          style={{ opacity: stage(0.11, 0.36) }}
        />
        <g transform={`translate(${random() * 16 - 8} 0)`}>
          <Architecture theme={theme} />
        </g>
      </svg>
      <svg className="boughs" viewBox="0 0 300 380">
        <Canopy theme={theme} offset={random() * 22 - 15} />
      </svg>
      <svg
        className="meadow"
        viewBox="0 0 1200 130"
        preserveAspectRatio="none"
        fill="none"
        stroke="#817361"
      >
        {list(32).map((i) => (
          <g
            key={i}
            transform={`translate(${random() * 1200} 135) scale(${0.4 + random() * 0.62})`}
          >
            <Stroke
              d="M0 0Q0 -67 -45 -105Q-9 -64 0 0M0 0Q1 -95 14 -126Q-7 -98 0 0M0 0Q38 -74 64 -84Q30 -74 0 0"
              width={2}
              start={random() * 0.2}
              duration={0.32}
            />
          </g>
        ))}
      </svg>
      {theme.motion !== "moon" &&
        list(26).map((i) => (
          <i
            key={i}
            className={"petal " + theme.motion}
            style={{
              left: random() * 98 + "%",
              top: random() * 56 + "%",
              background:
                snow || theme.motion === "firefly" ? ivory : theme.color,
              animationDelay: -random() * 10 + "s",
              opacity: stage(0.69 + random() * 0.25, 0.06),
            }}
          />
        ))}
    </>
  );
});

export function writingProgress(kind: number, values: Page["values"]) {
  const fields = catalog[kind].fields;
  const ratio =
    fields.reduce(
      (sum, f) =>
        sum +
        letters(values[f.id] ?? "").length /
          (f.rows * (f.width === 1 ? 9 : 20)),
      0,
    ) / fields.length;
  return 0.91 * Math.sqrt(1 - Math.exp(-2.4 * ratio));
}
export function Landscape({
  day,
  values,
  kind,
  done,
  preview,
}: {
  day: string;
  values: Page["values"];
  kind: number;
  done: boolean;
  preview?: number | null;
}) {
  const target = preview ?? (done ? 1 : writingProgress(kind, values));
  const direct = preview != null;
  const april = day.slice(5, 7) === "04";
  const timeline = useRef<Paint | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  const current = useRef(target);
  useLayoutEffect(() => {
    const node = scene.current!;
    const from = current.current;
    const start = performance.now();
    const duration =
      direct || matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : Math.abs(target - from) * 2350;
    let frame = 0;
    function paint(time: number) {
      const fraction = duration
        ? Math.max(0, Math.min(1, (time - start) / duration))
        : 1;
      current.current = from + (target - from) * fraction;
      node.style.setProperty("--growth", String(current.current));
      timeline.current?.(current.current);
      if (fraction < 1) frame = requestAnimationFrame(paint);
    }
    paint(start);
    return () => cancelAnimationFrame(frame);
  }, [target, direct, april]);
  return (
    <div className="landscape" ref={scene} aria-hidden="true">
      {april ? <April timeline={timeline} /> : <Panorama day={day} />}
    </div>
  );
}
