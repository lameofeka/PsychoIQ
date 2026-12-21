// Renders a deck string, turning ^{...} into superscript and _{...} into
// subscript. Everything else passes through as text. dir="auto" lets a
// Hebrew phrase read right-to-left and a formula left-to-right.
function parseMath(text) {
  const parts = []
  const re = /([\^_])\{([^{}]*)\}/g
  let last = 0
  let m
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push({ t: 'text', v: text.slice(last, m.index) })
    parts.push({ t: m[1] === '^' ? 'sup' : 'sub', v: m[2] })
    last = re.lastIndex
  }
  if (last < text.length) parts.push({ t: 'text', v: text.slice(last) })
  return parts
}

// Inside a Hebrew sentence, each math run ("y = −4", "f(x) ≥ 0",
// "(2, −3)") is wrapped in Unicode LTR isolates so the bidi algorithm
// can't reorder its pieces (e.g. showing "4− = y").
const MATH_RUN = /[A-Za-z0-9(|[√−∞][A-Za-z0-9 ().,=+−/|√²³^{}[\]∞<>≥≤→↔_]*[A-Za-z0-9)|²³∞}\]]|[A-Za-z0-9]/g

function isolateMath(text) {
  if (!/[א-ת]/.test(text)) return text
  return text.replace(MATH_RUN, (m) => `⁦${m}⁩`)
}

export default function Fmt({ text, className }) {
  const value = isolateMath(String(text))
  return (
    <bdi className={`fmt ${className ?? ''}`} dir="auto">
      {parseMath(value).map((p, i) =>
        p.t === 'sup' ? <sup key={i}>{p.v}</sup> : p.t === 'sub' ? <sub key={i}>{p.v}</sub> : <span key={i}>{p.v}</span>,
      )}
    </bdi>
  )
}
