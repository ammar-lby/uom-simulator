import {
  T,
  scene,
  Batch,
  pi,
  TAU,
  rect,
  sign,
  canvas,
  texture,
  mesh,
  rand,
} from './world'
const tan = '#da9d68',
  sand = '#edb780',
  edge = '#ffda99',
  dark = '#a46548',
  roof = '#b8412c',
  tile = '#dd5835',
  slate = '#556183',
  shade = '#543942',
  glass = '#3e506f',
  blue = '#7198b1'
export function landmarks() {
  let b = new Batch(),
    box = (...args) => b.box(...args),
    cyl = (...args) => b.cyl(...args)
  function poly(col, points, z, d) {
    let shape = new T.Shape(points.map((p) => new T.Vector2(...p)))
    b.add(
      new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false }),
      col,
      0,
      0,
      z,
    )
  }
  function arch(col, x, y, z, w, h, d, below = false) {
    let r = w / 2,
      a = h - r,
      pts = []
    for (let i = 0; i <= 12; i++) {
      let t = (i * pi) / 12
      pts.push([x + r * Math.cos(t), y + a + r * Math.sin(t)])
    }
    pts.push([x - r, y + (below ? h : 0)], [x + r, y + (below ? h : 0)])
    poly(col, pts, z, d)
  }
  function window(x, y, z, w, h, kind = 0) {
    arch(edge, x, y - 0.14, z, w + 0.35, h + 0.31, 0.15)
    arch(shade, x, y, z + 0.13, w, h, 0.095)
    arch(
      kind === 1 ? '#442d38' : glass,
      x,
      y + 0.05,
      z + 0.21,
      w * 0.8,
      h - 0.21,
      0.04,
    )
    if (kind != 1) {
      box(blue, x, y + h * 0.63, z + 0.26, w * 0.74, h * 0.28, 0.03)
      box(sand, x, y + h * 0.5, z + 0.29, 0.072, h - 0.16, 0.07)
      for (let i = 1; i <= Math.floor(h / 2); i++)
        box(
          tan,
          x,
          y + (i * h) / (1 + Math.floor(h / 2)),
          z + 0.29,
          w * 0.9,
          0.075,
          0.07,
        )
    } else {
      box('#86503b', x, y + h * 0.35, z + 0.27, w * 0.75, h * 0.7, 0.05)
      box('#382439', x, y + h * 0.35, z + 0.32, 0.08, h * 0.7, 0.05)
    }
    box(sand, x, y - 0.06, z + 0.18, w + 0.45, 0.2, 0.55)
  }
  function peak(x, y, z, w, h, d) {
    poly(
      roof,
      [
        [x - w / 2, y],
        [x + w / 2, y],
        [x, y + h],
      ],
      z - d,
      d,
    )
    poly(
      sand,
      [
        [x - w / 2, y],
        [x + w / 2, y],
        [x, y + h],
      ],
      z,
      0.25,
    )
    for (let s of [-1, 1])
      box(
        dark,
        x + (s * w) / 4,
        y + h / 2,
        z + 0.15,
        0.27,
        Math.hypot(w / 2, h) + 0.32,
        0.63,
        0,
        0,
        s * Math.atan2(w / 2, h),
      )
  }
  function spire(x, y, z, w, h) {
    cyl(slate, x, y + h * 0.5, z, w, h, 0.07, 8)
    for (let a of [0.08, 0.43, 0.73])
      cyl(
        '#7787a3',
        x,
        y + h * a,
        z,
        w * (1 - a) + 0.09,
        0.15,
        w * (1 - a) + 0.06,
        8,
      )
    cyl(shade, x, y + h, z, 0.07, 1.6, 0.045, 6)
    b.orb('#f5ba4f', x, y + h + 0.49, z, 0.15, 0.2, 0.15)
  }
  function hall(x, w, z, y, d, num) {
    let z0 = z - d / 2,
      dh = 8.5
    box(tan, x, y / 2, z0, w, y, d)
    for (let [v, h, c] of [
      [0.46, 0.92, dark],
      [1, 0.24, sand],
      [6, 0.32, dark],
      [6.34, 0.17, edge],
      [8, 0.28, sand],
      [y - 1.1, 0.26, dark],
      [y - 0.5, 0.65, sand],
      [y, 0.29, edge],
    ]) {
      box(c, x, v, z0, w + 0.45, h, d + 0.49)
    }
    for (let s of [-1, 1]) {
      let a = s * Math.atan2(dh, d / 2),
        l = Math.hypot(dh, d / 2)
      box(
        s == 1 ? tile : roof,
        x,
        y + dh / 2,
        z0 + (s * d) / 4,
        w + 0.15,
        0.44,
        l + 0.2,
        a,
      )
      for (let i = 1; i < 16; i++)
        box(
          roof,
          x,
          y + (dh * i) / 16,
          z0 + ((s * d) / 2) * (1 - i / 16),
          w,
          0.1,
          0.3,
          a,
        )
    }
    box(sand, x, y + dh, z0, w + 0.4, 0.35, 0.35)
    for (let side of [-1, 1]) {
      let X = x + (side * w) / 2
      let g = new T.Shape([
        new T.Vector2(-d / 2, 0),
        new T.Vector2(0, dh),
        new T.Vector2(d / 2, 0),
      ])
      b.add(
        new T.ExtrudeGeometry(g, { depth: 0.38, bevelEnabled: false }),
        sand,
        X,
        y,
        z0,
        1,
        1,
        1,
        0,
        -pi / 2,
      )
      for (let i = -3; i <= 3; i++) {
        box(glass, X + side * 0.4, y * 0.65, z0 + i * 1.6, 0.15, y * 0.48, 1.3)
        box(sand, X + side * 0.48, y * 0.68, z0 + i * 1.6, 0.14, 0.14, 1.4)
      }
    }
    for (let s of [-1, 1]) {
      let front = z0 + (s * d) / 2
      for (let i = 0; i <= num; i++) {
        let X = x - w / 2 + (i * w) / num
        box(sand, X, y / 2, front, 0.82, y, 1.19)
        box(tan, X, 4, front + s * 0.34, 1, 8, 1.4)
        for (let v of [1, 6, 8, y - 1])
          box(edge, X, v, front + s * 0.27, 1.14, 0.24, 1.48)
        cyl(sand, X, y + 0.7, front, 0.54, 1.7, 0.49, 8)
        cyl(dark, X, y + 1.5, front, 0.59, 0.24, 0.59, 8)
        if (i === num) continue
        let cx = X + w / num / 2
        if (s > 0) {
          for (let j of [-1, 1]) {
            window(cx + j * 0.87, 1.25, front, 1.15, 3.86)
            window(cx + j * 0.87, 8.4, front, 1.52, y - 10.4)
          }
          for (let j = -2; j <= 2; j++) {
            box(dark, cx + j * 0.59, 7.1, front + 0.03, 0.34, 1.12, 0.1)
            box(edge, cx + j * 0.65, y - 1.54, front + 0.12, 0.29, 0.41, 0.4)
          }
          if (i % 2 === 0) {
            box(slate, cx, y + 4.6, z0 + d * 0.25, 1.5, 1.65, 2.7)
            peak(cx, y + 5.3, z0 + d * 0.25 + 1.39, 1.9, 1.3, 2.7)
            box(shade, cx, y + 4.8, z0 + d * 0.25 + 1.4, 0.69, 1.18, 0.1)
          }
        } else
          for (let j of [-1, 1]) {
            box(glass, cx + j * 0.9, y * 0.65, front - 0.03, 1.38, 7.5, 0.1)
            box(sand, cx + j * 0.9, y * 0.64, front - 0.1, 1.55, 0.12, 0.14)
            box(glass, cx + j * 0.9, 3.4, front - 0.03, 1.35, 3.88, 0.1)
          }
      }
    }
    rect(x, z0, w, d + 0.6)
  }
  hall(-25.9, 41.2, 7, 19, 20, 8)
  hall(36, 44, 5, 17.6, 19, 8)
  box(tan, -40.8, 7, -19, 12, 14, 12)
  rect(-40.8, -19, 12, 12)
  box(tan, 53, 7.5, -20, 10, 15, 13)
  rect(53, -20, 10, 13)
  for (let z of [6, -12]) {
    let X = -45.3
    box(sand, X, 11, z, 4.8, 22, 4.8)
    for (let y of [1, 7, 13, 18, 21.8]) box(dark, X, y, z, 5, 0.3, 5)
    for (let i = -1; i <= 1; i++) {
      window(X + i * 1.26, 14, z + 2.41, 0.87, 3.7)
      window(X + i * 1.26, 8, z + 2.41, 0.87, 3.9)
    }
    cyl(tan, X, 23.6, z, 2.56, 4, 2.56, 8, pi / 8)
    for (let i = 0; i < 8; i++)
      box(
        shade,
        X + 2.38 * Math.sin((i * pi) / 4),
        23.74,
        z + 2.38 * Math.cos((i * pi) / 4),
        0.93,
        2.64,
        0.1,
        0,
        (i * pi) / 4,
      )
    spire(X, 25.5, z, 2.8, 7.4)
  }
  box(sand, -39.2, 6.6, 8, 6.8, 13.2, 2)
  peak(-39.2, 13, 9, 7, 5, 4)
  window(-39.2, 0, 9.04, 3.1, 5.9, 1)
  for (let i = -1; i <= 1; i++)
    window(-39.2 + i * 1.58, 9, 9.1, 1, 4.6 - Math.abs(i))
  for (let x of [-42.4, -36]) {
    cyl(tan, x, 7, 9, 0.81, 14, 0.76)
    spire(x, 14, 9, 0.83, 2.4)
  }
  rect(-39.2, 8, 7, 2.6)
  // Passage through the Queen's Arch
  for (let x of [-4.74, 4.74]) {
    box(tan, x, 6.4, -4.6, 2.32, 12.8, 9.4)
    rect(x, -4.5, 2.42, 9.8)
    for (let y of [0.6, 4, 7, 12.5]) box(edge, x, y, -4.6, 2.67, 0.29, 9.85)
    cyl(sand, x, 12.8, 0.3, 0.76, 5, 0.76, 8)
    spire(x, 15.3, 0.3, 0.89, 2.9)
  }
  arch(tan, 0, 0, -9.3, 7.2, 7.52, 9.4, true)
  box(tan, 0, 10.21, -4.6, 8, 5.44, 9.4)
  for (let z of [0.22, -9.5]) {
    for (let i = 0; i < 19; i++) {
      let t = ((i + 0.5) * pi) / 19
      box(
        i % 2 ? sand : edge,
        3.98 * Math.cos(t),
        3.92 + 3.98 * Math.sin(t),
        z,
        0.63,
        0.83,
        0.66,
        0,
        0,
        t - pi / 2,
      )
    }
    for (let s of [-1, 1]) {
      box(edge, s * 3.91, 2, z, 0.62, 4, 0.6)
      box(dark, s * 4, 4, z, 1, 0.25, 1)
    }
  }
  box(edge, 0, 8.7, 0.2, 10, 0.97, 0.44)
  sign(
    'THE UNIVERSITY OF MANCHESTER',
    0,
    8.7,
    0.45,
    9.62,
    0.77,
    '#493135',
    '#fff1cc',
    0,
    scene,
    'bold 87px Georgia',
  )
  peak(0, 12.8, 0.13, 9.45, 6.4, 9)
  for (let i = -1; i <= 1; i++)
    window(i * 1.6, 9.57, 0.47, 1.13, i ? 3.38 : 5.25)
  cyl(edge, 0, 19.3, 0.25, 0.14, 1.9, 0.06)
  box(tan, 9.8, 10, -5.38, 9.2, 20, 26.8)
  rect(9.8, -5.38, 9.2, 26.8)
  box(sand, 10, 17, 2, 10, 34, 12)
  for (let y of [1, 7, 12, 17, 21, 25, 30, 31, 33.8])
    box(y == 31 ? dark : tan, 10, y, 2, 10.66, 0.39, 12.68)
  for (let X of [5.26, 14.74])
    for (let Z of [-3.72, 7.72]) {
      box(tan, X, 17, Z, 1.32, 34, 1.35)
      for (let y of [1, 7, 12, 17, 21, 25, 30, 33.6])
        box(edge, X, y, Z, 1.57, 0.29, 1.64)
      spire(X, 34, Z, 1.17, 4.1)
    }
  window(10, 0, 8.08, 3.1, 6.4, 1)
  for (let i = -1; i <= 1; i++) {
    window(10 + i * 1.68, 12.7, 8.07, 1.15, 3.79)
    window(10 + i * 1.68, 17.55, 8.07, 1.15, 2.96)
  }
  for (let i = -2; i <= 2; i++) {
    window(10 + i * 1.54, 25.5, 8.02, 1.03, 4.23)
    window(10 + i * 1.54, 22.3, 8.02, 0.69, 2.14)
    box(dark, 10 + i * 1.52, 32.16, 8.04, 0.43, 1.5, 0.22)
  }
  for (let s of [-1, 1]) {
    for (let y of [3.1, 8.8]) box(shade, 10 + s * 2.41, y, 8.05, 0.51, 2, 0.19)
    if (s == 1)
      for (let i = 0; i < 3; i++)
        window(10 + (i - 1) * 1.54, 7.7, 8.02, 0.93, 2.95)
  }
  for (let j of [-1, 1])
    for (let k = -3; k <= 3; k++) {
      box(glass, 10 + j * 5.01, 27.5, 2 + k * 1.45, 0.16, 4, 1)
      box(dark, 10 + j * 5.01, 23, 2 + k * 1.45, 0.12, 2, 0.57)
      if (Math.abs(k) == 2)
        box(glass, 10 + j * 5.01, 14.7, 2 + k * 1.45, 0.1, 3, 0.68)
    }
  for (let [h, r, R, c] of [
    [34, 7.7, 6.6, slate],
    [36, 6.6, 5.8, roof],
    [38, 5.8, 5, roof],
    [40, 5, 4.25, slate],
    [42, 4.25, 3.42, tile],
    [44, 3.42, 2.62, tile],
    [46, 2.62, 2.41, slate],
  ]) {
    b.add(
      new T.CylinderGeometry(R, r, 2, 4),
      c,
      10,
      h + 1,
      2,
      1,
      1,
      1.16,
      0,
      pi / 4,
    )
  }
  for (let i of [-1, 0, 1]) {
    box(slate, 10 + i * 1.82, 41, 5.84, 1.17, 1.74, 1)
    box(shade, 10 + i * 1.82, 41, 6.36, 0.67, 1.2, 0.12)
    peak(10 + i * 1.82, 41.84, 6.42, 1.26, 1, 1)
  }
  for (let i of [-1, 1])
    cyl(shade, 10 + i * 1.58, 48.4, 3.93, 0.065, 2.85, 0.03, 6)
  // Oxford Road stone bands and blue plaques
  for (let [x, z] of [
    [-23.7, 7],
    [36, 5],
  ]) {
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 6; j++)
        if (i < 2 || i > 8)
          box(
            i % 2 ? '#ce9365' : '#c99168',
            x + (j - 2.5) * 5.8,
            0.31 + i * 0.42,
            z + 0.012,
            5.74,
            0.024,
            0.024,
          )
  }
  sign('MANCHESTER MUSEUM', 36.1, 6.9, 5.75, 13.2, 1.27, '#283755', '#ffefcb')
  // Old quad rooflines
  for (let [x, z, w, y, d] of [
    [3, -71.6, 82, 15, 13],
    [49.5, -40, 29, 15, 9],
    [-35, -33, 29, 16, 14],
  ]) {
    if (x == 49.5) {
      box(roof, x, 17, z, 16, 4, w)
      continue
    }
    for (let s of [-1, 1])
      box(
        roof,
        x,
        y + 2.5,
        z + (s * d) / 4,
        w,
        0.56,
        Math.hypot(d / 2, 5),
        s * Math.atan2(5, d / 2),
      )
  }
  box(sand, 10.8, 8, -56.1, 10, 16, 6)
  peak(10.8, 16, -53, 10, 6, 8)
  window(10.8, 0, -53, 4.6, 5.7, 1)
  for (let i of [-1, 0, 1]) window(10.8 + i * 2.2, 8, -52.95, 1.45, 7)
  sign('JOHN OWENS BUILDING', 10.8, 6.6, -52.69, 6, 0.68)
  b.finish()
  b = new Batch()
  // University Place drum
  let X = 117,
    Z = 51.3
  cyl(glass, X, 2.55, Z, 17.95, 5.1, 17.95, 64)
  cyl('#c1c6c7', X, 12.3, Z, 18.62, 15, 18.62, 64)
  for (let i = 0; i < 64; i++) {
    let a = (i * pi) / 32,
      s = Math.sin(a),
      c = Math.cos(a)
    box('#d8cdbc', X + s * 18.16, 2.5, Z + c * 18.16, 0.22, 5, 0.25, 0, a)
    for (let j = 0; j < 7; j++)
      box(
        ['#c7c6c1', '#dadbd4', '#a7b1b6', '#e1dfda'][~~(rand() * 4)],
        X + s * 18.68,
        5.99 + j * 2.08,
        Z + c * 18.68,
        1.79,
        2.04,
        0.2,
        0,
        a,
      )
  }
  for (let y of [4.78, 19.95]) cyl('#fdf6ed', X, y, Z, 18.97, 0.34, 18.97, 64)
  sign('UNIVERSITY PLACE', 117, 6.6, 32.4, 11, 1.4, '#58446b', '#fff', pi)
  sign('STUDENTS’ UNION', -184, 5, 17.74, 19, 2, '#3d235f', '#ffffff', 0.104)
  sign('KILBURN BUILDING', 194, 5, 38, 16, 1.7, '#512883', '#fff', pi)
  sign(
    'ALAN GILBERT LEARNING COMMONS',
    -90,
    4,
    13.03,
    22,
    1.55,
    '#432369',
    '#fff',
    0.085,
  )
  sign(
    'MANCHESTER ACADEMY',
    -269,
    5.75,
    22.85,
    19,
    2,
    '#221d31',
    '#ffdc4a',
    0.122,
  )
  sign(
    'ALAN TURING BUILDING',
    166.5,
    5.4,
    209.5,
    12,
    1.45,
    '#4e277d',
    '#fff',
    pi,
  )
  sign('HOLY NAME', -195.5, 8, 53.35, 6.6, 1, '#8b523b', '#ffefcb', pi)
  sign('MAIN LIBRARY', -46, 5, -155.66, 16, 1.8)
  for (let x of [-202, -189]) {
    box(tan, x, 16, 57, 6, 32, 7)
    for (let h of [22, 30, 32]) box(edge, x, h, 57, 7, 0.58, 8)
    for (let k of [-1, 1]) box(shade, x + k, 26, 53.43, 1.15, 5, 0.17)
  }
  box(sand, -195.5, 14, 57, 15, 28, 7)
  b.finish()
}
