const ID = /^[A-Za-z0-9_-]{11}$/
const HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'www.youtube-nocookie.com']

export function parseVideoId(input) {
  const text = String(input || '').trim()
  if (!text) return null
  let url
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`)
  } catch {
    return null
  }
  const parts = url.pathname.split('/').filter(Boolean)
  let id = null
  if (url.hostname === 'youtu.be') id = parts[0]
  else if (HOSTS.includes(url.hostname)) {
    if (parts[0] === 'watch') id = url.searchParams.get('v')
    else if (['embed', 'shorts', 'live'].includes(parts[0])) id = parts[1]
  }
  return id && ID.test(id) ? id : null
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}

export const ERRORS = {
  2: 'That video ID is not valid.',
  5: 'This video cannot play in this browser.',
  100: 'This video was removed or is private.',
  101: 'The owner does not allow this video to play outside YouTube.',
  150: 'The owner does not allow this video to play outside YouTube.',
  153: 'YouTube could not identify this site (missing Referer). Serve the app over http(s).',
}

let apiPromise
export function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (apiPromise) return apiPromise
  apiPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const fail = () => {
      clearTimeout(timer)
      script.remove()
      apiPromise = undefined // allow a retry
      reject(new Error('api'))
    }
    const timer = setTimeout(fail, 15000)
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timer)
      resolve(window.YT)
    }
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = fail
    document.head.appendChild(script)
  })
  return apiPromise
}
