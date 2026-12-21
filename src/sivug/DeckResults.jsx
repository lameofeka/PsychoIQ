import { useEffect } from 'react'
import { describeSettings } from './logic'
import { useHtmlClassLock } from '../utils/useHtmlClassLock'
import Fmt from './Fmt'

function headline(percent) {
  if (percent === 100) return 'מושלם!'
  if (percent >= 80) return 'כל הכבוד!'
  if (percent >= 50) return 'בדרך הנכונה'
  return 'עוד סיבוב וזה יושב'
}

function formatTime(ms) {
  const sec = Math.round(ms / 1000)
  const m = Math.floor(sec / 60)
  return m ? `${m}:${String(sec % 60).padStart(2, '0')}` : `${sec} שנ׳`
}

export default function DeckResults({ deck, settings, answers, elapsedMs, onPlayAgain, onNewSettings, onMistakesOnly, onExit }) {
  useHtmlClassLock('quant-gameplay-lock')
  const correct = answers.filter((a) => a.isCorrect).length
  const total = answers.length
  const percent = total ? Math.round((correct / total) * 100) : 0
  const mistakes = answers.filter((a) => !a.isCorrect)
  const ringColor = percent >= 80 ? 'var(--success)' : percent >= 50 ? 'var(--warning)' : 'var(--danger)'

  useEffect(() => {
    function onKeyDown(e) {
      if (e.target.closest('button')) return
      if (e.key === 'Enter') {
        e.preventDefault()
        onPlayAgain()
      } else if (e.key === 'Backspace' && mistakes.length > 0) {
        e.preventDefault()
        onMistakesOnly()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  })

  return (
    <div className="dk-card dk-results">
      <div className="dk-play-top">
        <button type="button" className="dk-icon-btn" onClick={onNewSettings} aria-label="חזרה להגדרות">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div className="dk-results-ring" style={{ '--p': percent, '--ring-color': ringColor }}>
        <div>
          <strong>{percent}%</strong>
          <small>
            {correct} מתוך {total}
          </small>
        </div>
      </div>

      <h2>{headline(percent)}</h2>
      <p className="dk-results-sub">{describeSettings(deck, settings)}</p>

      <div className="dk-stats">
        <div className="dk-stat ok">
          <b>{correct}</b>
          <span>נכונות</span>
        </div>
        <div className="dk-stat bad">
          <b>{mistakes.length}</b>
          <span>טעויות</span>
        </div>
        <div className="dk-stat">
          <b>{formatTime(elapsedMs)}</b>
          <span>זמן</span>
        </div>
      </div>

      {mistakes.length > 0 && (
        <div className="dk-mistakes">
          <div className="dk-mistakes-title">כדאי לחזור על</div>
          {mistakes.map(({ question }) =>
            question.kind === 'text' ? (
              <div key={question.id} className="dk-mistake">
                <span>
                  {question.text} <b>{question.answer}</b>
                  {question.suffix ? ` ${question.suffix}` : ''}
                </span>
              </div>
            ) : (
              <div key={question.id} className="dk-mistake" dir={question.kind === 'num' || question.kind === 'expr' ? 'ltr' : undefined}>
                {question.ask && <span className="dk-mistake-ask"><Fmt text={question.ask} /></span>}
                <Fmt text={question.text} />
                <span className="dk-solution-arrow">{question.kind === 'num' || question.kind === 'expr' ? '=' : '←'}</span>
                <b>
                  <Fmt text={String(question.answerLabel ?? question.answer)} />
                </b>
              </div>
            ),
          )}
        </div>
      )}

      <div className="dk-actions">
        {mistakes.length > 0 && (
          <button type="button" className="dk-start" onClick={onMistakesOnly}>
            תרגול רק הטעויות
            <span className="dk-start-count">{mistakes.length}</span>
          </button>
        )}
        <button type="button" className={mistakes.length > 0 ? 'dk-primary dk-primary--soft' : 'dk-start'} onClick={onPlayAgain}>
          סיבוב נוסף
        </button>
        {onExit && (
          <button type="button" className="dk-ghost" onClick={onExit}>
            חזרה לנושאים
          </button>
        )}
      </div>
    </div>
  )
}
