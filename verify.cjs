// Plays the built game in a headless browser: every destination, bee, sign and mission.
// Run after `node build.cjs`. Set CHROME_PATH if Chrome or Edge is somewhere unusual.
const open = require('./tools/browser.cjs')
const extra = `
const G=1.5,free=(x,z)=>{for(const [a,b] of [[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6]])if(solid(x+a,z+b))return false
 const E=-.476*x+.87944*z,S=-.87944*x-.476*z;return E<379&&E>-481&&S<432&&x<505}
function route(x0,z0,x1,z1){ const key=(i,j)=>i*4096+j, I=Math.round(x0/G)+1024,J=Math.round(z0/G)+1024,A=Math.round(x1/G)+1024,B=Math.round(z1/G)+1024
 const from=new Map([[key(I,J),0]]),open=[[0,0,I,J]],push=(n)=>{open.push(n);let i=open.length-1;while(i){let p=(i-1)>>1;if(open[p][0]<=open[i][0])break;[open[p],open[i]]=[open[i],open[p]];i=p}},pop=()=>{let r=open[0],l=open.pop();if(open.length){open[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=open.length)break;if(c+1<open.length&&open[c+1][0]<open[c][0])c++;if(open[i][0]<=open[c][0])break;[open[i],open[c]]=[open[c],open[i]];i=c}}return r}
 const cost=new Map([[key(I,J),0]]);let n=0
 while(open.length&&n++<400000){const [,g,i,j]=pop();if(Math.abs(i-A)<=1&&Math.abs(j-B)<=1){let out=[[x1,z1]],k=key(i,j);while(k){const a=Math.floor(k/4096),b=k%4096;out.push([(a-1024)*G,(b-1024)*G]);k=from.get(k)}return out.reverse()}
  if(g>cost.get(key(i,j)))continue
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=i+a,v=j+b,k=key(u,v),c=g+Math.hypot(a,b);if(c<(cost.get(k)??1e9)&&free((u-1024)*G,(v-1024)*G)){cost.set(k,c);from.set(k,key(i,j));push([c+Math.hypot(u-A,v-B),c,u,v])}}}
 return null}
function walk(p,stop,sprint,max=16000){ const path=route(pos.x,pos.z,...p);if(!path)return 'NO ROUTE to '+p.map(Math.round);let i=1,n=0
 while(n++<max&&state=='play'&&!stop()){ while(i<path.length-1&&Math.hypot(path[i][0]-pos.x,path[i][1]-pos.z)<(riding?2.6:1.3))i++
  const [x,z]=path[Math.min(i,path.length-1)];yaw=Math.atan2(pos.x-x,pos.z-z);keys.clear()
  if(!(quest.run?.waiting&&Math.hypot(p[0]-pos.x,p[1]-pos.z)<2)&&!hold())keys.add('KeyW');if(sprint)keys.add('ShiftLeft');clock+=1/60;update(1/60)}
 keys.clear();return n>=max?'STUCK at '+pos.x.toFixed(0)+','+pos.z.toFixed(0):null}
let hold=()=>quest.run?.group.length>0&&quest.run.group.some(v=>Math.hypot(v.x-pos.x,v.z-pos.z)>16)
window.checkPlaces=()=>{ let bad=[]
 destinations.forEach(([name,x,z],i)=>{go(i);update(1/60);ease(1/60);display();if(solid(pos.x,pos.z))bad.push(name+': spawn blocked');if(solid(camera.position.x,camera.position.z,camera.position.y))bad.push(name+': camera inside wall')})
 found.clear();stops.forEach(([name,x,z],i)=>{go(0);let e=walk([x,z],()=>found.has(i),true);if(!found.has(i))bad.push('Bee '+name+' '+e)})
 guide.forEach(([name,x,z],i)=>{if(solid(x,z))bad.push('Sign inside building: '+name);let near=null;for(let a=0;a<12;a++){let u=x+2*Math.sin(a),v=z+2*Math.cos(a);if(free(u,v))near=[u,v]}
  if(!near)return bad.push('Sign unreachable: '+name);pos.set(near[0],0,near[1]);state='play';update(1/60);if(quest.context()!=='Read about '+name)bad.push('Sign prompt: '+name+' -> '+quest.context());quest.act();if(state!='card')bad.push('Card did not open');resume()
  if(!route(0,29,...near))bad.push('No route to sign '+name)})
 if(quest.save.seen.length!=guide.length)bad.push('Field guide '+quest.save.seen.length)
 return bad}
window.playMission=(id,sprint)=>{ const m=missions.find(m=>m.id==id);quest.start(m);let why=null,guard=0
 while(quest.run&&guard++<40&&!why){const r=quest.run,i=r.i,s=m.steps[i],left=r.left?.length,p=(r.left?r.left.slice().sort((a,b)=>Math.hypot(a[0]-pos.x,a[1]-pos.z)-Math.hypot(b[0]-pos.x,b[1]-pos.z))[0]:s.at).slice(0,2)
  why=walk(p,()=>!quest.run||quest.run.i!=i||quest.run.left?.length!=left||(s.look&&Math.hypot(p[0]-pos.x,p[1]-pos.z)<1.5),sprint)
  if(quest.run&&s.look&&!why){yaw=Math.atan2(pos.x-s.look[0],pos.z-s.look[2]);pitch=-.12;dist=zoom;for(let k=0;k<20;k++){update(1/60);ease(1/60)}ease(1/60);display();quest.act();if(quest.run&&quest.run.i==i)why='Photo rejected: '+$('toast').textContent}}
 const out=[id,why||$('resultTitle').textContent,quest.save.best[id]?.toFixed(1),'gold '+m.gold,'limit '+m.limit,quest.rank()];if(why)quest.stop();ride(false);return out}
window.checkMoves=()=>{go(0);let a=pos.z;keys.add('KeyW');for(let i=0;i<60;i++)update(1/60);let w=a-pos.z;keys.clear();go(0);ride(true);keys.add('KeyW');keys.add('ShiftLeft');for(let i=0;i<60;i++)update(1/60);let b=29-pos.z;for(let i=0;i<240;i++)update(1/60);keys.clear();display();let r=[w.toFixed(1),b.toFixed(1),solid(pos.x,pos.z)];ride(false);leap();update(.05);return ['walk 1s',r[0],'bike 1s',r[1],'inside wall',r[2],'jump',jump>0]}
window.checkBus=()=>{ const out=[];quest.stop();go(0);ride(false);for(const i of [0,1])for(const mode of ['front','side','bike']){
 knock=null;safe=0;vy=jump=0;state='play';while(Math.abs(busAt(i,clock,roadZ).x-60)>30){clock+=1/60}
 const b=busAt(i,clock,roadZ),n0=hits;ride(mode=='bike');pos.set(b.x+b.dir*(mode=='side'?1:14),0,b.z);let up=0,t=0
 while(hits==n0&&t++<200){clock+=1/60;update(1/60)}
 let hit=hits>n0;t=0;while(knock&&t++<400){clock+=1/60;update(1/60);ease(1/60);if(t%40==0)display();up=Math.max(up,jump)}
 out.push(mode+(hit&&!knock&&up>.4&&!solid(pos.x,pos.z)&&Math.abs(pos.z-roadZ(pos.x))>5?' ok':' BAD')+' '+up.toFixed(1)+'m '+(t/60).toFixed(1)+'s')}ride(false);return out}
window.perf=()=>{let out=[];for(const i of [0,1,2,7,12,18]){go(i);update(1/60);ease(1/60);display();out.push(destinations[i][0]+': '+renderer.info.render.calls+' draws, '+renderer.info.render.triangles+' triangles')}out.push('glError '+renderer.getContext().getError());return out}
window.checkFinish=()=>{ // The bot draws in software, which skips the finishing passes, so run them once here
 const f=finisher(renderer),out=[];go(0);f.resize(320,200)
 for(const [level,dir] of [[2,1],[2,-1],[1,1],[0,1]]){f.level=level;camera.position.set(0,3,0);camera.lookAt(-118*dir,20,104*dir);camera.updateMatrixWorld();f.render(scene,camera)
  const gl=renderer.getContext(),px=new Uint8Array(4);gl.readPixels(160,100,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);out.push(level+(px[0]+px[1]+px[2]>20&&!gl.getError()?' ok':' BAD'))}
 return out}
window.checkEditor=()=>{ // The whole character must be on screen, clear of the panel
 mode('custom');resize();display();camera.updateMatrixWorld();actor.updateMatrixWorld(true)
 const b=new T.Box3().setFromObject(actor),p=$('custom').firstElementChild.getBoundingClientRect(),xs=[],ys=[]
 for(const x of [-.75,.75])for(const y of [0,b.max.y])for(const z of [-.4,.4]){const v=new T.Vector3(x,y,29+z).project(camera);xs.push((v.x+1)/2*innerWidth);ys.push((1-v.y)/2*innerHeight)}
 const [l,r,t,d]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)]
 let shape='';for(const s of ['custom','menu','play']){mode(s);display();const e=camera.projectionMatrix.elements;if(Math.abs(e[5]/e[0]*innerHeight/innerWidth-1)>.02)shape+=' stretched in '+s}
 mode('menu');if(shape)return 'BAD'+shape;return l>=0&&r<=innerWidth&&t>=0&&d<=innerHeight&&(l>=p.right-12||d<=p.top+4)&&(d-t>innerHeight*.3||r-l>innerWidth*.3)?'ok':'BAD '+[l,r,t,d,p.right,p.top].map(Math.round)}
window.checkMouse=async()=>{ // A refused capture is tried again, and one wild reading does not spin the view
 const out=[],wait=ms=>new Promise(r=>setTimeout(r,ms)),real=view.requestPointerLock;let n=0,held=null
 Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>held})
 view.requestPointerLock=()=>++n<4?Promise.reject(Error('too soon')):(held=view,document.dispatchEvent(new Event('pointerlockchange')),Promise.resolve())
 lockMouse=true;resume();await wait(1300);out.push('capture retried '+(held===view||!fine.matches?'ok':'BAD'))
 const move=(x)=>{const e=new MouseEvent('mousemove');Object.defineProperty(e,'movementX',{value:x});Object.defineProperty(e,'movementY',{value:0});document.dispatchEvent(e)}
 held=view;for(let i=0;i<4;i++)move(5);let y=yaw;move(900);out.push('jump ignored '+(yaw===y?'ok':'BAD'))
 for(const x of [8,30,90,180,240])move(x);out.push('fast turn kept '+(Math.abs(y-yaw-548*.00255*sensitivity)<.01?'ok':'BAD'))
 delete document.pointerLockElement;view.requestPointerLock=real;mode('menu');return out}
window.ready=true`
;(async () => {
  let { browser, p, errors } = await open(
    "import { missions, guide } from './quests'\n" + extra,
    { width: 1000, height: 620 },
  )
  let fail = false
  try {
    let bad = await p.evaluate(() => window.checkPlaces())
    console.log('Places:', bad.length ? bad : 'all destinations, bees and signs reachable')
    fail ||= bad.length > 0
    for (let [id, sprint] of [['lecture', 1], ['coffee', 0], ['books', 1], ['tour', 0], ['photo', 1], ['brolly', 1], ['corridor', 1], ['grad', 0]]) {
      let r = await p.evaluate(([id, s]) => window.playMission(id, !!s), [id, sprint])
      console.log('Mission:', r.join(' | '))
      fail ||= !/🥇|🥈|🥉|graduated/.test(r[1])
    }
    console.log('Movement:', (await p.evaluate(() => window.checkMoves())).join(' '))
    let bus = await p.evaluate(() => window.checkBus())
    console.log('Bus:', bus.join(' | '))
    fail ||= bus.some((b) => b.includes('BAD'))
    let finish = await p.evaluate(() => window.checkFinish())
    console.log('Finishing passes:', finish.join(' | '))
    fail ||= finish.some((f) => f.includes('BAD'))
    let mouse = await p.evaluate(() => window.checkMouse())
    console.log('Mouse:', mouse.join(' | '))
    fail ||= mouse.some((m) => m.includes('BAD'))
    console.log((await p.evaluate(() => window.perf())).join('\n'))
    for (let [width, height] of [[1920, 950], [1280, 640], [2560, 1080], [1080, 1750], [960, 950], [390, 844], [844, 390]]) {
      await p.setViewportSize({ width, height })
      let r = await p.evaluate(() => window.checkEditor())
      console.log('Character screen', width + ' × ' + height + ':', r)
      fail ||= r != 'ok'
    }
    if (errors.length) (fail = true), console.log('Console errors:', [...new Set(errors)].slice(0, 6))
  } finally {
    await browser.close()
  }
  console.log(fail ? 'FAILED' : 'PASSED')
  process.exit(fail ? 1 : 0)
})()
