// Screen switching only. Game logic lives in app.js and on the server.
(() => {
  const screens = [...document.querySelectorAll('.screen')]
  const show = id => {
    if (!document.getElementById(id).hidden) return
    screens.forEach(s => s.hidden = s.id !== id)
    scrollTo(0, 0)
  }
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
    show(b.dataset.go)
    document.querySelector(`#${b.dataset.go} h2`)?.focus()
  })
  // When the game draws a state (including after a refresh), skip the intro.
  new MutationObserver(() => {
    show('play')
    document.getElementById('back').hidden = true
  }).observe(document.getElementById('app'), { childList: true })
  // A join or reconnect message must be visible.
  const err = document.getElementById('err')
  new MutationObserver(() => err.textContent && show('play')).observe(err, { childList: true })
})()
