// "ראשי" - the way back to the main selection screen, shown at the top of
// every section (פסיכומטרי, בגרות, סיווג).
export default function HomeButton({ onHome }) {
  return (
    <div className="section-topbar">
      <button type="button" className="home-btn" onClick={onHome} aria-label="חזרה למסך הראשי">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 11l8-6.5 8 6.5" />
          <path d="M6 10v9h12v-9" />
        </svg>
        <span>ראשי</span>
      </button>
    </div>
  )
}
