// Films a short trailer of the real game, frame by frame, on the graphics chip.
//   node tools/film.cjs out.mp4            the whole film (needs ffmpeg on the PATH)
//   node tools/film.cjs outDir --stills    the start, middle and end of every shot, for checking
const open = require('./browser.cjs'), fs = require('fs'), path = require('path'), { spawn } = require('child_process')
const W = 1920, H = 1080, FPS = 30
const extra = `
let cam=null, shot=null
const up=camera.updateProjectionMatrix.bind(camera)
camera.updateProjectionMatrix=()=>{ if(cam){camera.view=null;camera.fov=cam.fov;camera.position.set(...cam.at);camera.up.set(0,1,0);camera.lookAt(...cam.look);actor.visible=!!cam.actor} up() }
window.requestAnimationFrame=()=>0
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k), soft=k=>k*k*(3-2*k)
const glide=(from,to,look,look2=look,fov=52)=>({ start(){go(0);pos.set((look[0]+from[0])/2,0,(look[2]+from[2])/2)}, step(k){let e=k*.7+soft(k)*.3;cam={at:mix(from,to,e),look:mix(look,look2,e),fov};shadow((from[0]+look[0])/2,(from[2]+look[2])/2);clock+=1/${FPS}} })
const tick=()=>{for(let i=0;i<2;i++){clock+=1/${FPS * 2};update(1/${FPS * 2});ease(1/${FPS * 2})}}
const reelShots=[
 ['hall',3.6,glide([-31,1.9,42],[-14,8,58],[-6,10,6],[6,17,4],58)],
 ['arch',4.6,{ start(){go(0);safe=1e9;cam=null;found.clear()}, step(k){keys.add('KeyW');if(k>.12)keys.add('ShiftLeft');pitch=.06;tick()} }],
 ['museum',3,glide([52,1.8,30],[86,5,31],[84,9,2],[98,11,2],58)],
 ['library',3.2,glide([-74,2,-98],[-50,8,-104],[-48,9,-156],[-46,14,-156],58)],
 ['bike',4.2,{ start(){go(0);safe=1e9;cam=null;ride(true);pos.set(-60,0,roadZ(-60)-2.2);yaw=-Math.PI/2;face=Math.PI/2;Object.assign(eye,{x:pos.x,z:pos.z,yaw});
    while(![0,1].every(i=>{let b=busAt(i,clock,roadZ);return i?b.x>45&&b.x<60:Math.abs(b.x-pos.x)>120}))clock+=1/60},
   step(){keys.add('KeyW');keys.add('ShiftLeft');let x=pos.x+11,z=roadZ(x)-2.2;yaw=Math.atan2(pos.x-x,pos.z-z);pitch=.1;tick()} }],
 ['bus',3.8,{ start(){go(0);safe=0;cam=null;while(Math.abs(busAt(0,clock,roadZ).x+15)>.2)clock+=1/60;let x=4;pos.set(x,0,busAt(0,clock,roadZ).z+6.4);yaw=0;velocity.set(0,0)},
   step(k){let b=busAt(0,clock,roadZ);if(!knock&&hits==this.h&&pos.z>b.z+.3)keys.add('KeyW');else keys.clear();this.h??=hits;tick();cam={at:[13+k*1.5,1.5,pos.z*.25+roadZ(4)*.75+10.5],look:[pos.x*.75+1,1.5+jump*.5,roadZ(4)*.8+pos.z*.2],fov:58,actor:true}} }],
 ['green',2.8,glide([224,2.2,-66],[235,6,-49],[256,8,-44],[262,9,-34],60)],
 ['sun',5.6,glide([64,17,-92],[34,50,-128],[-8,14,-10],[-40,22,20],56)],
]
window.film={ list:reelShots.map(([name,s])=>[name,Math.round(s*${FPS})]),
 start(i){keys.clear();ride(false);quest.stop();shot=reelShots[i][2];cam=null;shot.h=undefined;shot.start();renderer.setSize(${W},${H},false);aspect=camera.aspect=${W}/${H};fx?.resize(${W},${H});if(fx)fx.level=2;eye.fov=62;lastCull.x=1e9},
 frame(k,keep){keys.clear();shot.step(k);display();return keep?view.toDataURL('image/jpeg',.96):''} }
window.ready=true`
// The street nameplate, drawn once and laid over the first and last shots
const plate = (html) => {
  const font = (n, w) => 'url(data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, '../node_modules/@fontsource', n, 'files', n + '-latin-' + w + '-normal.woff2'), 'base64') + ')'
  return `<style>@font-face{font-family:C;src:${font('barlow-condensed', 700)}}@font-face{font-family:B;src:${font('barlow', 600)}}
body{margin:0;width:${W}px;height:${H}px;color:#fff;font:600 40px B;text-shadow:0 2px 14px #000a}
.box{position:absolute;left:96px;bottom:92px}b{display:inline-block;font:700 128px/.94 C;color:#111;background:#fff;padding:20px 34px 24px;border-radius:8px;box-shadow:inset 0 0 0 6px #fff,inset 0 0 0 10px #111,0 8px 40px #0006;text-shadow:none}
p{margin:26px 0 0}</style><div class=box>${html}</div>`
}
;(async () => {
  const [out, flag] = process.argv.slice(2),
    stills = flag == '--stills'
  if (stills) fs.mkdirSync(out, { recursive: true })
  const crews = [await open(extra, { width: W, height: H }, true), await open(extra, { width: W, height: H }, true)],
    list = await crews[0].p.evaluate(() => window.film.list),
    parts = crews.map((_, c) => out + '.' + c + '.mp4'),
    run = (args, stdin = 'ignore') => {
      let ff = spawn('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: [stdin, 'inherit', 'inherit'] })
      return [ff, new Promise((ok, no) => ff.on('error', no).on('close', (code) => (code ? no(Error('ffmpeg ' + code)) : ok())))]
    }
  // Two browsers film half the shots each
  await Promise.all(
    crews.map(async ({ p, errors }, c) => {
      let [ff, done] = stills ? [] : run(['-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', '-pix_fmt', 'yuv420p', parts[c]], 'pipe')
      for (let [i, [name, n]] of list.entries()) {
        if (i < list.length / 2 != !c) continue
        await p.evaluate((i) => window.film.start(i), i)
        for (let f = 0; f < n; f++) {
          let keep = !stills || [0, n >> 1, n - 1].includes(f),
            url = await p.evaluate(([k, keep]) => window.film.frame(k, keep), [f / (n - 1), keep])
          if (!keep) continue
          let jpg = Buffer.from(url.split(',')[1], 'base64')
          if (stills) fs.writeFileSync(path.join(out, i + '-' + name + '-' + f + '.jpg'), jpg)
          else if (!ff.stdin.write(jpg)) await new Promise((go) => ff.stdin.once('drain', go))
        }
      }
      ff?.stdin.end()
      await done
      if (errors.length) console.log('ERRORS', [...new Set(errors)].slice(0, 4).join('\n').slice(0, 2500))
    }),
  )
  if (!stills) {
    let page = await crews[0].browser.newPage({ viewport: { width: W, height: H } }),
      cards = ['<b>MANCHESTER<br>SIMULATOR</b>', '<b>MANCHESTER<br>SIMULATOR</b><p>Play it in your browser · ammar-lby.github.io/uom-simulator</p>'],
      files = cards.map((_, i) => out + '.' + i + '.png'),
      total = list.reduce((s, [, n]) => s + n, 0) / FPS
    for (let [i, html] of cards.entries()) {
      await page.setContent(plate(html))
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ path: files[i], omitBackground: true })
    }
    let fade = (a, b) => 'format=rgba,fade=in:st=' + a + ':d=0.4:alpha=1,fade=out:st=' + b + ':d=0.4:alpha=1',
      [, done] = run([
        '-i', parts[0], '-i', parts[1], '-loop', '1', '-t', total, '-i', files[0], '-loop', '1', '-t', total, '-i', files[1],
        '-filter_complex', '[0][1]concat=n=2[v];[2]' + fade(0.3, 2.9) + '[a];[3]' + fade(total - 4.6, total) + '[b];[v][a]overlay[c];[c][b]overlay=shortest=1',
        '-r', FPS, '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out,
      ])
    await done
    for (let f of [...parts, ...files]) fs.unlinkSync(f)
    console.log(out, total.toFixed(1) + ' s')
  }
  for (let { browser } of crews) await browser.close()
})()
