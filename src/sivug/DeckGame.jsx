import { useEffect, useState } from 'react'
import DeckSetup from './DeckSetup'
import DeckPlay from './DeckPlay'
import DeckResults from './DeckResults'
import { DIRECTIONS } from './logic'

// One "סיווג" topic: setup (with its progress map) -> round -> results,
// the same three stages as every psychometric quiz.
export default function DeckGame({ deck, onPhaseChange, onExit }) {
  const [stage, setStage] = useState('setup')
  const [settings, setSettings] = useState(null)
  const [roundResult, setRoundResult] = useState(null)
  const [roundKey, setRoundKey] = useState(0)

  useEffect(() => {
    onPhaseChange?.(stage === 'setup' ? 'inline' : 'full')
  }, [stage])

  function startRound(newSettings) {
    setSettings(newSettings)
    setRoundKey((k) => k + 1)
    setStage('playing')
  }

  function handleFinish(result) {
    setRoundResult(result)
    setStage('results')
  }

  function practiceWeak(factIds) {
    startRound({
      direction: settings?.direction ?? DIRECTIONS.FORWARD,
      figures: settings?.figures,
      inOrder: false,
      factIds,
    })
  }

  function mistakesOnly() {
    const ids = roundResult.answers.filter((a) => !a.isCorrect).map((a) => a.question.fact.id)
    if (ids.length === 0) return
    startRound({ ...settings, inOrder: false, factIds: [...new Set(ids)] })
  }

  return (
    <div className="game-shell sivug-game">
      {stage === 'setup' && (
        <DeckSetup deck={deck} initialSettings={settings} onStart={startRound} onPracticeWeak={practiceWeak} />
      )}
      {stage === 'playing' && (
        <DeckPlay key={roundKey} deck={deck} settings={settings} onFinish={handleFinish} onExitQuiz={() => setStage('setup')} />
      )}
      {stage === 'results' && (
        <DeckResults
          deck={deck}
          settings={settings}
          answers={roundResult.answers}
          elapsedMs={roundResult.elapsedMs}
          onPlayAgain={() => startRound(settings)}
          onNewSettings={() => setStage('setup')}
          onMistakesOnly={mistakesOnly}
          onExit={onExit}
        />
      )}
    </div>
  )
}
