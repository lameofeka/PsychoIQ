// Lenient grading of a typed Hebrew answer against the expected one
// (ported from the original "שינון גיאומטריה" game): words are normalized
// (niqqud, final letters, prefixes ו/ה/ב/ל/מ/ש/כ, plural endings), small
// typos are forgiven, filler words are ignored, and numbers must match
// exactly. Returns the share of key words found, plus the ones missing.

const FIN = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }
const STOP = new Set([
  'את', 'של', 'זה', 'זו', 'זאת', 'הוא', 'היא', 'הם', 'הן', 'על', 'עם', 'או', 'גם', 'כל', 'אם', 'אז', 'לו', 'לה', 'להם',
  'בין', 'יש', 'כי', 'אותו', 'אותה', 'אותם', 'שלו', 'שלה', 'מן', 'אל', 'עד', 'כמו', 'ע', 'י', 'לזה', 'לזו', 'בזה', 'זהים',
  'מעלות', 'מעלה',
])
const SYN = { חצי: 'מחצית', פעמיים: '2', כפול: 'פי', תשעים: '90', ישרה: '90', ישרות: '90', שישים: '60', שלושים: '30' }

export function toks(t) {
  return t
    .replace(/[֑-ׇ]/g, '')
    .replace(/[ךםןףץ]/g, (ch) => FIN[ch])
    .replace(/°/g, ' ')
    .replace(/(\d)(?=[א-ת])/g, '$1 ')
    .replace(/([א-ת])(?=\d)/g, '$1 ')
    .replace(/[^א-ת0-9:.a-zα-ω\s]/gi, ' ')
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w) && (w.length > 1 || /\d/.test(w)))
    .map((w) => SYN[w] || w)
}

function lev(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let p = d[0]
    d[0] = i
    for (let j = 1; j <= b.length; j++) {
      const t = d[j]
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1))
      p = t
    }
  }
  return d[b.length]
}

function variants(w) {
  const out = new Set([w])
  let x = w
  for (let k = 0; k < 2 && x.length > 3 && 'והבלמשכ'.includes(x[0]); k++) {
    x = x.slice(1)
    out.add(x)
  }
  for (const v of [...out]) {
    // Final letters are already normalized (ם -> מ), so the plural is "ימ".
    const m = v.match(/^(.{3,})(ימ|ים|ות|ה|ת|י)$/)
    if (m) out.add(m[1])
  }
  return [...out]
}

function near(k, u) {
  if (/\d/.test(k)) return k === u
  const A = variants(k)
  const B = variants(u)
  return A.some((a) =>
    B.some((b) => {
      const n = Math.min(a.length, b.length)
      const tol = n <= 3 ? 0 : n <= 5 ? 1 : 2
      return lev(a, b) <= tol
    }),
  )
}

export function scoreText(expected, typed) {
  const keys = [...new Set(toks(expected.replace(/\([^)]*\)/g, ' ')))]
  const user = toks(typed)
  if (!keys.length || !user.length) return { ratio: 0, missing: new Set(keys) }
  let got = 0
  let total = 0
  const missing = new Set()
  for (const k of keys) {
    const w = /\d/.test(k) ? 2 : 1
    total += w
    if (user.some((u) => near(k, u))) got += w
    else missing.add(k)
  }
  return { ratio: got / total, missing }
}

// Same pass mark as the original game: short answers (up to 3 key words)
// need every word, longer ones 60%.
export function isTextCorrect(expected, typed) {
  if (!typed.trim()) return { ok: false, missing: new Set(toks(expected)) }
  const { ratio, missing } = scoreText(expected, typed)
  const keyCount = new Set(toks(expected.replace(/\([^)]*\)/g, ' '))).size
  return { ok: ratio >= (keyCount <= 3 ? 0.99 : 0.6), missing }
}

// Splits the expected answer into words flagged when they were missed, for
// underlining in the feedback.
export function markMissing(expected, missing) {
  return expected.split(/\s+/).map((w) => {
    const k = toks(w)
    return { w, miss: k.length > 0 && k.every((x) => missing.has(x)) }
  })
}
