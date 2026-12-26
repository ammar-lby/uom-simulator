// Opens a debug build of the game in a local Chrome or Edge. Used by verify.cjs and tools/snap.cjs.
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url')
const pw = require('playwright-core'), esbuild = require('esbuild')
const found = [
  process.env.CHROME_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((f) => f && fs.existsSync(f))
// Software drawing by default, so results match on any machine. Pass true to use the real graphics chip.
module.exports = async (extra, viewport, gpu = false) => {
  let root = path.join(__dirname, '..'), page = fs.readFileSync(path.join(root, 'dist/Manchester Simulator.html'), 'utf8')
  let js = esbuild.buildSync({
    stdin: { contents: fs.readFileSync(path.join(root, 'game.js'), 'utf8') + extra, resolveDir: root },
    bundle: true, minify: true, write: false, legalComments: 'none', format: 'esm', target: 'es2022',
  }).outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
  let file = path.join(root, 'qa.html')
  fs.writeFileSync(file, page.slice(0, page.lastIndexOf('<script type="module">') + 22) + js + '</script></body></html>')
  let browser = await pw.chromium.launch({
    executablePath: found, headless: true,
    args: gpu
      ? ['--ignore-gpu-blocklist', '--enable-gpu', ...(process.platform == 'win32' ? ['--use-angle=d3d11'] : [])]
      : ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'],
  })
  let p = await browser.newPage({ viewport, offline: true }), errors = []
  // Even a hidden browser can capture the real mouse, so a test must never ask for it
  await p.addInitScript(() => (Element.prototype.requestPointerLock = () => Promise.reject(Error('no mouse capture in tests'))))
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => m.type() == 'error' && errors.push(m.text()))
  await p.goto(pathToFileURL(file).href)
  await p.waitForFunction(() => window.ready, null, { timeout: 120000 })
  return { browser, p, errors }
}
