export const brand = "FOLIO";
export const dateKey = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export function shift(key: string, n: number) {
  const d = new Date(key + "T12:00");
  d.setDate(d.getDate() + n);
  return dateKey(d);
}
function field(
  id: string,
  label: string,
  rows: number,
  width = 2,
  plan = false,
) {
  return {
    id,
    label,
    rows,
    width,
    plan,
    required: true,
    type: "text",
    limit: rows * (width === 1 ? 6 : 14),
  };
}
export const catalog = [
  {
    name: "DAILY",
    years: 1,
    level: "標準",
    binding: "革装丁",
    color: "#25453f",
    description: "朝の予定から夜の振り返りまで、一日を五つの小さな記録に。",
    fields: [
      field("plan", "今日の予定", 2, 2, true),
      field("event", "今日の出来事", 4),
      field("find", "今日の発見", 2, 1),
      field("mood", "今日の気分", 2, 1),
      field("note", "明日の自分へ", 2),
    ],
  },
  {
    name: "POCKET",
    years: 1,
    level: "初級",
    binding: "布装丁",
    color: "#935338",
    description: "忙しい日にも、短い言葉で残せる小さな一冊。",
    fields: [
      field("word", "今日の一言", 2),
      field("done", "今日の達成", 2, 1),
      field("next", "明日やること", 2, 1),
    ],
  },
  {
    name: "CHRONICLE",
    years: 1,
    level: "上級",
    binding: "上製本",
    color: "#353955",
    description: "広い罫線の上で、出来事と思考をじっくりたどる一日一頁。",
    fields: [
      field("story", "今日の出来事", 12),
      field("thought", "今日考えたこと", 5),
      field("rate", "今日の評価", 1),
    ],
  },
];
export type Page = {
  values: Record<string, string>;
  complete: boolean;
  publicFields: string[];
  published: boolean;
};
export function acquire(kind: number) {
  const start = dateKey(),
    end = new Date(start + "T12:00");
  end.setFullYear(end.getFullYear() + catalog[kind].years);
  return {
    kind,
    start,
    last: shift(dateKey(end), -1),
    abandoned: false,
    pages: {} as Record<string, Page>,
  };
}
export type Book = ReturnType<typeof acquire>;
export function editable(
  b: Book,
  day: string,
  plan: boolean,
  now = new Date(),
) {
  return (
    !b.abandoned &&
    day >= b.start &&
    day <= b.last &&
    now < new Date(shift(day, 1) + "T05:00") &&
    (day <= dateKey(now) || plan)
  );
}
export const blank = (): Page => ({
  values: {},
  complete: false,
  publicFields: [],
  published: false,
});
export const fresh = () => ({ books: [acquire(0)], selected: 0 });
export type Library = ReturnType<typeof fresh>;

export function completed(
  kind: number,
  day: string,
  values: Page["values"],
  today = dateKey(),
) {
  return (
    day <= today &&
    catalog[kind].fields.every((f) => !f.required || !!values[f.id]?.trim())
  );
}
const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });
export function letters(value: string) {
  return Array.from(segmenter.segment(value), (part) => part.segment);
}
