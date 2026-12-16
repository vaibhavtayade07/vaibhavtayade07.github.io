import { CHAPTERS, EMAIL, GITHUB, LINKEDIN } from '../story'
import { FEATURED, MORE, STACK } from '../work'

const out = { target: '_blank', rel: 'noopener noreferrer' }

/** Everything in plain view, for people in a hurry. */
export default function Work() {
  return (
    <section id="work" className="work">
      <div className="wrap">
        <h2 className="work__title">My projects, in plain view.</h2>

        <ul className="featured">
          {FEATURED.map((p) => (
            <li key={p.name} style={{ background: CHAPTERS.find((c) => c.id === p.scene)!.sky }}>
              <a href={p.href} {...out}>
                <img src={p.img} alt={p.alt} loading="lazy" width={1200} height={675} />
                <h3>{p.name}</h3>
                <p>{p.line}</p>
                <p className="made">{p.made}</p>
              </a>
            </li>
          ))}
        </ul>

        <ul className="more">
          {MORE.map((p, i) => (
            <li key={p.name} style={{ background: CHAPTERS[i + 2].sky }}>
              <h3>{p.href ? <a href={p.href} {...out}>{p.name}</a> : p.name}</h3>
              <p>{p.line}</p>
              <p className="made">{p.made}</p>
            </li>
          ))}
        </ul>

        <div className="facts" id="about">
          <div>
            <h2>Tools I use</h2>
            <dl>
              {STACK.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </div>
          <div>
            <h2>Where I have been</h2>
            <dl>
              <div><dt>COEP Technological University, Pune</dt><dd>B.Tech in Computer Science, expected 2027</dd></div>
              <div><dt>Sericaway</dt><dd>Founder and AI solutions developer, July 2024 to January 2026</dd></div>
              <div><dt>Avquint Innovation</dt><dd>AI engineer intern, January to June 2024</dd></div>
              <div><dt>National Cadet Corps</dt><dd>Bronze medal in rifle shooting, Delhi</dd></div>
            </dl>
          </div>
        </div>

        <footer className="foot">
          <a className="btn" href={`mailto:${EMAIL}`}>Email me</a>
          <a href={GITHUB} {...out}>GitHub</a>
          <a href={LINKEDIN} {...out}>LinkedIn</a>
          <a href="#start">Back to the first scene</a>
        </footer>
      </div>
    </section>
  )
}
