import {nativeResolution} from './native-resolution.mjs'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const read=p=>fs.readFileSync(p,'utf8')
const pkgAssets='node_modules/@designcodeio/threeui/lib-dist/assets/landing-pages'
const sourcePath=fs.existsSync('vendor/kage.html')?'vendor/kage.html':pkgAssets+'/kage.html'
const original=read(sourcePath).replace(/\r\n/g,'\n')
if(createHash('sha256').update(original).digest('hex')!=='c8e06b90397ac246baf0ab6f32f5f6b570acc6fe03c7009f711b579fb72d9f49')throw Error('Unexpected Kage revision')
fs.mkdirSync('public/landing-pages',{recursive:true})
if(!fs.existsSync('public/landing-pages/secret-pathways-assets')){
 fs.cpSync(pkgAssets+'/secret-pathways-assets','public/landing-pages/secret-pathways-assets',{recursive:true})
}
for(const name of ['gsap','ScrollTrigger'])fs.copyFileSync('node_modules/gsap/dist/'+name+'.min.js','public/'+name+'.min.js')
fs.copyFileSync('node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2','public/onest.woff2')
fs.writeFileSync('public/landing-pages/kage.html',nativeResolution(original)
 .replace('<title>Kage — Where stillness reveals the unseen</title>','<title>Aditya Dhiman</title>')
 .replace("const word = 'KAGE'","const word = 'ADITYA'")
 .replace("['The Hidden Gate', 'The Sanmon', 'Still Gardens', 'Sacred Craft', 'Afterlight', 'Colophon']","['Home','About','Work','Skills','Contact','Links']")
 .replace('const fill = narrow ? .96 : 1.00;', 'const fill = narrow ? .88 : .90;')
 .replace('scene.add(rain); WORLD.rain = rain;', 'rain.visible=false; scene.add(rain); WORLD.rain = rain;')
 .replace('scene.add(r); WORLD.ripples.push(r);','r.visible=false; scene.add(r); WORLD.ripples.push(r);')
 .replace('const ridgeMap = tx(texRidge(), { wrap: THREE.RepeatWrapping, repeat: [1.7, 1] });',
          'const ridgeMap = tx(texRidge(), { wrap: THREE.RepeatWrapping, repeat: [1.7, 1] }); WORLD.ridgeMap = ridgeMap;')
 .replace('</head>','<link rel="stylesheet" href="/portfolio.css"><link rel="stylesheet" href="/weather.css?v=6"></head>')
 .replace('<script src="secret-pathways-assets/three.min.js">','<script src="/gsap.min.js"></script><script src="/ScrollTrigger.min.js"></script><script src="/portfolio.js?v=2"></script><script defer src="/weather.js?v=5"></script>$&'))


