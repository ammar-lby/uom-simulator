# How Manchester Simulator works

One HTML file holds the game, the map and the fonts. There is no server and nothing is downloaded while playing.

```mermaid
flowchart LR
  osm[OpenStreetMap extract] --> bake[bake.cjs]
  bake --> data[data.json<br/>footprints in metres]
  data --> world[world.js<br/>ground, walls, collision grid]
  data --> kit[buildings/kit.js<br/>wall tools and materials]
  kit --> landmarks[21 hand-built landmarks]
  world --> game[game.js<br/>loop, controls, camera]
  landmarks --> game
  motion[motion.js<br/>pure maths] --> game
  quests[quests.js<br/>missions] --> game
  game --> post[post.js<br/>light and colour]
  post --> build[build.cjs] --> html[single HTML file]
```

## Coordinates

`bake.cjs` projects latitude and longitude to metres and rotates them so +x runs up Oxford Road. The origin is the front of Whitworth Arch. One unit is one metre everywhere, so a speed of 5.65 is 5.65 m/s.

## Collision

- Footprints are polygons with holes. A point is inside if a ray crosses the edges an odd number of times, so courtyards stay open.
- Shapes sit in a uniform grid of 12 m cells. A query looks at one cell instead of about a thousand buildings.
- Movement is split into steps of at most 0.21 m, so a bike at full speed cannot pass through a wall.
- On contact, the player moves to the closest point on the nearest edge. That gives sliding along walls without special cases.
- Trees and posts are circles, with a small sideways nudge so a head-on approach goes round.

Press **I** in the game to see the collision shapes.

## Camera and timing

- All easing uses `1 - exp(-rate * dt)`. It reaches the same place at 30, 60 or 144 frames a second, and a unit test checks that.
- Frame times are averaged before they move anything, which hides small stutters.
- The camera checks its path for walls, then checks its final position again, because it trails behind the player. A 20,000-frame walk recorded no frame inside a wall.

## Rendering

| Problem | What the game does |
| --- | --- |
| Thousands of small parts per building | Each landmark merges into one mesh per material |
| Glazing bars cost vertices when far away | Thin parts go in 40 m tiles that draw only within about 62 m |
| Hundreds of signs | One shared texture and one draw call |
| A crowd of 24 | One mesh, with the walking animation in the vertex shader |
| Trees | Instanced, with a light model beyond 42 m |
| Three kinds of ordinary wall | One texture array, so one material |
| Brick up close | Drawn by the shader in world space, fading out before it shimmers |
| Hidden walls behind near ones | Nearest meshes draw first |
| Smeared kerbs and lawns | Roads, paths, lawns and markings are flat geometry painted in order over one slab, so edges stay sharp at any distance. Only soft shade under walls and trees is an image |
| Soft picture | Auto detail starts at the screen's own resolution |
| Slow graphics chips | Auto detail gives up effects first, then lowers the render size, checks that it helped, then shortens the view. It ignores throttled background tabs and recovers when there is room |
| Battery savers that cap the browser at 30 frames a second | When frames arrive slowly, the game times how long one takes to draw. If drawing is quick, the picture stays sharp and a message says why it is not smoother |
| Stutter on first sight of a building | Every mesh and shader is drawn once behind the loading screen |

### Finishing passes

`post.js` draws the scene into a high dynamic range target with 4× antialiasing, then adds:

1. **Contact shadows** at half size: 12 samples around each pixel, rebuilt from the depth buffer and smoothed without crossing edges.
2. **Sun shafts** at quarter size, only when the camera faces the sun.
3. **Glow** from bright windows, signs and sky, through five shrinking copies.
4. **Colour:** light sharpening, a soft limit on bright areas, contrast, a slight vignette and dithering so the sky does not band.

Software rendering skips all of this.

### Measured effect

Frame times at 1366 × 768 in software rendering, on two CPU cores with no graphics card. These compare versions with each other. They are not what a player sees.

| View | Before the speed pass | After it |
| --- | --- | --- |
| Whitworth Arch | 576 ms | 123 ms |
| Manchester Museum | 449 ms | 104 ms |
| Alliance Manchester Business School | 522 ms | 132 ms |

The detailed Main Library and Old Quadrangle were added later and cost about 10 to 30% in the views near them. Run `npm run bench` for current numbers on your machine.

## Testing

| Command | What it covers |
| --- | --- |
| `npm test` | Point in polygon, closest point, grid against a full scan, easing, bus paths and impacts, map data, credits, offline build |
| `npm run verify` | A bot finds its own routes with A*, reaches every destination, bee and sign, finishes all eight missions, gets hit by six buses and runs the finishing passes once. It also checks that a refused mouse capture is retried, and that the picture keeps its shape and your character stays in view at seven window sizes |
| `npm run bench` | Frame time, draw calls and triangles at five fixed viewpoints |

GitHub Actions runs the build, the unit tests and the bot on every push to `main`. It also fails if the committed build does not match the source.

## Known limits

- Building heights are estimated from storeys in photos. The map has none for these buildings.
- The ground is level.
- Speed has been measured on one laptop, at 1920 × 1200 with every effect on and plugged in, during a full-speed bike ride. Its built-in AMD Radeon 760M averaged 88 frames a second (about 12 ms a frame) and its NVIDIA RTX 4050 175 to 180 (about 4 ms). On battery saver the browser itself held every page to about 30. Other hardware has not been tested.
