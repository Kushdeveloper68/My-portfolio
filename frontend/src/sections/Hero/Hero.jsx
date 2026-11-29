import { useEffect, useRef } from 'react'
import { profile, socials } from '../../data/portfolio'
import SocialIcon from '../../components/icons'
import scrollToHash from '../../lib/scrollToHash'
import initHero from './heroEngine'
import './hero.css'
import './hero.global.css'

/* One word of the headline: every character sits in its own mask (.cm) so it can rise in and widen near the cursor. */
function Word({ text, em }) {
  return (
    <span className={'w' + (em ? ' em' : '')}>
      {[...text].map((c, i) => (
        <span className="cm" key={i}><span className="ch">{c}</span></span>
      ))}
    </span>
  )
}

const PILL_FALLBACK = 'https://picsum.photos/seed/folio-desk/760/280'

export default function Hero() {
  const ref = useRef(null)

  useEffect(() => {
    const nav = document.querySelector('header.nav')
    return initHero(ref.current, nav)
  }, [])

  return (
    <div className="sec sec-clip sec-hero" id="hero" ref={ref}>
      <canvas id="ink" aria-hidden="true" />

      <div className="loader" id="loader" aria-hidden="true">
        <div className="ld-cap"><span>UI</span><span>API</span><span>DATA</span></div>
      </div>
      <div className="ld-num" id="ldNum" aria-hidden="true">00</div>

      <div id="top">
        <section className="hero" aria-labelledby="h">
          <h1 id="h" data-enter aria-label="Calm, fast web products for teams that ship.">
            <span className="ln" aria-hidden="true"><Word text="Calm," />{' '}<Word text="fast" /></span>{' '}
            <span className="ln" aria-hidden="true"><Word text="web" />{' '}<Word text="products" /></span>{' '}
            <span className="ln" aria-hidden="true">
              <i className="pill">
                <img
                  src={profile.heroPill}
                  alt=""
                  loading="eager"
                  onError={(e) => { if (e.currentTarget.src !== PILL_FALLBACK) e.currentTarget.src = PILL_FALLBACK }}
                />
              </i>{' '}
              <Word text="for" />{' '}<Word text="teams" />
            </span>{' '}
            <span className="ln" aria-hidden="true"><Word text="that" />{' '}<Word text="ship." em /></span>
          </h1>

          <div className="art" id="art" aria-hidden="true" />

          <div className="foot" data-enter>
            <div className="foot-l">
              <p className="lead">
                Full-stack developer. I design, build and ship fast, accessible products, from the first sketch to the production deploy.
              </p>
              <div className="cta">
                <a className="btn" href="#work" onClick={(e) => scrollToHash(e, '#work')}>
                  View projects
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3 13 13 3M5 3h8v8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
                  </svg>
                </a>
                <a className="link" href="#contact" onClick={(e) => scrollToHash(e, '#contact')}>Start a project</a>
              </div>
            </div>
            <div className="social">
              <p className="social-l">Find me on</p>
              <ul className="icons">
                {socials.map((s) => (
                  <li key={s.id}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                      <SocialIcon id={s.id} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* a laptop that shows the three layers of a product: UI, API, DATA */}
      <canvas id="obj" aria-hidden="true" />
    </div>
  )
}
