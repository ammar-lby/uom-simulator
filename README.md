# Manchester Simulator

Created by Ammar Alnwylaty. Built on [Matthew Yu](https://github.com/matthewyuart)'s open-source campus toolkit from [Stanford Simulator](https://stanfordsimulator.com/), which also inspired the idea.

**[Play it in your browser](https://ammar-lby.github.io/uom-simulator/)** · [How it works](ARCHITECTURE.md) · [Design notes](DESIGN.md)

[![Test](https://github.com/ammar-lby/uom-simulator/actions/workflows/test.yml/badge.svg)](https://github.com/ammar-lby/uom-simulator/actions/workflows/test.yml)

Explore the University of Manchester campus and Oxford Road in 3D. The streets and footprints come from OpenStreetMap. More than twenty landmarks are modelled from photos, including the Main Library, the Old Quadrangle, Manchester Museum and Alliance Manchester Business School. Take on eight missions from Fresher to Graduate, ride a bike, read the campus signs, find eight hidden bees and teleport between nineteen locations.

![Title screen](preview.png)

![Main Library in the game](preview-library.jpg)

![Being hit by the 42 bus](preview-bus.jpg)

![The Old Quadrangle in the game](preview-quad.jpg)

![University Green, under Alliance Manchester Business School](preview-ambs.jpg)

![Manchester Museum in the game](preview-museum.jpg)

## Play offline

Download [Manchester Simulator.html](dist/Manchester%20Simulator.html) with GitHub’s **Download raw file** button, then open it in a browser with WebGL 2 and hardware acceleration enabled. The game, map and fonts are all in that file.

| Action | Desktop |
| --- | --- |
| Walk or sprint | WASD or arrows, hold Shift to sprint |
| Look around | Move the mouse, or drag if mouse capture is unavailable. Q and E turn the camera. |
| Free the cursor | Tab, then click the scene to look around again |
| Jump | Space |
| Ride a bike | B |
| Missions | J |
| Read a sign or take a photo | F |
| Change camera | C switches between first and third person. Scroll to zoom in third person. R recentres. |
| Teleport | T or M opens the map. Pick any of the 19 markers or press 1–9 for the first nine. |
| Engineering view | I shows the frame graph, draw calls and collision shapes |
| Pause and settings | P or Esc |

On a touchscreen, use the left stick, swipe to look, tap Run to toggle sprinting, Bike to hop on or off, and Jump. Use the Teleport button to choose a destination. In the pause menu, change the look sensitivity, camera or detail level. Detail is on Auto, which adjusts the picture size to keep the game smooth. The pause menu shows the frame rate and graphics chip.

The first bee is under Whitworth Arch. Green pins mark bees you’ve already found. Grey pins are extra destinations. After you find all eight bees, you can restart the trail on the map. The browser stores your character, collected bees and control preferences locally when storage is available. Moving the HTML file or using another browser profile can start a new save.

## Missions

| Mission | What you do |
| --- | --- |
| Late for the 9am | Grab your notes, then race to the Business School's main entrance |
| Flat white run | Carry a coffee from Caffè Nero to the Alan Turing Building without spilling it |
| Overdue books | Find six books and return them to the Main Library |
| Open day guide | Lead four visitors who follow your footsteps |
| Prospectus photographer | Frame and photograph four buildings |
| Brolly rescue | Hand umbrellas to five soaked students in the rain |
| Oxford Road time trial | Ride thirteen gates from the Academy to the edge of the city centre |
| Graduation day | Unlocks last, with cap, gown and confetti |

Watch the road. The 42 bus will hit you if you walk in front of it, and it only sounds its horn once.

Each timed mission has gold, silver and bronze times. Twenty-one black signs around campus fill the field guide.

## Build


Node.js 22 or newer with npm is recommended. From the extracted source folder run the following commands.

```sh
npm ci
npm run build    # writes dist/ and docs/
npm test         # unit tests for geometry, motion and map data
npm run verify   # a bot plays the whole game in Chrome or Edge
npm run bench    # frame times at five fixed viewpoints
```

The build creates a standalone HTML file in the dist folder, and a copy in docs for GitHub Pages. GitHub Actions runs the build, unit tests and bot on every push to main. It includes Three.js, the fonts and the processed map. You can also serve the generated HTML as a static page.

- `game.js` contains the simulation, controls, camera, map and trail.
- `world.js` builds the ground and ordinary buildings and handles collisions.
- `landmarks.js` models the Whitworth frontage, tower and arch.
- `buildings/` holds one file per landmark, listed in `buildings/index.js`. `buildings/kit.js` has the shared brick and glass materials and wall tools.
- `motion.js` holds the easing, bus and impact maths as pure functions, so they can be unit tested.
- `inspect.js` is the engineering view.
- `post.js` adds contact shadows, glow, sun shafts and colour after the scene is drawn.
- `quests.js` holds the missions, field guide and ranks.
- `life.js` draws the characters, street furniture, trees, bus and sky.
- `page.html` contains the interface, styles and loading screen. `tools/skyline.py` redraws the loading-screen skyline.
- `data.json` is the projected map. The origin is the front of Whitworth Arch. Coordinates are metres with +X roughly up Oxford Road towards the city and +Z across the road towards Brunswick Park. The maps are north-up.
- `buildings/shops.js` draws the University Green shopfronts, with plain lettering and no logos.
- `buildings/skyline.js` is distant backdrop, not real map data.
- `bake.cjs` is optional. It rebuilds the map from an OpenStreetMap API 0.6 JSON extract named `map.json` using the box `-2.2415,53.4612,-2.2263,53.4722`. The included data.json is enough to build the game. Changes to the source map may require adjustments to the landmark IDs and locations.
- `verify.cjs` plays the built game in local Chrome or Edge. A bot finishes every mission and checks every destination, bee and sign. Set `CHROME_PATH` if your browser is somewhere unusual.
- `tools/snap.cjs` saves snapshots from any camera position, for comparing a building with a photo.
- `tools/film.cjs` films a trailer of the game with a graphics chip and ffmpeg. `tools/score.cjs` makes its soundtrack.
- `DESIGN.md` records the art direction, the photos used and what is still inferred.

## Credits

- **Ammar Alnwylaty:** creator of Manchester Simulator.
- **[Matthew Yu](https://github.com/matthewyuart):** creator of [Stanford Simulator](https://github.com/matthewyuart/stanford-simulator). This project uses the geometry code from its campus toolkit (`campus-toolkit/`, MIT licence, © Stanford Simulator contributors) and follows its idea of a walkable campus in the browser.
- **[OpenStreetMap contributors](https://www.openstreetmap.org/copyright):** the map.
- **[Three.js](https://threejs.org/):** rendering.

## Scope and licences

This is an independent project, not affiliated with the University of Manchester. It is a stylised outdoor model with level terrain. It uses real footprints, path and road geometry. Building heights, façades and the placement of some scenery are artistic approximations. Traffic and pedestrians are decorative. The game does not model interiors or provide real-world navigation.

Map database © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived data.json database is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The HTML includes licence notices for the supplied MIT campus toolkit geometry utilities, Three.js and the Barlow and Barlow Condensed typefaces.

Architecture references include [David Dixon’s view of Whitworth Hall](https://commons.wikimedia.org/wiki/File:Universtity_Of_Manchester_Whitworth_Hall.jpg), the [University’s history of the hall](https://www.manchester.ac.uk/about/history-heritage/history/buildings/whitworth-hall/) and the [University’s campus guide](https://www.manchester.ac.uk/study/student-life/campus/finding-your-way/). The models and illustrations are drawn in code. No reference photographs are included.

