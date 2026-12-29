// Sounds are made in the browser (no audio files), plus gold confetti.
const sfx = (() => {
  let ctx, muted = false
  try { muted = localStorage.getItem('mute') === '1' } catch {}
  // Phones only allow sound after a tap, so the first tap anywhere wakes the audio.
  let unlocked = false
  const wake = () => {
    const A = window.AudioContext || window.webkitAudioContext
    if (!A) return
    ctx ||= new A()
    if (ctx.state === 'running') return
    ctx.resume().then(() => {
      if (unlocked) return
      unlocked = true
      label()
      tone(880, 0, 0.12, 0.1, 'triangle')  // confirms sound is on
    }).catch(() => {})
  }
  for (const type of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(type, wake, { passive: true })
  const tone = (freq, at, length, volume, type = 'sine', end = freq) => {
    if (muted || !ctx || ctx.state !== 'running') return
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, t)
    o.frequency.exponentialRampToValueAtTime(end, t + length)
    g.gain.setValueAtTime(volume, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + length)
    o.connect(g).connect(ctx.destination)
    o.start(t)
    o.stop(t + length)
  }
  // Every button press gives a soft click, so the first screens are not silent.
  addEventListener('click', e => { if (e.target.closest?.('button')) tone(880, 0, 0.04, 0.08, 'triangle') })
  const button = document.getElementById('mute')
  const label = () => {
    button.textContent = muted ? 'Sound off' : unlocked ? 'Sound on' : 'Tap for sound'
    button.setAttribute('aria-pressed', String(!muted))
  }
  button.onclick = () => {
    muted = !muted
    try { localStorage.setItem('mute', muted ? '1' : '0') } catch {}
    label()
  }
  label()
  return {
    tick(left) {
      const urgent = left <= 5
      tone(urgent ? 1500 : 1000, 0, 0.05, urgent ? 0.22 : 0.1, 'square')
      if (urgent) tone(1100, 0.5, 0.05, 0.14, 'square')
    },
    heartbeat() {
      for (let i = 0; i < 3; i++) {
        // lub-dub; the second harmonic keeps it audible on phone speakers
        for (const [at, volume] of [[0, 0.8], [0.2, 0.55]]) {
          tone(110, i * 0.7 + at, 0.18, volume, 'sine', 50)
          tone(220, i * 0.7 + at, 0.1, volume / 3, 'triangle', 100)
        }
      }
    },
    start() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.2, 0.14, 'triangle')) },
    blip() { tone(660, 0, 0.05, 0.08, 'triangle') },
    drum(seconds) { for (let t = 0; t < seconds; t += 0.075) tone(150 + Math.random() * 80, t, 0.06, 0.1, 'square') },
    win(delay = 0) { [523, 659, 784, 1047].forEach((f, i) => tone(f, delay + i * 0.11, 0.35, 0.18, 'triangle')) },
    confetti(n = 60) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const layer = document.createElement('div')
      layer.className = 'confetti'
      layer.innerHTML = Array.from({ length: n }, () =>
        `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.6}s;animation-duration:${1.6 + Math.random() * 1.4}s;background:${['#d4a017', '#f3d37a', '#a87900'][Math.random() * 3 | 0]}"></i>`).join('')
      document.body.append(layer)
      setTimeout(() => layer.remove(), 4000)
    },
  }
})()
