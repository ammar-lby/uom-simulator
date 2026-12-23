// node tools/snap.cjs outDir name:x,y,z,tx,ty,tz[,fov[,time]] ...   Photo-match snapshots of the real scene.
const open = require('./browser.cjs'), fs = require('fs')
const extra = `
state='snap';show('menu',false);show('footer',false);show('shade',false);show('top',false)
window.snap=(x,y,z,a,b,c,fov=60,t=0)=>{ if(t!==time) setLight(t)
 lastCull.x=1e9;survey(x,z);actor.visible=false;shadow((x+a)/2,(z+c)/2);renderer.shadowMap.needsUpdate=true
 renderer.setSize(1200,760,false);camera.aspect=1200/760;camera.fov=fov;camera.near=.3;camera.position.set(x,y,z);camera.lookAt(a,b,c);camera.updateProjectionMatrix()
 cloud.position.copy(camera.position);dome.position.copy(camera.position);renderer.render(scene,camera)
 return [view.toDataURL('image/jpeg',.88),renderer.info.render.calls,renderer.info.render.triangles,renderer.getContext().getError()]}
window.ready=true`
;(async () => {
  let [dir, ...views] = process.argv.slice(2)
  fs.mkdirSync(dir, { recursive: true })
  let { browser, p, errors } = await open(extra, { width: 1200, height: 760 })
  for (let v of views) {
    let [name, n] = v.split(':')
    let [url, ...stats] = await p.evaluate((a) => window.snap(...a), n.split(',').map(Number))
    fs.writeFileSync(dir + '/' + name + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
    console.log(name, 'draws', stats[0], 'triangles', stats[1], 'glError', stats[2])
  }
  if (errors.length) console.log('ERRORS', [...new Set(errors)].slice(0, 5).join('\n').slice(0, 3000))
  await browser.close()
})()
