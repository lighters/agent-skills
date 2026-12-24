const rand = rnd(201989);
const WORLD_SAND_CLOUD = Array.from({ length: 3200 }, (_, j) => [rand(), rand(), rand(), rand(), rand()]);
const dust = Array.from({ length: 48 }, () => [rand() * 2300, rand() * 1470, rand(), rand()]);
function sheet() {
  let can = document.createElement("canvas");
  can.width = can.height = 192;
  let g = can.getContext("2d"),
    img = g.createImageData(192, 192);
  for (let i = 0; i < img.data.length; i += 4) {
    let v = rand() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c.createPattern(can, "repeat");
}
const grain = sheet();
function surface(t, x = 0, y = 0, z = 1, rot = 0, poster = false) {
  let bg = c.createRadialGradient(W * 0.47, H * 0.42, 90, W * 0.47, H * 0.42, Math.max(W, H) * 0.707);
  bg.addColorStop(0, "#faf5e6");
  bg.addColorStop(0.61, "#f2ead7");
  bg.addColorStop(1, "#e5d7bc");
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);
  if (poster) return;
  group(W / 2, H / 2, 0.73 + 0.27 * z, rot * 0.35, 0.55, () => {
    let u = -((x * 0.35) % 128),
      v = -((y * 0.35) % 128);
    for (let j = -15; j <= 15; j++) {
      ln(j * 128 + u, -1720, j * 128 + u, 1720, "#65583a1b", 1);
      ln(-1720, j * 128 + v, 1720, j * 128 + v, "#65583a1b", 1);
      if (j % 2 === 0)
        for (let k = -6; k <= 6; k++) {
          let a = j * 128 + u,
            b = k * 256 + v;
          ln(a - 5, b, a + 5, b, "#79603953", 1.2);
          ln(a, b - 5, a, b + 5, "#79603953", 1.2);
        }
    }
  });
  // Contour engraving at the page edges, not a screen overlay over the typography.
  for (let j of [0, 1])
    group(j ? 1920 : 0, j ? 957 : 132, 1, j ? Q : 0, 0.66, () => {
      for (let k = 0; k < 12; k++) {
        let a = [];
        for (let i = -4; i <= 74; i++) {
          let xx = i * 12,
            yy =
              115 +
              52 * sin(0.009 * xx + y * 0.0008) +
              18 * sin(0.021 * xx + t * 0.038) +
              k * 15 -
              0.48 * xx +
              36 * cos(x * 0.0014);
          a.push([xx, yy]);
        }
        poly(a, null, "#af88572b", k % 4 === 0 ? 1.55 : 1, false);
      }
    });
}
function finishPaper() {
  fade(0.047, () => {
    c.fillStyle = grain;
    c.fillRect(0, 0, W, H);
  });
}
function viewpoint(t, id, sx, sy, z, r = 0) {
  let co = cos(-r),
    si = sin(-r),
    dx = (sx - 960) / z,
    dy = (sy - 540) / z;
  return [t, P[id][0] - dx * co + dy * si, P[id][1] - dx * si - dy * co, z, r];
}
function cam(t) {
  if (window.flightCamera) return window.flightCamera(t);
  let n = CAMERA_KEYFRAMES.findIndex((v) => v[0] > t);
  if (n < 1) n = CAMERA_KEYFRAMES.length - 1;
  let [a, x, y, z, r] = CAMERA_KEYFRAMES[n - 1],
    [b, X, Y, Z, R] = CAMERA_KEYFRAMES[n],
    u = ease((t - a) / (b - a)),
    f = Math.hypot(x - X, y - Y);
  const bulge = f > 860 && b < starts.at(-1) ? sin(Q * u) : 0;
  return {
    x: mix(x, X, u),
    y: mix(y, Y, u),
    z: mix(z, Z, u) * (1 - 0.34 * bulge),
    r: mix(r, R, u) + 0.055 * bulge,
  };
}
function getPlanePose(t) {
  let j = 0;
  for (let k = 1; k < P.length; k++) if (t >= starts[k] - 2.3) j = k;
  if (j === 0) return [...P[0], 0, 0, 0];
  const u = cl((t - starts[j] + 2.3) / 4.5),
    roll = ease(u),
    [x, y] = P[j - 1],
    [X, Y] = P[j];
  const dx = X - x,
    dy = Y - y,
    angle = Math.atan2(dy, dx),
    w = sin(Q * u);
  return [
    mix(x, X, roll) + sin(angle) * 165 * w,
    mix(y, Y, roll) - cos(angle) * 165 * w - 146,
    angle - 0.24 * cos(Q * u),
    w ** 0.47,
    w,
  ];
}
function sampleWakeTrail(t) {
  return Array.from({ length: 14 }, (_, j) => getPlanePose(t - 0.048 * j));
}
function applyWakeTurbulence(x, y, track, h) {
  let j = track[(h * 13) | 0],
    xx = x - j[0],
    yy = y - j[1],
    d = xx * xx + yy * yy,
    amp = d < 115600 ? j[3] * 0.72 * (1 - d / 115600) : 0;
  return [x - yy * amp, y + xx * amp];
}
function flight(t, cc) {
  let p = getPlanePose(t),
    trail = sampleWakeTrail(t);
  if (!p[3]) return;
  group(960, 540, cc.z, cc.r, 1, () => {
    c.translate(-cc.x, -cc.y);
    for (let [a, b, d, w, h] of WORLD_SAND_CLOUD) {
      let k = (a * 12) | 0,
        j = trail[k];
      if (j[3] < 0.05) continue;
      let x = j[0] - cos(j[2]) * (45 + 135 * d) + (b - 0.5) * (24 + 188 * a),
        y = j[1] - sin(j[2]) * (45 + 135 * d) + (h - 0.5) * (212 * a + 32);
      [x, y] = applyWakeTurbulence(x, y, trail, w);
      c.globalAlpha = (1 - a) * p[3] * 0.91;
      c.fillStyle = w > 0.57 ? orange : w < 0.29 ? green : ink;
      c.fillRect(x, y, 1.65 + w * 2, 1.65 + w * 2);
    }
    c.globalAlpha = 1;
    pshape(p[0], p[1], 0.48 + 0.46 * p[4], p[2], sin(t * 6) * 0.56, p[3]);
  });
}
