import { rooms, gestures, keepsakes, conversations, reply } from './story.js'
import { syncSound, effect, speak, stopSpeaking } from './sound.js'

const $ = selector => document.querySelector(selector)
const icon = name => `<svg aria-hidden="true"><use href="assets/icons.svg#${name}"></use></svg>`
const button = action => $(`[data-action="${action}"]`)
const stage = $('#stage')
const panel = $('#panel')
const storageKey = 'da-khuc-1'
const defaults = () => ({
  room: 'bed', first: false, lamp: true, closed: false, pose: '', wine: false,
  sound: true, music: true, volume: 60, hints: true, minutes: 1350,
  memories: [], line: rooms.bed.line, ending: false
})
let state = defaults()
try {
  const saved = JSON.parse(localStorage.getItem(storageKey))
  if (saved && Object.hasOwn(rooms, saved.room) && Array.isArray(saved.memories)) Object.assign(state, saved)
} catch { /* The session also works without storage. */ }

let chats = [], turn = 0, toastTimer, pan, drag, walking = false
let currentShot = 'bed'
let requestId = 0
const room = () => rooms[state.room]
const hearts = () => 3 + Math.min(2, Math.floor(state.memories.length / 3))
const path = file => 'assets/scenes/' + file + '.webp'
const time = () => [Math.floor(state.minutes / 60) % 24, state.minutes % 60].map(n => String(n).padStart(2, '0')).join(':')
const titleButton = (el, key, text) => {
  el.innerHTML = icon(key)
  el.title = text
  el.setAttribute('aria-label', text)
}

function toast(message) {
  const el = $('#toast')
  clearTimeout(toastTimer)
  el.textContent = message
  el.hidden = false
  toastTimer = setTimeout(() => { el.hidden = true }, 2700)
}

function shot() {
  const { room, pose, first, lamp, closed } = state
  const suffix = first ? '-pov' : ''
  if (pose === 'toast' || pose === 'rose') return pose
  if (pose === 'dance') return first ? 'window-pov' : 'dance'
  if (pose === 'shower') return pose + suffix
  if (pose in gestures && room !== 'bath') return pose + suffix
  if (room === 'bed') {
    if (closed) return first ? 'closed-pov' : lamp ? 'closed' : 'night'
    if (!lamp && !first) return 'dim'
  }
  return room + suffix
}

// Project the scene coordinates through object-fit: cover, including mobile panning.
function positionSpots() {
  const w = stage.clientWidth, h = stage.clientHeight
  const img = $('#scene')
  const ratio = img.naturalWidth / img.naturalHeight || 16 / 9
  const width = Math.max(w, h * ratio), height = Math.max(h, w / ratio)
  const focus = pan ?? (state.first ? .52 : { bed: .58, window: .68, sofa: .55, bath: .57, hall: .60 }[state.room])
  stage.style.setProperty('--focus', focus * 100 + '%')
  for (const spot of $('#spots').children) {
    const x = (w - width) * focus + width * Number(spot.dataset.x) / 100
    const y = (h - height) * .32 + height * Number(spot.dataset.y) / 100
    spot.hidden = x < 20 || x > w - 20 || y < 40 || y > h - 20
    spot.style.left = x + 'px'
    spot.style.top = y + 'px'
  }
}

async function setScene() {
  const next = shot()
  const id = ++requestId
  const closeup = state.pose in gestures && state.room !== 'bed'
  stage.classList.toggle('closeup', closeup)
  stage.classList.toggle('dim', state.room === 'bed' && !state.lamp && !['night', 'dim', 'toast'].includes(next))
  if (next !== currentShot) {
    const image = new Image()
    image.src = path(next)
    image.draggable = false
    try { await image.decode() }
    catch { if (id === requestId) toast('Không tải được ảnh. Hãy kiểm tra kết nối.'); return }
    if (id !== requestId) return
    const previous = $('#scene')
    previous.removeAttribute('id')
    previous.setAttribute('aria-hidden', 'true')
    image.id = 'scene'
    stage.prepend(image)
    previous.classList.add('leaving')
    previous.addEventListener('animationend', () => previous.remove(), { once: true })
    currentShot = next
    pan = undefined
  }
  $('#scene').alt = `${room().name} · ${state.first ? 'Góc nhìn của Minh' : 'Linh và Minh'}${state.pose ? ' · ' + (gestures[state.pose]?.[0] || actions()[state.pose]?.[1] || 'Khoảnh khắc riêng') : ''}`
  const items = actions()
  $('#spots').innerHTML = !state.hints || state.pose ? '' : room().spots.map(([id, x, y, xp, yp]) =>
    `<button class="spot" data-action="${id}" data-x="${state.first ? xp : x}" data-y="${state.first ? yp : y}">
      <span class="hint">${items[id][1]}</span>
    </button>`
  ).join('')
  positionSpots()
}

