import { useState } from 'react'
import DeckSection from '../sivug/DeckSection'
import { BAGRUT_CATEGORIES, BAGRUT_DECKS, migrateOldProgress } from './geometryDecks'
import './bagrut.css'

// "בגרות": geometry theorem memorization on the shared quiz engine - same
// look, groups, retry loop, progress map and results as the other sections.
export default function BagrutApp({ onHome }) {
  useState(migrateOldProgress)
  return (
    <DeckSection
      title="בגרות"
      subtitle="שינון משפטים ותכונות בגיאומטריה"
      categories={BAGRUT_CATEGORIES}
      decks={BAGRUT_DECKS}
      storageKey="psychoiq_bagrut_last_v1"
      onHome={onHome}
    />
  )
}
