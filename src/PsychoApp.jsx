import { useEffect, useRef, useState } from 'react'
import PsychExamGame from './games/psychExam/PsychExamGame'
import MultiplicationGame from './games/multiplication/MultiplicationGame'
import PowersGame from './games/powers/PowersGame'
import FactorialGame from './games/factorial/FactorialGame'
import PrimesGroup from './games/primes/PrimesGroup'
import GeoGame from './games/geo/GeoGame'
import VocabularyGame from './games/vocabulary/VocabularyGame'
import EssayGame from './games/essay/EssayGame'
import RootsGame from './games/roots/RootsGame'
import { recordVisitAndGetStreak } from './streak'
import { getMasteryBreakdown } from './overallProgress'
import FlameIcon from './icons/FlameIcon'
import './App.css'

function ProgressIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8" />
      <path d="M9 12.3l2 2 4-4.6" />
    </svg>
  )
}

function QuantitativeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19V10M12 19V5M20 19v-7" />
    </svg>
  )
}

function VerbalIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6h11M4 12h16M4 18h8" />
    </svg>
  )
}

const CATEGORIES = [
  { value: 'quantitative', label: 'כמותי', Icon: QuantitativeIcon },
  { value: 'verbal', label: 'מילולי', Icon: VerbalIcon },
]

const GAMES = [
  {
    id: 'multiplication',
    category: 'quantitative',
    title: 'לוח הכפל',
    Component: MultiplicationGame,
  },
  {
    id: 'powers',
    category: 'quantitative',
    title: 'חזקות',
    Component: PowersGame,
  },
  {
    id: 'factorial',
    category: 'quantitative',
    title: 'עצרת',
    Component: FactorialGame,
  },
  {
    // "ראשוניים" isn't a game of its own - it opens straight into the
    // primes chain quiz and lets an internal switch (see PrimesGroup.jsx)
    // swap over to "חלוקה" instead, same pattern as "גיאומטריה" below.
    id: 'primes',
    category: 'quantitative',
    title: 'ראשוניים',
    Component: PrimesGroup,
  },
  {
    id: 'geo',
    category: 'quantitative',
    title: 'גיאומטריה',
    // "גיאומטריה" is the longest label in the row and crowds the other 4
    // pills on a narrow phone screen - shown only below the mobile
    // breakpoint (see .game-pill-title-short in App.css).
    shortTitle: 'גיאו',
    Component: GeoGame,
  },
  {
    id: 'vocabulary',
    category: 'verbal',
    title: 'אוצר מילים',
    Component: VocabularyGame,
  },
  {
    id: 'essay',
    category: 'verbal',
    title: 'חיבור',
    Component: EssayGame,
  },
  {
    id: 'roots',
    category: 'verbal',
    title: 'אנגלית',
    Component: RootsGame,
  },
]

// The page in RTL flows right-to-left, so the first game per category in
// GAMES lands as the rightmost pill — matching that as the always-on
// default keeps a selection pressed at all times, never an empty switch.
function firstGameIdForCategory(cat) {
  return GAMES.find((g) => g.category === cat && !g.hidden)?.id
}

function masteryTier(percent) {
  return percent < 25 ? 'low' : percent <= 50 ? 'mid' : 'high'
}

// Two quick taps/clicks on this threshold count as the hidden double-tap
// that opens the psychometric practice module — see handleTitleTap below.
const DOUBLE_TAP_MS = 350