function render() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)) } catch { /* Session only */ }
  $('#location').textContent = room().name
  $('#clock').textContent = time()
  $('#speech').textContent = state.line
  $('#pov').textContent = state.first ? 1 : 3
  const meter = $('#hearts')
  meter.title = `Kỷ niệm · ${hearts()}/5 trái tim`
  meter.setAttribute('aria-label', meter.title)
  meter.innerHTML = Array.from({length:5}, (_, i) => icon('heart').replace('<svg', i < hearts() ? '<svg class="filled"' : '<svg')).join('')
  titleButton(button('sound'), state.sound ? 'volume-2' : 'volume-x', state.sound ? 'Tắt âm thanh' : 'Bật âm thanh')
  for (const btn of document.querySelectorAll('nav button')) {
    btn.classList.toggle('selected', btn.dataset.action === state.pose)
  }
  const back = $('#back')
  back.hidden = !state.pose
  back.innerHTML = icon('chevron-left') + (state.pose === 'shower' ? 'Tắt vòi sen' : 'Trở lại')
  $('#glass').hidden = !state.wine
  syncSound(state)
  setScene()
}

function play(line, minutes = 1, memory = '') {
  closeMenu()
  stopSpeaking()
  state.line = line
  state.minutes = (state.minutes + minutes) % 1440
  if (memory && !state.memories.includes(memory)) {
    state.memories.push(memory)
    toast(state.memories.length === 6 ? 'Đã mở khóa Đêm riêng tư' : 'Kỷ niệm mới · ' + keepsakes[memory][0])
  }
  render()
}

function move(destination) {
  if (destination === 'bath' && state.room !== 'bath') {
    return showMenu('door', 'Cửa phòng tắm', `
      <p class="note">Linh nắm tay anh bên cánh cửa kính. “Mình vào thay áo choàng nhé?”</p>
      ${choice('door', 'door-open', 'Mở cửa và bước vào')}
      ${choice('go-hall', 'flower-2', 'Ở lại hành lang')}`)
  }
  state.room = destination
  state.pose = ''
  if (destination === 'window') state.closed = false
  play(room().line, 2)
}

function gesture(id) {
  if (state.pose === id) return act('back')
  state.pose = id
  const [, initial, again] = gestures[id]
  const line = state.memories.includes(id) ? again : initial
  play(line, 2, id)
  effect(id)
}

function actions() {
  return {
    lamp: ['lamp', state.lamp ? 'Tắt đèn ngủ' : 'Bật đèn ngủ'],
    curtain: ['blinds', state.closed ? 'Mở rèm' : 'Kéo rèm'],
    wine: ['wine', state.wine ? 'Đặt ly xuống' : 'Cầm ly champagne'],
    toast: ['wine', 'Nâng ly cùng Linh'],
    music: ['music-2', state.music && state.sound ? 'Tắt nhạc' : 'Bật nhạc'],
    rose: ['flower-2', 'Tặng hoa hồng'],
    private: [hearts() === 5 ? 'moon-star' : 'lock', 'Đêm riêng tư · ' + hearts() + '/5'],
    view: ['sparkles', 'Ngắm Sài Gòn'],
    dance: ['disc-3', 'Mời Linh khiêu vũ'],
    fruit: ['heart', 'Chia nhau dâu tây'],
    door: ['door-open', 'Mở cửa phòng tắm'],
    mirror: ['camera', 'Soi gương cùng nhau'],
    towel: ['hand', 'Lấy khăn cho Linh'],
    shower: ['shower-head', state.pose === 'shower' ? 'Tắt vòi sen' : 'Tắm cùng nhau'],
    exit: ['door-open', 'Ra hành lang']
  }
}

