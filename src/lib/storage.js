export const noteKey = (id) => `focus:notes:${id}`
export const LAST_VIDEO = 'focus:last-video'

export function read(key) {
  try { return localStorage.getItem(key) || '' } catch { return '' }
}

export function write(key, value) {
  try {
    if (value) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}
