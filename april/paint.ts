import plate from "./atelier.png";
type Brush = CanvasRenderingContext2D;
export type Paint = (progress: number) => void;
function surface(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d")!;
}
const clamp = (n: number) => Math.max(0, Math.min(n, 1));
function ease(p: number, start: number, end: number) {
  const u = clamp((p - start) / (end - start));
  return u * u * (3 - 2 * u);
}

// Find arrival times by travelling along the ink rather than sweeping the
// bounding box. White gaps are expensive, but small breaks in a twig are OK.
function growthMap(tree: Brush) {
  const n = 256,
    mini = surface(n, n);
  mini.drawImage(tree.canvas, 0, 0, n, n);
  const pixels = mini.getImageData(0, 0, n, n).data;
  const time = new Uint16Array(n * n).fill(65535);
  const queue: number[][] = [];
  function visit(i: number, t: number) {
    if (t >= time[i] || t >= 1600) return;
    time[i] = t;
    (queue[t] ??= []).push(i);
  }
  for (let x = 12; x < 112; x++) visit(246 * n + x, Math.abs(x - 48));
  for (let t = 0; t < queue.length; t++) {
    for (const i of queue[t] ?? []) {
      if (time[i] !== t) continue;
      for (const dy of [-1, 0, 1])
        for (const dx of [-1, 0, 1]) {
          const x = (i % n) + dx,
            j = i + dx + n * dy;
          if (x < 0 || x >= n || j < 0 || j >= time.length) continue;
          visit(j, t + (dx && dy ? 4 : 3) + (pixels[4 * j + 3] < 5 ? 19 : 0));
        }
    }
  }
  const mask = mini.createImageData(n, n);
  return {
    arrival: (x: number, y: number) => time[(y >> 2) * n + (x >> 2)] / 1600,
    reveal(c: Brush, p: number) {
      const edge = p * 1650;
      for (let i = 0; i < time.length; i++)
        mask.data[i * 4 + 3] = 255 * clamp((edge - time[i]) / 50);
      mini.putImageData(mask, 0, 0);
      c.save();
      c.globalCompositeOperation = "destination-in";
      c.drawImage(mini.canvas, 0, 0, 1024, 1024);
      c.restore();
    },
  };
}

// Registration points measured on the original branch tips, in plate pixels.
const tips = [
  [140, 137],
  [180, 105],
  [231, 68],
  [266, 128],
  [307, 108],
  [361, 153],
  [393, 110],
  [435, 145],
  [470, 82],
  [533, 58],
  [579, 99],
  [632, 66],
  [674, 119],
  [743, 104],
  [800, 85],
  [867, 63],
  [853, 134],
  [97, 238],
  [167, 203],
  [224, 190],
  [181, 297],
  [110, 344],
  [62, 390],
  [161, 405],
  [204, 324],
  [321, 340],
  [439, 297],
  [503, 268],
  [565, 242],
  [621, 250],
  [679, 224],
  [748, 231],
  [811, 199],
  [840, 249],
  [910, 190],
  [689, 302],
  [756, 322],
  [796, 347],
  [624, 353],
  [563, 355],
  [640, 431],
  [711, 421],
  [753, 445],
  [433, 444],
  [480, 485],
  [538, 498],
  [589, 477],
  [607, 537],
  [677, 552],
  [252, 654],
  [214, 634],
];
type Crop = [number, number, number, number];
const blooms: Crop[] = [
  [548, 792, 316, 220],
  [853, 803, 307, 211],
  [1175, 804, 233, 210],
];
function sprig(sheet: HTMLCanvasElement, idx: number) {
  const [x, y, w, h] = blooms[idx];
  const c = surface(w, h);
  // Exclude neighbouring specimens in the lower margin.
  if (idx === 0) {
    c.clip(new Path2D("M0 0H316V130L240 220H0Z"));
  }
  if (idx === 1) {
    c.clip(new Path2D("M0 0H307V211H0V140L25 110Z"));
  }
  c.drawImage(sheet, x, y, w, h, 0, 0, w, h);
  return c.canvas;
}
function prepareTree(sheet: HTMLCanvasElement) {
  const tree = surface(1024, 1024);
  tree.clip(new Path2D("M0 0H1024V226L913 250V392L835 414V614H541V1024H0Z"));
  tree.drawImage(sheet, 0, 0);
  const map = growthMap(tree);
  const flowers = blooms.map((_, i) => sprig(sheet, i));
  return (ctx: Brush, p: number) => {
    ctx.clearRect(0, -80, 1024, 1104);
    if (!p) return;
    ctx.drawImage(tree.canvas, 0, 0);
    if (p < 0.64) map.reveal(ctx, p / 0.64);
    for (let i = 0; i < tips.length; i++) {
      const [x, y] = tips[i];
      const begin =
        Math.max(0.27, map.arrival(x, y) * 0.64) +
        0.025 +
        ((i * 37) % 19) / 100;
      const amount = ease(p, begin, begin + 0.155);
      if (!amount) continue;
      const scale = (0.21 + ((i * 23) % 17) * 0.011) * amount;
      const flower = flowers[i % 3];
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(i % 4 === 0 ? -1 : 1, 1);
      ctx.rotate(
        ((((i * 47) % 115) - 75) * Math.PI) / 180 + (1 - amount) * 0.33,
      );
      ctx.scale(scale, scale * (0.45 + 0.55 * amount));
      ctx.drawImage(flower, -flower.width * 0.13, -flower.height * 0.91);
      ctx.restore();
    }
  };
}

