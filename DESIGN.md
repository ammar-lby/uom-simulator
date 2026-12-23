# Design notes

Built with the campus-simulator, campus-landmarks and campus-toolkit skills.

## Brief

- **Campus:** University of Manchester, Oxford Road.
- **The request, verbatim:** "make an actual very realistic architecture of uom even business school alliance building" and "Add more gameplay".
- **Reading of it:** real massing, materials and openings, drawn as clean shapes. Sharp rendering is the default, and the pixel modes stay in the pause menu.
- **Signature mechanic:** the worker bee trail, plus a student's path from Fresher to Graduate.
- **Devices:** laptop first, phones supported. **Host:** one offline HTML file.

The skill asks for a questionnaire before a new build. This was an existing game, so the answers above come from the request and the repository.

## Landmarks

Photos were viewed in a browser for reference only. None are in this repository.

| Building | OSM id | What the photos settled | Inferred, not seen |
| --- | --- | --- | --- |
| Alliance Manchester Business School | 369586586 | Glass box, coloured fins, brick-banded cantilever, Booth Street slabs, round glazed stairs, entrance sign | Courtyard side, exact heights, where the doors sit along the front |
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

Heights are estimated from storeys in the photos. The map data has no measured heights for these buildings.

## Budgets

Measured in the automated run: 85 to 175 draw calls and about 440,000 to 530,000 triangles at the four checked views, WebGL error 0. Each landmark uses at most three merged meshes, plus its signs. Frame time has not been measured on a real graphics card.
