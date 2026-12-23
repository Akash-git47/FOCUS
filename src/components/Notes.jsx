import { useEffect, useState } from 'react'
import { noteKey, read, write } from '../lib/storage.js'

// Parent sets key={videoId}, so one video's text can never be saved under another.
export default function Notes({ videoId }) {
  const key = noteKey(videoId)
  const [text, setText] = useState(() => read(key))
  const [failed, setFailed] = useState(false)

  const update = (value) => {
    setText(value)
    setFailed(!write(key, value))
  }

  // Keep a second tab on the same video from overwriting newer text.
  useEffect(() => {
    const onStorage = (e) => { if (e.key === key) setText(e.newValue || '') }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key])

  return (
    <aside className="notes surface">
      <header>
        <h2>Notes</h2>
        <span className={failed ? 'error' : 'saved'} role="status">
          {failed ? 'Not saved: storage is full or blocked' : text ? 'Saved' : ''}
        </span>
        <button disabled={!text} onClick={() => window.confirm('Delete the notes for this video?') && update('')}>
          Delete
        </button>
      </header>
      <textarea aria-label="Notes" placeholder="Write what you learn…" value={text} onChange={(e) => update(e.target.value)} />
    </aside>
  )
}
