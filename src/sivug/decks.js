// Content for "סיווג" — the formulas, values and identities worth knowing
// by heart for the Technion math classification exam.
//
// Notation inside strings: ^{...} renders as superscript and _{...} as
// subscript (see Fmt.jsx). Plain Unicode (x², ₁, √, π) is used where it
// reads fine as-is.
//
// Fact fields:
//   q    - the prompt (formula or Hebrew phrase)
//   a    - the answer. A number = typed answer on a keypad; a string =
//          multiple choice.
//   w    - hand-written wrong answers for multiple choice (typical
//          mistakes). Without it, distractors come from the other answers
//          in the same group, then the rest of the deck.
//   ask  - optional Hebrew line above the prompt (overrides group/deck ask)
//   open - on a group (or a single fact): string answers are typed on the
//          math keypad instead of picked from four options (forward
//          direction only; reverse stays multiple choice). open: false on
//          a fact opts it out.
//   alt  - other accepted spellings of an open answer (1/√3 for √3/3).
//   rq / ra - reverse question for typed-answer facts (e.g. √289 -> 17).
//          String facts reverse by swapping q and a automatically.

import { unitCircleSvg } from './unitCircle'

// Unit-circle figure key for a value card: 'sin(2π/3)' -> 'uc:120'.
function ucKey(q) {
  const m = /(\d*)π(?:\/(\d+))?/.exec(q)
  if (!m) return 'uc:0'
  return `uc:${Math.round((180 * (Number(m[1]) || 1)) / (Number(m[2]) || 1))}`
}
const onCircle = (facts) => facts.map((f) => ({ ...f, dg: ucKey(f.q) }))

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

export const CATEGORIES = [
  { value: 'numbers', label: 'מספרים' },
  { value: 'algebra', label: 'אלגברה' },
  { value: 'trig', label: 'טריגו' },
  { value: 'calculus', label: 'חדו"א' },
  { value: 'analytic', label: 'אנליטית' },
]

