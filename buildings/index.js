// Every hand-built landmark, in one list. `ids` are the map buildings each one replaces.
import ambs from './ambs'
import kilburn from './kilburn'
import union from './union'
import gilbert from './gilbert'
import library from './library'
import uniplace from './uniplace'
import turing from './turing'
import holyname from './holyname'
import alexander from './alexander'
import graphene from './graphene'
import rothwell from './rothwell'
import contact from './contact'
import academy from './academy'
import museum from './museum'
import mancunian from './mancunian'
import { businessSchool, brickPair, dalton, grosvenor, righton, rncm, aquatics, site } from './met'
import shops, { terraceIds } from './shops'
import skyline from './skyline'
export const registry = [
  { build: museum, name: 'Manchester Museum', ids: [79819877] },
  { build: ambs, name: 'Alliance Manchester Business School', ids: [369586586] },
  { build: kilburn, name: 'the Kilburn Building', ids: [75361245] },
  { build: union, name: 'the Students’ Union', ids: [31303112] },
  { build: gilbert, name: 'the Learning Commons', ids: [216684105] },
  { build: library, name: 'the Main Library', ids: [1839028] },
  { build: uniplace, name: 'University Place', ids: [354359689, 354359690] },
  { build: turing, name: 'the Alan Turing Building', ids: [334619210] },
  { build: holyname, name: 'Holy Name Church', ids: [79713960] },
  { build: alexander, name: 'the Samuel Alexander Building', ids: [14249231] },
  { build: graphene, name: 'the National Graphene Institute', ids: [172821442] },
  { build: rothwell, name: 'the Nancy Rothwell Building', ids: [419460176] },
  { build: contact, name: 'Contact', ids: [136502886] },
  { build: academy, name: 'Manchester Academy', ids: [172821403] },
  { build: rncm, name: 'the Royal Northern College of Music', ids: [79819312] },
  { build: aquatics, name: 'the Aquatics Centre', ids: [187024712] },
  { build: grosvenor, name: 'the School of Art', ids: [1174037683, 1174037697] },
  { build: righton, name: 'the Righton Building', ids: [136506106] },
  { build: businessSchool, name: 'Manchester Met Business School', ids: [136506119] },
  { build: brickPair, name: 'the John Dalton Building', ids: [1174022089, 1846107] },
  { build: dalton, name: 'Dalton', ids: [1219775403] },
  { build: shops, name: 'the shops', ids: terraceIds },
  { build: site, name: 'All Saints', ids: [] },
  { build: mancunian, name: 'the Mancunian Way', ids: [] },
  { build: skyline, name: 'the skyline', ids: [] },
]
