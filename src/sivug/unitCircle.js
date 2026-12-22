// Unit circle drawing for the טריגו "ערכים" cards, in the style of the
// classic printed unit circle: 16 spokes, radians near the rim (stacked
// fractions), degrees further in, axis points (±1, 0) (0, ±1).
//
// Figure keys (fact.dg):
//   "uc:<deg>" - highlight one angle: ray, arc, projections on the axes and
//                its point labelled (?, ?) until answered, then (cos, sin).
//   "uc:q<n>"  - shade quadrant n (1-4).

const R = 112
const MX = 62 // side margin for the coordinate label
const MY = 34
const W = 2 * (R + MX)
const H = 2 * (R + MY)
const CX = W / 2
const CY = H / 2

const ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]

const RAD = {
  0: ['0'], 30: ['π', '6'], 45: ['π', '4'], 60: ['π', '3'], 90: ['π', '2'],
  120: ['2π', '3'], 135: ['3π', '4'], 150: ['5π', '6'], 180: ['π'],
  210: ['7π', '6'], 225: ['5π', '4'], 240: ['4π', '3'], 270: ['3π', '2'],
  300: ['5π', '3'], 315: ['7π', '4'], 330: ['11π', '6'],
}

const r1 = (n) => Math.round(n * 10) / 10
const px = (deg, r) => CX + r * Math.cos((deg * Math.PI) / 180)
const py = (deg, r) => CY - r * Math.sin((deg * Math.PI) / 180)

// Exact value of cos/sin at a multiple of 30 or 45 degrees, as
// [sign, numerator, denominator] (denominator null for a whole number).
function exact(v) {
  const a = Math.abs(v)
  const s = v < -1e-9 ? '−' : ''
  if (a < 1e-9) return ['', '0', null]
  if (Math.abs(a - 0.5) < 1e-6) return [s, '1', '2']
  if (Math.abs(a - Math.SQRT1_2) < 1e-6) return [s, '√2', '2']
  if (Math.abs(a - Math.sqrt(3) / 2) < 1e-6) return [s, '√3', '2']
  return [s, '1', null]
}

const CW = 0.56 // average glyph width / font size

// A value as stacked fraction (or plain), centred at x. Returns [svg, width].
function frac(x, y, num, den, fs, cls, sign = '') {
  const signW = sign ? fs * 0.62 : 0
  if (!den) {
    const w = signW + (num.length || 1) * fs * CW
    return [`<text x="${r1(x)}" y="${r1(y)}" class="${cls}" font-size="${fs}">${sign}${num}</text>`, w]
  }
  const bw = Math.max(num.length, den.length) * fs * CW + 2
  const w = signW + bw
  const left = x - w / 2
  const mid = left + signW + bw / 2
  let s = ''
  if (sign) s += `<text x="${r1(left + signW / 2)}" y="${r1(y)}" class="${cls}" font-size="${fs}">${sign}</text>`
  s += `<text x="${r1(mid)}" y="${r1(y - fs * 0.62)}" class="${cls}" font-size="${fs}">${num}</text>`
  s += `<line x1="${r1(mid - bw / 2)}" y1="${r1(y)}" x2="${r1(mid + bw / 2)}" y2="${r1(y)}" class="uc-bar ${cls}"/>`
  s += `<text x="${r1(mid)}" y="${r1(y + fs * 0.66)}" class="${cls}" font-size="${fs}">${den}</text>`
  return [s, w]
}

// "(a, b)" with stacked fractions, centred at (x, y).
function coordLabel(x, y, parts, fs, cls) {
  const pieces = parts.map((p) => (typeof p === 'string' ? { t: p, w: fs * 0.42 } : { v: p, w: frac(0, 0, p[1], p[2], fs, cls, p[0])[1] }))
  const gap = fs * 0.12
  const total = pieces.reduce((a, p) => a + p.w, 0) + gap * (pieces.length - 1)
  let cur = x - total / 2
  let s = ''
  for (const p of pieces) {
    const c = cur + p.w / 2
    s += p.t ? `<text x="${r1(c)}" y="${r1(y)}" class="${cls}" font-size="${fs * (p.t === ',' ? 1 : 1.35)}">${p.t}</text>` : frac(c, y, p.v[1], p.v[2], fs, cls, p.v[0])[0]
    cur += p.w + gap
  }
  return s
}

