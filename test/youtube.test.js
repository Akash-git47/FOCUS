import test from 'node:test'
import assert from 'node:assert/strict'
import { parseVideoId, formatTime } from '../src/lib/youtube.js'

test('accepts common link shapes', () => {
  for (const u of [
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s&list=abc',
    'youtu.be/dQw4w9WgXcQ?si=x',
    'https://m.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com/shorts/dQw4w9WgXcQ',
    'https://www.youtube.com/live/dQw4w9WgXcQ',
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
  ]) assert.equal(parseVideoId(u), 'dQw4w9WgXcQ', u)
})

test('rejects everything else', () => {
  for (const u of ['', 'hello', 'https://vimeo.com/1', 'https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ',
    'https://youtube.com/watch?v=short', 'https://youtube.com/@channel'])
    assert.equal(parseVideoId(u), null, u)
})

test('formats time', () => {
  assert.equal(formatTime(5), '0:05')
  assert.equal(formatTime(3725), '1:02:05')
  assert.equal(formatTime(NaN), '0:00')
})
