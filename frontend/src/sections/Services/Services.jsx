import { Fragment, useEffect, useRef, useState } from 'react'
import { services } from '../../data/portfolio'
import useNearViewport from '../../lib/useNearViewport'
import initServices from './servicesEngine'
import scrollToHash from '../../lib/scrollToHash'
import './services.css'

/* closing quote: [word, 1 = serif italic accent] */
const QW = [['Ideas'], ['are'], ['cheap.'], ['Shipped', 1], ['work', 1], ['is'], ['what'], ['people'], ['remember.']]

function Cta() {
  return (
    <a className="cta-button" href="#contact" onClick={(e) => scrollToHash(e, '#contact')}>
      <span className="cta-fill" />
      <span className="cta-label"><span>Let’s build something</span><span aria-hidden="true">Let’s build something</span></span>
      <span className="cta-arrow" aria-hidden="true"><i>↗</i><i>↗</i></span>
      <span className="cta-shine" />
    </a>
  )
}

export default function Services() {
  const ref = useRef(null)
  const near = useNearViewport(ref, '30% 0px')
  /* reduced motion: the calm static list instead of the 12-screen scroll sequence */
  const [reduce] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    if (!near || reduce) return undefined
    return initServices(ref.current, services)
  }, [near, reduce])

  return (
    <div className={'sec sec-services' + (reduce ? '' : ' live')} id="services" ref={ref}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="rough" x="-3%" y="-6%" width="106%" height="112%">
          <feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="8" result="s" />
          <feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.95" result="m" />
          <feComposite in="d" in2="m" operator="in" />
        </filter>
      </svg>

      <section className="services" aria-label="Services">
        <div className="stage">
          <div className="world" id="world">
            <div className="prints" id="prints">
              {services.map((s) => (
                <div className="print" key={s.w}><span className="ink">{s.w}<small>{s.s}</small></span></div>
              ))}
            </div>
            <div className="intro" id="intro">
              <h2 aria-label="Services">
                {[...'Services'].map((c, i) => <span className="ch" aria-hidden="true" key={i}>{c}</span>)}
              </h2>
              <p>five things I do, properly.</p>
            </div>
            <div className="reel" id="reel">
              {services.map((s) => (
                <Fragment key={s.w}>
                  <div className="row">
                    <button className="name" type="button"><span className="w">{s.w}</span><em>{s.s}</em></button>
                  </div>
                  <p className="desc" dangerouslySetInnerHTML={{ __html: s.desc }} />
                </Fragment>
              ))}
            </div>
            <div className="outro" id="outro" aria-label="Start a project">
              <p className="o-kicker" id="okick"><i /><span>Have a project in mind?</span><i /></p>
              <blockquote className="o-quote">
                <span className="o-mark" id="omark" aria-hidden="true">“</span>
                <span id="ow">
                  {QW.map(([w, e], i) => (
                    <Fragment key={w}>
                      <span className={'wm' + (e ? ' em' : '')}><span className="wi">{w}</span></span>
                      {i < QW.length - 1 ? ' ' : null}
                    </Fragment>
                  ))}
                </span>
              </blockquote>
              <p className="o-note" id="onote">Tell me what you’re building. Let’s talk.</p>
              <div className="cta-wrap" id="cwrap">
                <svg className="seal" id="seal" viewBox="0 0 120 120" aria-hidden="true">
                  <defs><path id="sealp" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
                  <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" strokeWidth="2.2" />
                  <circle cx="60" cy="60" r="31" fill="none" stroke="currentColor" strokeWidth="1.2" />
                  <text fontSize="9.5" letterSpacing="1.6" fill="currentColor">
                    <textPath href="#sealp" textLength="272" lengthAdjust="spacing">OPEN FOR PROJECTS • LET’S TALK • </textPath>
                  </text>
                  <text x="60" y="69" textAnchor="middle" fontSize="26" fill="currentColor">✺</text>
                </svg>
                <Cta />
              </div>
            </div>
          </div>
          <div className="grain" aria-hidden="true" />
        </div>

        <div className="fallback">
          {services.map((s) => (
            <article key={s.w}>
              <span className="name"><span className="w">{s.w}</span><em>{s.s}</em></span>
              <p className="desc" dangerouslySetInnerHTML={{ __html: s.desc }} />
            </article>
          ))}
          <p className="fb-quote">Ideas are cheap. <em>Shipped work</em> is what people remember.</p>
          <Cta />
        </div>
      </section>
    </div>
  )
}
