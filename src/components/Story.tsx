import type { CSSProperties } from 'react'
import { CHAPTERS, EMAIL, PLAYABLE, type Chapter } from '../story'
import { act, useStory } from '../store'

function Panel({ c, first, last, stills }: { c: Chapter; first: boolean; last: boolean; stills: boolean }) {
  const said = useStory((s) => s.said[c.id])
  const stamps = useStory((s) => Object.keys(s.played).length)
  const Title = first ? 'h1' : 'h2'
  return (
    <div className={`panel panel--${c.side}`}>
      {c.when && <p className="panel__when">{c.when}</p>}
      <Title className="panel__title">{c.title}</Title>
      <p className="panel__body">{c.body}</p>

      <div className="row">
        {first && <a className="btn" href={`#${CHAPTERS[1].id}`}>Start the story</a>}
        {first && <a className="btn btn--light" href="#work">See all projects</a>}
        {last && <a className="btn" href={`mailto:${EMAIL}`}>Email me</a>}
        {!stills && c.toys.map((t) => (
          <button key={t.act} type="button" className="btn btn--light" onClick={() => act(c.id, t.act)}>{t.label}</button>
        ))}
      </div>
      {!stills && <p className="says" role="status" data-on={said ? '' : undefined}>{said ?? c.hint}</p>}
      {last && stamps > 0 && (
        <p className="panel__stamps">
          {stamps === PLAYABLE ? `All ${PLAYABLE} stamps. The elephant came to say thank you.` : `You have ${stamps} of ${PLAYABLE} stamps. Collect them all and someone big shows up.`}
        </p>
      )}
      {c.links && (
        <p className="panel__links">
          {c.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
        </p>
      )}
    </div>
  )
}

/** The readable story. The 3D stage behind it follows the same scroll. */
export default function Story({ stills }: { stills: boolean }) {
  return (
    <>
      {CHAPTERS.map((c, i) => (
        <section key={c.id} id={c.id} className={`chapter${stills ? ' chapter--still' : ''}`} style={{ '--sky': c.sky } as CSSProperties} aria-label={c.short}>
          <div className="chapter__pin">
            {stills && <img className="chapter__still" src={`/frames/${c.id}.webp`} alt="" loading="lazy" />}
            <Panel c={c} first={i === 0} last={i === CHAPTERS.length - 1} stills={stills} />
          </div>
        </section>
      ))}
    </>
  )
}
