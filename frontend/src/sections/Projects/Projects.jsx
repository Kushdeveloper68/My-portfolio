import { useEffect, useMemo, useRef } from 'react'
import { projects } from '../../data/portfolio'
import useNearViewport from '../../lib/useNearViewport'
import initProjects from './projectsEngine'
import './projects.css'

export default function Projects() {
  const ref = useRef(null)
  const near = useNearViewport(ref, '20% 0px')
  /* the collage has six slots */
  const featured = useMemo(() => projects.filter((p) => p.featured).slice(0, 6), [])

  useEffect(() => {
    if (!near) return undefined
    return initProjects(ref.current, featured)
  }, [near, featured])

  return (
    <div className="sec sec-projects" id="work" ref={ref}>
      <div className="stage" id="projStage">
        <svg className="blob" aria-hidden="true">
          <defs>
            <filter id="goo" filterUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feGaussianBlur stdDeviation="7" />
              <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
            </filter>
          </defs>
          <g id="blobG" fill="#111111"><path id="bodyP" /></g>
        </svg>

        {featured.map((p, i) => (
          <a
            className="card" key={p.title} style={{ '--i': i }}
            href={p.live || p.repo} target="_blank" rel="noopener noreferrer"
          >
            <canvas />
            <h3>{p.title}</h3>
            <svg className="arrow" viewBox="0 0 24 24"><path d="M5 19 L19 5 M8 5 H19 V16" /></svg>
          </a>
        ))}

        <button className="circle" id="circle" aria-label="Show projects">
          <span className="quote">Make fewer things.<br /><em>Make them <span className="acc">impossible</span> to forget.</em></span>
        </button>
      </div>
    </div>
  )
}
