const fs = require('fs'),
  esbuild = require('esbuild')
let code = esbuild.buildSync({
  entryPoints: ['game.js'],
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'none',
  target: 'es2020',
}).outputFiles[0].text
let html = fs.readFileSync('page.html', 'utf8')
for (let [tag, name, weight] of [
  ['FREDOKA', 'jersey-10', 400],
  ['NUNITO', 'nunito-sans', 800],
])
  html = html.replace(
    tag,
    fs.readFileSync(
      'node_modules/@fontsource/' +
        name +
        '/files/' +
        name +
        '-latin-' +
        weight +
        '-normal.woff2',
      'base64',
    ),
  )
let notices = [
  'campus-toolkit',
  'node_modules/three',
  'node_modules/@fontsource/jersey-10',
  'node_modules/@fontsource/nunito-sans',
]
  .map((f) => f + '\n' + fs.readFileSync(f + '/LICENSE', 'utf8'))
  .join('\n\n')
html = html
  .replace('/*GAME*/', () => code.replace(/<\/script/gi, '<\\/script'))
  .replace(
    '</head>',
    () =>
      '<!--\n© OpenStreetMap contributors. Map data under ODbL 1.0. https://www.openstreetmap.org/copyright\n' +
      notices.replaceAll('--', '- -') +
      '\n--></head>',
  )
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync('dist/Manchester Simulator.html', html)
