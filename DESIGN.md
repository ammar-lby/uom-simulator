# Design notes

Built with the campus-simulator, campus-landmarks and campus-toolkit skills.

## Brief

- **Campus:** University of Manchester, Oxford Road.
- **The request, verbatim:** "make an actual very realistic architecture of uom even business school alliance building" and "Add more gameplay".
- **Reading of it:** real massing, materials and openings, drawn as clean shapes. Auto detail is the default, and the pixel modes stay in the pause menu.
- **Signature mechanic:** the worker bee trail, plus a student's path from Fresher to Graduate.
- **Devices:** laptop first, phones supported. **Host:** one offline HTML file.

The skill asks for a questionnaire before a new build. This was an existing game, so the answers above come from the request and the repository.

## Landmarks

Photos were viewed in a browser for reference only. None are in this repository.

| Building | OSM id | What the photos settled | Inferred, not seen |
| --- | --- | --- | --- |
| Alliance Manchester Business School | 369586586 | Glass box, coloured fins, brick-banded cantilever, Booth Street slabs, round glazed stairs, entrance sign | Exact heights, and where the doors sit along the plaza side |
| Kilburn | 75361245 | Close brick piers, slot windows, grey sign box | Entrance position |
| Students' Union | 31303112 | Stone centre bay, cornice, window grid, terrace | Rear |
| Alan Gilbert Learning Commons | 216684105 | Zinc bands, coloured panels, clear corner | Rear tower position |
| Main Library | 1839028 | Blank tower, brick stacks, canopy, stone-based older wing | North and west sides |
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
| Grosvenor East and School of Art | 1174037683, 1174037697 | Grid tower, portico, Gothic gables (from a render and an old photo) | Rear |
| Righton Building | 136506106 | Faience and terracotta shop front | Rear |
| Manchester Met Business School | 136506119 | Folded glass, dark colonnade | Exact height |
| Sandra Burslem, John Dalton | 1174022089, 1846107 | Brick bands from an All Saints photo | John Dalton's front is a guess |
| Dalton | 1219775403 | Gold fins, glazed base | Rear |
| Mancunian Way | motorway ways | Real alignment | Heights, piers and slip-road slopes |

The All Saints library site is shown with hoardings and a crane, because the map has no building there and the replacement is not finished. Blocks north of x = 860 (`buildings/skyline.js`) are backdrop only, not real footprints.

## Map accuracy

Sixteen landmarks were compared with their Google Maps pins in December 2026. Every pin fell inside, or within 5 m of, the building outline used here.

The Business School's main entrance faces the hotel plaza. Its Oxford Road and park sides are the University Green shops. An earlier version wrongly put the entrance on Oxford Road. Shop order follows public listings and one street photo of Blackwell's and Caffè Nero. Unit widths are approximate.

Buildings, roads, paths, parks and named trees come from OpenStreetMap at 1:1. Trees, lamps, buses and people along Oxford Road follow its mapped centreline. Unnamed buildings have real outlines but estimated heights and generic windows. The ground is level.

Heights are estimated from storeys in the photos. The map data has no measured heights for these buildings.

## Name and look

Renamed from "Manchester Simulator" to "Oxford Road" in December 2026. The title sits on a street nameplate. Bee yellow and black come from the city's worker bee. Barlow and Barlow Condensed are the only typefaces.

The loading screen is a drawn skyline of the landmarks (`tools/skyline.py`), and its percentage follows real building work. The title screen cuts between six places. The credit names the author, and the footer says the project is not affiliated with either university.

## Smoothness

- The camera follows the player and mouse through short frame-rate-independent easing. It moves in at once when a wall is behind it and drifts back out.
- Uneven frame times are averaged before they move anything.
- With reduced motion on, the title camera stays still and the camera easing is off.

## Speed

- Trees switch between a full and a light model by distance.
- Glazing bars and other thin parts draw only within about 95 m, and buildings within about 430 m.
- All fixed signs share one texture and one draw call. So does the strolling crowd. Ordinary walls share one material.
- Shadows take 4 samples and redraw only after 38 m of movement.
- Auto detail changes the render size from measured frame times, then shortens the view if that is not enough.

## Budgets

Measured in the automated run: 58 to 85 draw calls and about 190,000 to 290,000 triangles at the four checked views, WebGL error 0. Each landmark uses at most three merged meshes, plus its signs. Frame time has not been measured on a real graphics card.
