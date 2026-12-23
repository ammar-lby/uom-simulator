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
import { johnOwens, beyer, christie, schunck, coupland } from './oldquad'
import { rncm, aquatics } from './rncm'
import skyline from './skyline'
export const registry = [
  { build: museum, name: 'Manchester Museum', ids: [79819877] },
  { build: ambs, name: 'Alliance Manchester Business School', ids: [369586586] },
  { build: kilburn, name: 'the Kilburn Building', ids: [75361245] },
  { build: union, name: 'the Students’ Union', ids: [31303112] },
  { build: gilbert, name: 'the Learning Commons', ids: [216684105] },
  { build: library, name: 'the Main Library', ids: [1839028] },
  { build: johnOwens, name: 'the John Owens Building', ids: [79714496] },
  { build: beyer, name: 'the Beyer Building', ids: [217171535] },
  { build: christie, name: 'the Christie Building', ids: [217170046] },
  { build: schunck, name: 'the Schunck Building', ids: [217553942] },
  { build: coupland, name: 'the Coupland Building', ids: [436868788] },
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
  { build: skyline, name: 'the skyline', ids: [] },
]
