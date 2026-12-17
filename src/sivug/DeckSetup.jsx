import { useState } from 'react'
import { DIRECTIONS } from './logic'
import { deckFacts } from './decks'
import { getLevels } from './stats'
import Fmt from './Fmt'

const DIRECTION_OPTIONS = [
  { value: DIRECTIONS.FORWARD, label: 'רגיל', icon: '←' },
  { value: DIRECTIONS.REVERSE, label: 'הפוך', icon: '→' },
  { value: DIRECTIONS.MIXED, label: 'משולב', icon: '⇄' },
]

function ProgressMap({ deck, onPracticeWeak }) {
  const facts = deckFacts(deck)
  const levels = getLevels(facts)
  const weak = facts.filter((f) => levels.get(f.id) !== 'green')

  return (
    <div className="progress-map sivug-map">
      <h2>מפת התקדמות</h2>
      <p className="summary-line">כל כרטיס צבוע לפי רמת השליטה שלך בו</p>

      {deck.groups.map((group, gi) => (
        <div key={group.name} className="sivug-map-group">
          <div className="sivug-map-title">{group.name}</div>
          <div className="sivug-map-cells">
            {group.facts.map((fact) => (
              <span
                key={fact.id}
                className={`sivug-map-cell level-${levels.get(fact.id)}`}
                title={`${fact.ask ? fact.ask + ': ' : ''}${fact.q} → ${fact.a}`}
              >
                <Fmt text={fact.q} />
              </span>
            ))}
          </div>
          {gi < deck.groups.length - 1 && <div className="sivug-map-sep" />}
        </div>
      ))}

      <div className="legend">
        <span className="legend-item">
          <i className="dot level-green" /> שולט/ת
        </span>
        <span className="legend-item">
          <i className="dot level-yellow" /> בתהליך
        </span>
        <span className="legend-item">
          <i className="dot level-red" /> לתרגול
        </span>
        <span className="legend-item">
          <i className="dot level-unseen" /> לא תורגל
        </span>
      </div>

      <button className="secondary-btn" disabled={weak.length === 0} onClick={() => onPracticeWeak(weak.map((f) => f.id))}>
        {weak.length === 0 ? 'מושלם' : `תרגול חולשות (${weak.length})`}
      </button>
    </div>
  )
}

export default function DeckSetup({ deck, initialSettings, onStart, onPracticeWeak }) {
  const allGroups = deck.groups.map((_, i) => i)
  const [direction, setDirection] = useState(initialSettings?.direction ?? DIRECTIONS.FORWARD)
  const [groups, setGroups] = useState(() =>
    initialSettings?.groups?.length ? initialSettings.groups : allGroups,
  )
  const [inOrder, setInOrder] = useState(initialSettings?.inOrder ?? false)

  const allSelected = groups.length === deck.groups.length

  function toggleGroup(i) {
    setGroups((prev) => (prev.includes(i) ? prev.filter((g) => g !== i) : [...prev, i].sort((a, b) => a - b)))
  }

  function start() {
    if (groups.length === 0) return
    onStart({ direction: deck.reverse ? direction : DIRECTIONS.FORWARD, groups, inOrder })
  }

  const count = deckFacts(deck).filter((f) => groups.includes(f.group)).length

  return (
    <div className="wizard-stack">
      <div className="wizard setup-compact">
        <h2 className="sivug-deck-title">{deck.title}</h2>

        {deck.reverse && (
          <div className="setup-section">
            <div className="operation-row">
              {DIRECTION_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`operation-cube ${direction === opt.value ? 'selected' : ''}`}
                  onClick={() => setDirection(opt.value)}
                >
                  <span className="option-icon">{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="setup-section">
          <div className="option-grid">
            <div className="option-card number-pick-card selected">
              <div className="option-radio-row">
                <span className="option-card-label">נושאים</span>
                <button type="button" className="select-all-btn" onClick={() => setGroups(allSelected ? [] : allGroups)}>
                  {allSelected ? 'נקה הכל' : 'בחר הכל'}
                </button>
              </div>
              <div className="sivug-group-chips">
                {deck.groups.map((g, i) => (
                  <button
                    key={g.name}
                    type="button"
                    className={`number-chip sivug-group-chip ${groups.includes(i) ? 'selected' : ''}`}
                    onClick={() => toggleGroup(i)}
                  >
                    {g.name}
                    <span className="sivug-chip-count">{g.facts.length}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="in-order-row">
          <span className="in-order-label">לפי הסדר</span>
          <button
            type="button"
            role="switch"
            aria-checked={inOrder}
            className={`toggle-switch ${inOrder ? 'checked' : ''}`}
            onClick={() => setInOrder((v) => !v)}
          >
            <span className="toggle-knob" />
          </button>
        </div>

        <button className="primary-btn big" disabled={groups.length === 0} onClick={start}>
          התחל תרגול{count ? ` (${count})` : ''}
        </button>
      </div>

      <div className="wizard setup-compact">
        <ProgressMap deck={deck} onPracticeWeak={onPracticeWeak} />
      </div>
    </div>
  )
}
