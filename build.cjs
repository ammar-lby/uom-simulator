const fs = require('fs'),
  esbuild = require('esbuild')
let code = esbuild.buildSync({
  entryPoints: ['game.js'],
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'none',
  format: 'esm',
  target: 'es2022',
}).outputFiles[0].text
let html = fs.readFileSync('page.html', 'utf8')
for (let [tag, name, weight] of [
  ['FREDOKA', 'barlow-condensed', 700],
  ['NUNITO', 'barlow', 600],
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
  'node_modules/@fontsource/barlow-condensed',
  'node_modules/@fontsource/barlow',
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
// The same page, served by GitHub Pages from docs/
fs.mkdirSync('docs', { recursive: true })
fs.writeFileSync('docs/index.html', html)
fs.writeFileSync('docs/.nojekyll', '')
fs.copyFileSync('preview.png', 'docs/preview.png')
