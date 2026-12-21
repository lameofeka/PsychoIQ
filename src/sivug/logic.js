import { deckFacts } from './decks'

export const DIRECTIONS = {
  FORWARD: 'forward',
  REVERSE: 'reverse',
  MIXED: 'mixed',
}

function shuffle(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function pickDistinct(candidates, exclude, count) {
  const out = []
  const seen = new Set(exclude)
  for (const c of candidates) {
    if (out.length >= count) break
    if (c == null || seen.has(c)) continue
    seen.add(c)
    out.push(c)
  }
  return out
}

// Canonical form of a typed expression: no spaces, one minus sign, no
// multiplication dots, no degree sign (so "30" matches "30°").
export function normExpr(value) {
  return String(value)
    .replace(/\s+/g, '')
    .replace(/[-‐‑–]/g, '−')
    .replace(/[·*×]/g, '')
    .replace(/°/g, '')
}

function canReverse(fact) {
  return typeof fact.a === 'number' ? fact.rq != null : true
}

// Builds one question from a fact, in the requested direction.
//   kind 'num' -> typed on the keypad, answer is a number
//   kind 'mc'  -> four options, answer is the correct option's text
//   kind 'expr'-> typed on the math keypad (√ π / − i ...), compared after
//                normExpr against the answer and its accepted spellings
export function buildQuestion(deck, fact, reverse, id) {
  const group = deck.groups[fact.group]

  // Typed sentence completion (בגרות geometry cards): prompt + blank +
  // optional suffix, graded leniently in DeckPlay via textScore.js.
  if (fact.kind === 'text') {
    return {
      id,
      fact,
      reverse: false,
      kind: 'text',
      ask: fact.topic ?? group.ask ?? deck.ask,
      text: fact.q,
      suffix: fact.s,
      answer: fact.a,
      alt: fact.alt,
      label: !!fact.label,
      figure: fact.dg,
    }
  }
  const fig = { figure: fact.dg, figureRequired: !!fact.figReq }

  // True / false statement: two fixed options.
  if (fact.tf) {
    return { id, fact, reverse: false, kind: 'mc', tf: true, ask: fact.topic ?? fact.ask ?? group.ask ?? deck.ask, text: fact.q, answer: fact.a, options: ['נכון', 'לא נכון'], ...fig }
  }
  const facts = deckFacts(deck)
  const sameGroupFirst = (list) => [
    ...shuffle(list.filter((f) => f.group === fact.group)),
    ...shuffle(list.filter((f) => f.group !== fact.group)),
  ]

  if (typeof fact.a === 'number') {
    if (reverse && fact.rq != null) {
      return { id, fact, reverse: true, kind: 'num', ask: group.rask ?? deck.rask, text: fact.rq, answer: fact.ra, shown: `${fact.rq}`, full: `${fact.rq}  →  ${fact.ra}` }
    }
    return { id, fact, reverse: false, kind: 'num', ask: fact.ask ?? group.ask ?? deck.ask, text: fact.q, answer: fact.a, full: `${fact.q} = ${fact.a}` }
  }

  // Open answer: a short expression typed on the math keypad.
  const isOpen = fact.open ?? group.open ?? false
  if (!reverse && isOpen) {
    const accepted = [fact.a, ...(fact.alt ?? []), ...(deck.alts?.[fact.a] ?? [])]
    return {
      id,
      fact,
      reverse: false,
      kind: 'expr',
      ask: fact.ask ?? group.ask ?? deck.ask,
      text: fact.q,
      answer: fact.a,
      accepted: accepted.map(normExpr),
      ...fig,
      ask: fact.topic ?? fact.ask ?? group.ask ?? deck.ask,
    }
  }

  if (reverse) {
    // Show the answer, pick the prompt. Any other prompt that leads to the
    // same answer (sin π/6 and cos π/3 are both 1/2) is not a valid
    // distractor, so it's filtered out.
    const others = sameGroupFirst(facts.filter((f) => f !== fact && typeof f.a === 'string' && f.a !== fact.a)).map((f) => f.q)
    const wrong = pickDistinct(others, [fact.q], 3)
    return {
      id,
      fact,
      reverse: true,
      kind: 'mc',
      ask: fact.rask ?? group.rask ?? deck.rask,
      text: fact.a,
      answer: fact.q,
      options: shuffle([fact.q, ...wrong]),
    }
  }

  const handWritten = shuffle(fact.w ?? [])
  const fromDeck = sameGroupFirst(facts.filter((f) => f !== fact && typeof f.a === 'string')).map((f) => f.a)
  const wrong = pickDistinct([...handWritten, ...fromDeck], [fact.a], 3)
  return {
    id,
    fact,
    reverse: false,
    kind: 'mc',
    ask: fact.topic ?? fact.ask ?? group.ask ?? deck.ask,
    text: fact.q,
    answer: fact.a,
    options: shuffle([fact.a, ...wrong]),
    optionFigures: !!fact.optFig,
    answerLabel: fact.answerLabel,
    ...fig,
  }
}

export function selectedFacts(deck, settings) {
  if (settings.factIds) {
    const wanted = new Set(settings.factIds)
    return deckFacts(deck).filter((f) => wanted.has(f.id))
  }
  const groups = new Set(settings.groups)
  return deckFacts(deck).filter((f) => groups.has(f.group))
}

// Every selected fact once (like the other quizzes), shuffled unless the
// round is "לפי הסדר".
export function getRoundQuestions(deck, settings) {
  const facts = selectedFacts(deck, settings)
  const questions = facts.map((fact, i) => {
    let reverse = false
    if (deck.reverse && canReverse(fact)) {
      if (settings.direction === DIRECTIONS.REVERSE) reverse = true
      else if (settings.direction === DIRECTIONS.MIXED) reverse = Math.random() < 0.5
    }
    return buildQuestion(deck, fact, reverse, i)
  })
  return settings.inOrder ? questions : shuffle(questions)
}

export function describeSettings(deck, settings) {
  const dir = deck.reverse
    ? { [DIRECTIONS.FORWARD]: 'רגיל', [DIRECTIONS.REVERSE]: 'הפוך', [DIRECTIONS.MIXED]: 'משולב' }[settings.direction]
    : null
  let scope
  if (settings.factIds) scope = `תרגול חולשות (${settings.factIds.length})`
  else if (settings.groups.length === deck.groups.length) scope = 'כל הנושאים'
  else scope = settings.groups.map((g) => deck.groups[g].name).join(', ')
  return [deck.title, dir, scope].filter(Boolean).join(' · ')
}
