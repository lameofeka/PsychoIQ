import DeckSection from './DeckSection'
import { CATEGORIES, DECKS } from './decks'

export default function SivugApp({ onHome }) {
  return (
    <DeckSection
      title="סיווג"
      subtitle="שינון למבחן הסיווג במתמטיקה"
      categories={CATEGORIES}
      decks={DECKS}
      storageKey="psychoiq_sivug_last_v1"
      onHome={onHome}
    />
  )
}
