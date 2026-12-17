import { useEffect, useMemo, useRef, useState } from 'react'
import { buildQuestion, getRoundQuestions } from './logic'
import { recordFactResult, markFactLearned, overrideLastResult } from './stats'
import { isTextCorrect, markMissing } from './textScore'
import { vibrateSuccess } from '../utils/haptics'
import { useKeypadPress } from '../utils/useKeypadPress'
import { useHtmlClassLock } from '../utils/useHtmlClassLock'
import Fmt from './Fmt'

const CORRECT_DELAY_MS = 750
const MAX_ANSWER_DIGITS = 5
// Same buffered-retry rules as the psychometric quizzes: a miss comes back
// a few questions later and has to be answered right twice in a row.
const RETRY_BUFFER = 5
const RETRY_PASSES_NEEDED = 2

export default function DeckPlay({ deck, settings, onFinish, onExitQuiz }) {
  useHtmlClassLock('quant-gameplay-lock')
  const questions = useMemo(() => getRoundQuestions(deck, settings), [deck, settings])
  const [queue, setQueue] = useState(questions)
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState(null) // 'correct' | 'wrong' | null
  const [picked, setPicked] = useState(null)
  // Typed (text) answers: which expected words were missed, for underlining.
  const [missing, setMissing] = useState(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const [resolvedIds, setResolvedIds] = useState(() => new Set())
  const [pressedKey, press] = useKeypadPress()
  const startTimeRef = useRef(Date.now())
  const inputRef = useRef(null)
  const inputValueRef = useRef('')
  const firstAttemptsRef = useRef(new Map())
  const retryPassesRef = useRef(new Map())
  const pendingRef = useRef(null)
  const timerRef = useRef(null)

  const current = queue[0]
  const total = questions.length
  const progressPercent = Math.round((resolvedIds.size / total) * 100)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  useEffect(() => {
    if (current?.kind === 'num' || (current?.kind === 'text' && !feedback)) inputRef.current?.focus()
  }, [current, feedback])

  // Keyboard: 1-4 picks an option, Enter continues after a wrong answer.
  useEffect(() => {
    function onKeyDown(e) {
      if (feedback === 'wrong' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        advance()
        return
      }
      if (feedback || current?.kind !== 'mc') return
      const n = Number(e.key)
      if (n >= 1 && n <= current.options.length) {
        e.preventDefault()
        submit(current.options[n - 1])
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  })

  function submit(value) {
    if (feedback || !current) return
    const question = current
    let isCorrect
    if (question.kind === 'num') {
      const empty = String(value).trim() === ''
      isCorrect = !empty && Number(value) === question.answer
    } else if (question.kind === 'text') {
      const result = isTextCorrect(question.answer, String(value))
      isCorrect = result.ok
      setMissing(result.missing)
    } else {
      isCorrect = value === question.answer
      setPicked(value)
    }

    if (!settings.inOrder) recordFactResult(question.fact.id, isCorrect)
    setFeedback(isCorrect ? 'correct' : 'wrong')
    if (isCorrect) vibrateSuccess()

    const firstAttempt = !firstAttemptsRef.current.has(question.id)
    if (firstAttempt) {
      firstAttemptsRef.current.set(question.id, { question, userAnswer: value, isCorrect })
      if (isCorrect) setCorrectCount((c) => c + 1)
      else setWrongCount((c) => c + 1)
    }

    let requeue
    if (firstAttempt) {
      if (!isCorrect) retryPassesRef.current.set(question.id, RETRY_PASSES_NEEDED)
      requeue = !isCorrect
    } else {
      const remaining = retryPassesRef.current.get(question.id) ?? RETRY_PASSES_NEEDED
      if (isCorrect) {
        if (remaining - 1 <= 0) {
          retryPassesRef.current.delete(question.id)
          requeue = false
          if (!settings.inOrder) markFactLearned(question.fact.id)
        } else {
          retryPassesRef.current.set(question.id, remaining - 1)
          requeue = true
        }
      } else {
        retryPassesRef.current.set(question.id, RETRY_PASSES_NEEDED)
        requeue = true
      }
    }

    if (!requeue) setResolvedIds((prev) => new Set(prev).add(question.id))
    pendingRef.current = { question, requeue, firstAttempt }
    // Right answers move on by themselves; a wrong one stays on screen
    // until "המשך" so there's time to read the correct formula.
    if (isCorrect) timerRef.current = setTimeout(advance, question.kind === 'text' ? 1300 : CORRECT_DELAY_MS)
  }

  // "בעצם עניתי נכון": the lenient grader can still miss a correct answer
  // phrased differently - this turns the last miss into a correct answer.
  function overrideCorrect() {
    const pending = pendingRef.current
    if (!pending || feedback !== 'wrong') return
    const { question, firstAttempt } = pending
    if (!settings.inOrder) overrideLastResult(question.fact.id, true)
    if (firstAttempt) {
      firstAttemptsRef.current.set(question.id, { ...firstAttemptsRef.current.get(question.id), isCorrect: true })
      setWrongCount((c) => c - 1)
      setCorrectCount((c) => c + 1)
    }
    retryPassesRef.current.delete(question.id)
    pending.requeue = false
    setResolvedIds((prev) => new Set(prev).add(question.id))
    advance()
  }

  function advance() {
    const pending = pendingRef.current
    if (!pending) return
    pendingRef.current = null
    clearTimeout(timerRef.current)
    const rest = queue.slice(1)
    if (pending.requeue) {
      // Fresh option order (and fresh distractors) when it comes back.
      const again = buildQuestion(deck, pending.question.fact, pending.question.reverse, pending.question.id)
      rest.splice(Math.min(rest.length, RETRY_BUFFER), 0, again)
    }
    inputValueRef.current = ''
    setInput('')
    setFeedback(null)
    setPicked(null)
    setMissing(null)
    if (rest.length === 0) {
      const answers = questions.map((q) => firstAttemptsRef.current.get(q.id)).filter(Boolean)
      onFinish({ answers, elapsedMs: Date.now() - startTimeRef.current })
      return
    }
    setQueue(rest)
  }

  // ---- typed (keypad) answers
  function appendDigit(d) {
    if (feedback || inputValueRef.current.length >= MAX_ANSWER_DIGITS) return
    const next = inputValueRef.current + d
    inputValueRef.current = next
    setInput(next)
    if (next.length >= String(current.answer).length) submit(next)
  }

  function backspace() {
    if (feedback) return
    if (inputValueRef.current === '') return submit('')
    const next = inputValueRef.current.slice(0, -1)
    inputValueRef.current = next
    setInput(next)
  }

  function clearInput() {
    if (feedback) return
    inputValueRef.current = ''
    setInput('')
  }

  function onInputKeyDown(e) {
    if (feedback) return
    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault()
      appendDigit(e.key)
    } else if (e.key === 'Backspace') {
      e.preventDefault()
      backspace()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      submit(inputValueRef.current)
    }
  }

  if (!current) return null
  let figuresOn = settings.figures
  if (figuresOn === undefined) {
    try {
      figuresOn = localStorage.getItem('psychoiq_deck_figures') !== '0'
    } catch {
      figuresOn = true
    }
  }
  const figure = current.kind === 'text' && figuresOn ? deck.figureSvg?.(current.figure) : null

  return (
    <div className="gameplay sivug-gameplay">
      <div className="wizard-topbar">
        <button className="icon-back-btn" onClick={onExitQuiz} aria-label="יציאה מהתרגול">
          →
        </button>
      </div>

      <div className="quiz-progress">
        <div className="quiz-progress-row">
          <span>
            {resolvedIds.size} / {total}
          </span>
          <span className="quiz-progress-score">
            <span className="correct">✔︎ {correctCount}</span>
            <span className="wrong">✘ {wrongCount}</span>
          </span>
        </div>
        <div className="quiz-progress-track">
          <div className="quiz-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      <div className={`question-card sivug-card ${feedback ?? ''}`}>
        {current.ask && <div className="sivug-ask">{current.ask}</div>}
        {current.kind === 'text' && figure && <div className="geo-fig" dangerouslySetInnerHTML={{ __html: figure }} />}
        {current.kind === 'text' ? (
          <p className="geo-q">
            {current.text}{' '}
            {feedback ? (
              <b className={`geo-answer ${feedback}`}>
                {markMissing(current.answer, missing ?? new Set()).map(({ w, miss }, i) => (
                  <span key={i}>
                    {i > 0 && ' '}
                    {miss && feedback === 'wrong' ? <u className="geo-miss">{w}</u> : w}
                  </span>
                ))}
              </b>
            ) : (
              <span className="geo-blank">{' '}</span>
            )}
            {current.suffix ? ` ${current.suffix}` : ''}
          </p>
        ) : (
        <div className={`sivug-q ${current.text.length > 26 ? 'long' : ''}`} dir={current.kind === 'num' ? 'ltr' : undefined}>
          <Fmt text={current.text} />
          {current.kind === 'num' && (
            <span className="sivug-num-answer" dir="ltr">
              {' = '}
              <span className="answer-blank">{feedback ? current.answer : ' '}</span>
            </span>
          )}
        </div>
        )}

        {current.kind === 'text' && (
          <form
            className="geo-form"
            onSubmit={(e) => {
              e.preventDefault()
              submit(input)
            }}
          >
            <input
              ref={inputRef}
              type="text"
              dir="rtl"
              value={input}
              disabled={!!feedback}
              onChange={(e) => setInput(e.target.value)}
              placeholder="השלם את המשפט"
              aria-label="השלם את המשפט"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
            />
            <button type="submit" className="primary-btn" disabled={!!feedback}>
              בדיקה
            </button>
          </form>
        )}

        {current.kind === 'mc' && (
          <div className="sivug-options">
            {current.options.map((opt, i) => {
              const state =
                feedback && opt === current.answer ? 'good' : feedback && opt === picked ? 'bad' : ''
              return (
                <button
                  key={opt}
                  type="button"
                  className={`sivug-option ${state}`}
                  disabled={!!feedback}
                  onClick={() => submit(opt)}
                >
                  <span className="sivug-option-key">{i + 1}</span>
                  <Fmt text={opt} />
                </button>
              )
            })}
          </div>
        )}

        {current.kind === 'num' && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submit(inputValueRef.current)
            }}
          >
            <input
              ref={inputRef}
              type="text"
              inputMode="none"
              readOnly
              value={input}
              disabled={!!feedback}
              onKeyDown={onInputKeyDown}
              placeholder="התשובה שלך"
              aria-label="התשובה שלך"
              autoFocus
            />
          </form>
        )}

        {feedback === 'correct' && <div className="feedback-msg correct">נכון ✔</div>}
        {feedback === 'wrong' && (
          <div className="sivug-wrong">
            <div className="feedback-msg wrong">לא נכון</div>
            {current.kind !== 'text' && (
            <div className="sivug-solution" dir={current.kind === 'num' ? 'ltr' : undefined}>
              {current.ask && <span className="sivug-solution-ask">{current.ask}</span>}
              <Fmt text={current.text} />
              <span className="sivug-solution-arrow">{current.kind === 'num' ? '=' : '←'}</span>
              <b>
                <Fmt text={String(current.answer)} />
              </b>
            </div>
            )}
            <button className="primary-btn" onClick={advance} autoFocus>
              המשך
            </button>
            {current.kind === 'text' && (
              <button className="link-btn geo-override" onClick={overrideCorrect}>
                בעצם עניתי נכון
              </button>
            )}
          </div>
        )}

        {current.kind === 'num' && !feedback && (
          <div className="numeric-keypad">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                className={`keypad-btn ${pressedKey === d ? 'pressed' : ''}`}
                onClick={() => {
                  press(d)
                  appendDigit(d)
                }}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              className={`keypad-btn keypad-clear ${pressedKey === 'clear' ? 'pressed' : ''}`}
              onClick={() => {
                press('clear')
                clearInput()
              }}
              disabled={input === ''}
            >
              נקה
            </button>
            <button
              type="button"
              className={`keypad-btn ${pressedKey === '0' ? 'pressed' : ''}`}
              onClick={() => {
                press('0')
                appendDigit('0')
              }}
            >
              0
            </button>
            <button
              type="button"
              className={`keypad-btn keypad-action ${pressedKey === 'backspace' ? 'pressed' : ''}`}
              onClick={() => {
                press('backspace')
                backspace()
              }}
              aria-label="מחיקת ספרה"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 4H8l-6 8 6 8h13a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1z" />
                <line x1="17" y1="9" x2="11" y2="15" />
                <line x1="11" y1="9" x2="17" y2="15" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
