import { RAW } from './geometryRaw'
import { markFactLearned } from '../sivug/stats'
import { figureSvg } from './diagrams'
import { DIFFERENTIAL_DECKS } from './differentialDecks'

// "בגרות" decks, in the same shape as the "סיווג" decks (see
// sivug/decks.js) so both run on the same quiz engine. Every card is a
// typed-answer card: the prompt is shown, the answer has to be typed.

export const GROUP_SIZE = 10

const MODES = [
  { m: 't', title: 'משפטים', shortTitle: 'משפטים' },
  { m: 'c', title: 'תכונות מעגל', shortTitle: 'מעגל' },
  { m: 'p', title: 'תכונות מצולעים', shortTitle: 'מצולעים' },
]

function parseMode(m) {
  let topic = ''
  let i = 0
  const facts = []
  for (const line of RAW[m].trim().split('\n').map((s) => s.trim()).filter(Boolean)) {
    if (line[0] === '#') {
      topic = line.slice(1)
      continue
    }
    const [body, dg] = line.split('|')
    const [q, a, s] = body.split('~')
    // Same id scheme as the original game (mode letter + index), so its
    // saved progress can be carried over once (see migrateOldProgress).
    facts.push({ id: `geo-${m}${i++}`, kind: 'text', q: q.trim(), a: a.trim(), s: (s ?? '').trim(), dg, topic })
  }
  return facts
}

function uniqueTopics(facts) {
  return [...new Set(facts.map((f) => f.topic))].join(' · ')
}

const byMode = Object.fromEntries(MODES.map(({ m }) => [m, parseMode(m)]))

function chunkGroups(facts) {
  const groups = []
  for (let k = 0; k < facts.length; k += GROUP_SIZE) {
    const chunk = facts.slice(k, k + GROUP_SIZE)
    groups.push({ name: `קבוצה ${groups.length + 1}`, hint: uniqueTopics(chunk), facts: chunk })
  }
  return groups
}

export const BAGRUT_CATEGORIES = [
  { value: 'geometry', label: 'גיאומטריה' },
  { value: 'calculus', label: 'דיפרנציאלי' },
]

export const BAGRUT_ICONS = {
  geometry: 'M12 4L3 20h18L12 4z',
  calculus: 'M3 20h18M4 4v16M5 17c3 0 4-11 7-11s3 7 5 7 2-3 3-3',
}

export const BAGRUT_DECKS = [
  ...MODES.map(({ m, title, shortTitle }) => ({
    id: `geo-${m}`,
    category: 'geometry',
    title,
    shortTitle,
    reverse: false,
    figures: true,
    figureSvg,
    mapStyle: 'dots',
    groups: chunkGroups(byMode[m]),
  })),
  {
    // Everything at once, one group per part. Copies of the same cards
    // (same ids), so progress is shared with the parts above.
    id: 'geo-x',
    category: 'geometry',
    title: 'משולב',
    combined: true,
    reverse: false,
    figures: true,
    figureSvg,
    mapStyle: 'dots',
    groups: MODES.map(({ m, title }) => ({ name: title, facts: byMode[m].map((f) => ({ ...f })) })),
  },
  ...DIFFERENTIAL_DECKS,
]

for (const deck of BAGRUT_DECKS) {
  deck.groups.forEach((group, gi) => {
    for (const fact of group.facts) fact.group = gi
  })
}

// One-time carry-over from the original standalone game's storage: cards
// it considered known count as mastered here.
const MIGRATED_KEY = 'psychoiq_bagrut_migrated_v1'
export function migrateOldProgress() {
  try {
    if (localStorage.getItem(MIGRATED_KEY)) return
    localStorage.setItem(MIGRATED_KEY, '1')
    const old = JSON.parse(localStorage.getItem('geo-memo-v1'))
    if (!old?.cards) return
    for (const [id, c] of Object.entries(old.cards)) {
      if ((c.l ?? 0) >= 4 || (c.b ?? 0) >= 2) markFactLearned(`geo-${id}`)
    }
  } catch {
    // storage unavailable - nothing to migrate
  }
}
