import { useEffect } from 'react'

// "בגרות" hosts the geometry memorization game as-is: a self-contained page
// in public/bagrut/geometry.html (originally the "שינון גיאומטריה"
// artifact), framed under a slim bar with the way back home. Its progress
// lives in this origin's localStorage under its own key.
export default function BagrutScreen({ onHome }) {
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.remove()
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    meta.content = '#ffffff'
    document.head.appendChild(meta)
  }, [])

  return (
    <div className="bagrut-shell">
      <div className="bagrut-bar">
        <button type="button" className="icon-back-btn" onClick={onHome} aria-label="חזרה לדף הבית">
          →
        </button>
        <span className="bagrut-bar-title">בגרות</span>
      </div>
      <iframe className="bagrut-frame" src="/bagrut/geometry.html" title="שינון גיאומטריה" />
    </div>
  )
}
