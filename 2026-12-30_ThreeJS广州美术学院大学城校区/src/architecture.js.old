import {buildings} from './layout.js'
import {studioKit} from './archKit.js'
import {school} from './archSchool.js'
import {plaza} from './archEntrance.js'
import {artMuseum} from './archMuseum.js'
import {community} from './archCommunity.js'
import {circulation,bridgeCover} from './archLinks.js'

export function buildArchitecture(ctx){
  const kit=studioKit(ctx)
  const index=Object.fromEntries(buildings.map(b=>[b.id,b]))
  school(kit,index)
  plaza(kit)
  artMuseum(kit,index.museum)
  circulation(kit,index)
  bridgeCover(kit)
  community(kit,index)
}