// Curved boundaries follow the actual eaves and lintels on the plate.
// Each story is exposed from the sill up, then from ridge to eave tips.
const seams = [
  "M820 801H1536",
  "M820 727L1020 719 1287 706 1378 724H1536",
  "M820 632L1020 625 1110 609 1282 581 1376 640H1536",
  "M820 508L864 520Q944 553 1100 509Q1280 493 1327 454Q1400 548 1536 552",
  "M820 464L1044 475 1252 427 1330 483H1536",
  "M820 377L913 379Q980 408 1140 353Q1244 341 1303 292Q1381 393 1536 397",
  "M820 340L1082 352 1233 286 1324 354H1536",
  "M820 239L962 239Q1034 259 1161 174L1198 163 1275 131 1536 148",
  "M820 -1H1536",
];
function prepareTower(sheet: HTMLCanvasElement) {
  const base = surface(700, 805);
  base.translate(-836, 0);
  base.clip(
    new Path2D(
      "M1000 0H1536V798H836V625L854 522 868 501 896 404 910 389 924 356 938 249 1010 222Z",
    ),
  );
  base.drawImage(sheet, 0, 0);
  const levels = seams.map((d) => new Path2D(d + "V-5H820Z"));
  const starts = [0.19, 0.29, 0.38, 0.47, 0.56, 0.64, 0.72, 0.83];
  return (ctx: Brush, p: number) => {
    ctx.clearRect(0, 0, 700, 805);
    if (p < starts[0]) return;
    ctx.save();
    ctx.translate(-836, 0);
    // The uncut underlay prevents hairline seams between completed layers.
    let layer = starts.filter((begin) => p >= begin).length - 1;
    if (p >= 0.98) layer = 8;
    function reveal(i: number, amount: number) {
      ctx.save();
      ctx.clip(levels[i]);
      if (i < 8) {
        const band = new Path2D(levels[i]);
        band.addPath(levels[i + 1]);
        ctx.clip(band, "evenodd");
        const roof = [2, 4, 6].includes(i);
        const bottom = [801, 727, 640, 520, 483, 397, 354, 240][i];
        const height = [105, 156, 195, 103, 200, 122, 232, 241][i];
        ctx.beginPath();
        if (roof) {
          const ridge = [0, 0, 1325, 0, 1303, 0, 1284][i];
          ctx.rect(ridge - 500 * amount, 0, 900 * amount, 810);
        } else ctx.rect(820, bottom - height * amount, 716, height * amount);
        ctx.clip();
      }
      ctx.drawImage(base.canvas, 836, 0);
      ctx.restore();
    }
    if (layer > 0) {
      ctx.save();
      const lower = new Path2D("M820 -5H1536V810H820Z");
      lower.addPath(levels[layer]);
      ctx.clip(lower, "evenodd");
      ctx.drawImage(base.canvas, 836, 0);
      ctx.restore();
    }
    if (layer < 8)
      reveal(layer, ease(p, starts[layer], starts[layer + 1] ?? 0.98));
    ctx.restore();
  };
}

async function prepare() {
  const image = new Image();
  image.src = plate;
  await image.decode();
  const c = surface(image.width, image.height);
  c.drawImage(image, 0, 0);
  const rgba = c.getImageData(0, 0, image.width, image.height);
  const data = rgba.data;
  // Soft paper key retains fine ink and pale washes without white matte edges.
  for (let i = 0; i < data.length; i += 4) {
    const density = 255 - Math.min(data[i], data[i + 1], data[i + 2]);
    const alpha = clamp((density - 5) / 32);
    if (alpha > 0)
      for (let j = i; j < i + 3; j++) data[j] = 255 - (255 - data[j]) / alpha;
    data[i + 3] = 255 * alpha;
  }
  c.putImageData(rgba, 0, 0);
  return {
    tree: prepareTree(c.canvas),
    tower: prepareTower(c.canvas),
    sheet: c.canvas,
  };
}
let cache: ReturnType<typeof prepare> | undefined;
export function artwork() {
  return (cache ??= prepare());
}
