import { useState } from 'react'
import { DIRECTIONS } from './logic'
import { deckFacts } from './decks'
import { getLevels } from './stats'
import Fmt from './Fmt'

const DIRECTION_OPTIONS = [
  { value: DIRECTIONS.FORWARD, label: 'רגיל', hint: 'רואים את השאלה, בוחרים את התשובה' },
  { value: DIRECTIONS.REVERSE, label: 'הפוך', hint: 'רואים את התשובה, בוחרים מאיפה היא באה' },
  { value: DIRECTIONS.MIXED, label: 'משולב', hint: 'כל שאלה בכיוון אקראי' },
]

const FIGURES_KEY = 'psychoiq_deck_figures'

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

function Switch({ checked, onChange, label, hint }) {
  return (
    <div className="dk-switch-row" onClick={onChange}>
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={`toggle-switch ${checked ? 'checked' : ''}`}
        aria-label={label}
        onClick={(e) => {
          e.stopPropagation()
          onChange()
        }}
      >
        <span className="toggle-knob" />
      </button>
    </div>
  )
}

function countLevels(facts, levels) {
  const c = { green: 0, yellow: 0, red: 0, unseen: 0 }
  for (const f of facts) c[levels.get(f.id)]++
  return c
}

function percentGreen(facts, levels) {
  if (!facts.length) return 0
  return Math.round((facts.filter((f) => levels.get(f.id) === 'green').length / facts.length) * 100)
}

function ProgressMap({ deck, levels }) {
  return (
    <section className="dk-card">
      <div className="dk-section-head">
        <span className="dk-section-title">מפת התקדמות</span>
      </div>
      {deck.groups.map((group) => (
        <div key={group.name} className="dk-map-group">
          <div className="dk-map-head">
            <span className="dk-map-name">
              {group.name}
              {group.hint && <span className="dk-map-hint"> · {group.hint}</span>}
            </span>
            <span className="dk-map-pct">{percentGreen(group.facts, levels)}%</span>
          </div>
          <div className="dk-map-cells">
            {deck.mapStyle === 'dots'
              ? group.facts.map((fact) => (
                  <i
                    key={fact.id}
                    className={`dk-sq lv-${levels.get(fact.id)}`}
                    title={`${fact.q} ${fact.a}${fact.s ? ' ' + fact.s : ''}`}
                  />
                ))
              : group.facts.map((fact) => (
                  <span
                    key={fact.id}
                    className={`dk-cell lv-${levels.get(fact.id)}`}
                    title={`${fact.ask ? fact.ask + ': ' : ''}${fact.q} → ${fact.a}`}
                  >
                    <Fmt text={fact.q} />
                  </span>
                ))}
          </div>
        </div>
      ))}
    </section>
  )
}

