import { useEffect, useRef } from 'react'
import { usePlayer } from '../hooks/usePlayer.js'

const KEYS = [' ', 'k', 'j', 'l', 'm', 'f', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']

export default function Player({ request, locked }) {
  const mountRef = useRef(null)
  const [state, control] = usePlayer(mountRef, request)
  const controlRef = useRef(control)
  controlRef.current = control

  useEffect(() => {
    if (!locked) return
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      // Typing in the notes or URL box, or resizing, keeps its normal keys.
      if (e.target.closest?.('input, textarea, [role="separator"]')) return
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      if (!KEYS.includes(key)) return
      e.preventDefault()
      controlRef.current(key)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [locked])

  return (
    <section className={`player-column ${locked ? 'locked' : ''}`}>
      <div className="frame" ref={mountRef} />
      <p className="status" role="status">{state.error || (state.loading ? 'Loading…' : '')}</p>
      <h1 className="title">{state.title || (state.error || state.loading ? '' : 'Title unavailable')}</h1>
    </section>
  )
}
