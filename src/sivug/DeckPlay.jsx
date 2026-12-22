import { useEffect, useMemo, useRef, useState } from 'react'
import { buildQuestion, getRoundQuestions, normExpr } from './logic'
import { recordFactResult, markFactLearned, overrideLastResult } from './stats'
import { isTextCorrect, markMissing } from './textScore'
import './deck.css'
import { vibrateSuccess } from '../utils/haptics'
import { useKeypadPress } from '../utils/useKeypadPress'
import { useHtmlClassLock } from '../utils/useHtmlClassLock'
import Fmt from './Fmt'

const CORRECT_DELAY_MS = 750
const MAX_ANSWER_DIGITS = 5
const MAX_EXPR_LENGTH = 16
// Math keypad for open answers, laid out left to right.
const EXPR_KEYS = ['7', '8', '9', '√', '4', '5', '6', 'π', '1', '2', '3', '/', '.', '0', '−', '+', '(', ')', 'i']
// Physical keyboard shortcuts for the symbols.
const EXPR_KEYMAP = { '-': '−', r: '√', v: '√', p: 'π', I: 'i', l: 'ln' }
const FIGURES_KEY = 'psychoiq_deck_figures'
// Same buffered-retry rules as the psychometric quizzes: a miss comes back
// a few questions later and has to be answered right twice in a row.
const RETRY_BUFFER = 5
const RETRY_PASSES_NEEDED = 2

// Sizes the quiz to the part of the screen above the on-screen keyboard and
// cancels iOS's "scroll the field into view" pan, so the whole question
// (diagram, sentence, answer field) always fits above the keyboard.
function useKeyboardLock(active) {
  useEffect(() => {
    if (!active) return undefined
    const root = document.documentElement
    const body = document.body
    root.classList.add('dk-kb-lock')
    body.classList.add('dk-kb-lock')
    const vv = window.visualViewport
    function sync() {
      const h = vv ? vv.height : window.innerHeight
      root.style.setProperty('--dk-vh', `${Math.round(h)}px`)
      root.classList.toggle('dk-kb-short', h < 520)
      if (window.scrollY || window.scrollX) window.scrollTo(0, 0)
    }
    sync()
    vv?.addEventListener('resize', sync)
    vv?.addEventListener('scroll', sync)
    window.addEventListener('resize', sync)
    return () => {
      vv?.removeEventListener('resize', sync)
      vv?.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
      root.classList.remove('dk-kb-lock', 'dk-kb-short')
      body.classList.remove('dk-kb-lock')
      root.style.removeProperty('--dk-vh')
    }
  }, [active])
}