function interact(id) {
  switch (id) {
    case 'lamp':
      state.pose = ''
      state.lamp = !state.lamp
      return play(state.lamp ? 'Ánh đèn này làm em nhớ tới căn gác nhỏ ở Đà Lạt.' : 'Tối hơn một chút, em lại nghe tiếng anh rõ hơn.')
    case 'curtain':
      state.pose = ''
      state.closed = !state.closed
      return play(state.closed ? 'Giờ thì cả thành phố ở lại sau tấm rèm rồi.' : 'Để em nhìn những ánh đèn ngoài kia thêm một chút nhé.')
    case 'music':
      state.music = !(state.music && state.sound)
      if (state.music) enableSound()
      return play(state.music ? 'Đúng bài này rồi. Nhịp chậm thế này, anh có muốn nhảy không?' : 'Yên tĩnh quá. Hình như em nghe được cả tiếng xe dưới phố.')
    case 'wine':
      state.wine = !state.wine
      if (state.pose === 'toast') state.pose = ''
      if (state.wine) effect('wine')
      return play(state.wine ? 'Anh định chúc điều gì? Mình cùng nâng ly nhé.' : 'Để ly lại đây đi anh. Em muốn nắm tay anh.')
    case 'toast':
      state.pose = 'toast'
      state.wine = false
      effect('wine')
      return play('Chúc cho những lần hẹn sau, mình vẫn hồi hộp như tối nay.', 3)
    case 'fruit':
      state.pose = ''
      return play('Quả này ngọt lắm, anh thử nửa còn lại đi.', 2)
    case 'rose':
      state.room = 'bed'
      state.pose = 'rose'
      return play('Một bông hồng trên gối… Anh vẫn nhớ lần đầu mình gặp nhau!', 3, id)
    case 'view':
      state.pose = ''
      return play('Thấy cái đốm sáng trôi trên sông không? Hôm nào mình đi tàu nhé.', 4, id)
    case 'dance':
      state.room = 'window'
      state.pose = 'dance'
      state.closed = false
      state.music = true
      return play('Đặt tay lên eo em này. Một, hai, ba… lần này anh dẫn nhé.', 5, id)
    case 'door':
      state.pose = ''
      state.wine = false
      state.room = 'bath'
      effect('door')
      return play(room().line, 3)
    case 'exit': return move('hall')
    case 'shower':
      if (state.pose === 'shower') return act('back')
      return showMenu('spa', 'Dưới vòi sen', `<p class="note">“Anh tắm cùng em nhé?” Linh đặt hai bộ đồ bơi cạnh chiếc khăn mềm.</p>
        ${choice('water', 'droplet', 'Thay đồ bơi và bật vòi sen')}${choice('close', 'x', 'Để lúc khác')}`)
    case 'water':
      state.pose = 'shower'
      return play('Anh chỉnh nước ấm thêm một chút được không?', 7, 'shower')
    case 'warm': return play('Vừa rồi đấy. Nhắm mắt lại nghe như đang đứng dưới mưa mùa hạ.', 2)
    case 'towel':
      state.pose = ''
      return play('Cảm ơn anh. Khăn vẫn còn ấm, để em lau tóc cho anh nhé.', 3)
    case 'mirror':
      state.pose = ''
      return play('Nhìn hai đứa mình trong gương kìa. Sao anh cứ cười thế?', 1)
    case 'private': return privateMenu()
    case 'fade':
      state.room = 'bed'
      state.wine = false
      state.closed = true
      state.lamp = false
      state.pose = 'toast'
      state.ending = true
      return play('Đêm nay là bí mật của hai đứa mình. Ngủ ngon nhé, anh yêu.', 45)
  }
}

function closeMenu() {
  if (panel.open) panel.close()
}

function showMenu(key, title, body) {
  panel.dataset.menu = key
  panel.innerHTML = `<div class="panelTop"><h2 id="title">${title}</h2>
    <button aria-label="Đóng" class="round panelClose" data-action="close">${icon('x')}</button></div>${body}`
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
}

const choice = (action, symbol, text) => `<button class="choice" data-action="${action}">${icon(symbol)}${text}${icon('chevron-right')}</button>`

