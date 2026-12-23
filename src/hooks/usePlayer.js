import { useEffect, useRef, useState } from 'react'
import { ERRORS, loadYouTubeApi } from '../lib/youtube.js'

const EMPTY = { loading: true, title: '', error: '' }

// request = { id, autoplay, seq }
export function usePlayer(mountRef, request) {
  const playerRef = useRef(null)
  const requestRef = useRef(request)
  const [state, setState] = useState(EMPTY)
  const [attempt, setAttempt] = useState(0)
  requestRef.current = request

  // One player per mount. Rebuilt only for a retry.
  useEffect(() => {
    let dead = false
    let player
    let poll
    const host = document.createElement('div')
    mountRef.current.appendChild(host)
    setState(EMPTY)
    const patch = (p) => { if (!dead) setState((s) => ({ ...s, ...p })) }

    const syncTitle = () => {
      const data = player.getVideoData?.() || {}
      // Ignore the previous video's data while a new one is loading.
      if (data.video_id === requestRef.current.id && data.title) patch({ title: data.title })
    }

    loadYouTubeApi().then((YT) => {
      if (dead) return
      player = new YT.Player(host, {
        width: '100%',
        height: '100%',
        // YouTube's own controls, including its fullscreen button (bottom right).
        playerVars: {
          controls: 1, fs: 1, rel: 0, iv_load_policy: 3, playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            if (dead) return
            playerRef.current = player
            const { id, autoplay } = requestRef.current
            if (autoplay) player.loadVideoById(id)
            else player.cueVideoById(id)
            poll = setInterval(syncTitle, 250)
          },
          onStateChange: ({ data }) => {
            if (dead) return
            // Cue again at the end so YouTube's end-screen suggestions never stay up.
            if (data === YT.PlayerState.ENDED) player.cueVideoById(requestRef.current.id)
            patch({
              loading: data === YT.PlayerState.BUFFERING || data === YT.PlayerState.UNSTARTED,
              ...(data === YT.PlayerState.PLAYING ? { error: '' } : {}),
            })
          },
          onError: ({ data }) => patch({ error: ERRORS[data] || 'This video could not be played.', loading: false }),
        },
      })
    }).catch(() => patch({ error: 'Could not reach YouTube. Check your connection or ad blocker.', loading: false }))

    return () => {
      dead = true
      clearInterval(poll)
      playerRef.current = null
      player?.destroy()
      mountRef.current?.replaceChildren()
    }
  }, [mountRef, attempt])

  // Switching video reuses the player.
  const lastSeq = useRef(request.seq)
  useEffect(() => {
    if (lastSeq.current === request.seq) return
    lastSeq.current = request.seq
    const player = playerRef.current
    if (!player) {
      setAttempt((n) => n + 1) // API failed or still loading: start again
      return
    }
    setState(EMPTY)
    if (request.autoplay) player.loadVideoById(request.id)
    else player.cueVideoById(request.id)
  }, [request])

  // Keyboard control of the video, used while it is locked.
  const control = (key) => {
    const p = playerRef.current
    if (!p) return
    const seek = (d) => p.seekTo(Math.max(0, p.getCurrentTime() + d), true)
    const volume = (d) => { p.unMute(); p.setVolume(Math.min(100, Math.max(0, p.getVolume() + d))) }
    if (key === ' ' || key === 'k') p.getPlayerState() === 1 ? p.pauseVideo() : p.playVideo()
    else if (key === 'ArrowLeft') seek(-5)
    else if (key === 'ArrowRight') seek(5)
    else if (key === 'j') seek(-10)
    else if (key === 'l') seek(10)
    else if (key === 'ArrowUp') volume(5)
    else if (key === 'ArrowDown') volume(-5)
    else if (key === 'm') p.isMuted() ? p.unMute() : p.mute()
    else if (key === 'f') p.getIframe().requestFullscreen?.()
  }

  return [state, control]
}