function PsychoApp({ onHome }) {
  const [streak] = useState(() => recordVisitAndGetStreak())
  const [mastery, setMastery] = useState(null)
  const [showMasteryDetail, setShowMasteryDetail] = useState(false)
  const [category, setCategory] = useState('quantitative')
  const [selectedGameId, setSelectedGameId] = useState(() => firstGameIdForCategory('quantitative'))
  // 'inline' = the game's landing/setup screen, shown under the pill row
  // alongside the header. 'full' = actual gameplay/results, which takes
  // over the whole screen like before (header + pills hidden).
  const [phase, setPhase] = useState('inline')
  // Hidden entry point (not a pill): double-clicking/double-tapping the
  // "PsychoIQ" title opens the psychometric practice module instead of the
  // normal game chrome. See PsychExamGame.jsx.
  const [examMode, setExamMode] = useState(false)
  const lastTitleTapRef = useRef(0)

  function handleTitleTap() {
    const now = Date.now()
    if (now - lastTitleTapRef.current < DOUBLE_TAP_MS) {
      lastTitleTapRef.current = 0
      setExamMode(true)
    } else {
      lastTitleTapRef.current = now
    }
  }

  // Recompute whenever the home/inline chrome (where the badge lives) comes
  // back into view - including right after finishing a round - so the
  // number stays fresh without needing a manual refresh.
  useEffect(() => {
    if (phase !== 'inline') return
    let cancelled = false
    getMasteryBreakdown().then((breakdown) => {
      if (!cancelled) setMastery(breakdown)
    })
    return () => {
      cancelled = true
    }
  }, [phase])

  // Home/setup screens tint the iOS status bar to match the app background;
  // full-screen quizzes (phase 'full') keep it white, matching their own
  // white/edge-to-edge chrome. iOS Safari is unreliable about noticing a
  // plain setAttribute() on the existing tag — swapping in a freshly
  // inserted <meta> node is the workaround that actually gets picked up.
  useEffect(() => {
    const color = phase === 'inline' ? '#f6f4fb' : '#ffffff'
    document.querySelector('meta[name="theme-color"]')?.remove()
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    meta.content = color
    document.head.appendChild(meta)
  }, [phase])

  useEffect(() => {
    if (!showMasteryDetail) return
    function handleOutsideClick(e) {
      if (!e.target.closest('.mastery-badge-wrap')) setShowMasteryDetail(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [showMasteryDetail])

  function selectCategory(value) {
    setCategory(value)
    setSelectedGameId(firstGameIdForCategory(value))
    setPhase('inline')
  }

  function selectPill(gameId) {
    setSelectedGameId(gameId)
    setPhase('inline')
  }

  function collapseToHome() {
    setSelectedGameId(firstGameIdForCategory(category))
    setPhase('inline')
  }

  const selectedGame = GAMES.find((g) => g.id === selectedGameId)
  const showChrome = phase === 'inline'

  if (examMode) {
    return <PsychExamGame onExit={() => setExamMode(false)} />
  }

  return (
    <div className="app-shell">
      {showChrome && (
        <>
          {onHome && (
            <div className="section-topbar">
              <button type="button" className="icon-back-btn" onClick={onHome} aria-label="חזרה לדף הבית">
                →
              </button>
            </div>
          )}
          <header className="app-header">
            {streak > 0 && (
              <div className="streak-badge" title={`רצף של ${streak} ${streak === 1 ? 'יום' : 'ימים'}`}>
                <span className="streak-flame">
                  <FlameIcon />
                </span>
                <span>{streak}</span>
              </div>
            )}
            <h1 onPointerUp={handleTitleTap}>PsychoIQ</h1>
            <p>תרגול לפסיכומטרי</p>
            {mastery !== null && (
              <div className="mastery-badge-wrap">
                <button
                  type="button"
                  className={`mastery-badge mastery-badge--${masteryTier(mastery.overall)}`}
                  onClick={() => setShowMasteryDetail((v) => !v)}
                  title="אחוז שליטה כולל בכל הפלטפורמה"
                >
                  <span className="mastery-check">
                    <ProgressIcon />
                  </span>
                  <span>{mastery.overall}%</span>
                </button>
                {showMasteryDetail && (
                  <div className="mastery-popover">
                    <div className="mastery-popover-row">
                      <span>כמותי</span>
                      <span className={`mastery-popover-value mastery-popover-value--${masteryTier(mastery.quantitative)}`}>
                        {mastery.quantitative}%
                      </span>
                    </div>
                    <div className="mastery-popover-row">
                      <span>מילולי</span>
                      <span className={`mastery-popover-value mastery-popover-value--${masteryTier(mastery.verbal)}`}>
                        {mastery.verbal}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </header>

          <div className="category-switch">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                className={`mode-switch-btn ${category === c.value ? 'active' : ''}`}
                onClick={() => selectCategory(c.value)}
              >
                <c.Icon />
                {c.label}
              </button>
            ))}
          </div>

          <div className="game-pill-row">
            {GAMES.filter((game) => game.category === category && !game.hidden).map((game) => (
              <button
                key={game.id}
                type="button"
                className={`game-pill ${selectedGameId === game.id ? 'selected' : ''}`}
                onClick={() => selectPill(game.id)}
              >
                <span className="game-pill-title-full">{game.title}</span>
                <span className="game-pill-title-short">{game.shortTitle ?? game.title}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {selectedGame && (
        <selectedGame.Component key={selectedGame.id} onExit={collapseToHome} onPhaseChange={setPhase} />
      )}
    </div>
  )
}

export default PsychoApp
