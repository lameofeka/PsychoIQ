// Function graphs for the "דיפרנציאלי" cards: an original function f(x)
// (dashed, gray) and its transformation g(x) (solid, accent), drawn as an
// <svg> string in the same 240x180 box as the geometry diagrams.

export const TRANSFORMS = {
  abs: { label: 'g(x) = |f(x)|', short: '|f(x)|', apply: (y) => Math.abs(y) },
  sq: { label: 'g(x) = [f(x)]²', short: '[f(x)]²', apply: (y) => y * y },
  cube: { label: 'g(x) = [f(x)]³', short: '[f(x)]³', apply: (y) => y * y * y },
  recip: { label: 'g(x) = 1 / f(x)', short: '1 / f(x)', apply: (y) => (y === 0 ? NaN : 1 / y) },
  sqrt: { label: 'g(x) = √f(x)', short: '√f(x)', apply: (y) => (y < 0 ? NaN : Math.sqrt(y)) },
  exp: { label: 'g(x) = e^{f(x)}', short: 'e^{f(x)}', apply: (y) => Math.exp(y) },
  ln: { label: 'g(x) = ln(f(x))', short: 'ln(f(x))', apply: (y) => (y <= 0 ? NaN : Math.log(y)) },
}

export const TRANSFORM_KEYS = Object.keys(TRANSFORMS)

// Example originals. All share one window with equal x/y scale.
export const BASES = {
  cubic: { name: 'פולינום', f: (x) => 0.5 * x ** 3 - 1.5 * x },
  parab: { name: 'פרבולה', f: (x) => 0.5 * x * x - 1.5 },
  wave: { name: 'סינוס', f: (x) => 1.5 * Math.sin(1.2 * x) },
}

const W = 240
const H = 180
const X0 = -3.2
const X1 = 3.2
const Y0 = -1.9
const Y1 = 2.9
const sx = (x) => ((x - X0) / (X1 - X0)) * W
const sy = (y) => H - ((y - Y0) / (Y1 - Y0)) * H
const r1 = (n) => Math.round(n * 10) / 10

function curvePath(fn) {
  const N = 640
  const LIM = 40
  let d = ''
  let pen = false
  let prev = null
  for (let i = 0; i <= N; i++) {
    const x = X0 + ((X1 - X0) * i) / N
    const y = fn(x)
    const ok = Number.isFinite(y) && Math.abs(y) < LIM
    // A jump across a pole (1/f changing sign through infinity) breaks the
    // line instead of drawing a vertical connector.
    const jump = ok && prev !== null && prev * y < 0 && Math.abs(prev - y) > (Y1 - Y0)
    if (!ok || jump) {
      pen = false
      prev = ok ? y : null
      if (!ok) continue
    }
    d += `${pen ? 'L' : 'M'}${r1(sx(x))} ${r1(sy(y))}`
    pen = true
    prev = y
  }
  return d
}

// x values where f crosses zero (sign change), for the asymptote guides.
function zerosOf(f) {
  const out = []
  const N = 640
  let px = X0
  let py = f(px)
  for (let i = 1; i <= N; i++) {
    const x = X0 + ((X1 - X0) * i) / N
    const y = f(x)
    if (py === 0 || py * y < 0) {
      let a = px
      let b = x
      for (let k = 0; k < 40; k++) {
        const m = (a + b) / 2
        if (f(a) * f(m) <= 0) b = m
        else a = m
      }
      const z = (a + b) / 2
      if (!out.some((o) => Math.abs(o - z) < 1e-3)) out.push(z)
    }
    px = x
    py = y
  }
  return out
}

let clipSeq = 0

function axes() {
  let s = ''
  for (let x = Math.ceil(X0); x <= X1; x++) if (x) s += `<line x1="${r1(sx(x))}" y1="${r1(sy(0) - 2.5)}" x2="${r1(sx(x))}" y2="${r1(sy(0) + 2.5)}" class="pl-tick"/>`
  for (let y = Math.ceil(Y0); y <= Y1; y++) if (y) s += `<line x1="${r1(sx(0) - 2.5)}" y1="${r1(sy(y))}" x2="${r1(sx(0) + 2.5)}" y2="${r1(sy(y))}" class="pl-tick"/>`
  s += `<line x1="0" y1="${r1(sy(0))}" x2="${W}" y2="${r1(sy(0))}" class="pl-ax"/>`
  s += `<line x1="${r1(sx(0))}" y1="${H}" x2="${r1(sx(0))}" y2="0" class="pl-ax"/>`
  s += `<text x="${W - 7}" y="${r1(sy(0) + 10)}" class="pl-lbl">x</text>`
  s += `<text x="${r1(sx(0) + 8)}" y="8" class="pl-lbl">y</text>`
  s += `<text x="${r1(sx(1))}" y="${r1(sy(0) + 10)}" class="pl-num">1</text>`
  s += `<text x="${r1(sx(0) - 7)}" y="${r1(sy(1))}" class="pl-num">1</text>`
  return s
}

function legend(showF, showG) {
  let s = ''
  let y = 13
  if (showF) {
    s += `<line x1="8" y1="${y}" x2="26" y2="${y}" class="pl-f"/><text x="31" y="${y}" class="pl-key">f(x)</text>`
    y += 15
  }
  if (showG) s += `<line x1="8" y1="${y}" x2="26" y2="${y}" class="pl-g"/><text x="31" y="${y}" class="pl-key pl-key--g">g(x)</text>`
  return `<rect x="3" y="4" width="${showF && showG ? 58 : 58}" height="${showF && showG ? 32 : 18}" rx="5" class="pl-legend"/>${s}`
}

// figure keys: "<base>" (f alone), "<base>:<transform>" (f and g),
// "<base>:<transform>:g" (g alone, for picture answers).
export function plotSvg(key) {
  const [baseKey, tKey, only] = key.split(':')
  const base = BASES[baseKey]
  if (!base) return null
  const t = tKey ? TRANSFORMS[tKey] : null
  const showF = only !== 'g'
  const showG = !!t
  const id = `plc${++clipSeq}`
  let body = axes()
  if (t && (tKey === 'recip' || tKey === 'ln')) {
    for (const z of zerosOf(base.f)) body += `<line x1="${r1(sx(z))}" y1="0" x2="${r1(sx(z))}" y2="${H}" class="pl-asy"/>`
  }
  if (showF) body += `<path d="${curvePath(base.f)}" class="pl-f"/>`
  if (showG) body += `<path d="${curvePath((x) => t.apply(base.f(x)))}" class="pl-g"/>`
  return (
    `<svg viewBox="0 0 ${W} ${H}" class="pl" role="img" aria-label="גרף">` +
    `<defs><clipPath id="${id}"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath></defs>` +
    `<g clip-path="url(#${id})">${body}</g>` +
    (only === 'g' ? '' : legend(showF, showG)) +
    `</svg>`
  )
}
