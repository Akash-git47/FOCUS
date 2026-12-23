import { useState } from 'react'
import UrlForm from './components/UrlForm.jsx'
import Player from './components/Player.jsx'
import Notes from './components/Notes.jsx'
import { LAST_VIDEO, read, write } from './lib/storage.js'
import { parseVideoId } from './lib/youtube.js'
import './layout.css'

const clamp = (n) => Math.min(75, Math.max(30, n)) // video width, in %

function restore() {
  const id = read(LAST_VIDEO)
  return id && parseVideoId(`youtu.be/${id}`) ? { id, autoplay: false, seq: 0 } : null
}

export default function App() {
  const [request, setRequest] = useState(restore)
  const [below, setBelow] = useState(() => read('focus:below') === '1')
  const [width, setWidth] = useState(() => clamp(Number(read('focus:width')) || 58))
  const [dragging, setDragging] = useState(false)
  const [locked, setLocked] = useState(false)

  const load = (id) => {
    write(LAST_VIDEO, id)
    setRequest((r) => ({ id, autoplay: true, seq: (r?.seq || 0) + 1 }))
  }

  const toggle = () => {
    write('focus:below', below ? '' : '1')
    setBelow(!below)
  }

  const resize = (value) => {
    const next = clamp(value)
    setWidth(next)
    write('focus:width', String(next))
  }

  const drag = (e) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const box = e.currentTarget.parentElement.getBoundingClientRect()
    resize(((e.clientX - box.left) / box.width) * 100)
  }

  return (
    <div className="app">
      <header className="top">
        <span className="brand">FOCUS</span>
        <UrlForm onSubmit={load} />
        {request && (
          <button
            className={`lock-toggle ${locked ? 'primary' : ''}`} aria-pressed={locked}
            // blur so that Space goes to the video, not back to this button
            onClick={(e) => { e.currentTarget.blur(); setLocked(!locked) }}
          >
            {locked ? 'Unlock video' : 'Lock video'}
          </button>
        )}
        {request && (
          <button className="layout-toggle" onClick={toggle}>
            {below ? 'Notes beside video' : 'Notes under video'}
          </button>
        )}
      </header>
      {request ? (
        <main
          className={`workspace ${below ? 'below' : 'split'} ${dragging ? 'dragging' : ''}`}
          style={{ '--video': `${width}fr`, '--notes': `${100 - width}fr` }}
        >
          <Player request={request} locked={locked} />
          <div
            className="divider" role="separator" aria-orientation="vertical" tabIndex={0}
            aria-label="Resize video and notes" aria-valuemin={30} aria-valuemax={75} aria-valuenow={Math.round(width)}
            onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); setDragging(true) }}
            onPointerMove={drag}
            onLostPointerCapture={() => setDragging(false)}
            onDoubleClick={() => resize(58)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') resize(width - 2)
              if (e.key === 'ArrowRight') resize(width + 2)
            }}
          />
          <Notes key={request.id} videoId={request.id} />
        </main>
      ) : (
        <main className="empty">
          <h1>One video. One workspace.</h1>
          <p>Paste a link above to start.</p>
        </main>
      )}
    </div>
  )
}