export function unitCircleSvg(key, opts = {}) {
  const m = /^uc:(q)?(\d+)$/.exec(key ?? '')
  if (!m) return ''
  const quadrant = m[1] ? Number(m[2]) : null
  const hi = m[1] ? null : Number(m[2])
  const revealed = !!opts.revealed

  let s = ''

  if (quadrant) {
    const a0 = (quadrant - 1) * 90
    const a1 = a0 + 90
    s += `<path d="M${CX} ${CY}L${r1(px(a0, R))} ${r1(py(a0, R))}A${R} ${R} 0 0 0 ${r1(px(a1, R))} ${r1(py(a1, R))}Z" class="uc-quad"/>`
  }

  // spokes + axes
  for (const a of ANGLES) {
    if (a % 90 === 0) continue
    s += `<line x1="${CX}" y1="${CY}" x2="${r1(px(a, R))}" y2="${r1(py(a, R))}" class="uc-spoke"/>`
  }
  s += `<line x1="${CX - R - 10}" y1="${CY}" x2="${CX + R + 10}" y2="${CY}" class="uc-axis"/>`
  s += `<line x1="${CX}" y1="${CY - R - 10}" x2="${CX}" y2="${CY + R + 10}" class="uc-axis"/>`

  // highlighted angle: arc, projections, ray
  if (hi != null) {
    const x = px(hi, R)
    const y = py(hi, R)
    if (hi % 90 !== 0) {
      s += `<line x1="${r1(x)}" y1="${r1(y)}" x2="${r1(x)}" y2="${CY}" class="uc-proj"/>`
      s += `<line x1="${r1(x)}" y1="${r1(y)}" x2="${CX}" y2="${r1(y)}" class="uc-proj"/>`
      s += `<line x1="${CX}" y1="${CY}" x2="${r1(x)}" y2="${CY}" class="uc-leg"/>`
      s += `<line x1="${CX}" y1="${CY}" x2="${CX}" y2="${r1(y)}" class="uc-leg"/>`
    }
    if (hi > 0) {
      const ar = 20
      const large = hi > 180 ? 1 : 0
      s += `<path d="M${CX + ar} ${CY}A${ar} ${ar} 0 ${large} 0 ${r1(px(hi, ar))} ${r1(py(hi, ar))}" class="uc-arc"/>`
    }
    s += `<line x1="${CX}" y1="${CY}" x2="${r1(x)}" y2="${r1(y)}" class="uc-ray"/>`
  }

  s += `<circle cx="${CX}" cy="${CY}" r="${R}" class="uc-circle"/>`

  // labels
  for (const a of ANGLES) {
    const on = a === hi
    const cls = on ? 'uc-t uc-on' : 'uc-t'
    // radians near the rim
    const [num, den] = RAD[a]
    const rr = a % 90 === 0 ? R - 14 : R - 17
    s += frac(px(a, rr), py(a, rr), num, den, on ? 12 : 11, cls)[0]
    // degrees further in
    const rd = R * 0.6
    s += `<text x="${r1(px(a, rd))}" y="${r1(py(a, rd))}" class="${on ? 'uc-d uc-on' : 'uc-d'}" font-size="${on ? 11.5 : 10}">${a}°</text>`
  }

  // axis points
  const axisPt = [
    [0, CX + R + 34, CY, '(1, 0)'],
    [90, CX, CY - R - 18, '(0, 1)'],
    [180, CX - R - 36, CY, '(−1, 0)'],
    [270, CX, CY + R + 18, '(0, −1)'],
  ]

  // highlighted point and its coordinates
  if (hi != null) {
    const x = px(hi, R)
    const y = py(hi, R)
    const onAxis = hi % 90 === 0
    for (const [a, lx, ly, t] of axisPt) {
      if (a === hi && !revealed) s += `<text x="${lx}" y="${ly}" class="uc-c uc-on" font-size="13">(?, ?)</text>`
      else s += `<text x="${lx}" y="${ly}" class="${a === hi ? 'uc-c uc-on' : 'uc-c'}" font-size="13">${t}</text>`
    }
    if (!onAxis) {
      const lx = px(hi, R + 40)
      const ly = py(hi, R + 22)
      if (revealed) {
        const c = Math.cos((hi * Math.PI) / 180)
        const sn = Math.sin((hi * Math.PI) / 180)
        s += coordLabel(lx, ly, ['(', exact(c), ',', exact(sn), ')'], 11.5, 'uc-c uc-on')
      } else {
        s += `<text x="${r1(lx)}" y="${r1(ly)}" class="uc-c uc-on" font-size="14">(?, ?)</text>`
      }
    }
    s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="4.2" class="uc-dot"/>`
  } else {
    for (const [, lx, ly, t] of axisPt) s += `<text x="${lx}" y="${ly}" class="uc-c" font-size="13">${t}</text>`
  }

  s += `<circle cx="${CX}" cy="${CY}" r="2" class="uc-center"/>`

  return `<svg class="uc" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`
}
