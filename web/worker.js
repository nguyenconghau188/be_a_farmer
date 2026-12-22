// Joint coordinates are measured from the worker's feet. The animation clock
// never advances the simulation or sends a command.
export function drawWorker(c, t, action, hired, back, face) {
  const walk = action === "walk",
    idle = action === "idle",
    phase = t * (walk ? 0.014 : 0.008);
  const swing = Math.sin(phase),
    bend = walk || idle ? 0 : (1 - Math.cos(phase)) * 0.5;
  const stroke = (color, w, ...coords) => {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.beginPath();
    for (let i = 0; i < coords.length; i += 2)
      c.lineTo(coords[i], coords[i + 1]);
    c.stroke();
  };
  const oval = (x, y, w, h, color, a = 0) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, a, 0, Math.PI * 2);
    c.fill();
  };
  const shirt = hired ? "#dc6439" : "#229a9c",
    ink = "#392c28",
    skin = "#ffbc7c";
  c.save();
  c.lineCap = c.lineJoin = "round";
  c.scale(face, 1);
  oval(1, 0, 22, 6, "#361f2050");
  const hip = -20 + (walk ? Math.abs(swing) * 2 : 2 * bend);
  for (const s of [-1, 1]) {
    const step = walk ? swing * s : 0;
    const foot = s * 6 + step * 9,
      lift = walk ? Math.max(0, s * Math.cos(phase)) * 7 : 0;
    const knee = s * 5 + step * 5 + lift * 0.8 + bend * 4;
    stroke("#213c54", 9, s * 5, hip, knee, -12 - lift * 0.5, foot, -4 - lift);
    stroke("#513328", 8, foot, -5 - lift, foot + 4, -4 - lift);
    stroke("#965831", 2, foot - 2, -7 - lift, foot + 5, -6 - lift);
  }
  c.translate(0, hip);
  c.rotate(bend * 0.4 + (idle ? Math.sin(t * 0.003) * 0.035 : 0));
  const arm = (s, ex, ey, hx, hy) => {
    stroke(ink, 9, s * 8, -13, ex, ey, hx, hy);
    stroke(shirt, 7, s * 8, -13, ex, ey);
    stroke(skin, 6, ex, ey, hx, hy);
    oval(hx, hy, 4, 4, skin);
  };
  arm(1, 14, -8, 14 + (walk ? -swing * 10 : bend * 12), -2 - bend * 9);
  oval(0, -9, 13, 14, "#203940");
  oval(0, -10, 12, 13, shirt);
  stroke("#253e56", 5, -9, 1, 9, 1);
  stroke("#ffe6a3", 3, -2, 1, 2, 1);
  for (const s of [-1, 1]) stroke("#324c67", 3, s * 8, -20, s * 6, -5);
  if (back) {
    oval(0, -10, 10, 10, "#905337");
    stroke("#d49b52", 4, -7, -12, 7, -12);
  } else {
    stroke("#274c67", 8, -6, -4, 6, -4);
    stroke("#74c3c4", 2, -3, -6, 3, -6);
  }
  const hand = walk ? -swing * 11 : idle ? -11 : 17 + bend * 6,
    hy = walk || idle ? 1 : -10 + bend * 7;
  arm(-1, -15, -6, hand, hy);
  if (!idle && !walk) {
    c.save();
    c.translate(hand, hy);
    c.rotate(-bend * 0.4);
    if (action === "water") {
      c.rotate(0.35 * bend);
      stroke("#354a4a", 5, 4, 6, 19, 0, 26, -4);
      stroke("#9adadd", 3, 4, 6, 19, 0, 26, -4);
      oval(0, 6, 11, 9, "#317e8e");
      stroke("#82c6cf", 4, -8, 2, 8, 2);
      for (let j = 0; j < 8; j++) {
        let k = (t / 380 + j / 8) % 1;
        oval(26 + k * 11, -3 + 20 * k * k, 1.6, 2.5, "#72dcff");
      }
    } else if (action === "spray") {
      stroke("#473e31", 3, 0, 1, 26, -5);
      stroke("#fbba4f", 5, 24, -5, 29, -5);
      for (let j = 0; j < 13; j++) {
        const u = (t * 0.003 + j / 13) % 1;
        oval(30 + u * 18, -4 + u * (j - 2), 2, 2, "#d2ffebbb");
      }
    } else if (action === "harvest") {
      oval(1, 9, 15, 8, "#865128");
      oval(0, 6, 14, 6, "#daa248");
      for (let j = -1; j <= 1; j++)
        oval(j * 7, 1, 5, 5, j === 0 ? "#f55d32" : "#88bc35");
      stroke("#ffe095", 2, -10, 7, 10, 7);
    } else if (action === "feed") {
      oval(1, 5, 11, 12, "#f3dfae");
      stroke("#628449", 6, -7, 6, 9, 6);
      for (let j = 0; j < 7; j++) {
        const k = (t * 0.002 + j / 7) % 1;
        oval(
          10 + k * (10 + 2 * j),
          -12 * Math.sin(k * 3) + k * 16,
          2,
          2,
          "#fbe6bd",
        );
      }
    } else if (action === "tractor") {
      stroke("#724b26", 5, -1, -1, 19, 14);
      for (let j of [10, 39]) {
        oval(j, 16, 9, 9, "#34353a");
        oval(j, 16, 5, 5, "#ddcc87");
        stroke(
          "#53402b",
          2,
          j,
          16,
          j + 5 * Math.cos(phase),
          16 + 5 * Math.sin(phase),
        );
      }
      stroke("#8a3425", 15, 13, 9, 38, 9);
      stroke("#f16230", 9, 13, 6, 38, 6);
    } else {
      c.rotate(-1.35 + bend * 2.05);
      stroke("#593823", 5, -12, -7, 24, 13);
      stroke("#d7a066", 3, -12, -7, 24, 13);
      stroke("#445257", 6, 25, 11, 20, 21);
      stroke("#becbd0", 2, 19, 20, 22, 22);
    }
    c.restore();
  }
  c.translate(0, -25);
  oval(0, 0, 18, 17, ink);
  if (!back) {
    oval(2, 2, 15, 14, skin);
    oval(14, 4, 4, 3, "#ff926b");
    for (let j of [-1, 1]) {
      const x = 3 + j * 7;
      oval(x, 2, 7.5, 7, ink);
      oval(x, 2, 5.5, 5, "#ffe3a8");
      oval(x + 1, 2, 2, t % 3800 < 110 ? 0.6 : 3, ink);
    }
    stroke("#923b2a", 1.5, 1, 10, 4, 11, 7, 9);
  }
  oval(0, -9, 27, 8, "#894b24");
  oval(0, -12, 27, 8, "#f8bf48");
  c.beginPath();
  c.moveTo(-27, -12);
  c.lineTo(0, -30);
  c.lineTo(27, -12);
  c.quadraticCurveTo(0, -5, -27, -12);
  c.fillStyle = hired ? "#e79d3a" : "#ffe181";
  c.fill();
  for (let j = -2; j <= 2; j++) stroke("#dda544", 1.2, 0, -29, j * 10, -13);
  stroke(hired ? "#a74122" : "#987039", 3, -3, -29, 3, -29);
  c.restore();
}
export function drone(c, t) {
  const blade = Math.abs(Math.sin(t * 0.05)) * 12 + 5;
  c.save();
  c.lineCap = "round";
  c.fillStyle = "#372e2044";
  c.beginPath();
  c.ellipse(0, 0, 24, 7, 0, 0, 7);
  c.fill();
  c.translate(0, -52 + Math.sin(t * 0.006) * 3);
  c.fillStyle = "#263646";
  c.fillRect(-27, -4, 54, 6);
  for (const s of [-1, 1]) {
    c.fillRect(s * 25 - 3, -10, 6, 12);
    c.fillRect(s * 25 - blade, -11, blade * 2, 3);
    c.fillStyle = "#e5ffffba";
    for (let j = 0; j < 18; j++) {
      let k = (t * 0.002 + j / 18) % 1;
      c.fillRect(s * (9 + k * (6 + j)), 7 + k * 41, 2, 3);
    }
    c.fillStyle = "#263646";
  }
  c.fillStyle = "#f9b82e";
  c.fillRect(-14, -10, 28, 16);
  c.fillStyle = "#fff3bc";
  c.fillRect(-8, -7, 16, 6);
  c.restore();
}
