import * as T from './vendor/three.module.min.js'
import { buildSuite } from './suite.js'

const spots = [
  ['chat', 'Linh', 'message-circle-more', .5, 1.87, -1.45],
  ['bed', 'Giường ngủ', 'bed-double', 3.3, .97, -1.42],
  ['sofa', 'Sofa', 'armchair', -4, 1.16, -1.5],
  ['wine', 'Champagne', 'wine', -2.62, 1.1, -1.54],
  ['lamp', 'Đèn', 'lamp', 4.36, 1.64, .15],
  ['window', 'Ngắm phố', 'moon', -1.48, 1.51, -3.58],
  ['curtain', 'Rèm', 'blinds', 3.05, 1.78, -3.5],
  ['door', 'Mở cửa', 'door-open', -2.1, 1.49, .43],
  ['bath', 'Phòng tắm', 'shower-head', -3.83, 1.38, 2.21],
  ['hall', 'Hành lang', 'flower-2', .45, 1.4, 3.1]
]

export function startWalk(container, state, icon, onExit, onControl) {
  const renderer = new T.WebGLRenderer({antialias:true})
  renderer.setPixelRatio(Math.min(1.5,window.devicePixelRatio))
  const camera = new T.PerspectiveCamera(65,1,.04,40)
  const keys = new Set()
  let yaw = -.18, pitch = -.12, drag, frame, dirty = true, nearest
  let previous = performance.now()
  const suite = buildSuite(() => { dirty = true })
  const pos = camera.position
  const inside = () => pos.z > .55 && pos.x < -1.1
  pos.set(.25,1.56,1.75)
  if (state.room === 'bath') {
    suite.openDoor()
    suite.sliding.position.x = -3.5
    pos.set(-2.11,1.56,1.79)
    yaw = 1.75
  } else if (state.room === 'hall') {
    pos.set(-2.1,1.56,-.57)
    yaw = Math.PI
  } else if (state.room === 'sofa') {
    pos.set(-1.18,1.56,-.27)
    yaw = 1.08
  } else if (state.room === 'window') {
    pos.set(-.78,1.56,-2.47)
    yaw = 0
  }
  function toggleRoom() { suite.adjust(state.lamp,state.closed) }
  toggleRoom()

  container.innerHTML = `
    <div class="topbar"><div class="badge glass">${icon('footprints')}Tầng 28 · Đi tự do</div>
      <button class="round glass" data-tour="help" aria-label="Cách di chuyển">${icon('circle-help')}</button>
      <button class="round glass" data-tour="quit" aria-label="Rời chế độ 3D">${icon('x')}</button>
    </div>
    <div class="foot">
      <div class="dpad">
        ${['w','a','s','d'].map((key,i)=>`<button class="round glass" data-dir="${key}" aria-label="${['Tiến','Sang trái','Lùi','Sang phải'][i]}">${icon(key==='a'?'chevron-left':'chevron-right')}</button>`).join('')}
      </div>
      <button class="use primary" hidden></button>
    </div>
    <div class="tip">Kéo để nhìn quanh · Giữ phím WASD hoặc nút mũi tên để đi</div>`
  const canvas = renderer.domElement
  canvas.setAttribute('aria-label','Căn phòng 3D')
  container.prepend(canvas)
  const use = container.querySelector('.use')
  const tip = container.querySelector('.tip')
  const markers = spots.map(([id,label,symbol,x,y,z]) => {
    const el = document.createElement('button')
    el.className = 'mark'
    el.title = label
    el.dataset.tour = id
    el.innerHTML = icon(symbol) + '<span>' + label + '</span>'
    container.insertBefore(el,container.querySelector('.topbar'))
    return {id, el, label, point:new T.Vector3(x,y,z)}
  })
  const projection = new T.Vector3()
  function project() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    nearest = null
    let best = Infinity
    for (const mark of markers) {
      const {id, el, point} = mark
      const insideBath = inside()
      projection.copy(point).project(camera)
      const x = (1+projection.x)*w/2, y = (1-projection.y)*h/2
      const distance = pos.distanceTo(point)
      // The opaque bathroom walls block sight lines from the corridor.
      const behindWall = pos.z > .55 && point.x < -1 && pos.x > -1 &&
        pos.z + (point.z-pos.z)*(-1-pos.x)/(point.x-pos.x) > .56
      const hiddenRoom = (id === 'bath') !== insideBath || behindWall || (id === 'hall' && pos.x < -1 && pos.z < .55)
      el.hidden = projection.z > 1 || projection.z < 0 || x<24 || x>w-24 || y<68 || y>h-91 ||
        hiddenRoom
      if (id==='door' && suite.opened) {
        mark.label = 'Vào phòng tắm'
        el.querySelector('span').textContent = mark.label
        el.title = mark.label
      }
      if (!el.hidden) {
        el.style.left = x+'px'
        el.style.top = y+'px'
      }
      if (hiddenRoom) continue
      const score = distance + Math.abs(projection.x)*.17
      if (distance < 2.35 && projection.z < 1 && score < best) {
        best = score
        nearest = mark
      }
    }
    use.hidden = !nearest
    if (nearest) use.textContent = nearest.label + '  ›'
  }
  const events = new AbortController()
  const listen = (target,name,fn) => target.addEventListener(name,fn,{signal:events.signal})
  function resize() {
    const w = container.clientWidth,h = container.clientHeight
    renderer.setSize(w,h,false)
    camera.aspect = w/h
    camera.fov = w<h ? 78 : 65
    camera.updateProjectionMatrix()
    dirty = true
  }
  resize()
  listen(window,'resize',resize)
  let tipTimer
  function message(text) {
    clearTimeout(tipTimer)
    tip.textContent = text
    tip.hidden = false
    tipTimer = setTimeout(()=> { tip.hidden = true },4700)
  }
  const how = tip.textContent
  message(how)
  function exit(destination) {
    events.abort()
    clearTimeout(tipTimer)
    cancelAnimationFrame(frame)
    suite.scene.traverse(obj => {
      obj.geometry?.dispose()
      obj.material?.map?.dispose()
      obj.material?.dispose()
    })
    renderer.dispose()
    renderer.forceContextLoss()
    container.remove()
    onExit(destination)
  }
  function interact(id) {
    if (id === 'help') return message(how+' · Chạm biểu tượng hoặc nhấn E để chọn')
    if (id === 'quit') return exit()
    if (id === 'door') {
      if (suite.opened) return exit('bath')
      suite.openDoor()
      onControl('door')
      message('Cửa đã mở · Đi qua cửa hoặc chọn Vào phòng tắm')
      return
    }
    if (id === 'lamp' || id === 'curtain') {
      onControl(id)
      toggleRoom()
      return
    }
    exit(id)
  }
  listen(container,'click',event => {
    const target = event.target.closest('[data-tour]')
    if (target) interact(target.dataset.tour)
    else if (event.target === use && nearest) interact(nearest.id)
  })
  listen(window,'keydown',event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const key = event.key.toLowerCase()
    if (key==='escape') exit()
    else if (key==='e' && nearest && !event.repeat) interact(nearest.id)
    else keys.add(key)
  })
  listen(window,'keyup',event => keys.delete(event.key.toLowerCase()))
  listen(window,'blur',()=>keys.clear())
  container.querySelectorAll('[data-dir]').forEach(btn => {
    listen(btn,'pointerdown',e=>{
      btn.setPointerCapture(e.pointerId)
      keys.add(btn.dataset.dir)
    })
    listen(btn,'lostpointercapture',()=>keys.delete(btn.dataset.dir))
  })
  listen(canvas,'pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId)
    drag = {x:e.clientX,y:e.clientY,yaw,pitch}
  })
  listen(canvas,'pointermove',e=>{
    if (!drag) return
    yaw = drag.yaw - (e.clientX-drag.x)*.005
    pitch = T.MathUtils.clamp(drag.pitch - (e.clientY-drag.y)*.004,-1.22,1)
    dirty = true
  })
  listen(canvas,'lostpointercapture',()=> {drag=null})
  function tick(t) {
    const dt = T.MathUtils.clamp((t-previous)/1000,0,.08)
    previous = t
    const f = Number(keys.has('w')||keys.has('arrowup')) - Number(keys.has('s')||keys.has('arrowdown'))
    const r = Number(keys.has('d')) - Number(keys.has('a'))
    const spin = Number(keys.has('arrowleft')) - Number(keys.has('arrowright'))
    if (spin || f || r) {
      yaw += spin*1.85*dt
      const speed = dt * 1.95 / Math.max(1,Math.hypot(f,r))
      const x = pos.x + speed*(r*Math.cos(yaw)-f*Math.sin(yaw))
      const z = pos.z - speed*(f*Math.cos(yaw)+r*Math.sin(yaw))
      if (suite.free(x,pos.z)) pos.x = x
      if (suite.free(pos.x,z)) pos.z = z
      dirty = true
    }
    if (suite.opened && suite.sliding.position.x > -3.5) {
      suite.sliding.position.x = Math.max(-3.5,suite.sliding.position.x-dt*1.75)
      dirty = true
    }
    if (dirty) {
      dirty = false
      camera.rotation.set(pitch,yaw,0,'YXZ')
      suite.linh.rotation.y = Math.atan2(pos.x-suite.linh.position.x,pos.z-suite.linh.position.z)
      renderer.render(suite.scene,camera)
      project()
    }
    frame = requestAnimationFrame(tick)
  }
  tick(previous)
}
