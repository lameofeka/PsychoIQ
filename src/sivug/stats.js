// Per-fact mastery for "סיווג", same model as the psychometric quizzes: a
// rolling window of the last few answers decides green / yellow / red.
const STORAGE_KEY = 'psychoiq_sivug_fact_stats_v1'
const WINDOW_SIZE = 6

function loadStats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function saveStats(stats) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
  } catch {
    // storage unavailable (private mode, quota, ...) — silently skip persistence
  }
}

function levelFromHistory(history) {
  if (!history || history.length === 0) return 'unseen'
  const accuracy = history.filter(Boolean).length / history.length
  if (accuracy >= 0.8) return 'green'
  if (accuracy >= 0.5) return 'yellow'
  return 'red'
}

export function recordFactResult(factId, isCorrect) {
  const stats = loadStats()
  const history = stats[factId] ?? []
  history.push(isCorrect)
  if (history.length > WINDOW_SIZE) history.shift()
  stats[factId] = history
  saveStats(stats)
}

// A missed fact that was then answered right twice in a row during the
// same round counts as learned right away (same rule as the other quizzes).
export function markFactLearned(factId) {
  const stats = loadStats()
  stats[factId] = Array(WINDOW_SIZE).fill(true)
  saveStats(stats)
}

export function getFactLevel(factId) {
  return levelFromHistory(loadStats()[factId])
}

export function getLevels(facts) {
  const stats = loadStats()
  return new Map(facts.map((f) => [f.id, levelFromHistory(stats[f.id])]))
}

export function masteryPercent(facts) {
  if (facts.length === 0) return 0
  const levels = getLevels(facts)
  const green = facts.filter((f) => levels.get(f.id) === 'green').length
  return Math.round((green / facts.length) * 100)
}

// "בעצם עניתי נכון": flips the most recent recorded result for a fact.
export function overrideLastResult(factId, isCorrect) {
  const stats = loadStats()
  const history = stats[factId]
  if (!history || history.length === 0) return
  history[history.length - 1] = isCorrect
  saveStats(stats)
}
