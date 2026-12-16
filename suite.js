import * as T from './vendor/three.module.min.js'
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js'

// Units are metres. Static meshes and collision bounds share one floor plan.
export function buildSuite(redraw) {
  const scene = new T.Scene()
  const loader = new T.TextureLoader()
  function picture(url) {
    const texture = loader.load(url, redraw)
    texture.colorSpace = T.SRGBColorSpace
    return texture
  }
  const blockers = []
  function block(x,z,w,d) {
    blockers.push([x-w/2-.22,x+w/2+.22,z-d/2-.22,z+d/2+.22])
  }
  function mesh(shape, material, x,y,z) {
    const obj = new T.Mesh(shape,material)
    obj.position.set(x,y,z)
    scene.add(obj)
    return obj
  }
  const lit = color => new T.MeshBasicMaterial({color})
  const matte = color => new T.MeshLambertMaterial({color})
  const box = (x,y,z,w,h,d,m,r=0) => mesh(r ? new RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d),m,x,y,z)
  const cyl = (x,y,z,r,h,m,b=r) => mesh(new T.CylinderGeometry(r,b,h,32),m,x,y,z)
  const gold = new T.MeshPhongMaterial({color:0xc08c50,shininess:40,specular:0xffdc9f})
  const wood = matte(0x543630), dark = matte(0x231920), linen = matte(0xffebd9)
  const accent = matte(0x986657), wall = matte(0xaf8d76), brass = lit(0xffc784)
  const stone = matte(0xd5c2b3), velvet = matte(0x72504b)
  const shade = lit(0xffdda5)
  const glass = new T.MeshPhongMaterial({color:0xa6c2cf, transparent:true,opacity:.42, shininess:80})
  const light = (color,power,dist,x,y,z) => {
    const lamp = new T.PointLight(color,power,dist,1.7)
    lamp.position.set(x,y,z)
    scene.add(lamp)
    return lamp
  }
  const ambient = new T.HemisphereLight(0xffe6cb,0x927081,1.05)
  scene.add(ambient)
  const moon = new T.DirectionalLight(0x92baff,1.2)
  moon.position.set(-2,3,-5)
  scene.add(moon)
  light(0xffbf82,6,5,-2.8,2.58,2.2)
  light(0xffba78,5,5,2.9,2.65,2.5)

  // Procedural wood grain, falloff for contact shadows, and a view of Saigon.
  const tex = document.createElement('canvas')
  tex.width = tex.height = 512
  const ctx = tex.getContext('2d')
  ctx.fillStyle = '#795347'
  ctx.fillRect(0,0,512,512)
  for (let i=0;i<2400;i++) {
    ctx.fillStyle = i%3 ? '#2e101014' : '#f0ba8122'
    ctx.fillRect(Math.random()*512,Math.random()*512,Math.random()*200,Math.random()*2)
  }
  ctx.fillStyle = '#28100d'
  for(let y=0;y<512;y+=64) {
    ctx.fillRect(0,y,512,1)
    ctx.fillRect((y*7)%512,y,1,64)
  }
  const planks = new T.CanvasTexture(tex)
  planks.wrapS = planks.wrapT = T.RepeatWrapping
  planks.repeat.set(4,4)
  planks.colorSpace = T.SRGBColorSpace
  const parquet = new T.MeshPhongMaterial({map:planks,specular:0x2d1b1a,shininess:16})
  mesh(new T.PlaneGeometry(10,7.5),parquet,0,0,-.25).rotation.x = -Math.PI/2
  const fade = document.createElement('canvas')
  fade.width = fade.height = 128
  const fc = fade.getContext('2d')
  const gradient = fc.createRadialGradient(64,64,0,64,64,64)
  gradient.addColorStop(0,'#100810dd')
  gradient.addColorStop(.5,'#18091088')
  gradient.addColorStop(1,'#18091000')
  fc.fillStyle=gradient
  fc.fillRect(0,0,128,128)
  const shadowMat = new T.MeshBasicMaterial({map:new T.CanvasTexture(fade),transparent:true,depthWrite:false})
  function shadow(x,z,w,d,y=.008) {
    mesh(new T.PlaneGeometry(w,d),shadowMat,x,y,z).rotation.x = -Math.PI/2
  }
  scene.background = new T.Color(0x061643)
  const skyline = picture('assets/saigon.webp')
  skyline.wrapS = T.MirroredRepeatWrapping
  skyline.repeat.x = 3
  skyline.offset.x = -.02
  const city = new T.MeshBasicMaterial({map:skyline,side:T.BackSide})
  mesh(new T.CylinderGeometry(10,10,8,128,1,true),city,0,1.33,0)
  box(0,3.05,-.25,10,.1,7.5,wall)
  box(0,1.5,3.55,10,3,.1,wood)
  box(-5.05,1.5,-.25,.1,3,7.5,wall)
  box(5.05,1.5,-.25,.1,3,7.5,wood)
  for (const x of [-4.9,4.9]) {
    box(x,2.89,-.25,.22,.05,7.5,brass)
    box(x,2.95,-.25,.28,.1,7.5,wood)
    box(x,.065,-.25,.21,.13,7.5,dark)
  }
  for (let i=-5;i<=5;i+=2) box(i,1.5,-3.94,.05,3,.09,dark)
  box(0,.055,-3.94,10,.11,.12,dark)
  box(0,2.9,-3.94,10,.2,.14,dark)
  const curtains = [-1,1].map(sign => {
    const fabric = new T.PlaneGeometry(5.15,3,160,1)
    const p = fabric.attributes.position
    for(let i=0;i<p.count;i++) p.setZ(i,.075*Math.cos(p.getX(i)*32))
    fabric.computeVertexNormals()
    return mesh(fabric,matte(0x684740),sign*2.5,1.5,-3.72)
  })

  const bulbs = []
  function nightstand(x,z) {
    box(x,.31,z,.57,.56,.59,wood,.025)
    box(x,.6,z,.61,.04,.63,dark,.018)
    box(x-.29,.48,z,.03,.018,.18,gold)
    cyl(x,1,z,.024,.75,gold)
    cyl(x,.65,z,.14,.06,gold)
    cyl(x,1.27,z,.19,.36,shade,.26)
    cyl(x,1.09,z,.263,.015,gold)
    bulbs.push(light(0xffb15f,2.4,3.4,x-.15,1.23,z))
    block(x,z,.61,.63)
  }
  // Upholstered bed and fluted walnut wall.
  box(3.32,.018,-1.4,3.25,.03,3.6,velvet,.02)
  shadow(3.55,-1.4,4.5,3.9,.041)
  for(let i=0;i<50;i++) box(4.95,1.48,-3.57+i*.09,.08,2.9,.055,wood,.012)
  for(let i=0;i<9;i++) box(4.8,.82,-3.37+i*.49,.18,1.59,.485,accent,.05)
  box(4.8,1.64,-1.41,.16,.035,4.41,brass)
  box(3.55,.21,-1.41,2.41,.34,2.15,wood,.075)
  box(3.55,.46,-1.41,2.38,.29,2.12,linen,.105)
  box(3.18,.60,-1.41,1.76,.24,2.21,linen,.105)
  box(2.68,.72,-1.41,.40,.058,2.22,accent,.025)
  for (const z of [-1.91,-.91]) {
    box(4.43,.82,z,.27,.60,.94,linen,.125).rotation.z=-.31
    box(4.15,.75,z,.25,.45,.85,stone,.12).rotation.z=-.55
    box(3.93,.81,z,.19,.45,.49,velvet,.08).rotation.z=-.22
  }
  nightstand(4.42,-2.98)
  nightstand(4.42,.16)
  block(3.55,-1.41,2.41,2.21)

  // Lounge, rug, drinks and a shaded floor lamp.
  box(-3.14,.019,-1.5,3.48,.03,3.25,accent,.02)
  shadow(-4.18,-1.5,2.52,3.8,.041)
  box(-4.26,.29,-1.5,1.07,.45,2.73,velvet,.112)
  box(-4.63,.67,-1.5,.32,.85,2.7,velvet,.13)
  for(let i=-1;i<=1;i++) {
    box(-4.13,.52,-1.5+.78*i,.84,.18,.76,accent,.07)
    box(-4.42,.86,-1.5+.78*i,.24,.56,.76,accent,.1).rotation.z=.18
  }
  for(const z of [-2.78,-.22]) {
    box(-4.22,.66,z,1,.33,.23,velvet,.09)
    box(-4.23,.87,z+(-1.5-z)*.19,.22,.46,.48,stone,.08).rotation.x=.28
  }
  block(-4.26,-1.5,1.15,2.9)
  shadow(-2.61,-1.5,2.3,2.3,.04)
  cyl(-2.61,.26,-1.5,.32,.44,gold,.36)
  cyl(-2.61,.49,-1.5,.68,.07,dark)
  for (const x of [-2.77,-2.53]) {
    cyl(x,.54,-1.54,.052,.013,gold)
    cyl(x,.62,-1.54,.008,.17,gold)
    cyl(x,.76,-1.54,.045,.14,brass,.025)
    cyl(x,.85,-1.54,.05,.04,glass)
  }
  block(-2.61,-1.5,1.17,1.17)
  cyl(-4.26,.81,-3.33,.027,1.6,gold)
  cyl(-4.26,.04,-3.33,.27,.08,dark)
  cyl(-4.26,1.65,-3.33,.25,.45,shade,.35)
  bulbs.push(light(0xffbd78,3.5,4,-4,1.6,-3.22))

  // Hall and en suite. Sliding door sits between x=-2.8 and -1.44.
  box(-3,.035,2.04,4,.065,2.92,stone)
  box(-1,1.5,2.05,.12,3,2.9,wood)
  block(-1,2.05,.12,2.9)
  for (const [x,w] of [[-3.9,2.2],[-1.22,.44]]) {
    box(x,1.5,.6,w,3,.14,wood)
    block(x,.6,w,.14)
  }
  box(-2.12,2.77,.6,1.4,.5,.2,wood)
  for(const x of [-2.8,-1.44]) box(x,1.27,.60,.045,2.54,.2,gold)
  const sliding = new T.Group()
  for (const part of [
    box(0,1.26,0,1.36,2.52,.065,glass),
    box(.57,1.14,-.08,.036,.55,.04,gold),
    ...[-.65,.65].map(x=>box(x,1.27,0,.045,2.54,.09,gold))
  ]) sliding.add(part)
  sliding.position.set(-2.12,0,.50)
  scene.add(sliding)
  box(-4.37,.38,2.16,1.15,.67,2,linen,.22)
  box(-4.37,.71,2.16,.91,.055,1.77,matte(0x87b5bd),.03)
  cyl(-4.37,2.77,2.16,.03,.46,gold)
  cyl(-4.37,2.53,2.16,.29,.05,gold)
  block(-4.37,2.16,1.15,2)
  box(-2.23,.46,3.19,1.91,.82,.61,wood,.04)
  box(-2.23,.9,3.19,1.97,.09,.65,linen,.03)
  cyl(-2.23,1,3.17,.24,.15,linen,.18)
  box(-2.23,1.87,3.42,1.93,1.41,.025,brass)
  box(-2.23,1.87,3.39,1.85,1.33,.035,matte(0x504849))
  block(-2.23,3.19,1.97,.65)
  box(3,1.26,3.46,1.2,2.52,.16,dark)
  box(3,1.26,3.36,1.1,2.41,.1,wood)
  box(2.69,1.04,3.27,.23,.046,.08,gold)
  box(.45,.5,3.17,1.98,.91,.58,wood,.04)
  box(.45,.98,3.17,2,.05,.62,stone)
  block(.45,3.17,2,.62)
  box(.45,1.99,3.43,2.06,1.21,.055,gold)
  const art = new T.MeshBasicMaterial({map:picture('assets/scenes/toast.webp'),color:0xbca99b})
  mesh(new T.PlaneGeometry(2,1.15),art,.45,1.99,3.39).rotation.y = Math.PI
  for(const x of [-.3,-.12,1.12]) cyl(x,1.11,3.17,.06,.22,brass)
  const person = new T.MeshBasicMaterial({map:picture('assets/linh-standing.webp'),transparent:true,alphaTest:.35})
  const linh = mesh(new T.PlaneGeometry(.94,1.73),person,.5,.865,-1.45)
  shadow(.5,-1.45,1.1,.69)
  block(.5,-1.45,.34,.34)
  let opened = false
  function adjust(lamp,closed) {
    for (const curtain of curtains) {
      curtain.scale.x = closed ? 1 : .15
      curtain.position.x = Math.sign(curtain.position.x) * (closed ? 2.5 : 4.64)
    }
    shade.color.set(lamp ? 0xffdda5 : 0x50423a)
    bulbs.forEach(b => { b.visible = lamp })
    moon.intensity = closed ? .1 : 1.2
    ambient.intensity = lamp ? 1.05 : .48
    person.color.set(lamp ? 0xfffafa : 0x9494b8)
    redraw()
  }
  return {
    scene, linh, adjust, sliding,
    get opened() { return opened },
    openDoor() { opened = true },
    free(x,z) {
      if (Math.abs(x)>4.6 || z< -3.44 || z>3.18) return false
      if (sliding.position.x > -3.42 && z>.27 && z<.86 && x< -1.1) return false
      return !blockers.some(([left,right,front,back]) => x>left && x<right && z>front && z<back)
    }
  }
}
