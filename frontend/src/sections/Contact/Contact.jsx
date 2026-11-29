import { useLayoutEffect, useRef } from 'react'
import { contact, profile, socials } from '../../data/portfolio'
import SocialIcon from '../../components/icons'
import initContact from './contactEngine'
import './contact.css'

/* sentence words: each word is its own .w span so the paragraph can write itself in on scroll */
const Words = ({ text }) =>
  text.split(/(\s+)/).filter(Boolean).map((t, i) =>
    /^\s+$/.test(t) ? ' ' : <span className="w" key={i}>{t}</span>
  )

export default function Contact() {
  const ref = useRef(null)

  /* ScrollTrigger pin + the ink sim live from mount, so page geometry is stable for anchor links */
  useLayoutEffect(() => initContact(ref.current, contact), [])

  return (
    <div className="sec sec-clip sec-contact" id="contact" ref={ref}>
      <div className="fbink" id="fbL" />
      <div className="fbink" id="fbR" style={{ clipPath: 'circle(0px at 100% 0%)' }} />

      <section className="contact" id="contactPin">
        <div className="stage" id="cStage">
          <h2 className="dear" id="dear" aria-hidden="true"><span className="dw">Dear</span> <span className="kush">Kush</span><span className="dc">,</span></h2>

          <form className="letter" id="letter" noValidate autoComplete="off" onSubmit={(e) => e.preventDefault()}>
            <div className="column" id="column">
              <h2 className="ph" id="ph">Dear Kush,</h2>
              <p className="sentence" id="cSentence">
                <Words text="I’m " />
                <input className="blank w" id="f-name" name="name" placeholder="your name" aria-label="Your name" autoComplete="name" />
                <Words text=", and I’d like " />
                <span className="roller w" id="roller" tabIndex={0} role="spinbutton" aria-label="What you need. Press up or down to change">
                  <span className="rl" id="rl">{contact.needs.map((n) => <span key={n}>{n}</span>)}</span>
                </span>
                <Words text=". You can reach me on my " />
                <span className="flip w" id="flip" aria-live="polite">email</span>
                <Words text=" at " />
                <input className="blank w" id="f-contact" name="contact" placeholder="you@mail.com" aria-label="Your email or phone" autoComplete="email" />
                <Words text=". Here’s what I have in mind:" />
              </p>
              <textarea className="ta" id="f-msg" name="message" rows={1} aria-label="Describe your project" placeholder="tell me a little about it…" />
              <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: -9999 }} aria-hidden="true" />
              <p className="msg" id="msg" role="status" />
              <div className="sendrow" id="sendrow">
                <button className="btn send" id="send" type="button" aria-label="Send message">
                  <span className="fill" /><span className="shine" />
                  <span className="lab"><span>Send</span><span aria-hidden="true">Send</span></span>
                  <span className="arr" aria-hidden="true"><i>↗</i><i>↗</i></span>
                </button>
              </div>
            </div>
          </form>

          <div className="done" id="done">
            <h2 className="big" id="big" aria-label="Kush will reply to you soon.">
              {contact.reply.map(([w, it], i) => (
                <span key={i}>
                  <span className={'ew' + (it ? ' it' : '')}>{w}</span>
                  {i < contact.reply.length - 1 ? ' ' : null}
                </span>
              ))}
            </h2>
            <svg className="under" viewBox="0 0 520 30" preserveAspectRatio="none" aria-hidden="true">
              <path id="uline" d="M4 18 C 60 4, 110 28, 170 14 S 280 4, 340 16 S 450 26, 516 8" />
            </svg>
            <p className="sub" id="sub">Let’s build something worth reading.</p>
          </div>
        </div>
      </section>

      <footer className="footer" id="footer">
        <canvas id="creative" aria-hidden="true" />
        <a className="btn resume" id="resume" href={profile.resumeUrl} download={profile.resumeFileName}>
          <span className="fill" /><span className="shine" /><span className="bar" />
          <span className="lab"><span>Resume</span><span aria-hidden="true">Resume</span></span>
          <span className="arr" aria-hidden="true"><i>↓</i><i>↓</i></span>
        </a>
        <ul className="soc" id="soc">
          {socials.map((s) => (
            <li key={s.id}>
              <span className="nm">{s.label}</span>
              <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}><SocialIcon id={s.id} /></a>
            </li>
          ))}
        </ul>
        <p className="copy" id="copy">© {new Date().getFullYear()} {profile.logo} <b>Developer</b></p>
      </footer>

      <div id="trail" aria-hidden="true" />
    </div>
  )
}
