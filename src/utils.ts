export function secondsToMMSS(sec: number) {
  const mm = Math.floor(sec / 60).toString().padStart(2, '0')
  const ss = Math.floor(sec % 60).toString().padStart(2, '0')
  return `${mm}:${ss}`
}

export function nowSeconds() {
  return Math.floor(Date.now() / 1000)
}