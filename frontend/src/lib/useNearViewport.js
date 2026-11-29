import { useEffect, useState } from 'react'

/**
 * true while the element is on screen (or within `rootMargin` of it).
 * Heavy canvas/WebGL engines start only when their section is near and are torn
 * down again when it is far, so a page with seven GPU-driven sections never runs
 * out of WebGL contexts and only the visible section spends GPU time.
 */
export default function useNearViewport(ref, rootMargin = '20% 0px') {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const io = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, rootMargin])
  return near
}
