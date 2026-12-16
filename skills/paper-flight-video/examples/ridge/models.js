// An original paper relief. World coordinates are (east, towards viewer, elevation).
// Orthographic tilt keeps the plan and the side view on the same sheet of paper.
function makeRelief() {
  const nx = 1620,
    nz = 1400,
    origin = 810,
    far = 740;
  const heights = new Float32Array(nx * nz),
    tones = new Uint8Array(nx * nz);
  const roll = rnd(47357),
    lattice = Float32Array.from({ length: 65536 }, () => roll() * 2 - 1);
  function noise(x, z) {
    const i = Math.floor(x),
      j = Math.floor(z),
      u = ss(x - i),
      v = ss(z - j);
    const a = (i + 257 * j) & 65535;
    return mix(
      mix(lattice[a], lattice[(a + 1) & 65535], u),
      mix(lattice[(a + 257) & 65535], lattice[(a + 258) & 65535], u),
      v,
    );
  }
  function elevation(x, z) {
    const a = noise(x / 150, z / 171),
      b = noise(x / 58, z / 63);
    const u = x + 26 * a + 4 * b,
      v = z + 19 * noise(z / 90, x / 119);
    function peak(cx, cz, r, h, lean) {
      const dx = u - cx + (v - cz) * lean,
        dz = v - cz;
      return h * Math.max(0, 1 - Math.sqrt(dx * dx + dz * dz * 1.42) / r) ** 1.58;
    }
    let mass = Math.max(
      peak(47, -360, 640, 562, 0.23),
      peak(275, -386, 470, 350, -0.4),
      peak(-214, -330, 450, 300, 0.45),
      peak(549, -390, 510, 247, -0.13),
      peak(-566, -320, 520, 246, 0.1),
    );
    // Fan out the ribs as they descend. Smaller creases catch the grazing light.
    const dx = x - 47,
      dz = z + 360,
      radius = Math.hypot(dx, dz);
    const ribs = noise((dx + 5 * b) / (46 + radius * 0.18), dz / 230);
    let r = 0,
      amp = 1,
      f = 1 / 70;
    for (let k = 0; k < 6; k++) {
      r += amp * (0.39 - Math.abs(noise(f * (x + 20 * a + 5 * b + dz * 0.32), f * z * 0.49)));
      f *= 2.09;
      amp *= 0.43;
    }
    mass *= 1 + Math.min(1, radius / 253) * (0.105 * r + 0.112 * ribs + 0.033 * b);
    const low =
      peak(-264, 171, 307, 156, 0.5) +
      peak(200, 101, 243, 119, -0.41) +
      peak(420, 417, 340, 162, -0.6) +
      peak(-44, 493, 231, 89, 0.3);
    return mass + low * (1 + 0.055 * r) + 16 * a + 4 * b + 2 * r;
  }
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) heights[i * nz + j] = elevation(i - origin, j - far);
  // Horizon shadows cast along the paper by an upper-left key light.
  const horizon = new Float32Array(nz).fill(-1000);
  for (let i = 1; i < nx - 1; i++)
    for (let j = 1; j < nz - 1; j++) {
      const k = i * nz + j,
        h = heights[k];
      const x = (heights[k + nz] - heights[k - nz]) * 0.5,
        z = (heights[k + 1] - heights[k - 1]) * 0.5;
      const light = (0.82 * x - 0.24 * z + 0.61) / Math.sqrt(1 + x * x + z * z);
      horizon[j] = Math.max(h, horizon[j] - 0.86);
      const shade = cl(0.55 - light * 0.62) * (0.25 + 0.75 * e(h, 0, 115));
      tones[k] = lim(107 * shade + 21 * e(horizon[j] - h, 0, 68) + roll() * 5, 0, 164);
    }
  const buffer = document.createElement("canvas");
  buffer.width = nx;
  buffer.height = 1080;
  const ctx = buffer.getContext("2d"),
    img = ctx.createImageData(nx, 1080);
  function camera({ pitch, scale, cx, cy, focus, lines }) {
    const s = sin(pitch),
      co = cos(pitch);
    function project(x, z, lift = 0) {
      const i = lim(Math.round(x) + origin, 1, nx - 2),
        j = lim(Math.round(z) + far, 1, nz - 2);
      const h = heights[i * nz + j];
      return [cx + x * scale, cy + scale * ((z - focus) * s - (h + lift) * co)];
    }
    function draw() {
      const data = img.data;
      data.fill(0);
      const start = cy - scale * (far + focus) * s,
        dy = s * scale,
        dh = co * scale;
      for (let i = 1; i < nx - 1; i++) {
        let edge = 1080,
          prev = 0;
        const side = e(Math.abs(i - origin), 555, 807);
        for (let j = nz - 2; j > 0 && edge > 0; j--) {
          const k = i * nz + j,
            h = heights[k],
            v = start + j * dy - h * dh;
          if (v >= edge) continue;
          const top = Math.max(0, Math.floor(v));
          const air = Math.max(side, 1 - e(j, 5, 314), e(j, 1262, 1398));
          const dist = Math.abs(h / 20 - Math.round(h / 20));
          const contour = lines * (1 - e(dist, 0, 0.083)) * e(h, 2, 20);
          const value = (tones[k] + contour * 49) * (1 - air);
          for (let y = top; y < edge; y++) {
            let p = 4 * (y * nx + i),
              a = mix(value, prev, (y - top) / (edge - top));
            data[p] = Math.min(255, 252 - a);
            data[p + 1] = 251 - a;
            data[p + 2] = 247 - a * 0.965;
            data[p + 3] = 255;
          }
          edge = top;
          prev = value;
        }
      }
      ctx.putImageData(img, 0, 0);
      c.drawImage(buffer, cx - origin * scale, 0, nx * scale, 1080);
    }
    return { project, draw };
  }
  return camera;
}