// Keeps focus (and so the keyboard) on the answer field when tapping
// buttons or empty space inside the quiz.
function keepFocus(e) {
  if (e.target.closest('input, textarea')) return
  e.preventDefault()
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

function CrossIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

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
  const exprKeys = deck.exprKeys ?? EXPR_KEYS
  // Show / hide the graph, switchable mid-round; remembered for next time.
  const [showFigures, setShowFigures] = useState(() => {
    if (settings.figures !== undefined) return settings.figures
    try {
      return localStorage.getItem(FIGURES_KEY) !== '0'
    } catch {
      return true
    }
  })
  function toggleFigures() {
    setShowFigures((v) => {
      try {
        localStorage.setItem(FIGURES_KEY, v ? '0' : '1')
      } catch {
        // ignore
      }
      return !v
    })
  }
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

  // Typed rounds (בגרות) keep the answer field focused for the whole round,
  // so the phone keyboard stays open instead of dropping and popping back
  // up between questions (which shoved the diagram around).
  const typedRound = questions.some((q) => q.kind === 'text')
  useKeyboardLock(typedRound)

  useEffect(() => {
    if (current?.kind === 'num' || current?.kind === 'text' || current?.kind === 'expr') inputRef.current?.focus({ preventScroll: true })
  }, [current, feedback])

  // Keyboard: 1-4 picks an option, Enter continues after a wrong answer.
  useEffect(() => {
    function onKeyDown(e) {
      if (feedback === 'wrong' && (e.key === 'Enter' || (e.key === ' ' && current?.kind !== 'text'))) {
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
    } else if (question.kind === 'expr') {
      const typed = normExpr(value)
      isCorrect = typed !== '' && question.accepted.includes(typed)
    } else if (question.kind === 'text') {
      const result = isTextCorrect(question.answer, String(value))
      // Other accepted phrasings ("לא משתנה" for "נשמר").
      isCorrect = result.ok || (question.alt ?? []).some((alt) => isTextCorrect(alt, String(value)).ok)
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

  // ---- open answers (math keypad)
  function appendSymbol(sym) {
    if (feedback || inputValueRef.current.length >= MAX_EXPR_LENGTH) return
    const next = inputValueRef.current + sym
    inputValueRef.current = next
    setInput(next)
  }

  function exprBackspace() {
    if (feedback || inputValueRef.current === '') return
    const next = inputValueRef.current.slice(0, -1)
    inputValueRef.current = next
    setInput(next)
  }

  function onExprKeyDown(e) {
    if (feedback || e.ctrlKey || e.metaKey || e.altKey) return
    const sym = EXPR_KEYMAP[e.key] ?? e.key
    if (exprKeys.includes(sym)) {
      e.preventDefault()
      press(sym)
      appendSymbol(sym)
    } else if (e.key === 'Backspace') {
      e.preventDefault()
      exprBackspace()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (inputValueRef.current) submit(inputValueRef.current)
    }
  }

  if (!current) return null
  const canToggleFigure = !!(deck.figures && current.figure && !current.figureRequired)
  const figure = current.figure && (current.figureRequired || showFigures) ? deck.figureSvg?.(current.figure, { revealed: !!feedback }) : null
  const isText = current.kind === 'text'
  const isExpr = current.kind === 'expr'
  const isRetry = firstAttemptsRef.current.has(current.id) && !feedback

  const solution =
    current.kind === 'num' || current.kind === 'text' ? null : isExpr ? (
      <div className="dk-solution dk-solution--typed">
        כתבת: <bdi dir="ltr">{input}</bdi>
      </div>
    ) : (
      <div className="dk-solution">
        <Fmt text={current.text} />
        <span className="dk-solution-arrow">←</span>
        <b>
          <Fmt text={String(current.answer)} />
        </b>
      </div>
    )

  return (
    <div
      className={`dk-play ${isText ? 'dk-play--text' : ''} ${feedback ? `is-${feedback}` : ''}`}
      onMouseDown={isText ? keepFocus : undefined}
    >
      <header className="dk-play-top">
        <button type="button" className="dk-icon-btn" onClick={onExitQuiz} aria-label="יציאה מהתרגול">
          <CrossIcon />
        </button>
        <div className="dk-progress" aria-label={`${resolvedIds.size} מתוך ${total}`}>
          <div className="dk-progress-fill" style={{ width: `${Math.max(progressPercent, 2)}%` }} />
        </div>
        <div className="dk-score">
          <span className="dk-score-ok">{correctCount}</span>
          <span className="dk-score-sep">/</span>
          <span className="dk-score-bad">{wrongCount}</span>
        </div>
      </header>

      <main className="dk-stage">
        <div className="dk-meta">
          {current.ask && !current.label && (
            <span className="dk-chip">
              <Fmt text={current.ask} />
            </span>
          )}
          {isRetry && <span className="dk-chip dk-chip--retry">חזרה</span>}
          {canToggleFigure && (
            <button type="button" className={`dk-fig-toggle ${showFigures ? 'on' : ''}`} onClick={toggleFigures} aria-pressed={showFigures}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 20h18M4 4v16M5 17c3 0 4-11 7-11s3 7 5 7 2-3 3-3" />
                {!showFigures && <path d="M3 3l18 18" />}
              </svg>
              {showFigures ? 'הסתר שרטוט' : 'הצג שרטוט'}
            </button>
          )}
          <span className="dk-counter">
            {Math.min(resolvedIds.size + 1, total)} מתוך {total}
          </span>
        </div>

        {isText ? (
          <>
            {figure && <div className="dk-figure" dangerouslySetInnerHTML={{ __html: figure }} />}
            {current.label && current.ask && (
              <div className="dk-transform">
                <Fmt text={current.ask} />
              </div>
            )}
            <p className={`dk-sentence ${figure ? '' : 'dk-sentence--big'} ${current.label ? 'dk-sentence--label' : ''}`}>
              {current.label ? <span className="dk-label"><Fmt text={current.text} /></span> : current.text}{' '}
              {feedback ? (
                <b className={`dk-fill dk-fill--${feedback}`}>
                  {markMissing(current.answer, missing ?? new Set()).map(({ w, miss }, i) => (
                    <span key={i}>
                      {i > 0 && ' '}
                      {miss && feedback === 'wrong' ? <u className="dk-miss">{w}</u> : w}
                    </span>
                  ))}
                </b>
              ) : (
                <span className="dk-blank">{input ? <span className="dk-typed">{input}</span> : ' '}</span>
              )}
              {current.suffix ? ` ${current.suffix}` : ''}
            </p>
          </>
        ) : (
          <>
          {figure && <div className="dk-figure" dangerouslySetInnerHTML={{ __html: figure }} />}
          <div className={`dk-prompt ${current.text.length > 26 ? 'dk-prompt--long' : ''} ${figure ? 'dk-prompt--fig' : ''} ${isExpr && /[א-ת]/.test(current.text) ? 'dk-prompt--stack' : ''}`} dir={current.kind === 'num' || (isExpr && !/[א-ת]/.test(current.text)) ? 'ltr' : undefined}>
            <Fmt text={current.text} />
            {current.kind === 'num' && (
              <span className="dk-num-eq">
                {' = '}
                <span className={`dk-num-blank ${feedback ? `dk-fill--${feedback}` : ''}`}>
                  {feedback ? current.answer : input || ' '}
                </span>
              </span>
            )}
            {isExpr && (
              <span className="dk-num-eq">
                {' = '}
                <span className={`dk-num-blank dk-expr-blank ${feedback ? `dk-fill--${feedback}` : ''}`}>
                  {feedback ? <Fmt text={current.answer} /> : input || ' '}
                </span>
              </span>
            )}
          </div>
          </>
        )}

        {current.kind === 'mc' && (
          <div className={`dk-options ${current.tf ? 'dk-options--tf' : ''} ${current.optionFigures ? 'dk-options--fig' : ''}`}>
            {current.options.map((opt, i) => {
              const state = feedback && opt === current.answer ? 'good' : feedback && opt === picked ? 'bad' : ''
              return (
                <button
                  key={opt}
                  type="button"
                  className={`dk-option ${state} ${current.optionFigures ? 'dk-option--fig' : ''}`}
                  disabled={!!feedback}
                  onClick={() => submit(opt)}
                >
                  <span className="dk-option-key">{['א', 'ב', 'ג', 'ד'][i]}</span>
                  {current.optionFigures ? (
                    <span className="dk-option-fig" dangerouslySetInnerHTML={{ __html: deck.optionSvg?.(opt) ?? '' }} />
                  ) : (
                    <Fmt text={opt} />
                  )}
                  {state === 'good' && (
                    <span className="dk-option-mark">
                      <CheckIcon />
                    </span>
                  )}
                  {state === 'bad' && (
                    <span className="dk-option-mark">
                      <CrossIcon />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </main>

      {feedback && (
        <div className={`dk-verdict dk-verdict--${feedback}`} role="status">
          <span className="dk-verdict-icon">{feedback === 'correct' ? <CheckIcon /> : <CrossIcon />}</span>
          <span className="dk-verdict-text">{feedback === 'correct' ? 'נכון!' : 'לא נכון'}</span>
          {feedback === 'wrong' && (isText || isExpr) && (
            <button type="button" className="dk-link" onClick={overrideCorrect}>
              בעצם עניתי נכון
            </button>
          )}
        </div>
      )}

      {feedback === 'wrong' && current.kind !== 'mc' && solution}

      {isText && (
        <form
          className="dk-answer"
          onSubmit={(e) => {
            e.preventDefault()
            if (feedback) advance()
            else submit(input)
          }}
        >
          <input
            ref={inputRef}
            type="text"
            dir="rtl"
            value={input}
            onChange={(e) => {
              if (!feedback) setInput(e.target.value)
            }}
            placeholder={current.label ? 'מה קורה? (כמה שפחות מילים)' : 'השלם את המשפט'}
            aria-label="השלם את המשפט"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint={feedback ? 'next' : 'send'}
          />
          <button type="submit" className={`dk-answer-btn ${feedback ? 'is-next' : ''}`}>
            {feedback ? 'המשך' : 'בדיקה'}
          </button>
        </form>
      )}

      {!isText && feedback === 'wrong' && (
        <div className="dk-bottom">
          <button className="dk-primary" onClick={advance} autoFocus>
            המשך
          </button>
        </div>
      )}

      {isExpr && (
        <input
          ref={inputRef}
          className="dk-hidden-input"
          type="text"
          inputMode="none"
          readOnly
          value={input}
          onKeyDown={onExprKeyDown}
          aria-label="התשובה שלך"
        />
      )}

      {isExpr && !feedback && (
        <div className="dk-keypad dk-keypad--expr">
          {exprKeys.map((k) => (
            <button
              key={k}
              type="button"
              className={`dk-key ${pressedKey === k ? 'pressed' : ''}`}
              onClick={() => {
                press(k)
                appendSymbol(k)
              }}
            >
              {k}
            </button>
          ))}
          <button
            type="button"
            className={`dk-key dk-key--soft ${pressedKey === 'backspace' ? 'pressed' : ''}`}
            onClick={() => {
              press('backspace')
              exprBackspace()
            }}
            disabled={input === ''}
            aria-label="מחיקה"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 4H8l-6 8 6 8h13a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1z" />
              <line x1="17" y1="9" x2="11" y2="15" />
              <line x1="11" y1="9" x2="17" y2="15" />
            </svg>
          </button>
          <button type="button" className="dk-key dk-key--check" onClick={() => submit(input)} disabled={input === ''}>
            בדיקה
          </button>
        </div>
      )}

      {current.kind === 'num' && (
        <input
          ref={inputRef}
          className="dk-hidden-input"
          type="text"
          inputMode="none"
          readOnly
          value={input}
          onKeyDown={onInputKeyDown}
          aria-label="התשובה שלך"
        />
      )}

      {current.kind === 'num' && !feedback && (
        <div className="dk-keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              className={`dk-key ${pressedKey === d ? 'pressed' : ''}`}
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
            className={`dk-key dk-key--soft ${pressedKey === 'clear' ? 'pressed' : ''}`}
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
            className={`dk-key ${pressedKey === '0' ? 'pressed' : ''}`}
            onClick={() => {
              press('0')
              appendDigit('0')
            }}
          >
            0
          </button>
          <button
            type="button"
            className={`dk-key dk-key--soft ${pressedKey === 'backspace' ? 'pressed' : ''}`}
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
  )
}
