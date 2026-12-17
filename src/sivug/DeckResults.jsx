import { useEffect } from 'react'
import { describeSettings } from './logic'
import { useHtmlClassLock } from '../utils/useHtmlClassLock'
import Fmt from './Fmt'

export default function DeckResults({ deck, settings, answers, elapsedMs, onPlayAgain, onNewSettings, onMistakesOnly, onExit }) {
  useHtmlClassLock('quant-gameplay-lock')
  const correct = answers.filter((a) => a.isCorrect).length
  const total = answers.length
  const percent = total ? Math.round((correct / total) * 100) : 0
  const seconds = Math.round(elapsedMs / 1000)
  const mistakes = answers.filter((a) => !a.isCorrect)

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
    <div className="results quant-results">
      <div className="wizard-topbar">
        <button className="icon-back-btn" onClick={onNewSettings} aria-label="הגדרות חדשות">
          →
        </button>
      </div>

      <h2>סיימת את התרגול!</h2>
      <p className="summary-line">{describeSettings(deck, settings)}</p>

      <div className="score-circle">
        <div className="score-number">{percent}%</div>
        <div className="score-sub">
          {correct} מתוך {total} נכונות
        </div>
      </div>

      <p className="time-line">זמן: {seconds} שניות</p>

      {mistakes.length > 0 && (
        <div className="sivug-mistakes">
          <div className="sivug-mistakes-title">כדאי לחזור על</div>
          {mistakes.map(({ question }) =>
            question.kind === 'text' ? (
              <div key={question.id} className="sivug-mistake geo-mistake">
                <span>
                  {question.text} <b>{question.answer}</b>
                  {question.suffix ? ` ${question.suffix}` : ''}
                </span>
              </div>
            ) : (
            <div key={question.id} className="sivug-mistake" dir={question.kind === 'num' ? 'ltr' : undefined}>
              {question.ask && <span className="sivug-solution-ask">{question.ask}</span>}
              <Fmt text={question.text} />
              <span className="sivug-solution-arrow">{question.kind === 'num' ? '=' : '←'}</span>
              <b>
                <Fmt text={String(question.answer)} />
              </b>
            </div>
            ),
          )}
        </div>
      )}

      <div className="results-actions">
        <button className="primary-btn" onClick={onPlayAgain}>
          שחק/י שוב
        </button>
        {mistakes.length > 0 && (
          <button className="secondary-btn" onClick={onMistakesOnly}>
            תרגול רק טעויות
          </button>
        )}
        {onExit && (
          <button className="link-btn" onClick={onExit}>
            חזרה לנושאים
          </button>
        )}
      </div>
    </div>
  )
}
