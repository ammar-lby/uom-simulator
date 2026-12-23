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
  { build: museum, ids: [79819877] },
  { build: ambs, ids: [369586586] },
  { build: kilburn, ids: [75361245] },
  { build: union, ids: [31303112] },
  { build: gilbert, ids: [216684105] },
  { build: library, ids: [1839028] },
  { build: uniplace, ids: [354359689, 354359690] },
  { build: turing, ids: [334619210] },
  { build: holyname, ids: [79713960] },
  { build: alexander, ids: [14249231] },
  { build: graphene, ids: [172821442] },
  { build: rothwell, ids: [419460176] },
  { build: contact, ids: [136502886] },
  { build: academy, ids: [172821403] },
  { build: rncm, ids: [79819312] },
  { build: aquatics, ids: [187024712] },
  { build: grosvenor, ids: [1174037683, 1174037697] },
  { build: righton, ids: [136506106] },
  { build: businessSchool, ids: [136506119] },
  { build: brickPair, ids: [1174022089, 1846107] },
  { build: dalton, ids: [1219775403] },
  { build: shops, ids: terraceIds },
  { build: site, ids: [] },
  { build: mancunian, ids: [] },
  { build: skyline, ids: [] },
]
