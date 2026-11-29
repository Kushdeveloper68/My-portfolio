import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from './components/Navbar'
import SectionBoundary from './components/SectionBoundary'
import { initSmoothScroll } from './lib/smoothScroll'
import Hero from './sections/Hero/Hero'
import About from './sections/About/About'
import Skills from './sections/Skills/Skills'
import Services from './sections/Services/Services'
import Projects from './sections/Projects/Projects'
import Journey from './sections/Journey/Journey'
import Contact from './sections/Contact/Contact'
import InkStatement from './interludes/InkStatement/InkStatement'
import InkMarquee from './interludes/InkMarquee/InkMarquee'
import StampSlam from './interludes/StampSlam/StampSlam'
import GitLog from './interludes/GitLog/GitLog'
import Rewind from './interludes/Rewind/Rewind'
import Meet from './interludes/Meet/Meet'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  /* pinned sections (Journey, Contact) measure the page: re-measure once fonts and images have settled */
  useEffect(() => initSmoothScroll(), [])

  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  /* Each section sits in its own SectionBoundary: if one section's WebGL/canvas fails on an old GPU,
     only that section is skipped and the rest of the page keeps rendering. */
  return (
    <>
      <Navbar />
      <SectionBoundary name="hero"><Hero /></SectionBoundary>
      <SectionBoundary name="ink-statement"><InkStatement /></SectionBoundary>
      <SectionBoundary name="about"><About /></SectionBoundary>
      <SectionBoundary name="ink-marquee"><InkMarquee /></SectionBoundary>
      <SectionBoundary name="services"><Services /></SectionBoundary>
      <SectionBoundary name="stamp-slam"><StampSlam /></SectionBoundary>
      <SectionBoundary name="skills"><Skills /></SectionBoundary>
      <SectionBoundary name="git-log"><GitLog /></SectionBoundary>
      <SectionBoundary name="projects"><Projects /></SectionBoundary>
      <SectionBoundary name="rewind"><Rewind /></SectionBoundary>
      <SectionBoundary name="journey"><Journey /></SectionBoundary>
      <SectionBoundary name="meet"><Meet /></SectionBoundary>
      <SectionBoundary name="contact"><Contact /></SectionBoundary>
    </>
  )
}
