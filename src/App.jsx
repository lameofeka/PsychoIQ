import { useEffect, useState } from 'react'
import PsychoApp from './PsychoApp'
import Home from './Home'
import BagrutScreen from './bagrut/BagrutScreen'
import SivugApp from './sivug/SivugApp'
import './App.css'
import './home.css'

// Top-level router. Each section lives at its own hash (#/psycho, #/bagrut,
// #/sivug) so a refresh keeps you where you were and the phone's back
// gesture returns to the home screen instead of leaving the app.
const SECTIONS = ['psycho', 'bagrut', 'sivug']

function sectionFromHash() {
  const id = window.location.hash.replace(/^#\/?/, '')
  return SECTIONS.includes(id) ? id : 'home'
}

function App() {
  const [section, setSection] = useState(sectionFromHash)

  useEffect(() => {
    function onHashChange() {
      setSection(sectionFromHash())
    }
    window.addEventListener('hashchange', onHashChange)
    window.addEventListener('popstate', onHashChange)
    return () => {
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener('popstate', onHashChange)
    }
  }, [])

  function open(id) {
    window.history.pushState({ fromHome: true }, '', `#/${id}`)
    setSection(id)
    window.scrollTo(0, 0)
  }

  function goHome() {
    // Pop back to the home entry when we pushed it ourselves, so the
    // browser history doesn't fill up with home <-> section hops.
    if (window.history.state?.fromHome) {
      window.history.back()
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
      setSection('home')
    }
  }

  if (section === 'psycho') return <PsychoApp onHome={goHome} />
  if (section === 'bagrut') return <BagrutScreen onHome={goHome} />
  if (section === 'sivug') return <SivugApp onHome={goHome} />
  return <Home onOpen={open} />
}

export default App
