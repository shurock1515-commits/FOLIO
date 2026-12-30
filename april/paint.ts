import { wash } from "./brush";
import lake from "./lake.png";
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
function prepareLake(image: HTMLImageElement) {
  const mist = wash(image.width, image.height, 4);
  // Follow the two ridgelines, distant orchard, shore, then the reeds.
  mist.stroke(
    0,
    0.047,
    [0, 412, 48],
    [176, 376, 81],
    [330, 451, 65],
    [588, 408, 108],
    [850, 478, 88],
    [1240, 357, 73],
    [1540, 426, 91],
    [1780, 391, 52],
  );
  mist.stroke(
    0.024,
    0.074,
    [1780, 501, 44],
    [1450, 487, 99],
    [1260, 494, 74],
    [931, 531, 106],
    [584, 501, 64],
    [337, 497, 107],
    [12, 551, 81],
  );
  mist.stroke(
    0.06,
    0.105,
    [0, 590, 47],
    [390, 594, 62],
    [974, 615, 27],
    [1392, 599, 55],
    [1780, 602, 42],
  );
  mist.stroke(
    0.078,
    0.125,
    [1780, 780, 92],
    [1585, 699, 112],
    [1120, 659, 70],
    [617, 715, 86],
    [245, 695, 88],
    [2, 839, 148],
  );
  mist.stroke(
    0.03,
    0.11,
    [0, 242, 158],
    [573, 188, 216],
    [927, 268, 178],
    [1512, 153, 217],
    [1774, 202, 163],
  );
  mist.stroke(
    0.1,
    0.15,
    [0, 826, 119],
    [520, 805, 93],
    [1176, 832, 91],
    [1762, 865, 130],
  );
  mist.finish(0.198);
  return (ctx: Brush, p: number) => {
    ctx.clearRect(0, 0, image.width, image.height);
    if (p === 0) return;
    ctx.drawImage(image, 0, 0);
    if (p < 0.198) mist.apply(ctx, p);
  };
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
  const wood = wash(1024, 1024, 4);
  // The large brush twists with the trunk. Thin twigs instead use the
  // ink-distance graph above, so a wash cannot jump to a nearby branch.
  wood.stroke(
    0.113,
    0.154,
    [8, 994, 20],
    [164, 946, 91],
    [321, 962, 58],
    [518, 987, 20],
  );
  wood.stroke(
    0.133,
    0.242,
    [182, 998, 91],
    [219, 824, 124],
    [187, 745, 96],
    [92, 669, 83],
    [136, 558, 92],
    [262, 478, 76],
    [368, 399, 55],
  );
  wood.stroke(
    0.224,
    0.307,
    [314, 427, 29],
    [275, 345, 42],
    [334, 274, 27],
    [334, 209, 19],
    [232, 171, 9],
    [188, 114, 6],
  );
  wood.stroke(
    0.256,
    0.347,
    [319, 301, 18],
    [384, 222, 22],
    [460, 149, 14],
    [539, 122, 11],
    [665, 162, 6],
    [856, 65, 3],
  );
  wood.stroke(
    0.212,
    0.302,
    [197, 558, 32],
    [327, 509, 23],
    [465, 483, 9],
    [612, 541, 4],
  );
  wood.stroke(
    0.238,
    0.326,
    [350, 410, 46],
    [406, 340, 31],
    [519, 332, 15],
    [591, 277, 10],
    [727, 246, 5],
    [894, 185, 2],
  );
  for (let i = 0; i < time.length; i++) {
    const ink = 0.124 + 0.276 * clamp(time[i] / 1330);
    wood.time[i] = Math.min(wood.time[i], ink);
  }
  // Preserve the registration time for the original flower locations.
  wood.finish(0.425);
  return {
    wood,
    arrival: (x: number, y: number) => time[(y >> 2) * n + (x >> 2)] / 1600,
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
  const finalFlowers: ((ctx: Brush) => void)[] = [];
  const petals = surface(1024, 1104);
  const bloom = wash(1024, 1104, 3);
  for (let i = 0; i < tips.length; i++) {
    const [x, y] = tips[i];
    const dist = map.arrival(x, y);
    if (dist > 1) continue;
    const start = 0.345 + dist * 0.089 + ((i * 37) % 19) * 0.004;
    const scale = 0.21 + ((i * 23) % 17) * 0.011;
    const flower = flowers[i % 3];
    // Use the same registered scale, angle and attachment as the original.
    function layFlower(c: Brush) {
      c.save();
      c.translate(x, y);
      c.scale(i % 4 === 0 ? -1 : 1, 1);
      c.rotate(((((i * 47) % 115) - 75) * Math.PI) / 180);
      c.scale(scale, scale);
      c.drawImage(flower, -flower.width * 0.13, -flower.height * 0.91);
      const pose = c.getTransform();
      c.restore();
      return pose;
    }
    finalFlowers.push(layFlower);
    petals.save();
    petals.translate(0, 80);
    const pose = layFlower(petals);
    const dab = (u: number, v: number, r: number): [number, number, number] => {
      const pt = pose.transformPoint({
        x: u * flower.width,
        y: v * flower.height,
      });
      return [pt.x, pt.y, r * scale];
    };
    bloom.stroke(
      start,
      start + 0.031,
      dab(0, 0, 12),
      dab(0.21, -0.29, 72),
      dab(0.46, -0.62, 74),
      dab(0.74, -0.71, 17),
    );
    bloom.stroke(
      start + 0.013,
      start + 0.044,
      dab(0.15, -0.48, 33),
      dab(0.52, -0.21, 65),
      dab(0.69, -0.37, 21),
    );
    petals.restore();
  }
  bloom.finish(0.565);
  const bloomsPass = surface(1024, 1104);
  return (ctx: Brush, p: number) => {
    ctx.clearRect(0, -80, 1024, 1104);
    if (p <= 0.113) return;
    ctx.drawImage(tree.canvas, 0, 0);
    if (p < 0.425) map.wood.apply(ctx, p);
    if (p < 0.995)
      map.wood.tone(ctx, 0.113 + clamp((p - 0.844) / 0.151) * 0.312);
    if (p <= 0.345) return;
    // Compositing the sprigs directly avoids an extra round of alpha rounding
    // at the intersections of semi-transparent petals and fine twigs.
    if (p >= 0.995) {
      for (const lay of finalFlowers) lay(ctx);
      return;
    }
    bloomsPass.clearRect(0, 0, 1024, 1104);
    bloomsPass.drawImage(petals.canvas, 0, 0);
    if (p < 0.565) bloom.apply(bloomsPass, p);
    bloom.tone(bloomsPass, 0.345 + clamp((p - 0.85) / 0.145) * 0.22);
    ctx.drawImage(bloomsPass.canvas, 0, -80);
  };
}

function prepareTower(sheet: HTMLCanvasElement) {
  const base = surface(700, 805);
  base.translate(-836, 0);
  base.clip(
    new Path2D(
      "M1000 0H1536V798H836V625L854 522 868 501 896 404 910 389 924 356 938 249 1010 222Z",
    ),
  );
  base.drawImage(sheet, 0, 0);
  const ink = wash(700, 805, 2);
  // Coordinates below are relative to the original illustration sheet.
  function line(
    start: number,
    end: number,
    ...points: [number, number, number][]
  ) {
    ink.stroke(
      start,
      end,
      ...points.map(([x, y, r]): [number, number, number] => [x - 836, y, r]),
    );
  }
  line(
    0.51,
    0.553,
    [844, 769, 18],
    [958, 734, 59],
    [1134, 754, 49],
    [1293, 729, 57],
    [1473, 771, 24],
  );
  // Uprights, lattices, shadow under the beams and turned railings.
  function story(
    at: number,
    left: number,
    right: number,
    floor: number,
    height: number,
  ) {
    for (let j = 0; j < 7; j++) {
      const u = j / 6,
        x = left + (right - left) * u,
        y = floor - 14 * Math.sin(u * 3.5);
      line(
        at + j * 0.002,
        at + j * 0.002 + 0.012,
        [x, y, 9],
        [x - 2, y - height * 0.54, 13],
        [x, y - height, 7],
      );
    }
    line(
      at + 0.018,
      at + 0.033,
      [left, floor - height * 0.42, 21],
      [(left + right) / 2, floor - height * 0.58, height * 0.66],
      [right, floor - height * 0.46, height * 0.49],
    );
    line(
      at + 0.025,
      at + 0.038,
      [right + 23, floor, 8],
      [right - 58, floor - 17, 18],
      [left - 18, floor, 8],
    );
  }
  story(0.542, 1029, 1364, 719, 108);
  // Each roof is swept in two directions from its ridge. A second, narrower
  // return stroke picks up the curved soffit and the finials at the ends.
  line(
    0.575,
    0.604,
    [1328, 459, 13],
    [1281, 505, 46],
    [1172, 539, 55],
    [1043, 562, 47],
    [916, 553, 35],
    [863, 548, 11],
  );
  line(
    0.59,
    0.618,
    [1329, 467, 19],
    [1360, 535, 50],
    [1435, 573, 41],
    [1503, 561, 12],
  );
  line(
    0.601,
    0.626,
    [882, 570, 12],
    [1048, 592, 39],
    [1270, 549, 46],
    [1366, 594, 42],
    [1480, 598, 16],
  );
  story(0.62, 1061, 1333, 498, 62);
  line(
    0.655,
    0.686,
    [1303, 303, 17],
    [1247, 347, 46],
    [1146, 382, 47],
    [1028, 407, 41],
    [903, 406, 16],
  );
  line(
    0.668,
    0.698,
    [1305, 307, 12],
    [1355, 381, 47],
    [1417, 425, 34],
    [1463, 427, 10],
  );
  line(
    0.682,
    0.706,
    [921, 429, 14],
    [1075, 443, 35],
    [1252, 397, 41],
    [1330, 439, 39],
    [1443, 454, 14],
  );
  story(0.699, 1087, 1307, 347, 62);
  line(
    0.737,
    0.773,
    [1287, 153, 14],
    [1231, 198, 44],
    [1161, 231, 55],
    [1039, 263, 39],
    [946, 267, 13],
  );
  line(
    0.75,
    0.782,
    [1287, 158, 16],
    [1328, 230, 41],
    [1390, 285, 39],
    [1440, 300, 12],
  );
  line(
    0.768,
    0.802,
    [965, 283, 16],
    [1088, 305, 44],
    [1243, 253, 48],
    [1312, 302, 46],
    [1410, 318, 15],
  );
  line(
    0.79,
    0.844,
    [1183, 191, 28],
    [1181, 142, 19],
    [1184, 80, 21],
    [1184, 28, 18],
    [1184, 1, 3],
  );
  ink.finish(0.874);
  return (ctx: Brush, p: number) => {
    ctx.clearRect(0, 0, 700, 805);
    if (p <= 0.51) return;
    ctx.drawImage(base.canvas, 0, 0);
    if (p < 0.874) ink.apply(ctx, p);
    if (p < 1) ink.tone(ctx, 0.51 + clamp((p - 0.866) / 0.134) * 0.364);
  };
}

async function prepare() {
  const image = new Image();
  image.src = plate;
  const water = new Image();
  water.src = lake;
  await Promise.all([image.decode(), water.decode()]);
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
    lake: prepareLake(water),
    tree: prepareTree(c.canvas),
    tower: prepareTower(c.canvas),
    sheet: c.canvas,
  };
}
let cache: ReturnType<typeof prepare> | undefined;
export function artwork() {
  return (cache ??= prepare());
}