function objects() {
  const options = [...room().actions]
  if (state.wine) options.unshift('toast')
  if (state.pose === 'shower') options.unshift('warm')
  const items = actions()
  showMenu('objects', 'Tương tác', `<p class="note">${room().name} · Tầng 28</p>` +
    options.map(id => id === 'warm' ? choice(id, 'droplet', 'Chỉnh nước ấm') : choice(id, ...items[id])).join(''))
}

function map() {
  showMenu('map', 'Di chuyển', `<button class="choice walkBtn" data-action="walk">${icon('footprints')}Đi tự do trong phòng 3D${icon('chevron-right')}</button><div class="places">` +
    Object.entries(rooms).map(([id, place]) => `<button data-action="go-${id}" class="room ${id === state.room ? 'current' : ''}">
    <img src="${path(id)}" alt=""><span>${place.name}</span>${id === state.room ? icon('check') : ''}</button>`).join('') +
    `</div><p class="caption">Dùng phím ← → để chuyển vị trí. Kéo ngang ảnh để nhìn quanh trên màn hình dọc.</p>`)
}

function memories() {
  showMenu('memories', 'Kỷ niệm của hai ta', `
    <p class="note">Linh & Minh · ${hearts()}/5 trái tim · ${state.memories.length}/8 kỷ niệm</p>
    ${Object.entries(keepsakes).map(([id, [label, hint]]) => {
      const seen = state.memories.includes(id)
      return `<div class="entry ${seen ? '' : 'locked'}">${icon(seen ? 'heart' : 'lock')}<div>${label}<small>${seen ? 'Đã lưu' : hint}</small></div></div>`
    }).join('')}
    ${hearts() === 5 ? choice('private', 'moon-star', state.ending ? 'Hẹn lại một đêm riêng tư' : 'Đêm riêng tư') :
    '<p class="caption">Mỗi 3 kỷ niệm mới sẽ thêm 1 trái tim. Khi đủ 5 trái tim, bạn có thể mở “Đêm riêng tư” trong phòng ngủ.</p>'}`)
}

function privateMenu() {
  if (hearts() < 5) return memories()
  showMenu('private', 'Đêm riêng tư · 18+', `
    <p class="note">“Mình về giường, kéo rèm lại nhé anh?” Linh mỉm cười. Ánh nến trên bàn vẫn còn lung linh.</p>
    ${choice('fade', 'moon', 'Tôi đã đủ 18 tuổi · Ở lại bên Linh')}
    ${choice('close', 'x', 'Chưa phải lúc này')}`)
}

function chat() {
  if (!chats.length || chats.at(-1).text !== state.line) chats.push({text: state.line})
  showMenu('chat', 'Trò chuyện với Linh', `
    <div class="chatlog" role="log" aria-label="Hội thoại"></div>
    <div class="suggestions"></div>
    <form class="composer">
      <input maxlength="220" placeholder="Nói gì với Linh…" aria-label="Tin nhắn" autocomplete="off" required>
      <button class="primary" aria-label="Gửi">${icon('send')}</button>
    </form>
    <p class="caption">Linh trả lời theo kịch bản và từ khóa. Lịch sử trò chuyện chỉ có trong phiên này.</p>`)
  updateChat()
  $('.composer').onsubmit = event => {
    event.preventDefault()
    send($('.composer input').value)
  }
}

function updateChat() {
  const box = $('.chatlog')
  box.replaceChildren()
  for (const { mine, text } of chats.slice(-24)) {
    const msg = document.createElement('div')
    msg.className = 'bubble' + (mine ? ' mine' : '')
    msg.textContent = text
    box.append(msg)
  }
  box.scrollTop = box.scrollHeight
  const offset = (turn * 3) % conversations.length
  $('.suggestions').innerHTML = conversations.slice(offset, offset + 3).map(([label], i) =>
    `<button class="chip" data-action="say-${offset+i}">${label}</button>`).join('')
}

function send(value) {
  const message = value.trim()
  if (!message) return
  stopSpeaking()
  state.line = reply(message, turn++)
  chats.push({mine: true, text: message}, {text: state.line})
  $('.composer input').value = ''
  if (!state.memories.includes('chat')) state.memories.push('chat')
  state.minutes = (state.minutes + 2) % 1440
  render()
  effect('chat')
  updateChat()
}

