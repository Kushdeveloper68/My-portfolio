import { navLinks, profile } from '../data/portfolio'
import scrollToHash from '../lib/scrollToHash'
import './navbar.css'

/* Fixed header. Drawn with mix-blend-mode:difference, so it reads on paper and flips on the dark ink / contact screen. */
export default function Navbar() {
  return (
    <>
      <a className="skip" href="#work" onClick={(e) => scrollToHash(e, '#work')}>Skip to content</a>
      <header className="nav" data-enter>
        <a
          className="logo"
          href="#hero"
          onClick={(e) => {
            e.preventDefault()
            scrollToHash(null, '#hero')
          }}
        >
          {profile.logo}
        </a>
        <nav aria-label="Main">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} onClick={(e) => scrollToHash(e, l.href)}>{l.label}</a>
          ))}
        </nav>
      </header>
    </>
  )
}
