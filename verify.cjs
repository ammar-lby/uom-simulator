const fs = require('fs'),
  path = require('path'),
  { pathToFileURL } = require('url'),
  pw = require('playwright-core')
let src = fs.readFileSync('game.js', 'utf8')
let qa = `
window.checkStops=()=>{
 const result=[]
 for(let [i,[name,x,z]] of stops.entries()){
 go(i)
 let startBlocked=solid(pos.x,pos.z),beeBlocked=solid(x,z)
 keys.add('KeyW');keys.add('ShiftLeft')
 for(let j=0;j<280&&!found.has(i);j++)update(1/60)
 result.push([name,startBlocked,beeBlocked,found.has(i),pos.x.toFixed(2),pos.z.toFixed(2)])
 }
 for(let i=8;i<destinations.length;i++){
  go(i);update(1/60);display()
  result.push([destinations[i][0],solid(pos.x,pos.z)?'Blocked':'Clear',solid(camera.position.x,camera.position.z,camera.position.y)?'Camera blocked':'Camera clear',pos.x,pos.z])
 }
 go(0);keys.add('KeyW');keys.add('ShiftLeft')
 for(let i=0;i<240;i++)update(1/60)
 result.push(['Through arch',pos.z])
 for(let i=0;i<350;i++)update(1/60)
 result.push(['Collision',pos.z,!solid(pos.x,pos.z)])
 leap();update(.05);result.push(['Jump',jump>0])
 go(1);display()
 result.push(['Rendering',renderer.info.render.calls,renderer.info.render.triangles,renderer.getContext().getError()])
 return result
}
`
let page = fs.readFileSync('dist/Manchester Simulator.html', 'utf8')
let js = require('esbuild').buildSync({
  stdin: { contents: src + qa, resolveDir: process.cwd() },
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'none',
}).outputFiles[0].text
fs.writeFileSync(
  'qa.html',
  page.slice(0, page.lastIndexOf('<script>') + 8) +
    js +
    '</script></body></html>',
)
;(async () => {
  let browser = await pw.chromium.launch({
    executablePath:
      'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    headless: true,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  })
  try {
    let p = await browser.newPage({
      viewport: { width: 1000, height: 620 },
      offline: true,
    })
    p.on('pageerror', (e) => console.log(e))
    await p.goto(pathToFileURL(path.resolve('qa.html')).href)
    console.log(await p.evaluate(() => window.checkStops()))
    await p.screenshot({ path: 'quad.jpg' })
  } finally {
    await browser.close()
  }
})()
