# Design notes

## Brief

- **Campus:** University of Manchester, Oxford Road.
- **Aim:** a realistic campus with things to do in it.
- **Reading of it:** real massing, materials and openings, drawn as clean shapes. Auto detail is the default, and the pixel modes stay in the pause menu.
- **Signature mechanic:** the worker bee trail, plus a student's path from Fresher to Graduate.
- **Devices:** laptop first, phones supported. **Host:** one offline HTML file.

## Landmarks

Photos were viewed in a browser for reference only. None are in this repository.

| Building | OSM id | What the photos settled | Inferred, not seen |
| --- | --- | --- | --- |
| Alliance Manchester Business School | 369586586 | Glass box, coloured fins, brick-banded cantilever, Booth Street slabs, round glazed stairs, entrance sign | Exact heights, and where the doors sit along the plaza side |
| Kilburn | 75361245 | Close brick piers, slot windows, grey sign box | Entrance position |
| Students' Union | 31303112 | Stone centre bay, cornice, window grid, terrace | Rear |
| Alan Gilbert Learning Commons | 216684105 | Zinc bands, coloured panels, clear corner | Rear tower position |
| Main Library | 1839028 | 1930s wing with curved ends, tall stone-framed windows, two rows of small lights, oak doors; glazed link; blank tower with glazed head; fins, slots, raked canopy, purple sign | North, west and rear walls |
| John Owens | 79714496 | Clock gable, canted bay, spirelet, twin porches, chimneys | Lime Grove side and rear |
| Beyer | 217171535 | Great gable, three storeys of large windows, creeper | Rear |
| Christie | 217170046 | Buttressed gable, pointed windows, corner turret | East end |
| Schunck | 217553942 | Buff brick, round-headed windows, clock turret, steps | Rear |
| Coupland | 436868788 | None used | All of it: windows and roofs follow the neighbours |
| University Place | 354359689, 354359690 | Shingled drum, lettering, buff block | Rear |
| Alan Turing | 334619210 | Grey blocks, ribbon windows, solar roof | Which side the photo shows |
| Holy Name | 79713960 | Tower stages, octagon, portal, chapels | East end |
| Samuel Alexander | 14249231 | Portico, brick and stone wings, balustrades | Courtyards are roofed over |
| National Graphene Institute | 172821442 | Dark steel, slot windows, glazed floor | Curved south side is squared off |
| Nancy Rothwell | 419460176 | Black fins, sign, scale | Entrance |
| Contact | 136502886 | Zinc front, lettering, chimneys, pierced brick | Which edge the front stands on |
| Manchester Academy | 172821403 | Banded glass tower, teal hall, brick shed | Rear |
| Manchester Museum | 79819877 | Star gables, battlements, glazed pyramid roof, 1927 tower block, old Dental Hospital, order along the road | Width of each section, and everything behind the front |
| RNCM | 79819312 | Concrete box, glass foyer, dark corner box, red panel | Rear |
| Aquatics Centre | 187024712 | Sweeping roof, glazed gable, sunshades | Which way the roof falls |

Blocks north of x = 700 (`buildings/skyline.js`) are backdrop only, not real footprints. Buildings between x = 505 and there are real outlines, but cannot be reached.

## Map accuracy

Sixteen landmarks were compared with their Google Maps pins in December 2026. Every pin fell inside, or within 5 m of, the building outline used here.

The Business School's main entrance faces the hotel plaza. Its Oxford Road and park sides are the University Green shops. An earlier version wrongly put the entrance on Oxford Road. Shop order follows public listings and one street photo of Blackwell's and Caffè Nero. Unit widths are approximate.

Buildings, roads, paths, parks and named trees come from OpenStreetMap at 1:1. Trees, lamps, buses and people along Oxford Road follow its mapped centreline. Unnamed buildings have real outlines but estimated heights and generic windows. The ground is level.

Heights are estimated from storeys in the photos. The map data has no measured heights for these buildings.

## Name and look

The title sits on a street nameplate. Bee yellow and black come from the city's worker bee. Barlow and Barlow Condensed are the only typefaces.

The loading screen is a drawn skyline of the landmarks (`tools/skyline.py`), and its percentage follows real building work. The title screen cuts between six places. The footer credits the author and says the project is not affiliated with the University.

The map covers the University campus, the RNCM and the Aquatics Centre. An earlier version ran on to All Saints and the Mancunian Way. That end was removed to spend the detail on the Main Library and the Old Quadrangle.

It is always sunset. The sun sits where it lights the Oxford Road fronts, which is the opening view, so it is not in its true western position. Windows are part lit and the street lamps are on.

Buses are solid and can knock the player over. It is played as slapstick: a tumble, then back on the pavement after about two seconds. It costs time in a mission and ends the coffee run.

## Smoothness

- The camera follows the player and mouse through short frame-rate-independent easing. It moves in at once when a wall is behind it and drifts back out.
- Uneven frame times are averaged before they move anything.
- With reduced motion on, the title camera stays still and the camera easing is off.

## Speed

- Trees switch between a full and a light model by distance.
- Glazing bars and other thin parts are split into 40 m tiles and draw only within about 62 m, and buildings within about 430 m.
- All fixed signs share one texture and one draw call. So does the strolling crowd. Ordinary walls share one material.
- Shadows take 9 samples on a graphics chip, 4 in software, and redraw only after 38 m of movement.
- Auto detail starts at full screen resolution. If frames run slow it drops the finishing effects, then the render size, then shortens the view.

## Budgets

Measured in the automated run: 87 to 135 draw calls and about 289,000 to 548,000 triangles at the six checked views, counting the shadow pass, WebGL error 0. The ground is about 75,000 of those triangles. Each landmark uses at most three merged meshes, plus its signs. At 1920 × 1200, plugged in, a full-speed bike ride averaged 88 frames a second on a built-in Radeon 760M and 175 to 180 on an RTX 4050.
