// Films a short trailer of the real game, frame by frame, on the graphics chip.
//   node tools/film.cjs out.mp4            the whole film (needs ffmpeg on the PATH)
//   node tools/film.cjs outDir --stills    the start, middle and end of every shot, for checking
const open = require('./browser.cjs'), fs = require('fs'), path = require('path'), { spawn } = require('child_process'), score = require('./score.cjs')
const W = 1920, H = 1080, FPS = 60, CREWS = 3
const extra = `
import { missions } from './quests'
let cam=null, shot=null
const up=camera.updateProjectionMatrix.bind(camera)
camera.updateProjectionMatrix=()=>{ if(cam){camera.view=null;camera.fov=cam.fov;camera.position.set(...cam.at);camera.up.set(0,1,0);camera.lookAt(...cam.look);actor.visible=!!cam.actor} up() }
window.requestAnimationFrame=()=>0
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k), soft=k=>k*k*(3-2*k)
const glide=(from,to,look,look2=look,fov=52)=>({ start(){go(0);pos.set((look[0]+from[0])/2,0,(look[2]+from[2])/2)}, step(k){let e=k*.7+soft(k)*.3;cam={at:mix(from,to,e),look:mix(look,look2,e),fov};shadow((from[0]+look[0])/2,(from[2]+look[2])/2);clock+=1/${FPS}} })
const toward=(x,z)=>{yaw=Math.atan2(pos.x-x,pos.z-z);keys.add('KeyW')}
const tick=()=>{clock+=1/${FPS};update(1/${FPS});ease(1/${FPS})}
const reelShots=[
 ['hall',4,glide([-31,1.9,42],[-14,8,58],[-6,10,6],[6,17,4],58)],
 ['arch',4,{ start(){go(0);safe=1e9;found.clear()}, step(k){keys.add('KeyW');if(k>.1)keys.add('ShiftLeft');pitch=.06;tick()} }],
 ['museum',2,glide([56,1.8,30],[82,4.4,31],[86,9,2],[97,11,2],58)],
 ['library',2,glide([-72,2.2,-99],[-56,6,-103],[-48,9,-156],[-47,13,-156],58)],
 ['green',2,glide([225,2.4,-65],[234,5.4,-50],[256,8,-44],[261,9,-36],60)],
 ['wires',4,(()=>{let g=glide([-30,13,62],[14,19,58],[-6,8,0],[8,12,-4],58),wire=(on)=>scene.traverse(o=>{if(o.isMesh&&o!==dome&&o.material.wireframe!==on)o.material.wireframe=on});
   return { start(){g.start();wire(true)}, step(k){g.step(k);if(k>=.5)wire(false)}, end(){wire(false)} }})()],
 ['bike',3,{ start(){go(0);safe=1e9;ride(true);pos.set(-62,0,roadZ(-62)-2.2);yaw=-Math.PI/2;face=Math.PI/2;Object.assign(eye,{x:pos.x,z:pos.z,yaw});velocity.set(0,-15);
    while(!(busAt(1,clock,roadZ).x>38&&busAt(1,clock,roadZ).x<42))clock+=1/60},
   step(){keys.add('ShiftLeft');let x=pos.x+11;toward(x,roadZ(x)-2.2);pitch=.1;tick()} }],
 ['bus',4,{ start(){go(0);safe=0;while(Math.abs(busAt(0,clock,roadZ).x+15)>.2)clock+=1/60;pos.set(4,0,busAt(0,clock,roadZ).z+6.4);yaw=0;velocity.set(0,0);this.h=hits},
   step(k){let b=busAt(0,clock,roadZ);if(!knock&&hits==this.h&&pos.z>b.z+.3)keys.add('KeyW');tick();cam={at:[11+k*1.5,1.5,pos.z*.25+roadZ(4)*.75+9.5],look:[pos.x*.75+1,1.5+jump*.5,roadZ(4)*.8+pos.z*.2],fov:56,actor:true}} }],
 ['rain',3,{ start(){go(0);safe=1e9;quest.start(missions.find(m=>m.id=='brolly'));pos.set(-24.5,0,11.2);let x=-40,z=12;yaw=Math.atan2(pos.x-x,pos.z-z);face=yaw+pi;Object.assign(eye,{x:pos.x,z:pos.z,yaw});velocity.set(0,-5)}, step(k){toward(-40,12);if(Math.hypot(pos.x+40,pos.z-12)<1.6)keys.clear();pitch=.08;tick()}, end(){quest.stop()} }],
 ['grad',3,{ start(){go(0);safe=1e9;this.was=style;dress([style[0],style[1],style[2],3]);pos.set(0,0,27);face=0;let n=scene.children.length;quest.confetti();this.bits=scene.children[n];let a=this.bits.geometry.attributes.position;for(let i=0;i<a.count;i++)if(a.getZ(i)>30)a.setZ(i,a.getZ(i)-13)},
   step(k){if((k>.1&&!this.a)||(k>.5&&!this.b)){k>.45?this.b=1:this.a=1;leap()}tick();face=0;this.bits.position.y=1-k*8;cam={at:[Math.sin(k*1.1-.5)*4.2,1.2+k*.5,33.4-k*.8],look:[0,2.2+k*.5,22],fov:60,actor:true}}, end(){scene.remove(this.bits);dress(this.was)} }],
 ['sun',5,glide([48,31,-104],[26,50,-130],[-8,25,-4],[-38,38,24],60)],
]
let bees=0,struck=0,events=[]
window.film={ events:()=>events, end(){shot.end?.();shot=null}, list:reelShots.map(([name,s])=>[name,Math.round(s*${FPS})]),
 start(i){keys.clear();ride(false);quest.stop();shot=reelShots[i][2];cam=null;shot.start();bees=found.size;struck=hits;renderer.setSize(${W},${H},false);aspect=camera.aspect=${W}/${H};fx?.resize(${W},${H});if(fx)fx.level=2;eye.fov=62;lastCull.x=1e9},
 frame(k,keep){keys.clear();shot.step(k);if(found.size>bees)events.push(['bee',k]);if(hits>struck)events.push(['hit',k]);bees=found.size;struck=hits;display();return keep?view.toDataURL('image/jpeg',.96):''} }
window.ready=true`
// Words over the picture: [first shot, last shot, text]. The nameplate opens and closes the film.
const NAME = '<b>MANCHESTER<br>SIMULATOR</b>'
const captions = [
  ['hall', 'hall', NAME + '<p>My university campus, as a game</p>'],
  ['arch', 'arch', '<i>Walk the real campus</i>'],
  ['museum', 'green', '<i>20+ landmarks, modelled in code</i>'],
  ['wires', 'wires', '<i>Built from real map data, at 1:1 scale</i>'],
  ['bike', 'bike', '<i>Cycle down Oxford Road</i>'],
  ['bus', 'bus', '<i>Look both ways</i>'],
  ['rain', 'rain', '<i>Yes, it rains</i>'],
  ['grad', 'grad', '<i>Go from Fresher to Graduate</i>'],
  ['sun', 'sun', NAME + '<p>Play it free in your browser<br><u>ammar-lby.github.io/uom-simulator</u></p>'],
]
const card = (html) => {
  const font = (n, w) => 'url(data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, '../node_modules/@fontsource', n, 'files', n + '-latin-' + w + '-normal.woff2'), 'base64') + ')'
  return `<style>@font-face{font-family:C;src:${font('barlow-condensed', 700)}}@font-face{font-family:B;src:${font('barlow', 600)}}
body{margin:0;width:${W}px;height:${H}px;color:#fff;font:600 46px/1.35 B;text-shadow:0 2px 6px #0008,0 2px 24px #000c}
.box{position:absolute;left:90px;bottom:84px}b{display:inline-block;font:700 136px/.94 C;color:#111;background:#fff;padding:20px 34px 24px;border-radius:8px;box-shadow:inset 0 0 0 6px #fff,inset 0 0 0 10px #111,0 8px 40px #0006;text-shadow:none}
i{display:inline-block;font:700 74px/1 C;color:#111;background:#ffc629;padding:16px 28px 20px;border-radius:8px;box-shadow:0 8px 36px #0005;text-shadow:none}
p{margin:26px 0 0}u{color:#ffd65c;text-decoration:none}</style><div class=box>${html}</div>`
}
;(async () => {
  const [out, flag] = process.argv.slice(2),
    stills = flag == '--stills',
    started = Date.now()
  if (stills) fs.mkdirSync(out, { recursive: true })
  const crews = []
  for (let i = 0; i < CREWS; i++) crews.push(await open(extra, { width: W, height: H }, true))
  const list = await crews[0].p.evaluate(() => window.film.list),
    starts = list.map((_, i) => list.slice(0, i).reduce((s, [, n]) => s + n, 0) / FPS),
    total = list.reduce((s, [, n]) => s + n, 0) / FPS,
    part = (i) => out + '.' + i + '.mp4',
    todo = list.map((_, i) => i).sort((a, b) => list[b][1] - list[a][1]),
    events = [],
    run = (args, stdin = 'ignore') => {
      let ff = spawn('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: [stdin, 'inherit', 'inherit'] })
      return [ff, new Promise((ok, no) => ff.on('error', no).on('close', (code) => (code ? no(Error('ffmpeg ' + code)) : ok())))]
    }
  // Several browsers share out the shots, longest first
  await Promise.all(
    crews.map(async ({ p, errors }) => {
      for (let i; (i = todo.shift()) != null; ) {
        let [name, n] = list[i],
          [ff, done] = stills ? [] : run(['-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '8', '-pix_fmt', 'yuv420p', part(i)], 'pipe'),
          seen = await p.evaluate((i) => (window.film.start(i), window.film.events().length), i)
        for (let f = 0; f < n; f++) {
          let keep = !stills || [0, n >> 1, n - 1].includes(f),
            url = await p.evaluate(([k, keep]) => window.film.frame(k, keep), [f / (n - 1), keep])
          if (!keep) continue
          let jpg = Buffer.from(url.split(',')[1], 'base64')
          if (stills) fs.writeFileSync(path.join(out, String(i).padStart(2, 0) + '-' + name + '-' + String(f).padStart(3, 0) + '.jpg'), jpg)
          else if (!ff.stdin.write(jpg)) await new Promise((go) => ff.stdin.once('drain', go))
        }
        for (let [kind, k] of (await p.evaluate(() => (window.film.end(), window.film.events()))).slice(seen)) events.push([kind, starts[i] + (k * n) / FPS])
        ff?.stdin.end()
        await done
      }
      if (errors.length) console.log('ERRORS', [...new Set(errors)].slice(0, 4).join('\n').slice(0, 2500))
    }),
  )
  for (let e of [...events]) if (e[0] == 'hit') events.push(['horn', e[1] - 0.75])
  console.log('events', JSON.stringify(events))
  if (!stills) {
    let page = await crews[0].browser.newPage({ viewport: { width: W, height: H } }),
      png = (i) => out + '.' + i + '.png',
      wav = out + '.wav',
      at = (name) => list.findIndex(([n]) => n == name),
      n = list.length
    for (let [i, [, , html]] of captions.entries()) {
      await page.setContent(card(html))
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ path: png(i), omitBackground: true })
    }
    fs.writeFileSync(wav, score(total, events))
    let words = captions.map(([a, b], i) => {
        let from = starts[at(a)] + (i ? 0.25 : 0.4),
          to = starts[at(b)] + list[at(b)][1] / FPS - (i == captions.length - 1 ? 0 : 0.35)
        return '[' + (n + i) + ']format=rgba,fade=in:st=' + from + ':d=0.25:alpha=1,fade=out:st=' + (to - 0.2) + ':d=0.2:alpha=1[w' + i + '];[v' + i + '][w' + i + "]overlay=enable='between(t," + from + ',' + to + ")'[v" + (i + 1) + ']'
      }),
      [, done] = run([
        ...list.flatMap((_, i) => ['-i', part(i)]),
        ...captions.flatMap((_, i) => ['-loop', '1', '-framerate', FPS, '-t', total, '-i', png(i)]),
        '-i', wav,
        '-filter_complex', list.map((_, i) => '[' + i + ']').join('') + 'concat=n=' + n + '[v0];' + words.join(';') + ';[v' + captions.length + ']fade=in:d=0.3,fade=out:st=' + (total - 0.5) + ':d=0.5[v]',
        '-map', '[v]', '-map', n + captions.length + ':a', '-t', total, '-r', FPS,
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out,
      ])
    await done
    for (let f of [...list.map((_, i) => part(i)), ...captions.map((_, i) => png(i)), wav]) fs.unlinkSync(f)
    console.log(out, total + ' s, made in ' + Math.round((Date.now() - started) / 1000) + ' s')
  }
  for (let { browser } of crews) await browser.close()
})()
