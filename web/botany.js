// Sprites share a ground anchor, so the same art fits a row, a seed packet or a field guide.
const cache = new Map();
export const stages = [
  "Mầm",
  "Ra lá",
  "Phát triển",
  "Sắp thu",
  "Thu hoạch",
  "Mất trắng",
];
export function stageOf(age, days, damage = 0) {
  if (damage >= 100) return 5;
  const ratio = age / days;
  return ratio >= 1
    ? 4
    : ratio >= 0.72
      ? 3
      : ratio >= 0.4
        ? 2
        : ratio >= 0.16
          ? 1
          : 0;
}
const ink = "#28472f",
  fern = "#3f9943",
  grass = "#78bd36",
  lime = "#bedc46",
  jade = "#21805a",
  gold = "#ffcb39";
const hues = [
  fern,
  "#489437",
  "#69883f",
  "#91bc30",
  "#76b940",
  "#187a55",
  "#529950",
  "#4ba441",
  "#358341",
  "#439743",
  "#75a836",
  "#2b8747",
  "#567b46",
  "#729835",
  "#4b9c46",
  "#6d9c28",
  "#7eac32",
  "#508c37",
  "#34864c",
  "#598e36",
];
export function plant(index, stage) {
  const key = index + ":" + stage;
  if (cache.has(key)) return cache.get(key);
  const sprite = document.createElement("canvas");
  sprite.width = 256;
  sprite.height = 256;
  const c = sprite.getContext("2d");
  c.scale(2, 2);
  c.translate(64, 106);
  c.lineJoin = c.lineCap = "round";
  function paint(color, border = ink, w = 1.6) {
    c.fillStyle = color;
    c.fill();
    if (border) {
      c.lineWidth = w;
      c.strokeStyle = border;
      c.stroke();
    }
  }
  function oval(x, y, w, h, color, border = null, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    paint(color, border);
  }
  function line(color, w, ...pts) {
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function move(x, y, angle, draw) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    draw();
    c.restore();
  }
  function leaf(x, y, a, l, w, col, shape = 0) {
    move(x, y, a, () => {
      c.beginPath();
      c.moveTo(0, 0);
      if (shape === 1) {
        c.bezierCurveTo(-2 * w, -l * 0.58, -w, -l * 1.1, 0, -l * 0.8);
        c.bezierCurveTo(w, -l * 1.1, 2 * w, -l * 0.58, 0, 0);
      } else if (shape === 2) {
        for (const s of [-1, 1]) {
          if (s === 1) c.moveTo(0, 0);
          c.quadraticCurveTo(s * w * 0.42, -l * 0.32, s * w, -l * 0.42);
          c.quadraticCurveTo(s * w * 1.1, -l * 0.73, s * w * 0.51, -l * 0.63);
          c.quadraticCurveTo(s * w * 0.66, -l * 1.06, 0, -l);
        }
      } else {
        c.bezierCurveTo(-w * 1.25, -l * 0.3, -w, -l * 0.73, 0, -l);
        c.bezierCurveTo(w, -l * 0.85, w * 1.5, -l * 0.28, 0, 0);
      }
      paint(col);
      c.beginPath();
      c.moveTo(0, -2);
      c.quadraticCurveTo(-w * 0.94, -l * 0.5, 0, -l * 0.8);
      c.lineTo(0, -2);
      paint("#edff9f60", null);
      line("#d9f889a8", 1.25, 0, -1, 0, -l * 0.76);
    });
  }
  function flower(x, y, col = gold, r = 3) {
    for (let j = 0; j < 5; j++) {
      const a = j * 1.2566;
      oval(x + r * Math.cos(a), y + r * Math.sin(a), r * 0.78, r * 0.78, col);
    }
    oval(x, y, r * 0.62, r * 0.62, "#e57a21");
  }
  function fruit(x, y, w, h, col, angle = 0) {
    move(x, y, angle, () => {
      oval(0, 0, w, h, col, "#453826");
      oval(-w * 0.24, -h * 0.16, w * 0.58, h * 0.67, "#fff58d32");
      oval(-w * 0.4, -h * 0.42, w * 0.25, h * 0.15, "#fffacfaa", -0.6);
    });
  }
  function twig(x, y, a, l, col) {
    move(x, y, a, () => {
      line(ink, 3, 0, 0, 0, -l);
      for (let j = 0; j < 4; j++)
        for (let s of [-1, 1])
          leaf(
            0,
            -l * (0.24 + j * 0.18),
            s * 0.91,
            l * (0.36 - j * 0.043),
            l * 0.08,
            col,
          );
      leaf(0, -l * 0.78, 0, l * 0.33, l * 0.09, grass);
    });
  }
  const ripe = stage === 4,
    fruiting = stage >= 3,
    green = hues[index];
  oval(2, 2, stage === 0 ? 16 : 42, stage === 0 ? 5 : 10, "#32271550");
  if (stage === 5) {
    for (let s of [-1, 1]) {
      line("#634128", 5, 0, 1, s * 12, -30, s * 30, -19);
      leaf(s * 29, -18, s * 2.5, 22, 7, "#b6813c");
      leaf(0, 0, s * 1.5, 24, 9, "#d1a041");
    }
  } else if (stage === 0) {
    line(ink, 3, 0, 0, 0, -13);
    leaf(0, -11, -1.16, 20, 7, green);
    leaf(0, -12, 0.78, 23, 9, lime);
    oval(0, 1, 9, 3, "#613c23");
  } else {
    const size = [0, 0.55, 0.8, 0.94, 1][stage];
    c.scale(size, size);
    function crown(h = 55, shape = 0) {
      line(ink, 6, 0, 0, 0, -h);
      line(grass, 3, -1, 0, -1, -h);
      for (let j = 0; j < 3; j++)
        for (let s of [-1, 1])
          leaf(
            0,
            -h * (0.2 + j * 0.34),
            s * (1.5 - j * 0.4),
            40 - j * 5,
            12 - j,
            j === 2 ? grass : green,
            shape,
          );
    }
    function trellis() {
      for (const s of [-1, 1]) line("#885128", 5, s * 33, 0, s * 24, -79);
      for (let y of [-25, -48, -69]) line("#dfae62", 4, -33, y, 33, y);
      line(ink, 4, -19, 0, 14, -26, -12, -52, 12, -80);
      for (let j = 0; j < 6; j++)
        leaf(
          j % 2 ? 8 : -8,
          -12 - j * 11,
          (j % 2 ? 1 : -1) * 1.04,
          37,
          14,
          j > 3 ? grass : green,
          1,
        );
    }
    function fan(count, l, w, shape = 0) {
      for (let j = 0; j < count; j++)
        leaf(
          0,
          0,
          ((j - (count - 1) / 2) * 2.8) / (count - 1),
          l + 9 * Math.sin(j * 2.7),
          w,
          j % 2 ? green : grass,
          shape,
        );
    }
    if (stage === 1) {
      fan(4, 53, 13, index % 3);
    } else
      switch (index) {
        case 0: // Water spinach: narrow arrow leaves on long hollow stalks.
          for (let j = -2; j <= 2; j++)
            move(j * 5, 0, j * 0.32, () => {
              line("#295939", 4, 0, 0, 0, -48);
              leaf(0, -25, -0.84, 30, 7, fern);
              leaf(0, -34, 0.98, 24, 6, grass);
              leaf(0, -46, 0, 31, 8, green);
            });
          if (ripe) flower(17, -52, "#fff1ff", 5);
          break;
        case 1:
          line("#936137", 5, 4, 0, 4, -85);
          crown(58, 2);
          for (const [x, y] of [
            [-18, -46],
            [15, -52],
            [26, -28],
            [-6, -20],
            [-29, -24],
          ]) {
            if (fruiting) {
              fruit(x, y, 13, 12, ripe ? "#ef3a26" : "#e6b13e");
              line(ink, 3, x - 6, y - 10, x, y - 8, x + 6, y - 11);
              line(ink, 3, x, y - 9, x + 2, y - 15);
            } else flower(x, y);
          }
          break;
        case 2:
          fan(6, 56, 17, 1);
          if (fruiting)
            for (let j = -1; j <= 1; j++)
              fruit(
                j * 21,
                -5 + Math.abs(j) * 4,
                16,
                10,
                ripe ? "#a34468" : "#bd786e",
                j * 0.55 - 0.25,
              );
          break;
        case 3:
          for (let j = -2; j <= 2; j++) {
            leaf(
              0,
              2,
              j * 0.6,
              78 - Math.abs(j) * 10,
              17,
              j % 2 ? green : grass,
              2,
            );
            line("#dff59c", 5, 0, 1, j * 10, -26);
          }
          leaf(0, 3, 0.22, 39, 12, lime, 2);
          break;
        case 4:
          for (let k = 0; k < 3; k++)
            for (let j = 0; j < 9; j++) {
              const a = j * 0.698 + k * 0.5;
              oval(
                Math.cos(a) * (33 - k * 10),
                -28 + Math.sin(a) * (20 - k * 5) - k * 3,
                16 - k * 2,
                17 - k * 3,
                [fern, grass, lime][k],
                ink,
                a,
              );
            }
          leaf(-9, -19, 0.82, 26, 10, "#e0ec72", 2);
          break;
        case 5:
          line("#863550", 5, -16, 0, 10, -26, -7, -55, 7, -85);
          for (let j = 0; j < 5; j++)
            leaf(
              j % 2 ? 7 : -7,
              -10 - j * 14,
              (j % 2 ? 1 : -1) * 1.05,
              39,
              17,
              j > 2 ? fern : jade,
              1,
            );
          if (fruiting)
            for (let j = 0; j < 6; j++)
              fruit(11 + (j % 2) * 7, -59 + j * 6, 5, 5, "#603769");
          break;
        case 6:
          for (let j = -3; j <= 3; j++)
            move(j * 7, 0, j * 0.1, () => {
              line("#236f56", 7, 0, 0, 0, -64 - 12 * Math.sin(j * 2));
              line("#96d55b", 2, -1, -10, -1, -61 - 12 * Math.sin(j * 2));
              line("#fff2c3", 7, 0, 0, 0, -18);
              oval(0, 0, 5, 7, "#fff4d9", ink);
            });
          if (ripe) flower(16, -70, "#fff7e1", 6);
          break;
        case 7:
          for (let j = -3; j <= 3; j++)
            move(0, 0, j * 0.33, () => {
              const l = 62 - Math.abs(j) * 6;
              line("#429447", 3, 0, 0, 0, -l);
              for (const s of [-1, 0, 1])
                leaf(0, -l + 10, s * 0.88, 23, 8, j % 2 ? green : grass, 2);
            });
          break;
        case 8:
          trellis();
          flower(28, -71);
          if (fruiting)
            for (let j = -1; j <= 1; j++)
              move(j * 23, -34 + j * 6, 0.2 + j * 0.28, () => {
                fruit(0, 0, 8, ripe ? 25 : 14, "#36924a");
                line("#b7e464", 2, -3, -11, -3, 10);
                oval(3, -7, 1, 2, lime);
                oval(3, 4, 1, 2, lime);
              });
          break;
        case 9:
          trellis();
          flower(-19, -70, "#ffe6ff", 4);
          if (fruiting)
            for (let j = -2; j <= 2; j++)
              move(j * 13, -58 + 8 * Math.cos(j * 2), j * 0.1, () => {
                for (const [w, col] of [
                  [8, ink],
                  [5, ripe ? lime : grass],
                ]) {
                  c.beginPath();
                  c.moveTo(0, 0);
                  c.quadraticCurveTo(10, 23, -2, ripe ? 47 : 28);
                  c.lineWidth = w;
                  c.strokeStyle = col;
                  c.stroke();
                }
              });
          break;
        case 10:
          crown(50, 2);
          flower(5, -57, "#fff5a5", 8);
          if (fruiting)
            for (const s of [-1, 1]) {
              leaf(13 * s, -17, s * 0.32, ripe ? 56 : 36, 8, "#a3c935");
              line("#55832a", 3, 13 * s, -18, 25 * s, -54);
            }
          break;
        case 11:
          crown(57);
          if (fruiting)
            for (let j = -2; j <= 2; j++)
              move(j * 15, -49 + Math.abs(j) * 7, j * 0.45, () => {
                c.beginPath();
                c.moveTo(-6, 0);
                c.quadraticCurveTo(10, -9, 7, 11);
                c.quadraticCurveTo(6, 28, -8, 32);
                c.quadraticCurveTo(0, 21, -6, 0);
                paint(ripe ? "#ff3628" : "#ef9c22", "#753621");
                line("#ffac60", 2, 2, 3, 3, 13);
                line(ink, 4, 0, -6, 0, 0);
              });
          break;
        case 12:
          crown(55, 1);
          flower(28, -62, "#ca90fa", 4);
          if (fruiting)
            for (let s of [-1, 1]) {
              fruit(s * 18, -27, 13, ripe ? 23 : 15, "#723299", s * 0.38);
              leaf(s * 12, -43, s * 2.4, 14, 7, fern);
            }
          break;
        case 13:
        case 14:
          if (index === 13) fan(5, 64, 11, 2);
          else for (let j = -2; j <= 2; j++) twig(0, -23, j * 0.47, 42, green);
          if (fruiting)
            for (let j = -1; j <= 1; j++)
              move(j * 18, -21 + Math.abs(j) * 4, j * 0.32, () => {
                c.beginPath();
                c.moveTo(-10, 1);
                c.quadraticCurveTo(0, -9, 10, 1);
                c.quadraticCurveTo(10, 17, 0, 34);
                c.quadraticCurveTo(-11, 13, -10, 1);
                paint(index === 13 ? "#fff7db" : "#ff8526", "#894724");
                for (let k = 0; k < 3; k++)
                  line(
                    index === 13 ? "#d1bf8f" : "#cf5016",
                    1.5,
                    -7 + k,
                    6 + k * 6,
                    -2 + k,
                    6 + k * 6,
                  );
              });
          break;
        case 15:
          line("#51802b", 7, 0, 0, 0, -85);
          for (let j = 0; j < 5; j++)
            leaf(
              0,
              -5 - j * 13,
              (j % 2 ? 1 : -1) * 1.1,
              49 - j * 4,
              9,
              j % 2 ? green : grass,
            );
          for (let j = -2; j <= 2; j++)
            line("#ce8d30", 2, 0, -77, j * 6, -95 + Math.abs(j) * 3);
          if (fruiting)
            for (let s of [-1, 1])
              move(s * 15, -46, s * 0.38, () => {
                fruit(0, 0, 10, 21, ripe ? gold : "#f2ef87");
                for (let j = -2; j <= 2; j++)
                  line("#d3831d", 1, -7, j * 6, 7, j * 6);
                leaf(0, 27, 0.61, 37, 8, grass);
                leaf(0, 27, -0.54, 30, 7, green);
              });
          break;
        case 16:
          for (let j = -2; j <= 2; j++)
            move(0, 0, j * 0.45, () => {
              line(ink, 3, 0, 0, 0, -53);
              for (let y of [-37, -54])
                for (let s of [-1, 1])
                  oval(s * 8, y, 8, 13, j % 2 ? green : grass, ink, s * 0.7);
            });
          if (fruiting)
            for (let j = -1; j <= 1; j++)
              move(j * 22, -6, j * 0.4 - 0.6, () => {
                for (let k of [-6, 6]) fruit(0, k, 9, 10, "#e5ac57");
                line("#97632f", 1, -4, -11, 3, 11);
              });
          break;
        case 17:
        case 18:
        case 19: {
          for (let j = -2; j <= 2; j++)
            leaf(
              0,
              -3,
              j * 0.68,
              51,
              16,
              j % 2 ? green : grass,
              index === 18 ? 2 : 1,
            );
          flower(-36, -28, gold, 4);
          if (!fruiting) break;
          move(4, -19, 0, () => {
            const radius = ripe ? 1 : 0.65;
            c.scale(radius, radius);
            line("#624125", 6, 0, -12, -3, -27, 4, -33);
            if (index === 17) {
              for (let j = -2; j <= 2; j++)
                fruit(j * 11, 0, 15, 24 - Math.abs(j) * 2, "#f98517");
            } else {
              fruit(0, 0, 32, 24, index === 18 ? "#439544" : "#e4ae58");
              c.save();
              c.beginPath();
              c.ellipse(0, 0, 31, 23, 0, 0, Math.PI * 2);
              c.clip();
              if (index === 18)
                for (let j = -2; j <= 2; j++) {
                  c.beginPath();
                  c.moveTo(j * 6, -24);
                  c.bezierCurveTo(j * 19, -10, j * 18, 10, j * 7, 24);
                  c.strokeStyle = "#175d40";
                  c.lineWidth = 5;
                  c.stroke();
                }
              else
                for (let j = -4; j <= 4; j++)
                  for (const s of [-1, 1])
                    line(
                      "#fff3b6",
                      1.6,
                      j * 12 - 25 * s,
                      -25,
                      j * 12 + 25 * s,
                      25,
                    );
              c.restore();
            }
          });
          break;
        }
        default:
          throw Error("Thiếu hình giống " + index);
      }
  }
  cache.set(key, sprite);
  return sprite;
}
export function preview(index, stage = 4) {
  const src = plant(index, stage);
  const el = src.cloneNode();
  el.getContext("2d").drawImage(src, 0, 0);
  return el;
}
