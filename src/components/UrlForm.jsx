import { useState } from 'react'
import { parseVideoId } from '../lib/youtube.js'

export default function UrlForm({ onSubmit }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const id = parseVideoId(value)
    if (!id) return setError('Paste a full YouTube video link.')
    setError('')
    setValue('')
    onSubmit(id)
  }

  return (
    <form className="url-form" onSubmit={submit} noValidate>
      <input
        type="text" inputMode="url" value={value} aria-label="YouTube video URL"
        aria-invalid={!!error} placeholder="Paste a YouTube link"
        onChange={(e) => { setValue(e.target.value); setError('') }}
      />
      <button type="submit" className="primary">Load</button>
      {error && <p role="alert" className="error">{error}</p>}
    </form>
  )
}
