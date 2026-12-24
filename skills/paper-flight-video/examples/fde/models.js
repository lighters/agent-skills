function code(x, y, w, num, progress, angle = 0) {
  group(x, y, 1, angle, 1, () => {
    let rng = rnd(num + 742);
    for (let j = 0; j < 9; j++) {
      let yy = j * w * 0.058,
        xx = [0, 1, 2, 2, 3, 1, 0, 1, 0][j] * w * 0.07,
        ext = (0.26 + 0.35 * rng()) * w,
        k = e(progress, j / 12, (j + 3) / 12);
      if (k < 0.001) continue;
      ln(xx, yy, xx + ext * k, yy, j % 4 == 1 ? orange : j % 3 ? green : ink, 0.023 * w);
      if (j % 3)
        ln(
          xx + ext * k + w * 0.04,
          yy,
          xx + ext * k + w * (0.04 + 0.13 * k),
          yy,
          j % 2 ? gold : "#8b9384",
          0.023 * w,
        );
    }
  });
}
function drawPress(t) {
  let p = e(t, 0.72, 4.72),
    q = e(t, 6.44, 9.55),
    out = e(t, 11.43, 13.65),
    h = 138 * p + 62 * q;
  group(0, 55, 1, -0.085 + sin(t * 0.54) * 0.017, 1, () => {
    ao(30, 217, 453, 170, 0.29);
    ao(24, 221, 387, 123, 0.36);
    const base =
      "M-274 -94 Q-295 -87 -301 -45 L-363 204 Q-376 274 -312 277 H310 Q375 280 361 203 L295 -51 Q288 -102 247 -102Z";
    group(4, 33, 1, 0, 1, () =>
      path(base, grd(-318, 0, 345, 49, "#762b1e", "#c4451e", "#7a2215"), "#662317", 2),
    );
    path(base, grd(-265, -104, 223, 291, "#fd8e45", "#eb5a24", "#be3719"), "#aa391c", 2);
    bevel(-324, -142, 648, 129, 23, grd(0, -142, 0, -28, "#193f38", "#102422", "#284f44"), 13, dark);
    for (let s of [-1, 1]) {
      group(s * 319, -87, 1, 0, 1, () => {
        rr(-32, -16, 73, 36, 4, gold);
        bevel(-23, -40, 46, 78, 8, grd(0, -40, 0, 38, "#254842", "#121d1c", "#182f2d", "#34524b"), 5, black);
        for (let i = -14; i <= 14; i += 6) ln(i, -35, i, 32, "#dadac62c", 2);
      });
    }
    let yy = -231 - h * 0.79;
    c.save();
    c.beginPath();
    c.rect(-310, -540, 634, 487);
    c.clip();
    group(0, yy, 1, -0.018, 1 - 0.94 * out, () => {
      cast(15, 14, 14, 0.24, () =>
        poly(
          [
            [-219, 0],
            [193, 0],
            [232, 38],
            [213, 330],
            [-212, 330],
          ],
          grd(-215, 0, 215, 305, "#fefbf1", "#f8f0d9", "#bb9871"),
        ),
      );
      poly(
        [
          [193, 0],
          [191, 44],
          [232, 38],
        ],
        "#dfc89f",
      );
      ln(-217, 0, 188, 0, "#fff", 3);
      path("M-135 36 L-160 54 -135 73 M-89 31 L-109 81 M-71 36 L-46 54 -71 73", null, red, 7);
      for (let j = 0; j < 5; j++) ln(77 + j * 18, 53, 84 + j * 18, 53, "#d1ac79", 4);
      code(-160, 111, 325, 8, 0.24 + t * 0.21);
    });
    c.restore();
    if (t > 11.43) pshape(0, -255 + 41 * out, 0.77, -0.32, 0.48 * (1 - out), out * (1 - e(t, 13.72, 14.79)));
    if (t > 11.43 && t < 14.5) {
      let k = e(t, 11.43, 13.65);
      group(0, -175 - 64 * k, 1, -0.03, Math.sin(k * Q), () => {
        poly(
          [
            [-220 + 140 * k, 63],
            [-223 + 257 * k, -195],
            [213 - 126 * k, -201],
            [202, 64],
          ],
          milk,
        );
        poly(
          [
            [-220 + 140 * k, 63],
            [18, -62],
            [213 - 126 * k, -201],
          ],
          "#deae7e",
        );
        poly(
          [
            [18, -62],
            [213 - 126 * k, -201],
            [202, 64],
          ],
          orange,
        );
      });
    }
    bevel(-294, -89, 588, 34, 9, grd(0, -89, 0, -54, "#ecb260", "#99552b", "#c27b37"), 7, "#633c25");
    for (let j = 0; j < 59; j++)
      ln(-272 + 9.3 * j, -85, -272 + 9.3 * j, j % 5 === 0 ? -66 : -75, "#65311f", 1.6);
    let cx = -175 + 338 * ((Math.min(t, 10.8) * 0.37) % 1);
    bevel(cx, -94, 42, 40, 4, grd(cx, 0, cx + 41, 0, "#948374", "#fdf6d9", "#a58d6e"), 4);
    path(
      "M-292 -50 Q-280 -91 -126 -65 Q0 10 126 -65 Q280 -91 292 -50 L307 56 H-307Z",
      grd(0, -85, 0, 64, "#ff9957", "#ec5723", "#c34116"),
      "#913c1b",
      2,
    );
    rr(-86, -13, 172, 49, 25, ink, gold, 2.5);
    tex("F D E", 0, 11, 30, milk, mono, 800);
    path("M-283 55L282 55 311 218H-310Z", grd(0, 47, 0, 233, "#151f1c", "#3e4c3d"));
    for (let j = 0; j < 4; j++) {
      let n = 11 - j;
      for (let m = 0; m < n; m++) {
        let x = (m - (n - 1) / 2) * (49 + j * 2.8),
          y = 71 + 39 * j,
          press =
            t < 10.8 && (Math.floor(t * 7) * 7 + 4) % 37 === j * 11 + m ? Math.pow(sin(t * 7 * Q), 2) * 8 : 0;
        let key = j === 3 && (m === 0 || m === 7);
        el(x + 3, y + 8, 21, 16, "#12221c");
        el(x, y + press, 21, 16, key ? gold : "#fff1d3", "#a08760", 1.5);
        el(x, y + press, 16.7, 12.4, key ? red : ink);
        if (!key) ln(x - 4, y + press, x + 4, y + press, "#cdc3a9", 2.3);
      }
    }
    bevel(-137, 224, 274, 30, 10, "#ecd6a6", 6, "#834c2d");
    ln(-309, 269, 312, 269, "#ffb679ad", 2);
  });
}
// Orthographic circuit model. Each etching lies in its own moving local plane.
function wafer(t) {
  let angle = -0.55 + sin((t - 6) * 0.26) * 0.215,
    k = 0.62 + 0.105 * cos((t + 2) * 0.38),
    p = e(t, 0.8, 4.65) * (1 - e(t, 10, 13.14)),
    test = e(t, 13, 16.7);
  let l = Math.cos(angle),
    r = Math.sin(angle),
    project = (z, fn) => {
      c.save();
      c.translate(0, -z);
      c.transform(l, r * k, -r, l * k, 0, 0);
      fn();
      c.restore();
    };
  function layer(z, size, thick, top, side, fn) {
    let s = size / 2;
    project(z - thick - 10, () => {
      cast(22, 11, 22, 0.28, () => rr(-s, -s, size, size, 18, "#35200f38"));
    });
    for (let v = thick; v > 0; v -= 3.25) project(z - v, () => rr(-s, -s, size, size, 13, side));
    project(z, () => {
      rr(-s, -s, size, size, 13, top, "#fffbdf94", 2.5);
      fn(s);
    });
  }
  group(0, 115 + 0.33 * p * 120, 1, 0, 1, () => {
    ao(9, 44, 449, 258, 0.36, -0.05);
    project(-29, () => {
      for (let j = 0; j < 4; j++) {
        c.rotate(Q / 2);
        for (let i = -5; i <= 5; i++) {
          let a = i * 36;
          poly(
            [
              [a, -250],
              [a, -333],
              [a + 44, -369],
              [a + 44, -398],
            ],
            null,
            "#a68e654f",
            2.3,
            false,
          );
          dot(a + 44, -398, 6.5, "#e3c78c", "#8a6534", 1.3);
        }
      }
    });
    layer(25, 548, 53, grd(-209, -202, 231, 209, "#346859", "#0c332e"), "#0b2929", (s) => {
      for (let j = 0; j < 4; j++) {
        c.rotate(Q / 2);
        for (let i = -7; i <= 7; i++) {
          let x = 32 * i;
          rr(x - 9, -305, 18, 68, 3, grd(x - 9, -305, x + 7, -305, "#b67735", "#ffdb83", "#be833f"));
          poly(
            [
              [x, -238],
              [x, -207],
              [x * 0.76, -174],
              [x * 0.76, -121],
            ],
            null,
            j % 2 ? "#98b393" : "#d0a451",
            2,
            false,
          );
        }
        dot(-250, -250, 10, gold);
      }
    });
    layer(62 + 96 * p, 368, 21, grd(-113, -134, 188, 133, "#fff7dc", "#cca461"), "#b27942", (s) => {
      for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) dot(i * 23, j * 23, 6.3, "#996239");
    });
    let z = 87 + 186 * p;
    layer(z, 308, 18, "#102e2e", "#452e21", (s) => {
      for (let j = 0; j < 4; j++) {
        c.rotate(Q / 2);
        rr(7, 7, 136, 136, 5, j === 0 ? orange : "#29554d", gold, 2);
        for (let i = 0; i < 8; i++) {
          for (let k = 0; k < 3; k++)
            rr(
              18 + 41 * k,
              17 + i * 13.8,
              32,
              9.8,
              1.5,
              j === 0 ? "#ffb456" : k === 1 ? "#508678" : "#7db099",
            );
        }
        ln(17, 131, 131, 131, "#deb66f", 5);
      }
      let band = ((t * 0.33) % 1) * 374 - 188;
      let gl = grd(band - 48, 0, band + 8, 0, "#fff0", "#faca5833", "#fffed1cc");
      c.fillStyle = gl;
      c.fillRect(band - 48, -147, 52, 294);
    });
    let cap = 1 - e(t, 0.4, 3.65);
    fade(cap, () =>
      layer(115 + p * 252, 341, 22, "#f8ebcb", "#ab855e", (s) => {
        rr(-127, -127, 254, 254, 10, null, "#beaa81", 2.8);
        tex("AI", 0, 0, 115, ink, display, 800);
      }),
    );
  });
}
function stack(t) {
  let down = e(t, 8.6, 13.7);
  group(0, 228 - 230 * down, 1, 0, 1, () => {
    ao(34, 71, 426, 132, 0.36);
    let p = e(t, 1.4, 3.7) * (1 - down);
    for (let j = 0; j < 10; j++) {
      let i = 9 - j,
        fly = j === 0 ? 0 : cut(t, 4.63 + i * 0.55, 6.27 + i * 0.55);
      if (fly > 0.999) continue;
      group(
        580 * fly,
        -j * (46 + p * 9) - 425 * fly,
        1 - fly * 0.55,
        -0.097 + 0.012 * sin(j * 1.4 + t) - fly * 0.47,
        1 - e(fly, 0.5, 1),
        () => {
          c.transform(0.89, 0.224, -0.66, 0.38, 0, 0);
          let d = "M-258-150H188L258-86V160H-258Z";
          group(6, 16, 1, 0, 1, () => path(d, j ? "#ae9066" : "#14382c", "#7b5839", 2));
          path(
            d,
            j
              ? grd(-155, -150, 108, 160, "#fffff3", "#fff3d4", "#cbad7b")
              : grd(-210, -138, 193, 180, "#358671", "#0d433c"),
            "#ffefc4",
            2,
          );
          poly(
            [
              [187, -150],
              [188, -81],
              [258, -86],
            ],
            j ? "#d6ad72" : gold,
          );
          if (j) {
            code(-166, -101, 302, 44 + j, 1);
            for (let k = 0; k < 6; k++) dot(-221, -118 + k * 48, 6, "#a2815d");
          } else {
            tex("Codex", 0, -22, 98, milk, display, 700);
            for (let k = -1; k < 2; k++) rr(k * 77 - 29, 67, 58, 15, 4, k ? gold : orange);
          }
        },
      );
    }
  });
  if (down > 0)
    for (let j = 0; j < 3; j++) {
      let k = e(t, 11.5 + 0.37 * j, 12.6 + 0.37 * j);
      group(-167 + 163 * j, 81 + j * 44 - 46 * k, 0.96, 0.207, k, () => {
        bevel(-61, -25, 122, 50, 5, [orange, milk, gold][j], 11, "#ad612d");
        for (let a = 0; a < 3; a++) rr(-40 + a * 29, -7, 16, 14, 1, j === 0 ? milk : green);
      });
    }
}
function calendar(t) {
  let v = e(t, 3.5, 8.6),
    remaining = Math.round(57 * (1 - v));
  group(-9, 9, 1, -0.078 + 0.08 * v, 1, () => {
    ao(49, 260, 416, 130, 0.36);
    let bh = remaining * 1.65;
    for (let i = 0; i <= remaining; i += 2) {
      rr(-293, -177 - i * 1.65, 586, 448, 18, i % 4 ? "#f6e5bf" : "#cdb287", "#ae82533e", 1);
    }
    group(0, -bh, 1, 0, 1, () => {
      bevel(-292, -180, 584, 442, 15, milk, 10, "#a07a4b");
      rr(-292, -180, 584, 112, [15, 15, 0, 0], grd(-292, -170, 223, -63, "#f0773a", "#c13d1b"));
      for (let i of [-190, 190]) {
        el(i, -130, 23, 18, dark);
        rr(i - 14, -210, 30, 86, 14, grd(i - 14, 0, i + 16, 0, "#58452c", "#fee2a8", "#846039"));
      }
      tex("AUG  /  2026", 0, -122, 31, milk, mono, 650);
      fade(1 - e(t, 4.12, 5.82), () => {
        for (let i = 0; i < 31; i++) {
          let idx = i + 5,
            x = -224 + (idx % 7) * 74,
            y = -21 + Math.floor(idx / 7) * 49;
          if (e(t, 0.4 + i * 0.075, 0.72 + i * 0.075) > 0.01)
            fade(e(t, 0.4 + i * 0.075, 0.72 + i * 0.075), () => dot(x, y, 21, i % 7 === 0 ? orange : green));
          tex(i + 1, x, y, 25, e(t, 0.4 + i * 0.075, 0.72 + i * 0.075) > 0.4 ? milk : ink, mono);
        }
      });
      fade(e(t, 5.33, 6.32), () => {
        tex("1", 0, 67, 232, red, display, 700);
        tex("天", 0, 207, 52, ink, serif, 800);
      });
    });
    for (let j = 0; j < 11; j++) {
      let p = cut(t, 3.27 + 0.323 * j, 4.58 + 0.323 * j);
      if (p > 0 && p < 1)
        group(
          50 * p,
          -178 - bh - 22 * sin(Q * p) - 95 * p,
          1 - 0.47 * p,
          -p * 0.27,
          1 - e(p, 0.5, 0.72),
          () => {
            c.transform(1, 0, -0.13 * p, (p > 0.5 ? 0.19 : 1) * cos(Q * p), 0, 0);
            let grd1 = grd(0, 0, 24, 428, "#c6a57b", "#fff9ea", "#fff7dd", "#b29271");
            cast(14, 7, 17, 0.15, () => rr(-290, 0, 580, 430, 15, grd1));
            if (p < 0.47) {
              rr(-285, 1, 570, 102, 10, orange);
              for (let l = 0; l < 5; l++)
                for (let k = 0; k < 7; k++)
                  rr(-243 + 72 * k, 139 + 52 * l, 42, 29, 2, l === k ? green : "#d8c3a5");
            }
          },
        );
    }
  });
}
function soundMachine(t) {
  let dial = e(t, 12, 15),
    dial2 = e(t, 17.2, 20.8),
    dial3 = e(t, 21.5, 24.8),
    lifting = e(t, 10.5, 13.2);
  let m = 1 - e(t, 13.12, 14.59);
  group(0, 62, 1, -0.055, 1, () => {
    ao(6, 214, 429, 141, 0.34);
    bevel(
      -350,
      -223,
      700,
      446,
      38,
      grd(-256, -171, 241, 220, "#32584c", "#142f2f", "#10312f"),
      29,
      "#0b2321",
    );
    rr(-331, -207, 662, 401, 31, null, "#759483", 2);
    rr(-303, -169, 605, 271, 15, "#0f2321", "#c7995f", 5);
    rr(-286, -151, 572, 235, 11, grd(-165, -129, 119, 42, "#224a41", "#173b32", "#215448"), "#0f201e", 5);
    for (let i = 0; i < 17; i++) ln(-263 + i * 33, -141, -263 + i * 33, 75, "#a8dfbc22", 1.4);
    for (let j = 0; j < 7; j++) ln(-266, -129 + j * 32, 265, -129 + j * 32, "#a8dfbc2b");
    fade(m, () => {
      for (let k = 0; k < 76; k++) {
        let x = -263 + 7 * k,
          h =
            3 +
            (16 + 74 * (0.5 + 0.5 * sin(k * 0.29 - t * 2.2))) *
              Math.abs(sin(k * 0.78 + t * 4) * cos(0.112 * k + t * 0.91)) *
              (0.73 + 0.27 * sin(k * 0.081));
        ln(x, -31 - h, x, -31 + h, k < 37 ? "#96dfbc" : "#f5d380", 4.8);
      }
    });
    let pc = 0.6 * dial + 0.2 * dial2 + 0.115 * dial3;
    fade(1 - m, () => {
      for (let j = 0; j < 20; j++) {
        let active = pc >= (j + 1) / 20;
        rr(-252 + 25.5 * j, -92, 16, 121, 3, active ? (j < 12 ? "#ffcb7a" : "#95e6b9") : "#38574b");
      }
    });
    for (let j = -1; j <= 1; j += 2) {
      group(236 * j, 147, 0.97, t * 0.13 + 0.95 * j + pc * 5, 1, () => {
        dot(1, 5, 39, black);
        dot(0, 0, 35, grd(-35, 12, 35, 8, "#c19048", "#fff4be", "#ac793a"));
        dot(0, 0, 26, "#1f3530");
        ln(0, -23, 0, -11, milk, 4);
      });
    }
    for (let j = 0; j < 21; j++) {
      ln(-94 + 9 * j, 134, -94 + j * 9, 164, "#0b1f1c", 5);
    }
    dot(-153, 148, 9, orange);
    dot(154, 148, 9, "#b9d993");
  });
  for (let k = 0; k < 3; k++) {
    let f = e(t, 3 + k * 2.5, 4.4 + k * 2.5) * (1 - e(t, 11, 13.7));
    group((k - 1) * 192, -215 - 58 * f, 0.89, -0.035 + k * 0.042, f, () => {
      bevel(-89, -53, 178, 104, 5, k === 1 ? orange : milk, 7, "#987a52");
      tex(["客户", "FDE", "研究"][k], 0, -4, 48, k === 1 ? milk : green, k === 1 ? display : serif, 720);
    });
  }
}
function antenna(t) {
  const p = e(t, 0.43, 3.69),
    q = e(t, 3.7, 6.4);
  ao(15, 251, 420, 110, 0.38);
  el(0, 214, 293, 89, "#9e7952");
  el(0, 195, 293, 89, "#fcf1d7", "#bd985e", 2);
  el(0, 188, 252, 67, "#5c9683");
  for (let j = 0; j < 3; j++) {
    let x = [-181, 172, 0][j],
      k = [0.57, 0.64, 1][j];
    group(x, j === 2 ? 201 : 168, k, 0, j === 2 ? 1 : q, () => {
      el(0, 15, 90, 19, "#244d41");
      for (let i = 0; i < 5; i++) {
        let h = 82 - i * 13,
          b = -69 * i,
          col = i % 2 ? "#dcaa60" : orange;
        poly(
          [
            [-h, b],
            [h - 13, b - 69],
            [h - 13, b],
          ],
          null,
          col,
          9,
          false,
        );
        ln(-h, b, h, b, col, 12);
        ln(-h, b, -h + 13, b - 69, col, 13);
        ln(h, b, h - 13, b - 69, col, 13);
        ln(h, b, 13 - h, b - 69, col, 8);
      }
      ln(0, -342, 0, -399, ink, 12);
      dot(0, -398, 21, orange);
      dot(-6, -406, 6, milk);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++) {
          let a = cl((t * 0.47 - i * 0.21) % 1);
          fade(p * sin(a * Q), () =>
            arc(0, -403, 49 + 115 * a, j * Q - 0.71, j * Q + 0.71, green, 9 - 4 * a),
          );
        }
    });
  }
}
function gear(x, y, r, n, a, tint) {
  group(x, y, 1, a, 1, () => {
    for (let i = 0; i < n; i++) {
      c.rotate(TAU / n);
      rr((-r * 2.1) / n, -1.1 * r, (r * 4.2) / n, 0.27 * r, 1, tint);
    }
    dot(0, 0, r, tint);
    dot(0, 0, 0.73 * r, dark);
    for (let i = 0; i < 5; i++) {
      c.rotate(TAU / 5);
      ln(0, 0, 0, -r * 0.83, tint, r * 0.097);
    }
    dot(0, 0, r * 0.26, tint);
    dot(0, 0, r * 0.105, ink);
  });
}
function silicon(t) {
  let u = e(t, 13.06, 15.15) * (1 - e(t, 23.12, 24.82));
  group(0, 46 * u, 1 - 0.31 * u, 0.03 * u, 1, () => wafer(t));
  if (!u) return;
  group(4, -12, 1.06 * u, -0.17 + 0.21 * e(t, 13.1, 21.52), u, () => {
    ao(17, 208, 304, 127, 0.39);
    rr(-17, -274, 34, 68, 8, ink);
    bevel(-48, -298, 96, 49, 9, gold, 6, "#7c5638");
    for (let j = 0; j < 13; j++) ln(-38 + 6.3 * j, -293, -38 + 6.3 * j, -257, "#905927", 2);
    dot(10, 19, 238, "#78502b");
    dot(0, 0, 238, grd(-165, -158, 128, 164, "#f2d393", "#ae6c2e", "#fbda88", "#c38438"));
    dot(0, 0, 221, ink);
    dot(0, 0, 214, milk, gold, 3);
    for (let i = 0; i < 60; i++)
      group(0, 0, 1, (i * TAU) / 60, 1, () =>
        ln(0, -204, 0, i % 5 === 0 ? -184 : -196, i % 15 === 0 ? red : ink, i % 5 === 0 ? 4 : 1.8),
      );
    dot(0, 0, 137, green, "#d7a154", 4);
    c.save();
    c.beginPath();
    c.arc(0, 0, 135, 0, TAU);
    c.clip();
    gear(-61, -39, 77, 24, t * 0.67, gold);
    gear(62, 25, 57, 18, -t * 0.893, "#f4d790");
    gear(-42, 80, 39, 12, -t * 1.34, "#c78441");
    gear(51, -89, 39, 12, -t * 1.34, "#db9651");
    c.restore();
    let f = e(t, 14, 17.1),
      extra = e(t, 18.4, 22.61);
    if (f > 0) arc(0, 0, 161, -Q / 2, -Q / 2 + TAU * 0.48 * f, orange, 22);
    group(0, 0, 1, TAU * (f * 0.48 + 3 * extra), 1, () => {
      poly(
        [
          [-7, 47],
          [0, -184],
          [9, 47],
        ],
        red,
        "#ffcd93",
        2,
      );
    });
    dot(0, 0, 21, ink);
    dot(0, 0, 13, gold);
    dot(-3, -4, 5, milk);
  });
}