export const DECKS = [
  // ---------------------------------------------------------------- numbers
  {
    id: 'squares',
    category: 'numbers',
    title: 'ריבועים וחזקות שלישיות',
    shortTitle: 'ריבועים',
    reverse: true,
    ask: 'כמה זה?',
    rask: 'כמה זה?',
    groups: [
      {
        name: 'ריבועים עד 12',
        facts: range(1, 12).map((n) => ({ q: `${n}²`, a: n * n, rq: `√${n * n}`, ra: n })),
      },
      {
        name: 'ריבועים 13 עד 25',
        facts: range(13, 25).map((n) => ({ q: `${n}²`, a: n * n, rq: `√${n * n}`, ra: n })),
      },
      {
        name: 'חזקות שלישיות עד 10',
        facts: range(1, 10).map((n) => ({ q: `${n}³`, a: n ** 3, rq: `∛${n ** 3}`, ra: n })),
      },
    ],
  },
  {
    id: 'powers',
    category: 'numbers',
    title: 'חזקות של 2, 3, 5',
    shortTitle: 'חזקות',
    reverse: true,
    ask: 'כמה זה?',
    rask: 'מצא את x',
    groups: [2, 3, 5].map((base) => ({
      name: `חזקות של ${base}`,
      facts: range(2, { 2: 12, 3: 7, 5: 5 }[base]).map((n) => ({
        q: `${base}^{${n}}`,
        a: base ** n,
        rq: `${base}^{x} = ${base ** n}`,
        ra: n,
      })),
    })),
  },
  {
    id: 'factorial',
    category: 'numbers',
    title: 'עצרת ומשולש פסקל',
    shortTitle: 'עצרת',
    reverse: true,
    ask: 'כמה זה?',
    rask: 'מצא את n',
    groups: [
      {
        name: 'עצרת',
        facts: range(0, 7).map((n) => {
          const value = range(1, n).reduce((p, k) => p * k, 1)
          // 0! and 1! are both 1, so they can't be asked in reverse.
          return n >= 2 ? { q: `${n}!`, a: value, rq: `n! = ${value}`, ra: n } : { q: `${n}!`, a: value }
        }),
      },
      {
        name: 'מקדמים בינומיים',
        ask: 'כמה זה? (n מעל k)',
        facts: [
          [4, 2],
          [5, 2],
          [5, 3],
          [6, 2],
          [6, 3],
          [6, 4],
        ].map(([n, k]) => {
          const c = range(1, k).reduce((p, i) => (p * (n - k + i)) / i, 1)
          return { q: `C(${n},${k})`, a: c }
        }),
      },
      {
        name: 'שורות במשולש פסקל',
        ask: 'שורה במשולש פסקל',
        rask: 'איזו שורה במשולש פסקל?',
        facts: [
          { q: 'n = 3', a: '1 3 3 1', w: ['1 2 2 1', '1 3 4 1', '1 4 4 1'] },
          { q: 'n = 4', a: '1 4 6 4 1', w: ['1 4 8 4 1', '1 3 6 3 1', '1 4 5 4 1'] },
          { q: 'n = 5', a: '1 5 10 10 5 1', w: ['1 5 10 5 1', '1 5 15 15 5 1', '1 4 10 10 4 1'] },
          { q: 'n = 6', a: '1 6 15 20 15 6 1', w: ['1 6 12 18 12 6 1', '1 6 15 15 6 1', '1 6 16 20 16 6 1'] },
        ],
      },
    ],
  },
  {
    id: 'constants',
    category: 'numbers',
    title: 'קבועים וערכי שורשים',
    shortTitle: 'קבועים',
    reverse: true,
    ask: 'ערך מקורב',
    rask: 'למה שווה בערך?',
    groups: [
      {
        name: 'שורשים',
        open: true,
        facts: [
          { q: '√2', a: '1.414', w: ['1.141', '1.732', '1.441'] },
          { q: '√3', a: '1.732', w: ['1.723', '1.414', '1.371'] },
          { q: '√5', a: '2.236', w: ['2.263', '2.326', '1.732'] },
          { q: '√2 / 2', a: '0.707', w: ['0.701', '0.866', '0.770'] },
          { q: '√3 / 2', a: '0.866', w: ['0.707', '0.886', '0.836'] },
        ],
      },
      {
        name: 'קבועים',
        open: true,
        facts: [
          { q: 'e', a: '2.718', w: ['2.817', '2.178', '3.142'] },
          { q: 'π', a: '3.1416', alt: ['3.14', '3.142'], w: ['3.1146', '3.1614', '2.718'] },
          { q: 'ln 2', a: '0.693', w: ['0.639', '0.301', '1.099'] },
          { q: 'ln 3', a: '1.099', w: ['1.909', '0.477', '0.693'] },
          { q: 'log_{10} 2', a: '0.301', w: ['0.693', '0.310', '0.477'] },
        ],
      },
    ],
  },
  {
    id: 'simplify',
    category: 'numbers',
    title: 'פישוט שורשים',
    shortTitle: 'פישוט',
    reverse: true,
    ask: 'פשט',
    rask: 'מאיזה ביטוי זה יצא?',
    groups: [
      {
        name: 'הוצאה מהשורש',
        open: true,
        facts: [
          { q: '√8', a: '2√2' },
          { q: '√12', a: '2√3' },
          { q: '√18', a: '3√2' },
          { q: '√20', a: '2√5' },
          { q: '√27', a: '3√3' },
          { q: '√32', a: '4√2' },
          { q: '√45', a: '3√5' },
          { q: '√48', a: '4√3' },
          { q: '√50', a: '5√2' },
          { q: '√72', a: '6√2' },
          { q: '√75', a: '5√3' },
          { q: '√98', a: '7√2' },
          { q: '√108', a: '6√3' },
          { q: '√200', a: '10√2' },
        ],
      },
      {
        name: 'שורש במכנה',
        open: true,
        ask: 'הוצא את השורש מהמכנה',
        facts: [
          { q: '1 / √2', a: '√2 / 2' },
          { q: '1 / √3', a: '√3 / 3' },
          { q: '1 / √5', a: '√5 / 5' },
          { q: '2 / √2', a: '√2' },
          { q: '3 / √3', a: '√3' },
          { q: '6 / √3', a: '2√3' },
          { q: '10 / √5', a: '2√5' },
          { q: '√2 / √3', a: '√6 / 3' },
          { q: '1 / (√2 + 1)', a: '√2 − 1', w: ['√2 + 1', '(√2 − 1) / 3', '1 − √2'] },
          { q: '1 / (√3 − 1)', a: '(√3 + 1) / 2', w: ['√3 + 1', '(√3 − 1) / 2', '(√3 + 1) / 4'] },
          { q: '2 / (√3 + 1)', a: '√3 − 1', w: ['√3 + 1', '(√3 − 1) / 2', '2√3 − 2'] },
          { q: '1 / (2 − √3)', a: '2 + √3', alt: ['√3 + 2'], w: ['2 − √3', '(2 + √3) / 7', '√3 − 2'] },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- algebra
  {
    id: 'shortmul',
    category: 'algebra',
    title: 'כפל מקוצר',
    reverse: true,
    ask: 'פתח / פרק',
    rask: 'מאיזה ביטוי זה יצא?',
    groups: [
      {
        name: 'ריבוע ועצם',
        facts: [
          { q: '(a + b)²', a: 'a² + 2ab + b²', w: ['a² + b²', 'a² + ab + b²', 'a² − 2ab + b²'] },
          { q: '(a − b)²', a: 'a² − 2ab + b²', w: ['a² − b²', 'a² − 2ab − b²', 'a² + 2ab + b²'] },
          { q: '(a + b)³', a: 'a³ + 3a²b + 3ab² + b³', w: ['a³ + b³', 'a³ + 3ab + b³', 'a³ + 3a²b − 3ab² + b³'] },
          { q: '(a − b)³', a: 'a³ − 3a²b + 3ab² − b³', w: ['a³ − b³', 'a³ − 3a²b − 3ab² − b³', 'a³ + 3a²b − 3ab² − b³'] },
          { q: '(a + b)² − (a − b)²', a: '4ab', w: ['2ab', '2b²', '0'] },
          { q: '(a + b)² + (a − b)²', a: '2(a² + b²)', w: ['2a²', '4ab', 'a² + b²'] },
        ],
      },
      {
        name: 'פירוק',
        facts: [
          { q: 'a² − b²', a: '(a − b)(a + b)', w: ['(a − b)²', '(a + b)²', '(a − b)(a² + ab + b²)'] },
          { q: 'a³ + b³', a: '(a + b)(a² − ab + b²)', w: ['(a + b)(a² + ab + b²)', '(a + b)³', '(a + b)(a² − 2ab + b²)'] },
          { q: 'a³ − b³', a: '(a − b)(a² + ab + b²)', w: ['(a − b)(a² − ab + b²)', '(a − b)³', '(a − b)(a² + 2ab + b²)'] },
        ],
      },
    ],
  },
  {
    id: 'powlog',
    category: 'algebra',
    title: 'חוקי חזקות ולוגריתמים',
    shortTitle: 'לוגים',
    reverse: true,
    ask: 'למה זה שווה?',
    rask: 'מה שווה לזה?',
    groups: [
      {
        name: 'חזקות',
        facts: [
          { q: 'a^{m}·a^{n}', a: 'a^{m+n}', w: ['a^{m·n}', 'a^{m−n}', '(2a)^{m+n}'] },
          { q: 'a^{m} / a^{n}', a: 'a^{m−n}', w: ['a^{m/n}', 'a^{n−m}', 'a^{m+n}'] },
          { q: '(a^{m})^{n}', a: 'a^{m·n}', w: ['a^{m+n}', 'a^{m−n}', 'n·a^{m}'] },
          { q: '(a·b)^{n}', a: 'a^{n}·b^{n}', w: ['a^{n} + b^{n}', 'a·b^{n}', '(a + b)^{n}'] },
          { q: '(a / b)^{n}', a: 'a^{n} / b^{n}', w: ['a / b^{n}', 'a^{n} / b', 'a^{n} − b^{n}'] },
          { q: 'a^{−n}', a: '1 / a^{n}', w: ['−a^{n}', 'a^{1/n}', '−1 / a^{n}'] },
          { q: 'a^{1/n}', a: '^{n}√a', w: ['1 / a^{n}', 'a / n', '^{n}√(1/a)'] },
          { q: 'a^{m/n}', a: '^{n}√(a^{m})', w: ['^{m}√(a^{n})', 'a^{m} / n', '^{n}√a / m'] },
          { q: 'a^{0}  (a ≠ 0)', a: '1', w: ['0', 'a', 'לא מוגדר'] },
        ],
      },
      {
        name: 'לוגריתמים',
        facts: [
          { q: 'log_{a}(x·y)', a: 'log_{a}x + log_{a}y', w: ['log_{a}x · log_{a}y', 'log_{a}(x + y)', 'log_{a}x − log_{a}y'] },
          { q: 'log_{a}(x / y)', a: 'log_{a}x − log_{a}y', w: ['log_{a}x / log_{a}y', 'log_{a}y − log_{a}x', 'log_{a}x + log_{a}y'] },
          { q: 'log_{a}(x^{n})', a: 'n·log_{a}x', w: ['(log_{a}x)^{n}', 'log_{a}x / n', 'x·log_{a}n'] },
          { q: 'log_{a}b', ask: 'החלפת בסיס', a: 'ln b / ln a', w: ['ln a / ln b', 'ln(b / a)', 'ln b − ln a'] },
          { q: 'log_{a}b', ask: 'הפיכת בסיס וארגומנט', a: '1 / log_{b}a', w: ['log_{b}a', '−log_{b}a', 'log_{a}(1/b)'] },
          { q: 'log_{a}a', a: '1', w: ['0', 'a', 'לא מוגדר'] },
          { q: 'log_{a}1', a: '0', w: ['1', 'a', 'לא מוגדר'] },
          { q: 'a^{log_{a}x}', a: 'x', w: ['a·x', 'log_{a}x', 'x^{a}'] },
          { q: 'log_{a}x = y  ⇔', a: 'a^{y} = x', w: ['x^{y} = a', 'y^{a} = x', 'a·y = x'] },
          { q: 'ln e', a: '1', w: ['0', 'e', '10'] },
        ],
      },
    ],
  },
  {
    id: 'quadratic',
    category: 'algebra',
    title: 'משוואה ריבועית',
    shortTitle: 'ריבועית',
    reverse: false,
    ask: 'עבור ax² + bx + c = 0',
    groups: [
      {
        name: 'נוסחת השורשים ודיסקרימיננטה',
        facts: [
          {
            q: 'x_{1,2} =',
            ask: 'נוסחת השורשים',
            a: '(−b ± √(b² − 4ac)) / 2a',
            w: ['(b ± √(b² − 4ac)) / 2a', '(−b ± √(b² + 4ac)) / 2a', '(−b ± √(b² − 4ac)) / a'],
          },
          { q: 'Δ =', ask: 'הדיסקרימיננטה', a: 'b² − 4ac', w: ['b² + 4ac', '4ac − b²', '√(b² − 4ac)'] },
          { q: 'Δ > 0', ask: 'כמה פתרונות?', a: 'שני פתרונות שונים', w: ['פתרון אחד', 'אין פתרון ממשי', 'אינסוף פתרונות'] },
          { q: 'Δ = 0', ask: 'כמה פתרונות?', a: 'פתרון אחד', w: ['שני פתרונות שונים', 'אין פתרון ממשי', 'אינסוף פתרונות'] },
          { q: 'Δ < 0', ask: 'כמה פתרונות?', a: 'אין פתרון ממשי', w: ['פתרון אחד', 'שני פתרונות שונים', 'אינסוף פתרונות'] },
          { q: 'x_{קודקוד} =', ask: 'קודקוד הפרבולה', a: '−b / 2a', w: ['b / 2a', '−b / a', '−Δ / 4a'] },
        ],
      },
      {
        name: 'וייטה',
        facts: [
          { q: 'x₁ + x₂ =', ask: 'וייטה: סכום השורשים', a: '−b / a', w: ['b / a', '−c / a', 'c / a'] },
          { q: 'x₁ · x₂ =', ask: 'וייטה: מכפלת השורשים', a: 'c / a', w: ['−c / a', 'b / a', '−b / a'] },
          { q: 'ax² + bx + c =', ask: 'פירוק לפי השורשים', a: 'a(x − x₁)(x − x₂)', w: ['(x − x₁)(x − x₂)', 'a(x + x₁)(x + x₂)', 'a(x − x₁)(x + x₂)'] },
          { q: 'x₁² + x₂² =', ask: 'בעזרת וייטה', a: '(x₁ + x₂)² − 2x₁x₂', w: ['(x₁ + x₂)² + 2x₁x₂', '(x₁ + x₂)²', '(x₁x₂)² − 2(x₁ + x₂)'] },
        ],
      },
    ],
  },
  {
    id: 'series',
    category: 'algebra',
    title: 'סדרות',
    reverse: false,
    ask: 'השלם את הנוסחה',
    groups: [
      {
        name: 'חשבונית',
        ask: 'סדרה חשבונית',
        facts: [
          { q: 'a_{n} =', a: 'a_{1} + (n − 1)d', w: ['a_{1} + nd', 'a_{1}·d^{n−1}', 'a_{1} + (n + 1)d'] },
          { q: 'S_{n} =', ask: 'סדרה חשבונית: סכום לפי האיבר האחרון', a: 'n(a_{1} + a_{n}) / 2', w: ['(a_{1} + a_{n}) / 2', 'n(a_{1} − a_{n}) / 2', 'n(a_{1} + a_{n})'] },
          { q: 'S_{n} =', ask: 'סדרה חשבונית: סכום לפי d', a: 'n(2a_{1} + (n − 1)d) / 2', w: ['n(a_{1} + (n − 1)d) / 2', 'n(2a_{1} + nd) / 2', '(2a_{1} + (n − 1)d) / 2'] },
          { q: 'd =', a: 'a_{n+1} − a_{n}', w: ['a_{n+1} / a_{n}', 'a_{n} − a_{n+1}', '(a_{n+1} + a_{n}) / 2'] },
          { q: 'a_{n} =', ask: 'סדרה חשבונית: איבר אמצעי', a: '(a_{n−1} + a_{n+1}) / 2', w: ['√(a_{n−1}·a_{n+1})', 'a_{n−1} + a_{n+1}', '(a_{n+1} − a_{n−1}) / 2'] },
        ],
      },
      {
        name: 'הנדסית',
        ask: 'סדרה הנדסית',
        facts: [
          { q: 'a_{n} =', a: 'a_{1}·q^{n−1}', w: ['a_{1}·q^{n}', 'a_{1} + (n − 1)q', 'a_{1}·q^{n+1}'] },
          { q: 'S_{n} =', a: 'a_{1}(q^{n} − 1) / (q − 1)', w: ['a_{1}(q^{n} − 1) / (1 + q)', 'a_{1}(q^{n−1} − 1) / (q − 1)', '(q^{n} − 1) / (q − 1)'] },
          { q: 'S =', ask: 'סדרה הנדסית אינסופית מתכנסת: הסכום', a: 'a_{1} / (1 − q)', w: ['a_{1} / (q − 1)', 'a_{1}·q / (1 − q)', '1 / (1 − q)'] },
          { q: 'תנאי להתכנסות', ask: 'סדרה הנדסית אינסופית', a: '|q| < 1  (q ≠ 0)', w: ['q < 1', '|q| > 1', 'q > 0'] },
          { q: 'q =', a: 'a_{n+1} / a_{n}', w: ['a_{n+1} − a_{n}', 'a_{n} / a_{n+1}', 'a_{n+1}·a_{n}'] },
          { q: 'a_{n}² =', ask: 'סדרה הנדסית: איבר אמצעי', a: 'a_{n−1}·a_{n+1}', w: ['(a_{n−1} + a_{n+1}) / 2', 'a_{n−1} + a_{n+1}', 'a_{n+1} / a_{n−1}'] },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- trig
  {
    id: 'trigvalues',
    category: 'trig',
    title: 'טבלת ערכים ומעגל היחידה',
    shortTitle: 'ערכים',
    reverse: true,
    figures: true,
    figureSvg: unitCircleSvg,
    figuresHint: 'מעגל היחידה עם הזווית שנשאלת',
    // Equivalent spellings accepted on any open answer in this deck.
    alts: { '√2/2': ['1/√2'], '−√2/2': ['−1/√2'], '√3/3': ['1/√3'], '1/2': ['0.5'], '−1/2': ['−0.5'] },
    ask: 'כמה זה?',
    rask: 'איזה ביטוי שווה לזה?',
    groups: [
      {
        name: 'sin',
        open: true,
        facts: onCircle([
          { q: 'sin 0', a: '0' },
          { q: 'sin(π/6)', a: '1/2' },
          { q: 'sin(π/4)', a: '√2/2' },
          { q: 'sin(π/3)', a: '√3/2' },
          { q: 'sin(π/2)', a: '1' },
        ]),
      },
      {
        name: 'cos',
        open: true,
        facts: onCircle([
          { q: 'cos 0', a: '1' },
          { q: 'cos(π/6)', a: '√3/2' },
          { q: 'cos(π/4)', a: '√2/2' },
          { q: 'cos(π/3)', a: '1/2' },
          { q: 'cos(π/2)', a: '0' },
        ]),
      },
      {
        name: 'tan',
        open: true,
        facts: onCircle([
          { q: 'tan 0', a: '0' },
          { q: 'tan(π/6)', a: '√3/3', alt: ['1/√3'], w: ['√3', '1/2', '√2/2'] },
          { q: 'tan(π/4)', a: '1' },
          { q: 'tan(π/3)', a: '√3', w: ['√3/3', '√3/2', '1'] },
          { q: 'tan(π/2)', a: 'לא מוגדר', open: false, w: ['0', '1', '√3'] },
        ]),
      },
      {
        name: 'זוויות נוספות',
        open: true,
        facts: onCircle([
          { q: 'sin π', a: '0' },
          { q: 'cos π', a: '−1' },
          { q: 'sin(3π/2)', a: '−1' },
          { q: 'cos(3π/2)', a: '0' },
          { q: 'sin(2π/3)', a: '√3/2' },
          { q: 'cos(2π/3)', a: '−1/2' },
          { q: 'sin(3π/4)', a: '√2/2' },
          { q: 'cos(3π/4)', a: '−√2/2' },
          { q: 'sin(5π/6)', a: '1/2' },
          { q: 'cos(5π/6)', a: '−√3/2' },
          { q: 'tan(3π/4)', a: '−1' },
          { q: 'tan(2π/3)', a: '−√3' },
        ]),
      },
      {
        name: 'arctan ופונקציות הפוכות',
        open: true,
        facts: [
          { q: 'arctan 1', a: 'π/4' },
          { q: 'arctan √3', a: 'π/3' },
          { q: 'arctan(1/√3)', a: 'π/6' },
          { q: 'arctan 0', a: '0' },
          { q: 'arctan(−1)', a: '−π/4' },
          { q: 'arcsin(1/2)', a: 'π/6' },
          { q: 'arccos(1/2)', a: 'π/3' },
          { q: 'arcsin 1', a: 'π/2' },
        ],
      },
      {
        name: 'סימנים ברביעים',
        ask: 'הסימנים של sin, cos, tan',
        rask: 'באיזה רביע?',
        facts: [
          { dg: 'uc:q1', q: 'רביע I  (0 < x < π/2)', a: 'sin +   cos +   tan +' },
          { dg: 'uc:q2', q: 'רביע II  (π/2 < x < π)', a: 'sin +   cos −   tan −' },
          { dg: 'uc:q3', q: 'רביע III  (π < x < 3π/2)', a: 'sin −   cos −   tan +' },
          { dg: 'uc:q4', q: 'רביע IV  (3π/2 < x < 2π)', a: 'sin −   cos +   tan −', w: ['sin −   cos −   tan −', 'sin +   cos −   tan −', 'sin −   cos −   tan +'] },
        ],
      },
      {
        name: 'רדיאנים ומעלות',
        open: true,
        ask: 'כמה מעלות?',
        rask: 'כמה ברדיאנים?',
        facts: [
          { q: 'π/6', a: '30°' },
          { q: 'π/4', a: '45°' },
          { q: 'π/3', a: '60°' },
          { q: 'π/2', a: '90°' },
          { q: '2π/3', a: '120°' },
          { q: '3π/4', a: '135°' },
          { q: '5π/6', a: '150°' },
          { q: 'π', a: '180°' },
          { q: '3π/2', a: '270°' },
          { q: '2π', a: '360°' },
        ],
      },
    ],
  },
  {
    id: 'identities',
    category: 'trig',
    title: 'זהויות טריגונומטריות',
    shortTitle: 'זהויות',
    reverse: true,
    ask: 'למה זה שווה?',
    rask: 'מה שווה לזה?',
    groups: [
      {
        name: 'זהויות יסוד',
        facts: [
          { q: 'sin²x + cos²x', a: '1', w: ['0', '2', 'sin 2x'] },
          { q: '1 + tan²x', a: '1 / cos²x', w: ['1 / sin²x', 'cos²x', '1 / cos x'] },
          { q: 'tan x', a: 'sin x / cos x', w: ['cos x / sin x', '1 / sin x', 'sin x · cos x'] },
        ],
      },
      {
        name: 'זווית כפולה',
        facts: [
          { q: 'sin 2x', a: '2 sin x cos x', w: ['2 sin x', 'sin²x − cos²x', 'sin x cos x'] },
          { q: 'cos 2x', ask: 'בעזרת cos² ו-sin²', a: 'cos²x − sin²x', w: ['sin²x − cos²x', '2 sin x cos x', 'cos²x + sin²x'] },
          { q: 'cos 2x', ask: 'בעזרת cos בלבד', a: '2cos²x − 1', w: ['1 − 2cos²x', '2cos²x + 1', 'cos²x − 1'] },
          { q: 'cos 2x', ask: 'בעזרת sin בלבד', a: '1 − 2sin²x', w: ['2sin²x − 1', '1 + 2sin²x', '1 − sin²x'] },
          { q: 'tan 2x', a: '2tan x / (1 − tan²x)', w: ['2tan x / (1 + tan²x)', 'tan²x − 1', '2tan x'] },
          { q: 'cos²x', ask: 'הורדת חזקה', a: '(1 + cos 2x) / 2', w: ['(1 − cos 2x) / 2', '1 + cos 2x', '(1 + cos x) / 2'] },
          { q: 'sin²x', ask: 'הורדת חזקה', a: '(1 − cos 2x) / 2', w: ['(1 + cos 2x) / 2', '1 − cos 2x', '(1 − sin 2x) / 2'] },
        ],
      },
      {
        name: 'סכום והפרש זוויות',
        facts: [
          { q: 'sin(α + β)', a: 'sinα cosβ + cosα sinβ', w: ['sinα + sinβ', 'sinα sinβ + cosα cosβ', 'sinα cosβ − cosα sinβ'] },
          { q: 'sin(α − β)', a: 'sinα cosβ − cosα sinβ', w: ['sinα − sinβ', 'cosα sinβ − sinα cosβ', 'sinα cosβ + cosα sinβ'] },
          { q: 'cos(α + β)', a: 'cosα cosβ − sinα sinβ', w: ['cosα cosβ + sinα sinβ', 'cosα + cosβ', 'sinα cosβ + cosα sinβ'] },
          { q: 'cos(α − β)', a: 'cosα cosβ + sinα sinβ', w: ['cosα cosβ − sinα sinβ', 'cosα − cosβ', 'sinα cosβ − cosα sinβ'] },
          {
            q: 'tan(α + β)',
            a: '(tanα + tanβ) / (1 − tanα tanβ)',
            w: ['(tanα + tanβ) / (1 + tanα tanβ)', 'tanα + tanβ', '(tanα − tanβ) / (1 + tanα tanβ)'],
          },
        ],
      },
      {
        name: 'זוויות משלימות ונגדיות',
        facts: [
          { q: 'sin(π/2 − x)', a: 'cos x' },
          { q: 'cos(π/2 − x)', a: 'sin x' },
          { q: 'sin(π − x)', a: 'sin x' },
          { q: 'cos(π − x)', a: '−cos x' },
          { q: 'sin(−x)', a: '−sin x' },
          { q: 'cos(−x)', a: 'cos x' },
        ],
      },
    ],
  },
  {
    id: 'trigeq',
    category: 'trig',
    title: 'משוואות טריגונומטריות',
    shortTitle: 'משוואות',
    reverse: false,
    ask: 'הפתרון הכללי (k שלם)',
    groups: [
      {
        name: 'פתרון כללי',
        facts: [
          {
            q: 'sin x = a',
            a: 'x = arcsin a + 2πk  או  x = π − arcsin a + 2πk',
            w: ['x = ±arcsin a + 2πk', 'x = arcsin a + πk', 'x = arcsin a + 2πk  או  x = −arcsin a + 2πk'],
          },
          {
            q: 'cos x = a',
            a: 'x = ±arccos a + 2πk',
            w: ['x = arccos a + 2πk  או  x = π − arccos a + 2πk', 'x = ±arccos a + πk', 'x = arccos a + 2πk'],
          },
          {
            q: 'tan x = a',
            a: 'x = arctan a + πk',
            w: ['x = arctan a + 2πk', 'x = ±arctan a + πk', 'x = arctan a + 2πk  או  x = π − arctan a + 2πk'],
          },
          {
            q: 'sin x = sin α',
            a: 'x = α + 2πk  או  x = π − α + 2πk',
            w: ['x = ±α + 2πk', 'x = α + πk', 'x = α + 2πk  או  x = −α + 2πk'],
          },
          {
            q: 'cos x = cos α',
            a: 'x = ±α + 2πk',
            w: ['x = α + 2πk  או  x = π − α + 2πk', 'x = ±α + πk', 'x = α + 2πk'],
          },
          { q: 'tan x = tan α', a: 'x = α + πk', w: ['x = α + 2πk', 'x = ±α + πk', 'x = ±α + 2πk'] },
        ],
      },
      {
        name: 'מקרים מיוחדים',
        facts: [
          { q: 'sin x = 0', a: 'x = πk' },
          { q: 'cos x = 0', a: 'x = π/2 + πk' },
          { q: 'sin x = 1', a: 'x = π/2 + 2πk' },
          { q: 'sin x = −1', a: 'x = −π/2 + 2πk' },
          { q: 'cos x = 1', a: 'x = 2πk' },
          { q: 'cos x = −1', a: 'x = π + 2πk' },
        ],
      },
      {
        name: 'דוגמאות',
        facts: [
          {
            q: 'sin x = 1/2',
            a: 'x = π/6 + 2πk  או  x = 5π/6 + 2πk',
            w: ['x = ±π/6 + 2πk', 'x = π/6 + πk', 'x = π/3 + 2πk  או  x = 2π/3 + 2πk'],
          },
          { q: 'cos x = 1/2', a: 'x = ±π/3 + 2πk', w: ['x = ±π/6 + 2πk', 'x = π/3 + 2πk  או  x = 2π/3 + 2πk', 'x = ±π/3 + πk'] },
          { q: 'tan x = 1', a: 'x = π/4 + πk', w: ['x = π/4 + 2πk', 'x = ±π/4 + πk', 'x = π/4 + 2πk  או  x = 3π/4 + 2πk'] },
          { q: 'tan x = √3', a: 'x = π/3 + πk', w: ['x = π/6 + πk', 'x = π/3 + 2πk', 'x = ±π/3 + πk'] },
          {
            q: 'sin x = √2/2',
            a: 'x = π/4 + 2πk  או  x = 3π/4 + 2πk',
            w: ['x = ±π/4 + 2πk', 'x = π/4 + πk', 'x = π/4 + 2πk  או  x = 5π/4 + 2πk'],
          },
          { q: 'cos x = √3/2', a: 'x = ±π/6 + 2πk', w: ['x = ±π/3 + 2πk', 'x = π/6 + 2πk  או  x = 5π/6 + 2πk', 'x = ±π/6 + πk'] },
          { q: 'cos x = −1/2', a: 'x = ±2π/3 + 2πk', w: ['x = ±π/3 + 2πk', 'x = ±2π/3 + πk', 'x = π/3 + 2πk  או  x = 2π/3 + 2πk'] },
        ],
      },
    ],
  },
  {
    id: 'triangle',
    category: 'trig',
    title: 'משפטי משולש',
    shortTitle: 'משולש',
    reverse: true,
    ask: 'משולש עם צלעות a, b, c מול הזוויות α, β, γ',
    rask: 'איזה משפט / נוסחה זו?',
    groups: [
      {
        name: 'משפטי הסינוסים והקוסינוסים',
        facts: [
          {
            q: 'משפט הסינוסים',
            a: 'a / sinα = b / sinβ = c / sinγ = 2R',
            w: ['a / sinα = b / sinβ = c / sinγ = R', 'a·sinα = b·sinβ = c·sinγ = 2R', 'sinα / a = sinβ / b = sinγ / c = 2R'],
          },
          { q: 'משפט הקוסינוסים', a: 'c² = a² + b² − 2ab·cosγ', w: ['c² = a² + b² + 2ab·cosγ', 'c² = a² + b² − ab·cosγ', 'c² = a² − b² − 2ab·cosγ'] },
          { q: 'cosγ =', ask: 'זווית מתוך שלוש הצלעות', a: '(a² + b² − c²) / 2ab', w: ['(a² + b² + c²) / 2ab', '(c² − a² − b²) / 2ab', '(a² + b² − c²) / ab'] },
          { q: 'R =', ask: 'רדיוס המעגל החוסם', a: 'a / (2 sinα)', w: ['2a·sinα', 'a / sinα', 'a·sinα / 2'] },
        ],
      },
      {
        name: 'שטח משולש',
        facts: [
          { q: 'S =', ask: 'שטח לפי שתי צלעות והזווית שביניהן', a: '½ab·sinγ', w: ['ab·sinγ', '½ab·cosγ', '½(a + b)·sinγ'] },
          { q: 'S =', ask: 'שטח לפי צלע והגובה אליה', a: '½a·h_{a}', w: ['a·h_{a}', '½a·h_{b}', 'a·h_{a} / 3'] },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- calculus
  {
    id: 'derivs',
    category: 'calculus',
    title: 'נגזרות',
    reverse: true,
    ask: 'הנגזרת',
    rask: 'של מה זו הנגזרת?',
    groups: [
      {
        name: 'פונקציות יסוד',
        facts: [
          { q: '(c)′', a: '0', w: ['1', 'c', 'x'] },
          { q: '(x^{n})′', a: 'n·x^{n−1}', w: ['x^{n−1}', 'n·x^{n+1}', 'x^{n+1} / (n+1)'] },
          { q: '(√x)′', a: '1 / (2√x)', w: ['2√x', '1 / √x', '√x / 2'] },
          { q: '(1/x)′', a: '−1 / x²', w: ['1 / x²', 'ln x', '−1 / x'] },
          { q: '(e^{x})′', a: 'e^{x}', w: ['x·e^{x−1}', 'e^{x+1}', 'e^{x} / x'] },
          { q: '(a^{x})′', a: 'a^{x}·ln a', w: ['a^{x}', 'x·a^{x−1}', 'a^{x} / ln a'] },
          { q: '(ln x)′', a: '1 / x', w: ['ln x / x', 'e^{x}', '1 / (x·ln 10)'] },
          { q: '(log_{a}x)′', a: '1 / (x·ln a)', w: ['1 / x', 'ln a / x', 'x·ln a'] },
        ],
      },
      {
        name: 'טריגונומטריות',
        facts: [
          { q: '(sin x)′', a: 'cos x', w: ['−cos x', '−sin x', 'sin x'] },
          { q: '(cos x)′', a: '−sin x', w: ['sin x', '−cos x', '1 / cos²x'] },
          { q: '(tan x)′', a: '1 / cos²x', w: ['1 / sin²x', '−1 / cos²x', 'tan²x'] },
          { q: '(arctan x)′', a: '1 / (1 + x²)', w: ['1 / (1 − x²)', '1 / √(1 − x²)', '−1 / (1 + x²)'] },
        ],
      },
      {
        name: 'כללי גזירה',
        facts: [
          { q: '(u·v)′', a: 'u′v + uv′', w: ['u′·v′', 'u′v − uv′', 'u′v + v′'] },
          { q: '(u / v)′', a: '(u′v − uv′) / v²', w: ['(uv′ − u′v) / v²', 'u′ / v′', '(u′v + uv′) / v²'] },
          { q: '(f(g(x)))′', a: 'f′(g(x))·g′(x)', w: ['f′(g′(x))', 'f′(x)·g′(x)', 'f(g′(x))·g′(x)'] },
          { q: '(e^{f(x)})′', a: 'f′(x)·e^{f(x)}', w: ['e^{f′(x)}', 'e^{f(x)}', 'f(x)·e^{f(x)−1}'] },
          { q: '(ln f(x))′', a: 'f′(x) / f(x)', w: ['1 / f(x)', 'f(x) / f′(x)', 'ln f′(x)'] },
        ],
      },
    ],
  },
  {
    id: 'integrals',
    category: 'calculus',
    title: 'אינטגרלים',
    reverse: true,
    ask: 'האינטגרל הלא מסוים',
    rask: 'של מה זה האינטגרל?',
    groups: [
      {
        name: 'אינטגרלים יסודיים',
        facts: [
          { q: '∫x^{n} dx  (n ≠ −1)', a: 'x^{n+1} / (n+1) + C', w: ['n·x^{n−1} + C', 'x^{n+1} + C', 'x^{n} / (n+1) + C'] },
          { q: '∫1/x dx', a: 'ln|x| + C', w: ['−1 / x² + C', 'x·ln x + C', '1 / ln x + C'] },
          { q: '∫e^{x} dx', a: 'e^{x} + C', w: ['e^{x} / x + C', 'e^{x+1} / (x+1) + C', 'x·e^{x} + C'] },
          { q: '∫a^{x} dx', a: 'a^{x} / ln a + C', w: ['a^{x}·ln a + C', 'a^{x+1} / (x+1) + C', 'a^{x} + C'] },
          { q: '∫sin x dx', a: '−cos x + C', w: ['cos x + C', '−sin x + C', 'sin²x / 2 + C'] },
          { q: '∫cos x dx', a: 'sin x + C', w: ['−sin x + C', '−cos x + C', 'tan x + C'] },
          { q: '∫1/cos²x dx', a: 'tan x + C', w: ['−tan x + C', '1 / cos x + C', 'sin²x + C'] },
          { q: '∫1/(1 + x²) dx', a: 'arctan x + C', w: ['ln(1 + x²) + C', '−arctan x + C', 'x + x³/3 + C'] },
          { q: '∫1/(2√x) dx', a: '√x + C', w: ['2√x + C', '−1 / (4x√x) + C', 'ln(2√x) + C'] },
          { q: '∫√x dx', a: '(2/3)x^{3/2} + C', w: ['(3/2)x^{3/2} + C', '(1/2)x^{−1/2} + C', '(2/3)x^{2/3} + C'] },
        ],
      },
      {
        name: 'פונקציה פנימית',
        facts: [
          { q: '∫f′(x)/f(x) dx', a: 'ln|f(x)| + C', w: ['1 / f(x) + C', 'f(x)·ln f(x) + C', 'ln|f′(x)| + C'] },
          { q: '∫e^{ax} dx', a: 'e^{ax} / a + C', w: ['a·e^{ax} + C', 'e^{ax} + C', 'e^{ax+1} / (ax+1) + C'] },
          { q: '∫(ax + b)^{n} dx', a: '(ax + b)^{n+1} / (a(n+1)) + C', w: ['(ax + b)^{n+1} / (n+1) + C', 'a(ax + b)^{n+1} / (n+1) + C', 'n·a(ax + b)^{n−1} + C'] },
          { q: '∫1/(ax + b) dx', a: '(1/a)·ln|ax + b| + C', w: ['ln|ax + b| + C', 'a·ln|ax + b| + C', '−a / (ax + b)² + C'] },
          { q: '∫sin(ax) dx', a: '−cos(ax) / a + C', w: ['−a·cos(ax) + C', 'cos(ax) / a + C', '−cos(ax) + C'] },
          { q: '∫cos(ax) dx', a: 'sin(ax) / a + C', w: ['a·sin(ax) + C', '−sin(ax) / a + C', 'sin(ax) + C'] },
          { q: '∫f′(x)·[f(x)]^{n} dx', a: '[f(x)]^{n+1} / (n+1) + C', w: ['n·[f(x)]^{n−1} + C', '[f(x)]^{n+1} + C', 'f′(x)·[f(x)]^{n+1} / (n+1) + C'] },
        ],
      },
      {
        name: 'נוסחאות',
        facts: [
          { q: '∫u·v′ dx =', ask: 'אינטגרציה בחלקים', a: 'u·v − ∫u′·v dx', w: ['u·v + ∫u′·v dx', 'u′·v − ∫u·v′ dx', 'u·v′ − ∫u′·v dx'] },
          { q: 'V =', ask: 'נפח גוף סיבוב סביב ציר x', a: 'π∫_{a}^{b} f²(x) dx', w: ['∫_{a}^{b} π·f(x) dx', '2π∫_{a}^{b} f(x) dx', 'π∫_{a}^{b} f(x) dx'] },
          { q: 'S =', ask: 'שטח בין שני גרפים (f ≥ g)', a: '∫_{a}^{b} (f(x) − g(x)) dx', w: ['∫_{a}^{b} (g(x) − f(x)) dx', '∫_{a}^{b} f(x)·g(x) dx', 'π∫_{a}^{b} (f(x) − g(x))² dx'] },
          { q: '∫_{a}^{b} f(x) dx =', ask: 'F פונקציה קדומה של f', a: 'F(b) − F(a)', w: ['F(a) − F(b)', 'f(b) − f(a)', 'F(b) + F(a)'] },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- analytic
  {
    id: 'lines',
    category: 'analytic',
    title: 'נקודות, ישרים ומרחקים',
    shortTitle: 'ישרים',
    reverse: true,
    ask: 'השלם את הנוסחה',
    rask: 'מה מחשבת הנוסחה?',
    groups: [
      {
        name: 'נקודות',
        facts: [
          { q: 'מרחק בין (x₁,y₁) ל-(x₂,y₂)', a: '√((x₂ − x₁)² + (y₂ − y₁)²)', w: ['(x₂ − x₁)² + (y₂ − y₁)²', '√((x₂ − x₁) + (y₂ − y₁))', '√((x₂ + x₁)² + (y₂ + y₁)²)'] },
          { q: 'אמצע הקטע בין (x₁,y₁) ל-(x₂,y₂)', a: '((x₁ + x₂)/2 , (y₁ + y₂)/2)', w: ['((x₂ − x₁)/2 , (y₂ − y₁)/2)', '(x₁ + x₂ , y₁ + y₂)', '((x₁ + y₁)/2 , (x₂ + y₂)/2)'] },
          { q: 'מרחק בין שתי נקודות במרחב', a: '√((x₂ − x₁)² + (y₂ − y₁)² + (z₂ − z₁)²)', w: ['(x₂ − x₁)² + (y₂ − y₁)² + (z₂ − z₁)²', '|x₂ − x₁| + |y₂ − y₁| + |z₂ − z₁|', '√((x₂ − x₁)² + (y₂ − y₁)²) + |z₂ − z₁|'] },
        ],
      },
      {
        name: 'שיפוע',
        facts: [
          { q: 'שיפוע הישר דרך (x₁,y₁) ו-(x₂,y₂)', a: 'm = (y₂ − y₁) / (x₂ − x₁)', w: ['m = (x₂ − x₁) / (y₂ − y₁)', 'm = (y₂ + y₁) / (x₂ + x₁)', 'm = (y₂ − x₂) / (y₁ − x₁)'] },
          { q: 'ישרים מאונכים', a: 'm₁·m₂ = −1', w: ['m₁ = m₂', 'm₁·m₂ = 1', 'm₁ + m₂ = 0'] },
          { q: 'ישרים מקבילים', a: 'm₁ = m₂', w: ['m₁·m₂ = −1', 'm₁ = −m₂', 'm₁·m₂ = 1'] },
          { q: 'ישר דרך (x₁,y₁) עם שיפוע m', a: 'y − y₁ = m(x − x₁)', w: ['y + y₁ = m(x + x₁)', 'y − y₁ = m(x₁ − x)', 'x − x₁ = m(y − y₁)'] },
          { q: 'שיפוע לפי זווית הנטייה α', a: 'm = tan α', w: ['m = sin α', 'm = cos α', 'm = 1 / tan α'] },
        ],
      },
      {
        name: 'מרחק מישר וממישור',
        facts: [
          { q: 'מרחק (x₀,y₀) מהישר Ax + By + C = 0', a: '|Ax₀ + By₀ + C| / √(A² + B²)', w: ['|Ax₀ + By₀ + C| / (A² + B²)', '|Ax₀ + By₀| / √(A² + B²)', '|Ax₀ + By₀ + C| · √(A² + B²)'] },
          {
            q: 'מרחק (x₀,y₀,z₀) מהמישור Ax + By + Cz + D = 0',
            a: '|Ax₀ + By₀ + Cz₀ + D| / √(A² + B² + C²)',
            w: ['|Ax₀ + By₀ + Cz₀ + D| / (A² + B² + C²)', '|Ax₀ + By₀ + Cz₀| / √(A² + B² + C²)', '|Ax₀ + By₀ + Cz₀ + D| / √(A² + B² + C² + D²)'],
          },
        ],
      },
    ],
  },
  {
    id: 'conics',
    category: 'analytic',
    title: 'מעגל, פרבולה, אליפסה, היפרבולה',
    shortTitle: 'חרוטים',
    reverse: true,
    ask: 'השלם',
    rask: 'למה מתאים?',
    groups: [
      {
        name: 'מעגל',
        facts: [
          { q: 'מעגל, מרכז (a,b) ורדיוס R', a: '(x − a)² + (y − b)² = R²', w: ['(x + a)² + (y + b)² = R²', '(x − a)² + (y − b)² = R', '(x − a)² − (y − b)² = R²'] },
          { q: 'משיק למעגל x² + y² = R² בנקודה (x₁,y₁)', a: 'x₁x + y₁y = R²', w: ['x₁x − y₁y = R²', 'x₁x + y₁y = R', 'x + y = R²'] },
        ],
      },
      {
        name: 'פרבולה',
        facts: [
          { q: 'פרבולה y² = 2px: המוקד', a: '(p/2 , 0)', w: ['(p , 0)', '(2p , 0)', '(0 , p/2)'] },
          { q: 'פרבולה y² = 2px: המדריך', a: 'x = −p/2', w: ['x = p/2', 'y = −p/2', 'x = −p'] },
          { q: 'פרבולה x² = 2py: המוקד', a: '(0 , p/2)', w: ['(p/2 , 0)', '(0 , 2p)', '(0 , −p/2)'] },
          { q: 'פרבולה x² = 2py: המדריך', a: 'y = −p/2', w: ['x = −p/2', 'y = p/2', 'y = −2p'] },
        ],
      },
      {
        name: 'אליפסה',
        facts: [
          { q: 'אליפסה קנונית', a: 'x²/a² + y²/b² = 1', w: ['x²/a² − y²/b² = 1', 'x²/a + y²/b = 1', 'a²x² + b²y² = 1'] },
          { q: 'אליפסה (a > b): המוקדים (±c, 0)', a: 'c² = a² − b²', w: ['c² = a² + b²', 'c = a − b', 'c² = b² − a²'] },
          { q: 'אליפסה: סכום המרחקים משני המוקדים', a: '2a', w: ['2b', '2c', 'a + b'] },
        ],
      },
      {
        name: 'היפרבולה',
        facts: [
          { q: 'היפרבולה קנונית', a: 'x²/a² − y²/b² = 1', w: ['x²/a² + y²/b² = 1', 'y = a / x', 'x² − y² = a²b²'] },
          { q: 'היפרבולה: המוקדים (±c, 0)', a: 'c² = a² + b²', w: ['c² = a² − b²', 'c² = b² − a²', 'c = a + b'] },
          { q: 'היפרבולה: האסימפטוטות', a: 'y = ±(b/a)x', w: ['y = ±(a/b)x', 'y = ±(b²/a²)x', 'x = ±(b/a)y'] },
          { q: 'היפרבולה: הפרש המרחקים מהמוקדים (בערך מוחלט)', a: '2a', w: ['2b', '2c', 'a + b'] },
        ],
      },
    ],
  },
  {
    id: 'vectors',
    category: 'analytic',
    title: 'וקטורים וזוויות במרחב',
    shortTitle: 'וקטורים',
    reverse: true,
    ask: 'השלם',
    rask: 'למה מתאים?',
    groups: [
      {
        name: 'מכפלה סקלרית',
        facts: [
          { q: 'u·v  (לפי זווית)', a: '|u|·|v|·cos θ', w: ['|u|·|v|·sin θ', '|u| + |v|·cos θ', '|u|·|v|'] },
          { q: 'u·v  (לפי רכיבים)', a: 'x₁x₂ + y₁y₂ + z₁z₂', w: ['x₁y₁ + x₂y₂ + z₁z₂', 'x₁x₂ · y₁y₂ · z₁z₂', '(x₁ + x₂)(y₁ + y₂)(z₁ + z₂)'] },
          { q: 'הזווית θ בין u ל-v', a: 'cos θ = u·v / (|u|·|v|)', w: ['cos θ = |u|·|v| / u·v', 'sin θ = u·v / (|u|·|v|)', 'cos θ = u·v / (|u| + |v|)'] },
          { q: '|u|,  u = (x, y, z)', a: '√(x² + y² + z²)', w: ['x² + y² + z²', '|x| + |y| + |z|', '√(x + y + z)'] },
          { q: 'u ⊥ v  ⇔', a: 'u·v = 0', w: ['u·v = 1', 'u = −v', '|u| = |v|'] },
          { q: 'u ∥ v  ⇔', a: 'u = t·v', w: ['u·v = 0', 'u·v = 1', '|u| = |v|'] },
        ],
      },
      {
        name: 'ישרים ומישורים',
        facts: [
          { q: 'נורמל למישור Ax + By + Cz + D = 0', a: 'n = (A, B, C)', w: ['n = (A, B, D)', 'n = (B, C, D)', 'n = (A, B, C, D)'] },
          { q: 'הזווית α בין ישר (כיוון u) למישור (נורמל n)', a: 'sin α = |u·n| / (|u|·|n|)', w: ['cos α = |u·n| / (|u|·|n|)', 'tan α = |u·n| / (|u|·|n|)', 'sin α = |u·n| · |u|·|n|'] },
          { q: 'הזווית α בין שני מישורים', a: 'cos α = |n₁·n₂| / (|n₁|·|n₂|)', w: ['sin α = |n₁·n₂| / (|n₁|·|n₂|)', 'cos α = |n₁ + n₂| / (|n₁|·|n₂|)', 'cos α = n₁·n₂'] },
          { q: 'הזווית α בין שני ישרים', a: 'cos α = |u·v| / (|u|·|v|)', w: ['sin α = |u·v| / (|u|·|v|)', 'cos α = |u|·|v| / |u·v|', 'tan α = |u·v| / (|u|·|v|)'] },
          { q: 'ישר מקביל למישור (או מוכל בו)', a: 'u·n = 0', w: ['u = t·n', 'u·n = 1', '|u| = |n|'] },
          { q: 'ישר מאונך למישור', a: 'u = t·n', w: ['u·n = 0', 'u·n = 1', 'u + n = 0'] },
        ],
      },
    ],
  },
  {
    id: 'complex',
    category: 'analytic',
    title: 'מספרים מרוכבים',
    shortTitle: 'מרוכבים',
    reverse: true,
    ask: 'למה זה שווה?',
    rask: 'מה שווה לזה?',
    groups: [
      {
        name: 'חזקות של i',
        open: true,
        facts: [
          { q: 'i²', a: '−1' },
          { q: 'i³', a: '−i' },
          { q: 'i⁴', a: '1' },
          { q: 'i⁵', a: 'i' },
          { q: 'i⁶', a: '−1' },
          { q: 'i⁷', a: '−i' },
          { q: 'i^{10}', a: '−1' },
          { q: 'i^{15}', a: '−i' },
          { q: 'i^{100}', a: '1' },
          { q: 'i^{2023}', a: '−i' },
          { q: 'i^{4k+1}', a: 'i' },
          { q: 'i^{4k+2}', a: '−1' },
          { q: 'i^{4k+3}', a: '−i' },
        ],
      },
      {
        name: 'cis ודה-מואבר',
        facts: [
          { q: 'cis θ', a: 'cos θ + i·sin θ', w: ['sin θ + i·cos θ', 'cos θ − i·sin θ', 'cos θ · i·sin θ'] },
          { q: '|z|,  z = a + bi', a: '√(a² + b²)', w: ['a² + b²', '√(a² − b²)', 'a + b'] },
          { q: 'z̄,  z = a + bi', a: 'a − bi', w: ['−a + bi', '−a − bi', 'b + ai'] },
          { q: 'z · z̄', a: '|z|²', w: ['|z|', '2a', 'a² − b²'] },
          { q: 'cis α · cis β', a: 'cis(α + β)', w: ['cis(α·β)', 'cis α + cis β', 'cis(α − β)'] },
          { q: 'cis α / cis β', a: 'cis(α − β)', w: ['cis(α / β)', 'cis(β − α)', 'cis(α + β)'] },
          { q: '(r·cis θ)^{n}', ask: 'דה-מואבר', a: 'r^{n}·cis(nθ)', w: ['n·r·cis(nθ)', 'r^{n}·cis(θ^{n})', 'r^{n}·cis(θ + n)'] },
          { q: '1 / cis θ', a: 'cis(−θ)', w: ['cis(1/θ)', '−cis θ', 'cis(π − θ)'] },
          { q: 'i', ask: 'בצורה קוטבית', a: 'cis(π/2)', w: ['cis π', 'cis 0', 'cis(3π/2)'] },
          { q: '−1', ask: 'בצורה קוטבית', a: 'cis π', w: ['cis(−π/2)', 'cis 0', 'cis(π/2)'] },
        ],
      },
      {
        name: 'שורשים',
        facts: [
          {
            q: 'z^{n} = r·cis θ',
            ask: 'כל השורשים',
            a: '^{n}√r · cis((θ + 2πk) / n),  k = 0,…,n−1',
            w: ['^{n}√r · cis(θ/n + 2πk),  k = 0,…,n−1', '(r/n) · cis((θ + 2πk) / n),  k = 0,…,n−1', '^{n}√r · cis((θ + πk) / n),  k = 0,…,n−1'],
          },
          { q: 'מספר השורשים של z^{n} = w  (w ≠ 0)', a: 'n', w: ['n − 1', '2n', '1'] },
          { q: 'סכום כל השורשים של z^{n} = w  (n ≥ 2)', a: '0', w: ['n', 'w', '1'] },
          { q: 'ההפרש בין הזוויות של שני שורשים סמוכים', a: '2π / n', w: ['π / n', '2π', 'n / 2π'] },
          { q: 'השורשים במישור המרוכב', a: 'קודקודי מצולע משוכלל בן n צלעות', w: ['נקודות על ישר אחד', 'תמיד משולש שווה צלעות', 'נקודות על הציר הממשי'] },
        ],
      },
    ],
  },
]

// Attach a stable id to every fact (deck + prompt + answer, so reordering
// the file never scrambles saved progress) and its group index.
for (const deck of DECKS) {
  deck.groups.forEach((group, gi) => {
    for (const fact of group.facts) {
      fact.id = `${deck.id}|${fact.q}|${fact.ask ?? ''}|${fact.a}`
      fact.group = gi
    }
  })
}

export function deckFacts(deck) {
  return deck.groups.flatMap((g) => g.facts)
}

export function allFacts() {
  return DECKS.flatMap(deckFacts)
}
