import {chromium} from 'playwright-core'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{for(const width of [1366,390]){
const p=await b.newPage({viewport:{width,height:820},deviceScaleFactor:0.6})
p.on('pageerror',e=>console.log('ERROR',e.message));p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
await p.goto('http://localhost:4187');await p.waitForTimeout(4800)
const f=p.frames()[1];await f.waitForFunction(()=>window.__kage,null,{timeout:120000});await p.waitForTimeout(3500);console.log(await f.evaluate(()=>[document.body.innerText.slice(0,260),document.body.scrollWidth,window.__kage?.error,!!window.__kage?.renderer,document.querySelector('.cta').href,document.querySelectorAll('.visit').length]))
await p.screenshot({path:process.argv[2]+'/'+width+'.jpg'})
if(width<500)await f.locator('.nav-burger').click({timeout:30000})
await f.locator('.nav-link').nth(1).click({timeout:30000})
await p.waitForTimeout(4600);console.log(await f.evaluate(()=>[scrollY,document.querySelector('#pathways').getBoundingClientRect().top]))
await p.screenshot({path:process.argv[2]+'/'+width+'work.jpg'})
await p.close()
}}finally{await b.close()}


