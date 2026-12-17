import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES, DECKS, allFacts, deckFacts } from './decks'
import { masteryPercent } from './stats'
import DeckGame from './DeckGame'
import './sivug.css'

function Icon({ d }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}

const CATEGORY_ICONS = {
  numbers: 'M5 9h14M5 15h14M10 4L8 20M16 4l-2 16',
  algebra: 'M4 7l6 10M10 7L4 17M14 12h6M17 9v6',
  trig: 'M3 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0',
  calculus: 'M8 20c2 0 2-2 3-8s1-8 3-8M8 12h6',
  analytic: 'M4 20V4M4 20h16M7 16l5-6 3 3 5-7',
}

function masteryTier(percent) {
  return percent < 25 ? 'low' : percent <= 50 ? 'mid' : 'high'
}

const STORAGE_KEY = 'psychoiq_sivug_last_v1'

function loadLast() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
  } catch {
    return {}
  }
}

function firstDeckId(category) {
  return DECKS.find((d) => d.category === category)?.id
}

// "סיווג": the same chrome as the psychometric side (category switch on
// top / bottom tab bar on phones, a pill per topic, setup inline below),
// over the formula decks in decks.js.
export default function SivugApp({ onHome }) {
  const last = useMemo(loadLast, [])
  const [category, setCategory] = useState(() =>
    CATEGORIES.some((c) => c.value === last.category) ? last.category : CATEGORIES[0].value,
  )
  const [deckId, setDeckId] = useState(() =>
    DECKS.some((d) => d.id === last.deckId && d.category === last.category) ? last.deckId : firstDeckId(category),
  )
  const [phase, setPhase] = useState('inline')
  const [mastery, setMastery] = useState(null)
  const [showDetail, setShowDetail] = useState(false)
  // Bumped to remount the current topic back at its setup screen.
  const [resetKey, setResetKey] = useState(0)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ category, deckId }))
    } catch {
      // ignore
    }
  }, [category, deckId])

  useEffect(() => {
    if (phase !== 'inline') return
    const byCategory = CATEGORIES.map((c) => ({
      ...c,
      percent: masteryPercent(DECKS.filter((d) => d.category === c.value).flatMap(deckFacts)),
    }))
    setMastery({ overall: masteryPercent(allFacts()), byCategory })
  }, [phase, deckId])

  useEffect(() => {
    const color = phase === 'inline' ? '#f6f4fb' : '#ffffff'
    document.querySelector('meta[name="theme-color"]')?.remove()
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    meta.content = color
    document.head.appendChild(meta)
  }, [phase])

  useEffect(() => {
    if (!showDetail) return
    function outside(e) {
      if (!e.target.closest('.mastery-badge-wrap')) setShowDetail(false)
    }
    document.addEventListener('mousedown', outside)
    return () => document.removeEventListener('mousedown', outside)
  }, [showDetail])

  function selectCategory(value) {
    setCategory(value)
    setDeckId(firstDeckId(value))
    setPhase('inline')
  }

  const deck = DECKS.find((d) => d.id === deckId)
  const showChrome = phase === 'inline'

  return (
    <div className="app-shell sivug-shell">
      {showChrome && (
        <>
          <div className="section-topbar">
            <button type="button" className="icon-back-btn" onClick={onHome} aria-label="חזרה לדף הבית">
              →
            </button>
          </div>
          <header className="app-header">
            <h1>סיווג</h1>
            <p>שינון למבחן הסיווג במתמטיקה</p>
            {mastery && (
              <div className="mastery-badge-wrap">
                <button
                  type="button"
                  className={`mastery-badge mastery-badge--${masteryTier(mastery.overall)}`}
                  onClick={() => setShowDetail((v) => !v)}
                  title="אחוז שליטה כולל בסיווג"
                >
                  <span>{mastery.overall}%</span>
                </button>
                {showDetail && (
                  <div className="mastery-popover">
                    {mastery.byCategory.map((c) => (
                      <div key={c.value} className="mastery-popover-row">
                        <span>{c.label}</span>
                        <span className={`mastery-popover-value mastery-popover-value--${masteryTier(c.percent)}`}>
                          {c.percent}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </header>

          <div className="category-switch sivug-category-switch">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                className={`mode-switch-btn ${category === c.value ? 'active' : ''}`}
                onClick={() => selectCategory(c.value)}
              >
                <Icon d={CATEGORY_ICONS[c.value]} />
                {c.label}
              </button>
            ))}
          </div>

          <div className="game-pill-row">
            {DECKS.filter((d) => d.category === category).map((d) => (
              <button
                key={d.id}
                type="button"
                className={`game-pill ${deckId === d.id ? 'selected' : ''}`}
                onClick={() => {
                  setDeckId(d.id)
                  setPhase('inline')
                }}
              >
                {d.shortTitle ?? d.title}
              </button>
            ))}
          </div>
        </>
      )}

      {deck && (
        <DeckGame
          key={`${deck.id}-${resetKey}`}
          deck={deck}
          onPhaseChange={setPhase}
          onExit={() => setResetKey((k) => k + 1)}
        />
      )}
    </div>
  )
}