function settings() {
  const toggle = (id, label) => `<label class="setting">${label}<input type="checkbox" data-pref="${id}" ${state[id] ? 'checked' : ''}></label>`
  showMenu('settings', 'Cài đặt', `
    ${toggle('sound', 'Âm thanh')}
    <label class="setting">Âm lượng<input type="range" min="1" max="100" value="${state.volume}" data-pref="volume"></label>
    ${toggle('music', 'Nhạc nền piano')}
    ${toggle('hints', 'Điểm tương tác trên ảnh')}
    ${choice('memories', 'book-heart', 'Kỷ niệm của hai ta')}
    ${choice('hide', 'eye-off', 'Ẩn giao diện')}
    ${choice('help', 'circle-help', 'Hướng dẫn chơi')}
    ${choice('reset', 'rotate-ccw', 'Bắt đầu lại')}
    <p class="caption">Dạ Khúc · 18+ · Tự động lưu trên trình duyệt này.</p>`)
}

function enableSound() {
  state.sound = true
  if (!state.volume) state.volume = 60
}

function act(id) {
  if (id.startsWith('go-')) return move(id.slice(3))
  if (id.startsWith('say-')) return send(conversations[Number(id.slice(4))][0])
  if (Object.hasOwn(gestures, id)) return gesture(id)
  switch (id) {
    case 'close': return closeMenu()
    case 'objects': return objects()
    case 'map': return map()
    case 'walk': return walk()
    case 'chat': return chat()
    case 'settings': return settings()
    case 'memories': return memories()
    case 'held': return showMenu('held', 'Ly champagne', choice('toast', 'wine', 'Nâng ly cùng Linh') + choice('wine', 'hand', 'Đặt ly xuống'))
    case 'back': {
      const shower = state.pose === 'shower'
      state.pose = ''
      return play(shower ? 'Em lấy sẵn áo choàng rồi. Mình ra ngoài nhé?' : room().line, 0)
    }
    case 'sound':
      state.sound = !state.sound
      render()
      if (state.sound) effect('on')
      return
    case 'speak':
      enableSound()
      render()
      return speak(state.line, toast)
    case 'camera':
      if (['rose', 'toast'].includes(state.pose)) state.pose = ''
      state.first = !state.first
      render()
      return
    case 'full':
      if (!document.fullscreenEnabled) return act('hide')
      return (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())
        .catch(() => toast('Trình duyệt chưa hỗ trợ toàn màn hình.'))
    case 'hide':
      closeMenu()
      $('#show').hidden = !$('#game').classList.toggle('clean')
      return
    case 'help':
      return showMenu('help', 'Cách chơi', `
        <p class="note">Bạn vào vai Minh (30 tuổi), hẹn hò cùng Linh (28 tuổi) trong một đêm Sài Gòn. Cả hai nhân vật đều hư cấu.</p>
        <p class="note">Chọn điểm sáng trên ảnh hoặc mở Tương tác để dùng đồ vật. Chọn Di chuyển để đến nơi khác. Trên màn hình dọc, kéo ảnh sang hai bên để nhìn quanh.</p>
        <p class="note">Nhấn vào ảnh Linh để xem kỷ niệm. Thu thập 6 kỷ niệm bất kỳ để mở Đêm riêng tư. Biểu tượng sóng âm sử dụng giọng tiếng Việt của thiết bị nếu có.</p>
        <p class="note">W Đi tự do 3D · ← → Di chuyển · V Đổi góc nhìn · T Trò chuyện · E Tương tác · M Bản đồ · H Ẩn giao diện · Esc Trở lại</p>
        ${choice('close', 'play', 'Tiếp tục')}`)
    case 'reset':
      return showMenu('reset', 'Bắt đầu lại?', `<p class="note">Các kỷ niệm, cuộc trò chuyện và cài đặt sẽ được đặt lại.</p>
        ${choice('restart','rotate-ccw','Xóa tiến trình và chơi lại')}${choice('close','x','Hủy')}`)
    case 'restart':
      chats = []
      turn = 0
      state = defaults()
      pan = undefined
      $('#toast').hidden = true
      return play(state.line, 0)
    default: return interact(id)
  }
}

