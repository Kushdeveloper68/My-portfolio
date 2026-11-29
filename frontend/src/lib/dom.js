export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

/**
 * Collects everything an imperative engine sets up (listeners, rAF loops, GSAP
 * tickers, observers) so one dispose() call tears it all down again.
 */
export function createDisposer() {
  const fns = []
  return {
    on(target, type, handler, opts) {
      target.addEventListener(type, handler, opts)
      fns.push(() => target.removeEventListener(type, handler, opts))
    },
    add(fn) {
      fns.push(fn)
    },
    /** requestAnimationFrame loop that stops on dispose. fn receives the rAF timestamp. */
    loop(fn) {
      let id = 0
      let alive = true
      const tick = (t) => {
        if (!alive) return
        fn(t)
        if (alive) id = requestAnimationFrame(tick)
      }
      id = requestAnimationFrame(tick)
      fns.push(() => {
        alive = false
        cancelAnimationFrame(id)
      })
    },
    dispose() {
      while (fns.length) {
        try {
          fns.pop()()
        } catch (e) {
          console.warn(e)
        }
      }
    },
  }
}
