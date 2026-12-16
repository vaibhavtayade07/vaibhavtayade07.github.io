import { useEffect, useRef } from 'react'
import { CHAPTERS } from '../story'
import { useStory } from '../store'

/** Storyboard strip: jump to any scene, collect a stamp for each one you play with. */
export default function Strip({ shown }: { shown: boolean }) {
  const active = useStory((s) => s.active)
  const played = useStory((s) => s.played)
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const ol = list.current
    const el = ol?.children[active] as HTMLElement | undefined
    if (ol && el) ol.scrollTo({ left: el.offsetLeft - ol.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' })
  }, [active])
  return (
    <nav className="strip" aria-label="Scenes" data-shown={shown ? '' : undefined}>
      <ol ref={list}>
        {CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <a href={`#${c.id}`} aria-current={i === active ? 'step' : undefined} style={{ background: c.sky }}>
              <img src={`/frames/${c.id}.webp`} alt="" width={96} height={60} />
              <span className="strip__name">{c.short}</span>
              {played[c.id] && <span className="strip__stamp" aria-label="played">OK</span>}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
