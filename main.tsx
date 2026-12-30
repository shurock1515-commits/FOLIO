import { useRef, useLayoutEffect } from "react";
import { completed, letters } from "./model";
import { Landscape } from "./Landscape";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  LibraryBig,
  Store,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Feather,
  ArrowLeft,
} from "lucide-react";
import {
  brand,
  catalog,
  dateKey,
  shift,
  editable,
  blank,
  acquire,
  type Book,
  type Library,
} from "./model";
import { connect } from "./storage";
import "./style.css";

const number = (i: number) => "No. " + String(i + 1).padStart(3, "0");
function Cover({ kind: k }: { kind: number }) {
  const t = catalog[k];
  return (
    <div className={"book k" + k} style={{ backgroundColor: t.color }}>
      <div className="frame">
        <small>{number(k)}</small>
        <strong>{t.name}</strong>
        <svg
          viewBox="0 0 100 110"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <path d="M24 104Q54 71 60 20M36 88Q32 58 18 42M44 75Q70 64 84 40" />
          {[
            [60, 22, 16],
            [57, 37, -35],
            [54, 49, 42],
            [50, 61, -31],
            [68, 58, 68],
            [77, 49, 8],
            [39, 82, 70],
            [33, 72, -62],
            [27, 57, -8],
            [20, 46, -36],
            [31, 94, 74],
          ].map(([x, y, r], i) => (
            <path
              key={i}
              transform={`translate(${x} ${y}) rotate(${r})`}
              d="M0 0Q-10 -11 0 -24Q9 -11 0 0L0 -19"
            />
          ))}
        </svg>
        <small>{brand}</small>
      </div>
    </div>
  );
}
function Diagram({ kind, busy }: { kind: number; busy: boolean }) {
  const color = catalog[kind].color;
  const drawing = useRef<SVGSVGElement>(null);
  // Purchase is the only timed movement. Ordinary scrolling never queues animations.
  useLayoutEffect(() => {
    if (!busy) return;
    const svg = drawing.current!;
    const animations = Array.from(
      svg.querySelectorAll<SVGGElement>(".layer"),
    ).map((layer) =>
      layer.animate(
        [
          { transform: getComputedStyle(layer).transform },
          { transform: "translateY(" + layer.dataset.start + "px)" },
        ],
        { duration: 650, easing: "ease-in-out", fill: "forwards" },
      ),
    );
    return () => animations.forEach((a) => a.cancel());
  }, [busy]);
  useLayoutEffect(() => {
    const svg = drawing.current!;
    const layers = Array.from(svg.querySelectorAll<SVGGElement>(".layer"));
    const labels = svg.querySelectorAll(".label");
    function place() {
      const root = document.documentElement;
      const range = root.scrollHeight - root.clientHeight;
      const fraction =
        range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
      layers.forEach((layer, i) => {
        const start = Number(layer.dataset.start);
        const end = Number(layer.dataset.end);
        layer.setAttribute(
          "transform",
          "translate(0 " + (start + (end - start) * fraction) + ")",
        );
        labels[i].setAttribute("opacity", String(fraction));
      });
    }
    const observer = new ResizeObserver(place);
    observer.observe(document.body);
    place();
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, []);
  return (
    <svg
      ref={drawing}
      className={busy ? "diagram busy" : "diagram"}
      viewBox="0 0 360 286"
    >
      {["裏表紙", "しおり", "紙面", "製本部分", "表紙"].map((name, i) => {
        const closed = [116, 113, 111, 103, 101][i];
        const left = i === 0 || i === 3;
        const y = [235, 197, 138, 98, 33][i];
        return (
          <g key={name}>
            <g
              className="layer"
              data-start={closed}
              data-end={[166, 128, 80, 45, 0][i]}
            >
              <g
                transform="matrix(.92 -.34 .68 .42 74 51)"
                stroke="#493e30"
                strokeWidth=".7"
              >
                {i === 1 ? (
                  <path fill="#a43c32" d="M80 0h10v175l-5 -7 -5 7Z" />
                ) : i === 3 ? (
                  <path
                    fill="#af915e"
                    d="M0 0h9v145H0z"
                    strokeDasharray="3 2"
                  />
                ) : (
                  Array.from({ length: i === 2 ? 8 : 3 }, (_, j) => (
                    <rect
                      key={j}
                      width="125"
                      height="145"
                      rx="3"
                      transform={"translate(0 " + -j * 1.6 + ")"}
                      fill={i === 2 ? "#fff9ec" : color}
                    />
                  ))
                )}
                {i === 4 && (
                  <text
                    x="64"
                    y="65"
                    textAnchor="middle"
                    stroke="none"
                    fill="#efdaab"
                  >
                    {catalog[kind].name}
                  </text>
                )}
              </g>
            </g>
            <g className="label">
              <path
                d={left ? `M10 ${y}h64l42 -13` : `M350 ${y}h-62l-55 12`}
                stroke="currentColor"
                strokeWidth=".6"
                fill="none"
              />
              <text
                x={left ? 10 : 350}
                textAnchor={left ? "start" : "end"}
                y={y - 6}
              >
                {name}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
function WritingField({
  value,
  limit,
  label,
  locked,
  rows,
  save,
}: {
  value: string;
  limit: number;
  label: string;
  locked: boolean;
  rows: number;
  save: (value: string) => void;
}) {
  const composing = useRef(false);
  const [draft, show] = useState<string | null>(null);
  function commit(el: HTMLTextAreaElement) {
    const raw = el.value;
    show(null);
    const chars = letters(raw);
    if (chars.length <= limit) {
      save(raw);
      return;
    }
    // Preserve existing text following an insertion at the character limit.
    const tail = letters(raw.slice(el.selectionEnd));
    const prefix = chars.slice(0, Math.max(0, limit - tail.length)).join("");
    const result = prefix + tail.slice(0, limit).join("");
    el.value = result;
    el.setSelectionRange(prefix.length, prefix.length);
    save(result);
  }
  return (
    <textarea
      aria-label={label}
      readOnly={locked}
      style={{ height: rows * 28 }}
      value={draft ?? value}
      onCompositionStart={() => {
        composing.current = true;
      }}
      onCompositionEnd={(e) => {
        composing.current = false;
        commit(e.currentTarget);
      }}
      onChange={(e) => {
        if (composing.current) show(e.currentTarget.value);
        else commit(e.currentTarget);
      }}
    />
  );
}
function Paper({
  book: b,
  day,
  update,
}: {
  book: Book;
  day: string;
  update?: (b: Book) => void;
}) {
  const t = catalog[b.kind],
    p = b.pages[day] || blank();
  return (
    <article className={"paper k" + b.kind}>
      <div className="row">
        <b>{t.name}</b>
        {day.replaceAll("-", " / ")}
        {completed(b.kind, day, p.values) && <em>完成</em>}
      </div>
      <section>
        {t.fields.map((f) => {
          const value = p.values[f.id] || "";
          const locked = !update || !editable(b, day, f.plan);
          return (
            <label key={f.id} style={{ gridColumn: "span " + f.width }}>
              <span className="row">
                <span>
                  {!value.trim() && !locked && <i>◇ </i>}
                  {f.label}
                </span>
                <small>
                  {letters(value).length}/{f.limit}
                </small>
              </span>
              <WritingField
                key={day}
                {...f}
                locked={locked}
                value={value}
                save={(next) => {
                  if (!update || !editable(b, day, f.plan)) return;
                  const values = { ...p.values, [f.id]: next };
                  update({
                    ...b,
                    pages: {
                      ...b.pages,
                      [day]: {
                        ...p,
                        values,
                        complete: completed(b.kind, day, values),
                      },
                    },
                  });
                }}
              />
            </label>
          );
        })}
      </section>
    </article>
  );
}
const tabs = ["書斎", "本棚", "標本室"];
function App({ store }: { store: Awaited<ReturnType<typeof connect>> }) {
  const [lib, set] = useState<Library>(store.initial),
    [screen, view] = useState(0),
    [date, setDate] = useState(dateKey()),
    [kind, inspect] = useState(0),
    [busy, animate] = useState(false),
    [status, report] = useState("端末に自動保存"),
    [now, tick] = useState(new Date());
  useEffect(() => {
    try {
      store.save(lib, report);
    } catch {
      report("保存失敗・空き容量を確認");
    }
  }, [lib]);
  useEffect(() => {
    let id: number;
    function refresh() {
      const d = new Date();
      tick(d);
      const next = new Date(d);
      next.setHours(d.getHours() < 5 ? 5 : 24, 0, 0, 0);
      clearTimeout(id);
      id = window.setTimeout(refresh, next.getTime() - d.getTime() + 10);
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(id);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const today = dateKey(now),
    b = lib.books[lib.selected] ?? lib.books[0],
    t = catalog[b?.kind ?? 0],
    p = b?.pages[today] || blank(),
    item = catalog[kind];
  const count = t.fields.filter((f) => p.values[f.id]?.trim()).length;
  function go(n: number) {
    view(n);
    window.scrollTo(0, 0);
  }
  function open(i: number) {
    const book = lib.books[i];
    set({ ...lib, selected: i });
    setDate(today > book.last ? book.last : today);
    go(3);
  }
  function change(book: Book) {
    set({
      ...lib,
      books: lib.books.map((v, i) => (i === lib.selected ? book : v)),
    });
  }
  const active = b && editable(b, today, false, now);
  return (
    <>
      <header>
        <button disabled={busy} className="logo" onClick={() => go(0)}>
          <BookOpen size={30} strokeWidth={1.4} />
          {brand}
        </button>
        <nav>
          {[Feather, LibraryBig, Store].map((Icon, i) => (
            <button
              key={i}
              disabled={busy}
              className={
                (screen === 4 ? 2 : screen === 3 ? 0 : screen) === i
                  ? "current"
                  : ""
              }
              onClick={() => go(i)}
            >
              <Icon size={19} strokeWidth={1.5} />
              {tabs[i]}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {!b && screen < 2 ? (
          <div className="empty">
            <h2>{tabs[screen]}</h2>まだ手帳がありません。
            <button className="primary" onClick={() => go(2)}>
              標本室で手帳を選ぶ
            </button>
          </div>
        ) : screen === 0 ? (
          <div className="desk">
            <button className="hero" onClick={() => open(lib.selected)}>
              <Cover kind={b.kind} />
            </button>
            <div className="info">
              <div className="eyebrow">書斎　/　STUDY</div>
              <h1>
                {now.getMonth() + 1}月{now.getDate()}日{" "}
                <span>{"日月火水木金土"[now.getDay()]}曜日</span>
              </h1>
              <div className="rule row">
                <span>
                  {number(b.kind)}　<b>{t.name}</b>
                </span>
                {completed(b.kind, today, p.values, today) ? (
                  <em>完成</em>
                ) : active ? (
                  <i>未記入 {t.fields.length - count} 欄</i>
                ) : b.abandoned ? (
                  "使用終了"
                ) : (
                  "期間終了"
                )}
              </div>
              <div className="progress">
                {t.fields.map((f) => (
                  <div
                    key={f.id}
                    className={p.values[f.id]?.trim() ? "filled" : ""}
                  />
                ))}
              </div>
              <div className="row fine">
                今日の記入状況{" "}
                <span>
                  {count} / {t.fields.length}
                </span>
              </div>
              <button className="primary" onClick={() => open(lib.selected)}>
                <BookOpen size={20} />
                {active ? "今日のページを開く" : "記録を読む"}
                <ArrowRight size={19} />
              </button>
              <button className="link" onClick={() => go(1)}>
                本棚から選ぶ　›
              </button>
            </div>
          </div>
        ) : screen === 1 || screen === 2 ? (
          <>
            <div className="eyebrow">
              {screen === 1 ? "MY LIBRARY" : "COLLECTION"}
            </div>
            <h2>{screen === 1 ? "本棚" : "標本室"}</h2>
            <div className="shelf">
              {(screen === 1
                ? lib.books.map((v) => v.kind)
                : catalog.map((_, i) => i)
              ).map((k, i) => {
                const v = lib.books[i],
                  a = catalog[k];
                return (
                  <div key={i}>
                    <button
                      onClick={() => {
                        if (screen === 1) open(i);
                        else {
                          inspect(k);
                          go(4);
                        }
                      }}
                    >
                      <Cover kind={k} />
                      <h3>{a.name}　›</h3>
                      {screen === 1 ? (
                        <>
                          {v.abandoned
                            ? "使用終了"
                            : editable(v, v.last, true)
                              ? "使用中"
                              : "期間終了"}{" "}
                          ・{" "}
                          {
                            Object.entries(v.pages).filter(([d, q]) =>
                              completed(v.kind, d, q.values, today),
                            ).length
                          }{" "}
                          /{" "}
                          {(Date.parse(v.last) - Date.parse(v.start)) /
                            86400000 +
                            1}{" "}
                          頁
                          <small>
                            {v.start} 〜 {v.last}
                          </small>
                        </>
                      ) : (
                        <>
                          {a.level} ・ {a.fields.length}欄 ・ 無料
                          <small>
                            {a.binding}　{a.years}年間
                          </small>
                        </>
                      )}
                    </button>
                    {screen === 1 && (
                      <button
                        className="link"
                        onClick={() => {
                          if (
                            !confirm(
                              a.name +
                                "（" +
                                v.start +
                                " 開始）とすべての記録を削除しますか？ この操作は取り消せません。",
                            )
                          )
                            return;
                          const books = lib.books.filter(
                            (_, index) => index !== i,
                          );
                          set({
                            books,
                            selected: Math.max(0, books.indexOf(b)),
                          });
                        }}
                      >
                        削除する
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : screen === 4 ? (
          <>
            <button disabled={busy} onClick={() => go(2)}>
              <ArrowLeft size={16} /> 標本室へ
            </button>
            <div className="detail">
              <div className="track">
                <div>
                  <Diagram kind={kind} busy={busy} />
                  <center>↓　スクロールで装丁を見る</center>
                </div>
              </div>
              <div>
                {" "}
                <small>
                  {number(kind)}　/　{item.binding}
                </small>
                <h2>{item.name}</h2>
                {item.description}
                <p>
                  {item.years}年間　・　{item.level}　・　1日{" "}
                  {item.fields.length} 欄（最大
                  {item.fields.reduce((s, f) => s + f.limit, 0)}字）
                </p>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => {
                    animate(true);
                    setTimeout(() => {
                      set({
                        books: [...lib.books, acquire(kind)],
                        selected: lib.books.length,
                      });
                      animate(false);
                      go(1);
                    }, 940);
                  }}
                >
                  {busy ? "製本中…" : "無料で入手する"}
                </button>
                <h3>紙面見本</h3>
                <Paper day={today} book={acquire(kind)} />
              </div>
            </div>
          </>
        ) : (
          <div className="editor">
            <div className="row">
              <button onClick={() => go(1)}>‹ 本棚</button>
              <button onClick={() => setDate(today > b.last ? b.last : today)}>
                今日
              </button>
              {status}
            </div>
            <div className="row">
              <button
                disabled={date <= b.start}
                onClick={() => setDate(shift(date, -1))}
              >
                <ChevronLeft />
              </button>
              <input
                aria-label="日付"
                type="date"
                value={date}
                min={b.start}
                max={b.last}
                onChange={(e) => {
                  if (e.target.validity.valid && e.target.value)
                    setDate(e.target.value);
                }}
              />
              <button
                disabled={date >= b.last}
                onClick={() => setDate(shift(date, 1))}
              >
                <ChevronRight />
              </button>
            </div>
            <Landscape
              key={date}
              day={date}
              kind={b.kind}
              values={b.pages[date]?.values ?? {}}
              today={today}
            />
            <Paper book={b} day={date} update={change} />
            <p>
              {editable(b, date, false, now)
                ? "翌朝 5 時まで編集できます"
                : date > today &&
                    t.fields.some((f) => f.plan) &&
                    editable(b, date, true, now)
                  ? "予定のみ記入できます"
                  : "閲覧のみ"}
            </p>
          </div>
        )}
      </main>
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
connect()
  .then((store) => root.render(<App store={store} />))
  .catch(() =>
    root.render(
      "読み込み失敗。接続と保存設定を確認し、再読み込みしてください。",
    ),
  );
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js");
