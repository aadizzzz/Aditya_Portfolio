import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'

const folder = process.argv[2] || 'screenshots'
await mkdir(folder,{recursive:true})
const browser = await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors = []
try {
  const cases = [
    {width:390, height:844, dpr:3, mobile:true, snow:true},
    {width:1280, height:720, dpr:2, mobile:false, snow:false},
  ]
  for (const {width,height,dpr,mobile,snow} of cases) {
    if (process.argv[3]==='desktop' && mobile) continue
    const page = await browser.newPage({
      viewport:{width,height},deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile,
      permissions:['geolocation'],geolocation:{latitude:26,longitude:80}
    })
    page.setDefaultTimeout(180000)
    page.on('pageerror',e=>{errors.push(e.message); console.log(e.message)})
    page.on('console',msg=>{
      if(msg.type()==='error'||/INVALID_|OUT_OF_MEMORY|context lost|incomplete framebuffer/i.test(msg.text())){
        console.log(msg.text().slice(0,340)); errors.push(msg.text().slice(0,340))
      }
    })
    await page.route('https://api.open-meteo.com/**',r=>r.fulfill({json:{
      current:{weather_code:snow?71:3,is_day:snow?0:1,temperature_2m:snow?-5:24,rain:0,showers:0}
    }}))
    await page.goto('http://localhost:4187/')
    const frame = await (await page.waitForSelector('iframe')).contentFrame()
    await frame.waitForFunction(()=>window.__kage&&document.querySelector('#pre.done')&&
      !document.body.classList.contains('is-locked')&&document.documentElement.dataset.weather!=='Default')
    async function check(label) {
      const state = await frame.evaluate(()=>{
        const {renderer,POST,WORLD} = window.__kage
        const gl=renderer.getContext(),canvas=renderer.domElement
        const flakes=document.querySelector('#flurries')
        return {
          dpr:devicePixelRatio,ratio:renderer.getPixelRatio(),
          css:[canvas.clientWidth,canvas.clientHeight],
          gpu:[gl.drawingBufferWidth,gl.drawingBufferHeight],
          target:[POST.scene.width,POST.scene.height],composite:POST.comp.uniforms.uRes.value.toArray(),
          samples:POST.scene.samples,shadow:WORLD.key.shadow.mapSize.x,
          textureFiltering:WORLD.fg[0].material.map.anisotropy,
          cardSurfaces:Array.from(document.querySelectorAll('.cloth-out'),el=>[el.clientWidth,el.clientHeight,el.width,el.height]),
          snow:flakes.hidden?null:[flakes.width,flakes.height],lost:gl.isContextLost(),error:gl.getError()
        }
      })
      console.log(label,JSON.stringify(state))
      const expected=state.css.map(n=>Math.floor(n*state.dpr))
      assert.equal(state.ratio,state.dpr)
      assert.deepEqual(state.gpu,expected)
      assert.deepEqual(state.target,expected)
      assert.deepEqual(state.composite,expected)
      assert.equal(state.lost,false)
      assert.equal(state.error,0)
      assert.ok(state.samples>0)
      assert.ok(state.textureFiltering>=1)
      assert.ok(state.shadow>=2048)
      if(snow)assert.deepEqual(state.snow,expected)
      for(const [w,h,x,y] of state.cardSurfaces)assert.deepEqual([x,y],[Math.round(w*state.dpr),Math.round(h*state.dpr)])
      return state
    }
    await frame.waitForFunction(()=>window.__kage?.RIG?.intro===1)
    const first=await check('loaded')
    assert.deepEqual(first.gpu,[width*dpr,height*dpr])
    await page.screenshot({path:join(folder,mobile?'phone.png':'desktop.png')})
    await frame.evaluate(()=>scrollTo(0,Math.round(innerHeight*.5)))
    await page.waitForTimeout(3500)
    await check('after scrolling')
    if(!mobile){
      const session=await page.context().newCDPSession(page)
      await session.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1.25,mobile:false})
      await frame.waitForFunction(()=>window.devicePixelRatio===1.25&&window.__kage.renderer.getPixelRatio()===1.25)
      await check('display changed')
    }
    await page.close()
  }
  assert.deepEqual(errors,[])
  console.log('All native-resolution checks passed.')
} finally { await browser.close() }
