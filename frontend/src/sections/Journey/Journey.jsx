import { useLayoutEffect, useRef } from 'react'
import { chapters } from '../../data/portfolio'
import initJourney from './journeyEngine'
import './journey.css'

/* The ScrollTrigger pin lives from mount (so page geometry is stable for anchor links); the GPU ink sim pauses off-screen. */
export default function Journey() {
  const ref = useRef(null)

  useLayoutEffect(() => initJourney(ref.current, chapters), [])

  return (
    <div className="sec sec-journey" id="journey" ref={ref}>
      <section className="journey" id="journeyPin">
        <div className="stage" id="jStage">
          <canvas id="pics" aria-hidden="true" />
          <div className="fb" id="fb" aria-hidden="true" />
          <i className="dot" id="dot" />
          <p className="cap" id="cap" />
          <span className="idx" id="idx" />
        </div>
      </section>
    </div>
  )
}
