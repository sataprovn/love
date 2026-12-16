const { chromium } = require('playwright')
const assert = require('node:assert/strict')

async function main() {
  const browser = await chromium.launch({
    executablePath:process.env.CHROME_BIN || undefined,
    args:['--enable-unsafe-swiftshader']
  })
  const errors = []
  try {
    const page = await browser.newPage({ viewport:{width:1280,height:750}, reducedMotion:'reduce' })
    page.setDefaultTimeout(6000)
    page.on('pageerror', error => errors.push(String(error)))
    page.on('response', r => { if (r.status() >= 400) errors.push(r.url()+' '+r.status()) })
    const base = process.argv[2] || 'http://127.0.0.1:3000/'
    await page.goto(base,{waitUntil:'networkidle', timeout:35000})
    const action = async name => {
      const parent = await page.locator('dialog').isVisible() ? 'dialog' : '#game'
      await page.locator(parent+' [data-action="'+name+'"]:visible').first().click()
    }
    const shot = id => page.waitForFunction(id => document.querySelector('#scene').src.endsWith('/'+id+'.webp') && document.querySelector('#scene').naturalWidth>500,id)
    const state = () => page.evaluate(()=>JSON.parse(localStorage.getItem('da-khuc-1')))
    const go = async id => {await action('map'); await action('go-'+id)}
    const use = async id => {await action('objects');await action(id)}
    await shot('bed')
    for (const [width,height] of [[320,568],[360,780],[390,844],[667,375],[760,1024],[1280,750]]) {
      await page.setViewportSize({width,height})
      const overlap = await page.evaluate(()=>{
        const rect=s=>document.querySelector(s).getBoundingClientRect()
        function overlaps(a,b){
          a=rect(a);b=rect(b)
          return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
        }
        return [['.status','.camera'],['.status','.brand'],['.status','.tools'],['.camera','.dialogue'],['nav','.dialogue']].filter(([a,b])=>overlaps(a,b))
      })
      assert.deepEqual(overlap,[],width+': '+JSON.stringify(overlap))
    }
    console.log('Layout checks passed')
    await action('curtain');await shot('closed')
    await action('lamp');await shot('night')
    await action('curtain');await shot('dim')
    await action('lamp');await shot('bed')
    await action('wine');await action('held');await action('toast');await shot('toast')
    await action('back')
    await action('chat')
    await action('say-0')
    const input=page.locator('.composer input')
    await input.fill('anh yeu em')
    await input.press('Enter')
    assert.match(await page.locator('.bubble').last().innerText(),/Em cũng yêu anh/)
    await action('close')
    for (const id of ['hold','hug','kiss']) {
      await action(id);await shot(id)
      await action('camera');await shot(id+'-pov')
      await action('camera');await shot(id)
    }
    console.log('Bedroom interactions, chat, POVs passed')
    await action('back')
    await go('window');await shot('window');await use('view');await use('dance');await shot('dance')
    await go('sofa');await shot('sofa');await use('fruit')
    await go('hall');await shot('hall');await use('rose');await shot('rose')
    await go('bath');await action('door');await shot('bath')
    await use('shower');await action('water');await shot('shower')
    await action('camera');await shot('shower-pov');await use('warm')
    await use('towel');await shot('bath-pov');await action('camera')
    await page.reload({waitUntil:'networkidle'})
    await shot('bath')
    assert.equal((await state()).memories.length,8)
    await action('memories');await action('private');await action('fade');await shot('toast')
    assert.equal((await state()).ending,true)
    await action('settings');await action('reset');await action('restart')
    assert.equal((await state()).memories.length,0)
    await shot('bed')
    console.log('All rooms, memories, persistence, ending, reset passed')
    await action('map');await action('walk')
    await page.waitForSelector('#tour canvas',{timeout:20000})
    await page.locator('[data-tour=curtain]').click()
    await page.keyboard.down('w');await page.waitForTimeout(600);await page.keyboard.up('w')
    await page.keyboard.press('Escape')
    await shot('closed')
    await go('hall')
    await page.keyboard.press('w')
    await page.waitForSelector('#tour canvas',{timeout:20000})
    // The player starts facing the closed door, with a collision barrier.
    await page.keyboard.down('w');await page.waitForTimeout(1000);await page.keyboard.up('w')
    await page.keyboard.press('e')
    await page.waitForTimeout(1400)
    await page.keyboard.down('w')
    await page.waitForSelector('[data-tour=door]',{state:'hidden'})
    await page.waitForTimeout(500)
    await page.keyboard.up('w')
    await page.keyboard.press('Escape')
    await go('bath');await action('door')
    await page.keyboard.press('w')
    await page.waitForSelector('#tour canvas',{timeout:20000})
    await page.locator('[data-tour=bath]').click()
    await shot('bath')
    await page.setViewportSize({width:390,height:844})
    await go('bed')
    await action('camera')
    await shot('closed-pov')
    await use('curtain')
    await shot('bed-pov')
    await action('kiss');await shot('kiss-pov')
    await action('settings');await action('hide');await action('hide')
    await action('sound');assert.equal((await state()).sound,false)
    console.log('WebGL, keyboard, mobile controls passed')
    assert.deepEqual(errors,[])
  } finally {
    if (errors.length) console.error(errors)
    await browser.close()
  }
}
main().catch(error=>{console.error(error);process.exitCode=1})
