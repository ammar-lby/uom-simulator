# Manchester Simulator

Explore the University of Manchester's Oxford Road campus in a pixelated 3D game. Find eight hidden bees, customise your student and teleport between twelve locations.

![Manchester Simulator on Oxford Road](preview.png)

## Play offline

Download [Manchester Simulator.html](dist/Manchester%20Simulator.html) with GitHub’s **Download raw file** button, then open it in a browser with WebGL 2 and hardware acceleration enabled. The game, map and fonts are all in that file.

| Action | Desktop |
| --- | --- |
| Walk or sprint | WASD or arrows, hold Shift to sprint |
| Look around | Move the mouse, or drag if mouse capture is unavailable. Q and E turn the camera. |
| Free the cursor | Tab, then click the scene to look around again |
| Jump | Space |
| Change camera | C switches between first and third person. Scroll to zoom in third person. R recentres. |
| Teleport | T or M opens the map. Pick any of the 12 markers or press 1–9 for the first nine. |
| Pause and settings | P or Esc |

On a touchscreen, use the left stick, swipe to look, tap Run to toggle sprinting and tap Jump. Use the purple Teleport button to choose a destination. In the pause menu, change the time of day, look sensitivity, camera or pixel size.

The first bee is under Whitworth Arch. Green pins mark bees you’ve already found. Grey pins are extra destinations. After you find all eight bees, you can restart the trail on the map. The browser stores your character, collected bees and control preferences locally when storage is available. Moving the HTML file or using another browser profile can start a new save.

## Build



Node.js 22 or newer with npm is recommended. From the extracted source folder run the following commands.

```sh
npm ci
node build.cjs
```

The build creates a standalone HTML file in the dist folder. It includes Three.js, the fonts and the processed map. You can also serve the generated HTML as a static page.

- `game.js` contains the simulation, controls, camera, map and trail.
- `world.js` builds the ground and ordinary buildings and handles collisions.
- `landmarks.js` models the historic frontage, tower, drum and other details.
- `life.js` draws the characters, street furniture, trees, bus and sky.
- `page.html` contains the interface, styles and its inline illustrations.
- `data.json` is the projected map. The origin is the front of Whitworth Arch. Coordinates are metres with +X roughly up Oxford Road towards the city and +Z across the road towards Brunswick Park. The maps are north-up.
- `bake.cjs` is optional. It rebuilds the map from an OpenStreetMap API 0.6 JSON extract named `map.json` using the box `-2.2415,53.4612,-2.2263,53.4722`. The included data.json is enough to build the game. Changes to the source map may require adjustments to the landmark IDs and locations.
- `verify.cjs` is an optional Windows test using a local Microsoft Edge installation. Run it after building to check all twelve destinations and the eight bee routes, collisions, jumping and WebGL. It creates a debug copy and a test image in the source directory. Only the generated file in dist is needed to play.

## Scope and credits

This is a stylised outdoor model with level terrain. It uses real footprints, path and road geometry. Building heights, façades and the placement of some scenery are artistic approximations. Traffic and pedestrians are decorative. The game does not model interiors or provide real-world navigation.

Map database © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived data.json database is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The HTML includes licence notices for the supplied MIT campus toolkit geometry utilities, Three.js and the Jersey 10 and Nunito Sans typefaces.

The interaction reference was [Stanford Simulator](https://stanfordsimulator.com/). Architecture references include [David Dixon’s view of Whitworth Hall](https://commons.wikimedia.org/wiki/File:Universtity_Of_Manchester_Whitworth_Hall.jpg), the [University’s history of the hall](https://www.manchester.ac.uk/about/history-heritage/history/buildings/whitworth-hall/) and the [University’s campus guide](https://www.manchester.ac.uk/study/student-life/campus/finding-your-way/). The models and illustrations are drawn in code. No reference photographs are included.

