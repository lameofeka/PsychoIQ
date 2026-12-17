import { useEffect } from 'react'

function PsychoIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19V10M12 19V5M20 19v-7" />
    </svg>
  )
}

function BagrutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="13" r="7.5" />
      <path d="M12 4.5L5.5 17h13z" />
    </svg>
  )
}

function SivugIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 19c3-1 4-5 5-9s2-6 5-6" />
      <path d="M8 12h8" />
      <path d="M15 15l4 4M19 15l-4 4" />
    </svg>
  )
}

const ENTRIES = [
  { id: 'psycho', title: 'פסיכומטרי', desc: 'כמותי, מילולי ואנגלית', Icon: PsychoIcon },
  { id: 'bagrut', title: 'בגרות', desc: 'שינון משפטים ותכונות בגיאומטריה', Icon: BagrutIcon },
  { id: 'sivug', title: 'סיווג', desc: 'נוסחאות וערכים למבחן הסיווג במתמטיקה', Icon: SivugIcon },
]

export default function Home({ onOpen }) {
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.remove()
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    meta.content = '#f6f4fb'
    document.head.appendChild(meta)
  }, [])

  return (
    <div className="app-shell home-shell">
      <header className="app-header home-header">
        <h1>PsychoIQ</h1>
        <p>מה מתרגלים היום?</p>
      </header>

      <nav className="home-entries">
        {ENTRIES.map(({ id, title, desc, Icon }) => (
          <button key={id} type="button" className="home-entry" onClick={() => onOpen(id)}>
            <span className="home-entry-icon">
              <Icon />
            </span>
            <span className="home-entry-text">
              <span className="home-entry-title">{title}</span>
              <span className="home-entry-desc">{desc}</span>
            </span>
            <span className="home-entry-arrow" aria-hidden="true">
              ‹
            </span>
          </button>
        ))}
      </nav>
    </div>
  )
}