document.querySelectorAll('i[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon) })
function fullscreenButton() {
  const full = document.fullscreenElement
  titleButton(button('full'), full ? 'minimize' : 'maximize', !document.fullscreenEnabled ? 'Ẩn giao diện' : full ? 'Thoát toàn màn hình' : 'Toàn màn hình')
}
fullscreenButton()
document.addEventListener('fullscreenchange', fullscreenButton)
document.addEventListener('click', event => {
  if (event.target === panel) {
    const box = panel.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeMenu()
    return
  }
  const target = event.target.closest('button[data-action]')
  if (!target) return
  if (target.dataset.action !== 'sound') syncSound(state, true)
  act(target.dataset.action)
  if (target.dataset.action === 'sound') syncSound(state, true)
})
panel.addEventListener('input', event => {
  const input = event.target
  const key = input.dataset.pref
  if (!key) return
  state[key] = input.type === 'checkbox' ? input.checked : Number(input.value)
  if (key === 'volume') {
    enableSound()
    $('[data-pref="sound"]').checked = true
  }
  render()
})
document.addEventListener('keydown', event => {
  if (walking || event.ctrlKey || event.metaKey || event.altKey || event.repeat || panel.open) return
  if (!$('#show').hidden) {
    if (['Escape','h','H'].includes(event.key)) act('hide')
    return
  }
  const key = event.key.toLowerCase()
  const id = {w:'walk',v:'camera',m:'map',e:'objects',t:'chat',h:'hide',escape:'back'}[key]
  if (id) {
    if (key === 'escape' && !state.pose) return
    syncSound(state, true)
    act(id)
  }
  if (['arrowleft','arrowright'].includes(key)) {
    event.preventDefault()
    const list = Object.keys(rooms)
    const next = (list.indexOf(state.room) + list.length + (key === 'arrowleft' ? -1 : 1)) % list.length
    move(list[next])
  }
})

stage.addEventListener('pointerdown', event => {
  if (event.target.closest('button')) return
  const img = $('#scene')
  const overflow = stage.clientHeight * img.naturalWidth / img.naturalHeight - stage.clientWidth
  if (overflow <= 0) return
  drag = {x:event.clientX, initial:parseFloat(getComputedStyle(img).objectPosition) / 100, overflow}
  stage.setPointerCapture(event.pointerId)
})
stage.addEventListener('pointermove', event => {
  if (!drag) return
  pan = Math.max(0, Math.min(1, drag.initial - (event.clientX - drag.x) / drag.overflow))
  positionSpots()
})
stage.addEventListener('lostpointercapture', () => { drag = null })
new ResizeObserver(positionSpots).observe(stage)
render()

async function walk() {
  if (walking) return
  walking = true
  closeMenu()
  stopSpeaking()
  const tour = document.createElement('section')
  tour.id = 'tour'
  tour.setAttribute('aria-label', 'Đi tự do trong phòng 3D')
  tour.innerHTML = '<div class="tip">Đang mở phòng 3D…</div>'
  document.body.append(tour)
  $('#game').inert = true
  if (state.pose === 'shower') syncSound({...state, pose:''})
  function finish(target) {
    walking = false
    $('#game').inert = false
    if (!target) return render()
    if (target === 'chat') {
      if (state.room === 'bath') move('bed')
      else render()
      return chat()
    }
    if (target === 'wine') {
      move('sofa')
      return state.wine ? act('held') : act('wine')
    }
    if (target === 'bath') return interact('door')
    move(target)
  }
  function change(id) {
    if (id === 'lamp') state.lamp = !state.lamp
    if (id === 'curtain') state.closed = !state.closed
    if (state.room === 'bed') state.pose = ''
    effect(id)
  }
  try {
    const { startWalk } = await import('./walk.js')
    startWalk(tour,state,icon,finish,change)
  } catch (error) {
    console.warn('3D',error)
    tour.remove()
    finish()
    map()
    $('.walkBtn').remove()
    $('.caption').textContent = 'Không mở được phòng 3D. Hãy kiểm tra WebGL 2 hoặc chọn vị trí trên bản đồ.'
  }
}
