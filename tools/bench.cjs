// npm run bench   Times full frames at fixed viewpoints, at one fixed size, and waits for the GPU each time.
// Compare runs from the same machine only. On a computer without a graphics card this measures software rendering.
const open = require('./browser.cjs')
const extra = `
window.bench=(i,w,h,n=12)=>{go(i);update(1/60);ease(1/60);renderer.setSize(w,h,false);camera.aspect=w/h
 const gl=renderer.getContext(),px=new Uint8Array(4),sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
 display();sync();const t=performance.now();for(let k=0;k<n;k++){clock+=1/60;update(1/60);ease(1/60);display()}sync()
 return {place:destinations[i][0],'frame ms':+((performance.now()-t)/n).toFixed(1),'draw calls':renderer.info.render.calls,triangles:renderer.info.render.triangles}}
window.chip=()=>gpu
window.ready=true`
;(async () => {
  let { browser, p } = await open(extra, { width: 1366, height: 768 })
  console.log(await p.evaluate(() => window.chip()))
  let rows = []
  for (let i of [0, 1, 2, 7, 12]) rows.push(await p.evaluate((i) => window.bench(i, 1366, 768), i))
  console.table(rows)
  await browser.close()
})()