// Bakelite desk set. Deterministic time in seconds, local origin, transparent background.
function drawPhone(ctx, t = 0) {
  const c = ctx,
    tau = 2 * Math.PI,
    sin = Math.sin,
    cos = Math.cos;
  const e = (a, b) => {
    let u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const h = e(5, 7) - e(14, 16),
    bob = e(6.45, 7.6) - e(13, 14.55);
  const hx = 39 - 10 * h + 5 * bob * sin(2 * t),
    hy = -132 - 109 * h + 5 * bob * sin(2.68 * t + 0.2),
    ang = 0.102 - 0.264 * h + 0.024 * bob * sin(1.85 * t);
  const dial = 3.85 * (e(1.5, 2.45) - e(2.58, 4));
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  const group = (x, y, angle, draw) => {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    draw();
    c.restore();
  };
  const grad = (g, a) => {
    a.forEach((v, i) =>
      Array.isArray(v) ? g.addColorStop(v[0], v[1]) : g.addColorStop(i / (a.length - 1), v),
    );
    return g;
  };
  const lin = (a, b, d, f, ...st) => grad(c.createLinearGradient(a, b, d, f), st);
  const rad = (a, b, r, ...st) => grad(c.createRadialGradient(a, b, 0, a, b, r), st);
  const paint = (p, f, s, w = 1) => {
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (s) {
      c.lineWidth = w;
      c.strokeStyle = s;
      c.stroke(p);
    }
  };
  const path = (d, ...args) => paint(new Path2D(d), ...args);
  const stroke = (d, s, w) => path(d, null, s, w);
  const oval = (x, y, a, b, ...args) => {
    const p = new Path2D();
    p.ellipse(x, y, a, b, 0, 0, tau);
    paint(p, ...args);
  };
  const disk = (x, y, r, ...args) => oval(x, y, r, r, ...args);
  const shade = (x, y, rx, ry, rgba, ang = 0) =>
    group(x, y, ang, () => {
      c.scale(rx, ry);
      disk(0, 0, 1, rad(0, 0, 1, rgba, rgba.slice(0, 7) + "00"));
    });
  const brass = (x, y, a, b) =>
    lin(x, y, a, b, "#966027", "#f2c776", "#ffedba", "#d59c49", "#8e551f", "#edbc66");
  let seed = 413;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grain = (d, x, y, w, r, n) => {
    c.save();
    c.clip(new Path2D(d));
    for (let i = 0; i < n; i++) {
      c.fillStyle = i % 2 ? "#fffae321" : "#231b1416";
      c.fillRect(x + rnd() * w, y + rnd() * r, 0.5 + rnd() * 1.2, 0.35 + rnd() * 0.8);
    }
    c.restore();
  };
  shade(19, 196, 314, 104, "#47231069", 0.075);
  shade(-74, 228, 239, 47, "#36160591", 0.096);
  shade(202, 219, 141, 38, "#36160571", -0.535);
  // Rubber foot, lower skirt, molded case.
  const shell =
    "M-220 169 Q-222 149 -206 124 L-128 -45 Q-114 -85 -73 -90 L165 -69 Q203 -66 214 -37 L285 135 Q296 167 274 181 L167 247 Q151 256 115 252 L-180 220 Q-219 216 -220 188Z";
  group(5, 19, 0, () => path(shell, lin(-230, 190, 265, 228, "#322720", "#110f0a", "#2e221a", "#0e130e")));
  group(1, 10, 0, () => path(shell, lin(-220, 190, 265, 200, "#ac3117", "#711b0f", "#8d2615", "#57170d")));
  path(shell, lin(-215, 77, 270, 176, "#ff8440", "#e64c24", "#c03c19", "#9e2915", "#b03017"));
  const face =
    "M-216 159 C-220 148 -211 135 -196 103 L-116 -57 Q-109 -78 -80 -78 L168 -56 Q185 -54 179 -29 L170 178 Q170 222 135 219 L-180 186 Q-210 183 -216 159Z";
  path(face, lin(-100, -70, 68, 209, "#ffae64", "#ff7836", "#f96029", "#e94b1f"));
  path(
    "M-217 158 Q-214 181 -179 185 L131 215 Q166 221 169 181 L179 -31 Q181 -48 163 -54 L179 -59 Q197 -56 201 -37 L188 186 Q186 228 133 224 L-182 190 Q-214 187 -217 158Z",
    lin(-180, 145, 185, 173, "#ffb671", "#f77337", "#fe7130", "#ce3617"),
  );
  stroke("M-211 149 Q-211 141 -196 109 L-114 -54 Q-105 -75 -79 -75 L137 -55", "#ffe5a890", 4);
  stroke("M-211 203 Q-199 212 -169 215 L119 247 Q152 252 168 242 L273 176", "#59180861", 2);
  stroke("M-205 189 Q-193 196 -168 198 L116 229 Q151 234 163 229", "#ffa45275", 1.6);
  // Narrow vents on right shoulder.
  group(207, 104, -0.53, () => {
    c.transform(1, 0, -0.18, 1, 0, 0);
    for (let j = 0; j < 5; j++)
      group(0, 10 * j, 0, () => {
        stroke("M0 2H44", "#ef7346", 6);
        stroke("M0 0H44", "#651e11", 5);
        stroke("M0 -1H44", "#3c190e", 2);
      });
  });
  grain(shell, -222, -95, 515, 365, 5800);
  // Cradle assembly.
  const top =
    "M-120 -49 L-107 -117 Q-103 -136 -84 -135 L173 -111 Q188 -109 191 -95 L207 -13 Q209 6 177 7 L-102 -20 Q-124 -24 -120 -49Z";
  path(top, lin(14, -120, 6, -4, "#c83616", "#fa6c29", "#ec5021", "#b42914"));
  path(
    "M-107 -118 Q-101 -134 -81 -134 L170 -112 Q182 -111 181 -101 L162 -67 Q158 -60 138 -62 L-93 -85 Q-110 -88 -107 -118",
    lin(-71, -141, 146, -60, "#ff9e51", "#d23b13"),
  );
  for (let x of [-80, 147])
    group(x, -106 + x * 0.1, 0.095, () => {
      path(
        "M-22 13V-35Q-22 -52 -9 -51 L12 -48Q26 -46 23 -31L21 17Z",
        lin(-21, -40, 22, -35, "#ff8741", "#db491e", "#8c220e"),
      );
      group(0, -1 + 17 * (1 - h), 0, () => {
        path("M-11 7V-33H11V7Z", brass(-12, 0, 11, 0));
        oval(0, -33, 11, 4, "#ffdf9a");
      });
    });
  c.save();
  c.clip(new Path2D(shell));
  shade(8, -43, 250, 56, "#42170d87", 0.102);
  c.restore();
  // Projection of circular rotary dial on the sloped top panel.
  group(-12, 93, 0, () => {
    c.transform(1, 0.105, -0.225, 0.74, 0, 0);
    shade(6, 12, 176, 165, "#651b0bde");
    disk(0, 3, 153, lin(-107, -85, 111, 138, "#a1250d", "#ffaf62"));
    disk(0, 0, 149, lin(-61, -79, 81, 108, "#572016", "#7b2716"));
    disk(-1, -4, 144, lin(-83, -120, 50, 135, "#ffe6ad", "#e3ad65", "#925326"));
    disk(-1, -6, 140, lin(-80, -140, 60, 120, "#fffdf2", "#f6eddb", "#d9c08f"));
    group(-2, -8, 0, () => {
      disk(0, 0, 132, null, "#b49962", 1.8);
      for (let j = 0; j < 10; j++) {
        const a = -0.07 - j * 0.51 + dial,
          x = 103 * cos(a),
          y = 103 * sin(a);
        disk(x, y + 1, 23, "#fff5d3");
        disk(x, y - 1, 22, lin(x - 9, y - 22, x + 12, y + 22, "#92612f", "#c4a66e", "#edd9a8"));
        disk(x + 1.2, y + 1.5, 19.5, rad(x + 8, y + 19, 37, "#365852", "#19332f", "#0d1717", "#0d1414"));
        group(x, y, a, () => {
          path("M26 -1.6 L29 -1.6L29 1.6 L26 1.6Z", "#84542f");
        });
      }
      disk(0, 0, 75, lin(-44, -42, 41, 81, "#958367", "#fbf5da"));
      disk(0, -1, 72, lin(-66, -52, 57, 63, "#ead099", "#fcf4d7", "#be812e", "#f4d98d"));
      disk(0, -2, 67, lin(-23, -50, 44, 60, "#20524a", "#0c2726"));
      disk(0, -2, 60, null, "#d9ad62", 1.8);
      disk(0, -2, 52, lin(-44, -54, 35, 39, "#a79e81", "#fff7dc"));
      disk(0, 0, 48, "#fbefd5");
      // Engraved sunburst emblem, no lettering.
      for (let j = 0; j < 16; j++)
        group(0, 0, (j * tau) / 16, () => {
          stroke(j % 2 ? "M0 -16V-23" : "M0 -16V-31", "#b57e39", 2.1);
        });
      disk(0, 0, 10, brass(-6, -8, 9, 9));
      disk(0, 0, 5, "#6f4622");
      // Fixed finger stop.
      group(108, 86, 0.69, () => {
        path("M-27 -5L17 -15 L28 -12L31 13H-27Z", "#704522");
        path("M-31 -10L16 -15Q32 -16 30 9L-29 8Z", brass(-15, -13, -12, 11));
        disk(15, -4, 6, "#745324");
        disk(14, -5, 4, "#d9af68");
        stroke("M12 -7L16 -3", "#4e341a", 1.6);
      });
    });
  });
  // Suspended spring cord, with both ends pinned.
  let lx = hx - 272 * cos(ang) - 6 * sin(ang),
    ly = hy - 272 * sin(ang) + 6 * cos(ang);
  c.beginPath();
  c.moveTo(lx, ly);
  c.bezierCurveTo(lx - 32, ly - 3, -304, ly + 15, -304, ly + 58);
  for (let i = 0; i <= 540; i++) {
    const v = i / 540,
      a = tau * 27 * v;
    c.lineTo(-304 + 6 * sin(v * tau) + 17 * sin(a), ly + 58 + (147 - ly - 58) * v + 6 * (1 - cos(a)));
  }
  c.bezierCurveTo(-306, 230, -234, 254, -212, 177);
  for (let [color, w] of [
    ["#0a1c1a", 9],
    ["#16403c", 6],
    ["#50736a", 1.7],
  ]) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  group(-210, 172, 0.28, () => {
    oval(0, 1, 11, 15, "#6b2315");
    path("M-7 -3L7 -3L7 13H-7Z", lin(-7, 0, 7, 0, "#426356", "#0b211d"));
    stroke("M-7 6H7", "#e8ae57", 3);
  });
  // Receiver occlusion.
  c.save();
  c.globalAlpha *= 1 - h * 0.88;
  c.clip(new Path2D(shell));
  shade(46, -59, 246, 62, "#2b0f0ba1", 0.1);
  shade(198, -14, 92, 52, "#2b0f0b81", 0.12);
  c.restore();
  group(hx, hy, ang, () => {
    const handle =
      "M-244 -29 Q-228 -59 -188 -65 Q0 -98 190 -65 Q227 -61 244 -25 L214 26 C156 -18 -158 -18 -211 26Z";
    group(1, 15, 0, () => path(handle, "#0c2321"));
    path(handle, lin(0, -84, 0, 3, "#638576", "#335b52", "#164642", "#0b3532", "#103a36"));
    stroke("M-178 -63 Q-14 -91 169 -65", "#a3b8a280", 3.5);
    stroke("M-147 -29 Q-8 -43 143 -28", "#70a4944a", 2.5);
    grain(handle, -230, -87, 468, 120, 2100);
    // End cups. Flared bell, narrow brass bezel, rolled rim and perforated face.
    for (let sign of [-1, 1])
      group(sign * 202, -11, sign * 0.34, () => {
        const cup = "M-66 44 Q-43 8 -44 -17Q-41 -48 -18 -51H18Q43 -47 45 -17Q46 12 68 44 Q27 84 -66 44Z";
        path(cup, lin(-66, 21, 61, 20, "#0c2927", "#315e56", "#315850", "#123935", "#071d1c"));
        stroke("M-43 19 Q-32 0 -31 -20Q-29 -43 -10 -45", "#acc2ab57", 5.7);
        stroke("M-39 19 Q-28 0 -27 -20", "#bbcab72e", 2);
        grain(cup, -68, -50, 136, 115, 950);
        const lip = "M-68 44 C-72 13 71 13 68 44L71 62 C61 86 -57 86 -71 62Z";
        path(lip, lin(-70, 8, 70, 8, "#1d4842", "#567970", "#254941", "#122e2c", "#0a1e1e"));
        stroke("M-66 40 C-58 18 58 18 66 40", brass(-69, 21, 69, 30), 5);
        stroke("M-69 49 C-60 27 60 27 69 49", "#102922", 3);
        stroke("M-69 54 C-60 32 60 32 69 54", "#7d9e885f", 2);
        oval(0, 61, 71, 22, lin(-31, 36, 17, 87, "#24423e", "#081c1c"));
        oval(0, 63, 58, 15, "#0c2421", "#38564c", 1.3);
        for (let j = 0; j < 11; j++)
          oval(35 * cos((j * tau) / 11), 62 + 7 * sin((j * tau) / 11), 3.2, 1.7, "#000c0b");
        oval(0, 63, 15, 4, "#081915");
      });
    group(-262, 6, 0, () => {
      path("M-17 -8H20V8H-17Z", lin(0, -8, 0, 8, "#31544b", "#0a1919"));
      for (let x of [-14, -8, -2]) stroke("M" + x + " -7v14", x === -2 ? "#dfb169" : "#42645a", 3.5);
    });
  });
  for (let x of [-82, 134])
    group(x, -72 + x * 0.102, 0.095, () => {
      shade(8, 27, 46, 11, "#661c116e");
      path(
        "M-36 28L-29 -26 Q-27 -45 -13 -43L6 -44Q21 -43 24 -26 L33 31 Q13 45 -36 28Z",
        lin(-34, -26, 28, -2, "#ff9851", "#ff7230", "#d53d1c", "#932518"),
      );
      stroke("M-30 -3L-27 -25Q-25 -41 -10 -40L0 -40", "#ffcd88ac", 3);
    });
  c.restore();
}