export default function DeckSetup({ deck, initialSettings, onStart, onPracticeWeak }) {
  const allGroups = deck.groups.map((_, i) => i)
  const [direction, setDirection] = useState(initialSettings?.direction ?? DIRECTIONS.FORWARD)
  const [groups, setGroups] = useState(() => (initialSettings?.groups?.length ? initialSettings.groups : allGroups))
  const [inOrder, setInOrder] = useState(initialSettings?.inOrder ?? false)
  const [figures, setFigures] = useState(() => {
    try {
      return localStorage.getItem(FIGURES_KEY) !== '0'
    } catch {
      return true
    }
  })

  const facts = deckFacts(deck)
  const levels = getLevels(facts)
  const counts = countLevels(facts, levels)
  const mastery = percentGreen(facts, levels)
  const weak = facts.filter((f) => levels.get(f.id) !== 'green' && levels.get(f.id) !== 'unseen')
  const allSelected = groups.length === deck.groups.length
  const count = facts.filter((f) => groups.includes(f.group)).length

  function toggleFigures() {
    setFigures((v) => {
      try {
        localStorage.setItem(FIGURES_KEY, v ? '0' : '1')
      } catch {
        // ignore
      }
      return !v
    })
  }

  function toggleGroup(i) {
    setGroups((prev) => (prev.includes(i) ? prev.filter((g) => g !== i) : [...prev, i].sort((a, b) => a - b)))
  }

  function start() {
    if (groups.length === 0) return
    onStart({ direction: deck.reverse ? direction : DIRECTIONS.FORWARD, groups, inOrder, figures })
  }

  const width = (n) => `${(n / facts.length) * 100}%`

  return (
    <div className="dk-setup">
      <section className="dk-card dk-hero">
        <div className="dk-hero-top">
          <div>
            <div className="dk-eyebrow">
              {deck.groups.length} קבוצות · {facts.length} כרטיסים
            </div>
            <h2 className="dk-title">{deck.title}</h2>
          </div>
          <div className="dk-ring" style={{ '--p': mastery }} title="אחוז הכרטיסים שבשליטה">
            <span>{mastery}%</span>
          </div>
        </div>
        <div className="dk-levelbar" aria-hidden="true">
          <i className="lv-green" style={{ width: width(counts.green) }} />
          <i className="lv-yellow" style={{ width: width(counts.yellow) }} />
          <i className="lv-red" style={{ width: width(counts.red) }} />
        </div>
        <div className="dk-legend">
          <span>
            <i className="dk-dot lv-green" /> שולט <b>{counts.green}</b>
          </span>
          <span>
            <i className="dk-dot lv-yellow" /> בתהליך <b>{counts.yellow}</b>
          </span>
          <span>
            <i className="dk-dot lv-red" /> לתרגול <b>{counts.red}</b>
          </span>
          <span>
            <i className="dk-dot lv-unseen" /> חדש <b>{counts.unseen}</b>
          </span>
        </div>
      </section>

      <section className="dk-card">
        <div className="dk-section-head">
          <span className="dk-section-title">מה מתרגלים?</span>
          <button type="button" className="dk-link" onClick={() => setGroups(allSelected ? [] : allGroups)}>
            {allSelected ? 'נקה הכל' : 'בחר הכל'}
          </button>
        </div>

        <div className="dk-groups">
          {deck.groups.map((g, i) => {
            const on = groups.includes(i)
            return (
              <button
                key={g.name}
                type="button"
                className={`dk-group ${on ? 'on' : ''}`}
                onClick={() => toggleGroup(i)}
                aria-pressed={on}
              >
                <span className="dk-group-head">
                  <span className="dk-check">
                    <CheckIcon />
                  </span>
                  <span className="dk-group-name">{g.name}</span>
                  <span className="dk-group-count">{g.facts.length}</span>
                </span>
                {g.hint && <span className="dk-group-hint">{g.hint}</span>}
                <span className="dk-group-bar">
                  <i style={{ width: `${percentGreen(g.facts, levels)}%` }} />
                </span>
              </button>
            )
          })}
        </div>

        {deck.reverse && (
          <div className="dk-field">
            <span className="dk-field-label">כיוון</span>
            <div className="dk-segmented">
              {DIRECTION_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={direction === opt.value ? 'on' : ''}
                  onClick={() => setDirection(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="dk-seg-hint">{DIRECTION_OPTIONS.find((o) => o.value === direction)?.hint}</div>
          </div>
        )}

        <div className="dk-switches">
          {deck.figures && <Switch checked={figures} onChange={toggleFigures} label="שרטוטים" hint={deck.figuresHint ?? "שרטוט מעל כל משפט"} />}
          <Switch checked={inOrder} onChange={() => setInOrder((v) => !v)} label="לפי הסדר" hint="בלי ערבוב, בסדר הכרטיסים" />
        </div>

        <button type="button" className="dk-start" disabled={groups.length === 0} onClick={start}>
          התחל תרגול
          {count > 0 && <span className="dk-start-count">{count}</span>}
        </button>

        {weak.length > 0 && (
          <button type="button" className="dk-secondary" onClick={() => onPracticeWeak(weak.map((f) => f.id))}>
            תרגול חולשות · {weak.length}
          </button>
        )}
      </section>

      <ProgressMap deck={deck} levels={levels} />
    </div>
  )
}
