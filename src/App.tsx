import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import Story from './components/Story'
import Strip from './components/Strip'
import Work from './components/Work'
import { CHAPTERS, EMAIL } from './story'
import { setActive, toggleSound, useStory } from './store'

const World = lazy(() => import('./three/World'))

function canDraw() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
}

/** If the 3D stage fails for any reason, the story falls back to still pictures. */
class Guard extends Component<{ onFail: () => void; children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function App() {
  const [stills, setStills] = useState(() => !canDraw())
  const [onStage, setOnStage] = useState(true)
  const story = useRef<HTMLDivElement>(null)
  const active = useStory((s) => s.active)
  const sound = useStory((s) => s.sound)

  useEffect(() => {
    if (!onStage) return
    const go = (e: KeyboardEvent) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
      const next = step && !e.altKey && !e.metaKey && !e.ctrlKey && CHAPTERS[active + step]
      if (next) document.getElementById(next.id)?.scrollIntoView()
    }
    addEventListener('keydown', go)
    return () => removeEventListener('keydown', go)
  }, [active, onStage])

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setOnStage(e.isIntersecting), { rootMargin: '0px 0px -12% 0px' })
    seen.observe(story.current!)
    return () => seen.disconnect()
  }, [])

  // Without the 3D camera, the page itself says which scene is on screen.
  useEffect(() => {
    if (!stills) return
    const all = [...document.querySelectorAll('.chapter')]
    const seen = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(all.indexOf(e.target))), { rootMargin: '-50% 0px' })
    all.forEach((el) => seen.observe(el))
    return () => seen.disconnect()
  }, [stills])

  return (
    <>
      <a className="skip" href="#work">Skip to all projects</a>
      <header className="top">
        <a className="top__name" href="#start">Vaibhav Tayade</a>
        <nav aria-label="Main">
          <button type="button" className="top__sound" aria-pressed={sound} onClick={toggleSound}>Sound {sound ? 'on' : 'off'}</button>
          <a href="#work">Projects</a>
          <a href="#about">About</a>
          <a className="btn btn--small" href={`mailto:${EMAIL}`}>Email me</a>
        </nav>
      </header>
      <main>
        <div id="story" ref={story}>
          {!stills && (
            <div className="stage" aria-hidden="true">
              <Guard onFail={() => setStills(true)}>
                <Suspense fallback={<p className="stage__wait">Folding the paper</p>}><World running={onStage} /></Suspense>
              </Guard>
            </div>
          )}
          <Story stills={stills} />
        </div>
        <Work />
      </main>
      <Strip shown={onStage} />
    </>
  )
}
