import { useLayoutEffect, useState, useRef } from "react";
import { letters } from "./model";

const font = () =>
  document.fonts
    .load("16px FolioMincho")
    .then((fonts) => fonts.length > 0)
    .catch(() => false);
export function WritingField({
  value,
  label,
  locked,
  rows,
  width,
  save,
}: {
  value: string;
  label: string;
  locked: boolean;
  rows: number;
  width: number;
  save: (s: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const composing = useRef(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [scale, resize] = useState(1);
  const [ready, load] = useState<boolean | null>(null);
  const [overflow, warn] = useState(false);
  const [legacy, setLegacy] = useState(false);
  const w = width === 1 ? 152 : 320,
    h = 28 * rows;
  useLayoutEffect(() => {
    font().then(load);
    const node = box.current!;
    const measure = () => resize(node.clientWidth / w);
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    measure();
    return () => observer.disconnect();
  }, [w]);
  useLayoutEffect(() => {
    const el = input.current!;
    if (ready && !composing.current)
      setLegacy(el.scrollHeight > h || el.scrollWidth > w);
  }, [ready, value, h, w]);
  function commit(el: HTMLTextAreaElement) {
    setDraft(null);
    const raw = el.value;
    const caret = el.selectionEnd;
    const fits = () => el.scrollHeight <= h && el.scrollWidth <= w;
    const full = !fits();
    warn(full);
    if (!full || (legacy && raw.length < value.length)) {
      save(raw);
      return;
    }
    // Only trim the new insertion. Never overwrite text after the caret.
    const suffix = raw.slice(caret);
    let start = 0;
    while (start < caret && value[start] === raw[start]) start++;
    const prefix = raw.slice(0, start);
    const inserted = letters(raw.slice(start, caret));
    let lo = 0,
      hi = inserted.length;
    const candidate = (n: number) =>
      prefix + inserted.slice(0, n).join("") + suffix;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      el.value = candidate(mid);
      if (fits()) lo = mid;
      else hi = mid - 1;
    }
    el.value = lo ? candidate(lo) : value;
    const pos = lo ? el.value.length - suffix.length : start;
    el.setSelectionRange(pos, pos);
    el.scrollTop = 0;
    if (lo) save(el.value);
  }
  return (
    <>
      <div ref={box} className="writing" style={{ height: h * scale }}>
        <textarea
          ref={input}
          aria-label={label}
          readOnly={locked || !ready}
          style={{ width: w, height: h, transform: "scale(" + scale + ")" }}
          value={draft ?? value}
          onCompositionStart={() => {
            composing.current = true;
          }}
          onCompositionEnd={(e) => {
            composing.current = false;
            commit(e.currentTarget);
          }}
          onChange={(e) => {
            if (composing.current) setDraft(e.currentTarget.value);
            else commit(e.currentTarget);
          }}
          onScroll={(e) => {
            if (!composing.current) e.currentTarget.scrollTop = 0;
          }}
        />
      </div>
      {legacy ? (
        <details>
          <summary>以前の記録を全文表示</summary>
          <div style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {value}
          </div>
        </details>
      ) : ready === false ? (
        <i>書体の読み込みに失敗しました。再読み込みしてください。</i>
      ) : (
        overflow && <i role="status">欄に収まる範囲で入力してください</i>
      )}
    </>
  );
}
