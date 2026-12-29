// Gold 3D objects behind the game, chosen by the question. Decoration only.
const scene = (() => {
  // Shapes on a 100x100 grid. Inner subpaths cut holes (even-odd fill).
  const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`
  const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`
  const ART = {
    rings: circle(36, 50, 30) + circle(36, 50, 21) + circle(68, 50, 30) + circle(68, 50, 21),
    cup: 'M18 38H70V66Q70 86 44 86Q18 86 18 66ZM70 44Q92 44 90 58Q88 72 68 72V64Q82 64 82 57Q82 51 70 52ZM28 30q-7-8 0-18h7q-7 10 0 18ZM48 30q-7-8 0-18h7q-7 10 0 18Z',
    milk: 'M30 34L40 18V8H64V18L74 34V92H30Z' + box(38, 50, 28, 22),
    samosa: 'M50 12Q56 12 60 20L90 76Q94 86 82 88Q50 94 18 88Q6 86 10 76L40 20Q44 12 50 12Z' + circle(42, 62, 4) + circle(60, 70, 4) + circle(52, 46, 4),
    pen: 'M66 10L90 34L40 84L16 90L22 66ZM28 68L24 82L38 78Z',
    clock: circle(50, 52, 40) + circle(50, 52, 31) + 'M46 30h8v19l15 9-4 7-19-11Z',
    laptop: box(18, 20, 64, 46) + box(25, 27, 50, 32) + 'M8 70H92L86 82H14Z',
    calendar: 'M14 20H86V88H14Z' + box(22, 40, 56, 40) + box(28, 10, 8, 16) + box(64, 10, 8, 16) + box(30, 48, 12, 10) + box(58, 62, 12, 10),
    wifi: 'M6 38Q50 0 94 38L85 49Q50 19 15 49ZM22 57Q50 33 78 57L69 68Q50 52 31 68Z' + circle(50, 79, 10),
    mic: 'M38 20a12 12 0 0 1 24 0v28a12 12 0 0 1-24 0ZM24 44h8q0 20 18 20t18-20h8q0 25-22 28v12h14v8H32v-8h14V72Q24 69 24 44Z',
    fish: 'M6 50Q34 14 70 42L94 22V78L70 58Q34 86 6 50Z' + circle(26, 46, 5),
    bag: 'M14 34H86V86H14ZM34 34V20H66V34H58V28H42V34Z' + box(14, 52, 72, 6),
    door: box(24, 8, 52, 86) + box(32, 16, 36, 70) + circle(60, 52, 5),
    umbrella: 'M8 50Q14 12 50 10Q86 12 92 50Q82 42 71 50Q60 42 50 50Q40 42 29 50Q18 42 8 50ZM46 54H54V82Q54 94 42 92Q34 90 34 80H42Q42 85 46 83Z',
    palm: 'M46 40Q56 66 46 92H60Q68 64 54 40ZM50 36Q30 14 8 32Q30 28 46 42ZM50 36Q70 14 92 32Q70 28 54 42ZM48 36Q34 6 16 12Q38 18 46 40ZM52 36Q66 6 84 12Q62 18 54 40Z',
    phone: 'M28 6H72V94H28Z' + box(34, 18, 32, 58) + circle(50, 85, 4),
    case: 'M8 32H92V84H8ZM34 32V18H66V32H58V26H42V32Z' + box(44, 50, 12, 12),
    pizza: 'M10 24Q50 4 90 24L50 94Z' + circle(38, 36, 7) + circle(63, 36, 7) + circle(50, 60, 7),
    bell: 'M44 14a6 6 0 0 1 12 0Q76 20 76 46Q76 66 88 74V80H12V74Q24 66 24 46Q24 20 44 14ZM40 84H60Q58 94 50 94T40 84Z',
    board: box(8, 14, 84, 56) + box(16, 22, 68, 40) + 'M26 70h8L26 92h-8ZM66 70h8l8 22h-8Z',
    bowl: 'M8 48H92Q90 82 62 86V92H38V86Q10 82 8 48ZM20 42Q28 18 50 22Q74 16 80 42Z',
    headset: 'M14 60Q8 12 50 12T86 60V78Q86 90 70 90H52V82H70Q76 82 76 78H68V50H77Q74 22 50 22T23 50H32V78H14Z',
    dumbbell: box(6, 36, 10, 28) + box(18, 26, 14, 48) + box(32, 44, 36, 12) + box(68, 26, 14, 48) + box(84, 36, 10, 28),
    key: circle(30, 50, 24) + circle(30, 50, 10) + 'M52 44H94V56H88V72H78V56H72V66H64V56H52Z',
    cloud: 'M24 62Q6 62 8 46Q10 34 24 34Q28 12 50 14Q68 14 72 32Q92 30 92 48Q92 62 76 62ZM28 70h8l-8 20h-8ZM48 70h8l-8 20h-8ZM68 70h8l-8 20h-8Z',
    bubble: 'M8 16H92V70H48L24 90V70H8Z' + circle(30, 43, 6) + circle(50, 43, 6) + circle(70, 43, 6),
    mail: box(8, 22, 84, 58) + 'M16 30L50 56L84 30V40L50 66L16 40Z',
    ticket: 'M6 28H94V42Q84 42 84 50T94 58V72H6V58Q16 58 16 50T6 42Z' + 'M50 36l4 10h10l-8 7 3 11-9-6-9 6 3-11-8-7h10Z',
    bolt: 'M56 4L18 56H44L38 96L82 40H54L68 4Z',
    icecream: 'M26 44Q14 24 34 20Q38 4 54 8Q70 10 68 22Q86 26 74 44ZM28 48H72L50 96Z',
    trophy: 'M28 10H72V22H90Q90 46 68 48Q62 58 55 60V74H68V90H32V74H45V60Q38 58 32 48Q10 46 10 22H28ZM18 30Q20 38 29 40L28 30ZM82 30H72L71 40Q80 38 82 30Z',
    glass: 'M22 28H78L70 92H30ZM30 40L34 60H66L70 40ZM54 28L66 6L74 10L62 28Z',
    moon: 'M62 8Q30 16 30 50T62 92Q20 94 10 60Q6 16 62 8ZM66 26h22v7L76 47h12v8H64v-7l12-14H66Z',
    diya: 'M8 58H92Q82 86 50 86T8 58ZM50 8Q70 34 50 50Q30 34 50 8Z',
  }
  const FOR = {
    'Something to drink at 4 pm': 'cup', 'Something missing from the office fridge': 'milk',
    'A snack for a long meeting': 'samosa', 'Something you lose at work': 'pen',
    'A reason for being late': 'clock', 'Something on every desk': 'laptop',
    'The worst day of the week': 'calendar', 'Something that always stops working': 'wifi',
    'A word heard in every meeting': 'bubble', 'Something you do on mute': 'mic',
    'A food that smells up the office': 'fish', 'Something in your bag': 'bag',
    'Best thing about Friday': 'ticket', 'An excuse to leave early': 'door',
    'Something people borrow and never return': 'umbrella', 'A team outing destination': 'palm',
    'Something you check too often': 'phone', "The boss's favourite word": 'case',
    'A pizza topping': 'pizza', 'Something you need on Monday morning': 'cup',
    'A sound that annoys everyone': 'bell', 'Something in a meeting room': 'board',
    'A lunch everyone likes': 'bowl', 'Something you say on a bad call': 'headset',
    'Something you eat at your desk': 'bowl', 'A festival the office celebrates best': 'diya',
    'Something that runs out first': 'milk', 'The first thing you open at work': 'mail',
    'A reason to skip the gym': 'dumbbell', 'Something you forget at home': 'key',
    'A monsoon snack': 'cloud', 'Something that makes a meeting longer': 'clock',
    'A common email phrase': 'mail', 'Something on the office wall': 'board',
    'A weekend plan': 'ticket', 'Something you charge every day': 'bolt',
    'An ice cream flavour': 'icecream', 'A sport for the office tournament': 'trophy',
    'Something cold you want in May': 'glass', 'What you do after lunch': 'moon',
  }
  const LAYERS = 14
  const object = d => `<div class="obj"><div class="spin">${Array.from({ length: LAYERS }, (_, i) =>
    `<svg viewBox="0 0 100 100" style="transform:translateZ(${(i - LAYERS / 2) * 1.6}px)"><path fill-rule="evenodd" fill="${i == LAYERS - 1 ? 'url(#gold)' : i ? '#b98b12' : '#d8b14a'}" d="${d}"/></svg>`
  ).join('')}</div></div>`
  const root = document.getElementById('scene')
  let shown
  return prompt => {
    const name = FOR[prompt] || 'rings'
    if (name == shown) return  // keep the motion smooth between redraws
    shown = name
    root.innerHTML = object(ART[name]).repeat(3)
  }
})()
scene()
