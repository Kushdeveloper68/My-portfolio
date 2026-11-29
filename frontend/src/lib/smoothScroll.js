import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let lenis = null
export const getLenis = () => lenis

/* Inertial wheel scrolling (touch screens and reduced-motion users keep native scrolling).
   Lenis drives the real window scroll, so every section (sticky, pinned, getBoundingClientRect based) keeps working. */
export function initSmoothScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (t) => lenis.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  /* stay still while the hero loader is covering the page */
  const html = document.documentElement
  const sync = () => (html.classList.contains('loading') ? lenis.stop() : lenis.start())
  sync()
  const mo = new MutationObserver(sync)
  mo.observe(html, { attributes: true, attributeFilter: ['class'] })

  return () => {
    mo.disconnect()
    gsap.ticker.remove(tick)
    lenis.destroy()
    lenis = null
  }
}
