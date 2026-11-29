import gsap from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { getLenis } from './smoothScroll'

gsap.registerPlugin(ScrollToPlugin)

/* Anchor jump that always lands: a timed GSAP scroll (the browser's own smooth scroll gives up on very long distances
   and stops when the page is busy). Stops if the visitor scrolls themselves. */
export default function scrollToHash(e, hash) {
  const el = document.querySelector(hash)
  if (!el) return
  if (e) e.preventDefault()
  const y = Math.round(el.getBoundingClientRect().top + window.scrollY)
  const lenis = getLenis()
  const dist = Math.abs(y - window.scrollY)
  if (lenis) lenis.scrollTo(y, { duration: Math.min(2.6, 0.7 + dist / 9000), easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) })
  else if (matchMedia('(prefers-reduced-motion: reduce)').matches) window.scrollTo(0, y)
  else {
    gsap.to(window, { duration: Math.min(2.6, 0.7 + dist / 9000), scrollTo: { y, autoKill: true }, ease: 'power3.inOut', overwrite: true })
  }
  history.replaceState(null, '', hash)
}
