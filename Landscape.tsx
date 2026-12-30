import { useMemo, useRef, useEffect, useState } from "react";
import { catalog, completed, letters, type Page } from "./model";

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ink = "#302b26",
  paper = "#fff9ec",
  shadow = "#c5bba8",
  red = "#a43c32";
function layout(day: string) {
  let seed = Number(day.replaceAll("-", ""));
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const season = Math.floor((Number(day.slice(5, 7)) % 12) / 3);
  const ridge = Array.from({ length: 6 }, (_, i) => [
    90 + i * 51,
    85 - random() * 34,
  ]);
  const houses = [147, 224, 305].map((x) => ({
    x: x + random() * 16 - 8,
    size: 0.73 + random() * 0.32,
  }));
  const trees = [
    [78, 111],
    [104, 100],
    [186, 91],
    [264, 92],
    [349, 104],
    [380, 114],
    [118, 128],
    [282, 143],
    [316, 133],
    [174, 143],
  ].map(([x, y]) => ({
    x: x + random() * 12 - 6,
    y,
    size: 0.5 + random() * 0.52,
  }));
  return { season, ridge, houses, trees };
}
function Cottage({ amount, winter }: { amount: number; winter: boolean }) {
  const wall = clamp(amount * 1.45),
    roof = clamp((amount - 0.5) * 2);
  return (
    <>
      <path
        d="M-34 -3L9 12 48 0 11 -12Z"
        fill={shadow}
        stroke="none"
        opacity={wall}
      />
      <g className="grow" style={{ transform: "scaleY(" + wall + ")" }}>
        <path fill={paper} d="M-27 -8V-43L-11 -58 6 -32V4Z" />
        <path fill={shadow} d="M6 4V-32L32 -41V-5Z" />
        <path fill={ink} d="M-16 -4V-24L-6 -20V0Z" />
        <path d="M12 -13V-24L19 -26V-15ZM23 -17V-28L29 -30V-19Z" fill={paper} />
        <circle cx="-11" cy="-37" r="4" fill={red} />
        <path d="M-27 -12L6 0 32 -9M15 -25V-14M26 -29V-18" />
      </g>
      <g
        className="grow"
        style={{
          opacity: roof,
          transform: "translateY(" + -18 * (1 - roof) + "px)",
        }}
      >
        <path
          fill={winter ? paper : ink}
          d="M-32 -41L-11 -61 17 -71 37 -43 5 -31 -11 -57 -30 -39Z"
        />
        <path
          d="M-11 -60L6 -33M-4 -62L13 -35M4 -65L21 -38M12 -68L29 -41"
          stroke={shadow}
        />
        <path fill={paper} d="M17 -56V-75L25 -78V-59L21 -56Z" />
      </g>
    </>
  );
}
function Tree({ amount, season }: { amount: number; season: number }) {
  return (
    <g className="grow" style={{ transform: "scale(" + amount + ")" }}>
      <ellipse rx="12" ry="3" fill={shadow} stroke="none" />
      {season === 0 ? (
        <path
          fill={paper}
          d="M0 -59L-14 -34H-8L-18 -17 0 -21 18 -17 8 -34H14Z"
        />
      ) : (
        <ellipse
          cy="-34"
          rx="15"
          ry="23"
          fill={[paper, paper, "#a39b86", "#d2b39b"][season]}
        />
      )}
      <path
        d="M0 0V-42M0 -23L-10 -34M0 -30L8 -38"
        fill="none"
        strokeWidth="1.6"
      />
      {season % 2 === 1 &&
        [-8, 1, 8].map((x, i) => (
          <circle
            key={i}
            cx={x}
            cy={i === 1 ? -47 : -37}
            r="2.5"
            fill={red}
            stroke="none"
          />
        ))}
    </g>
  );
}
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
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const sync = () =>
      document.documentElement.style.setProperty(
        "--keyboard-offset",
        viewport.offsetTop + "px",
      );
    sync();
    viewport.addEventListener("scroll", sync);
    viewport.addEventListener("resize", sync);
    return () => {
      viewport.removeEventListener("scroll", sync);
      viewport.removeEventListener("resize", sync);
    };
  }, []);
  const { season, ridge, houses, trees } = useMemo(() => layout(day), [day]);
  const done = completed(kind, day, values, today);
  const fields = catalog[kind].fields;
  const ratio =
    fields.reduce(
      (sum, f) => sum + letters(values[f.id] ?? "").length / f.limit,
      0,
    ) / fields.length;
  const progress = done ? 1 : 0.94 * Math.sqrt(ratio);
  const stage = (start: number, length: number) =>
    clamp((progress - start) / length);
  const previous = useRef(done);
  const [celebrate, set] = useState(false);
  useEffect(() => {
    set(done && !previous.current);
    previous.current = done;
  }, [done]);
  const winter = season === 0;
  function tree(i: number) {
    const { x, y, size } = trees[i];
    return (
      <g key={i} transform={`translate(${x} ${y}) scale(${size})`}>
        <Tree season={season} amount={stage(0.06 + i * 0.065, 0.25)} />
      </g>
    );
  }
  return (
    <aside className={"landscape " + (celebrate ? "celebrate" : "")}>
      <svg
        viewBox="0 0 450 190"
        role="img"
        aria-label={
          "冬春夏秋"[season] + "の風景・" + (done ? "完成" : "制作中")
        }
        fill="none"
        stroke={ink}
        strokeWidth="1.15"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M12 111H438M57 122H390" strokeDasharray="2 5" opacity=".35" />
        <g
          className="grow"
          style={{
            transformOrigin: "225px 110px",
            transform: "scaleY(" + (0.1 + 0.9 * stage(0, 0.24)) + ")",
          }}
        >
          <path
            d={
              "M48 110 " +
              ridge.map(([x, y]) => x + "," + y).join(" ") +
              " 395 110Z"
            }
            fill={shadow}
          />
          <path d="M32 110L224 169 418 110V119L224 179 32 119Z" fill={shadow} />
          <path
            d="M32 110L224 52 418 110 224 169Z"
            fill={winter ? "#fffdf6" : "#eee4ce"}
          />
          <path d="M224 169V179M224 174L416 115M33 115L224 174" />
        </g>
        <g opacity={stage(0, 0.09)}>
          <circle
            className="grow sun"
            cx="307"
            cy="33"
            r="16"
            fill={red}
            stroke="none"
            style={{ transform: "translateY(" + (1 - progress) * 45 + "px)" }}
          />
          {[0, 1, 2, 3, 4, 5].map(tree)}
          <path
            className="grow"
            pathLength="1"
            strokeDasharray="1"
            style={{ strokeDashoffset: 1 - stage(0.08, 0.64) }}
            strokeWidth="8"
            stroke={shadow}
            d="M229 161L194 149 258 130 150 98M258 130L314 111M258 130L218 98"
          />
          {houses.map(({ x, size }, i) => (
            <g
              key={i}
              transform={`translate(${x} ${[109, 95, 111][i]}) scale(${size})`}
            >
              <Cottage
                winter={winter}
                amount={stage([0.31, 0.14, 0.5][i], 0.36)}
              />
            </g>
          ))}
          {[6, 7, 8, 9].map(tree)}
          {Array.from({ length: 12 }, (_, i) => (
            <g
              key={i}
              transform={`translate(${132 + i * 16} ${122 + Math.sin(i * 0.77) * 7})`}
            >
              <g
                className="grow"
                style={{
                  transform: "scale(" + stage(0.48 + i * 0.032, 0.16) + ")",
                }}
              >
                <path d="M0 0L-3 -4M0 0V-7L3 -10" />
                <circle
                  cy="-8"
                  r="2"
                  stroke="none"
                  fill={winter ? paper : red}
                />
              </g>
            </g>
          ))}
        </g>
        {done && (
          <g className="finale">
            <path
              d="M104 34q6 -3 10 4q2 -8 10 -8M129 22q6 -2 9 4q3 -7 9 -7M350 42q5 -3 9 2q3 -6 9 -6"
              strokeWidth="2"
            />
            {Array.from({ length: 15 }, (_, i) => (
              <circle
                key={i}
                cx={64 + i * 23}
                cy={17 + ((i * 37) % 57)}
                r={winter ? 2.5 : 1.4}
                fill={winter ? paper : red}
                strokeWidth=".4"
              />
            ))}
          </g>
        )}
      </svg>
    </aside>
  );
}
