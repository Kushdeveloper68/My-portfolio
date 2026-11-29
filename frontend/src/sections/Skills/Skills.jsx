import { useEffect, useRef, useState } from 'react'
import { skillGroups } from '../../data/portfolio'
import useNearViewport from '../../lib/useNearViewport'
import initSkills from './skillsEngine'
import './skills.css'

function SkillIcon({ id, label, index }) {
  const [bad, setBad] = useState(false)
  return (
    <div className="t" style={{ '--i': index }}>
      <div className="ic">
        {bad ? (
          <b>{label.slice(0, 2)}</b>
        ) : (
          <img
            src={`https://skillicons.dev/icons?i=${id}&theme=light`}
            alt="" width="64" height="64" loading="lazy"
            onError={() => setBad(true)}
          />
        )}
      </div>
      <span>{label}</span>
    </div>
  )
}

export default function Skills() {
  const ref = useRef(null)
  const near = useNearViewport(ref)

  useEffect(() => {
    if (!near) return undefined
    return initSkills(ref.current)
  }, [near])

  return (
    <div className="sec sec-clip sec-skills" id="skills" ref={ref}>
      <section className="skills">
        <div className="head"><h2>Tools I<br /><em>think in.</em></h2></div>

        <div className="panels" id="panels">
          {skillGroups.map((g, gi) => (
            <div className="p" key={g.name} tabIndex={0} role="button" aria-expanded="false">
              <span className="num">0{gi + 1}</span>
              <span className="vt">{g.name}</span>
              <div className="body">
                <h3>{g.name}<br /><em>{g.em}</em></h3>
                <p className="d">{g.d}</p>
                <div className="icons">
                  {g.items.map(([id, label], i) => <SkillIcon key={id} id={id} label={label} index={i} />)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
