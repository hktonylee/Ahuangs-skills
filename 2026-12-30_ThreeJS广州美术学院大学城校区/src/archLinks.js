// Section heights are independent of the map origin. Roads remain passable at
// y=0, the shared gallery is at +4.80 and the bridge rises over 中环西路.
export function circulation(k,B){
  const {box,side,red,brick,darkRed,ivory,gray,stone,pillar,rail,steel,light,windows,
    railing,strips,deck,column,solid,floor}=k
  const Y=4.8
  // White undersides, load-bearing piers and deep red edge beams.
  function spine(a,b,c,d,dir='z',guard=true,y=Y){
    deck(a,b,c,d,y)
    const w=b-a,l=d-c,x=(a+b)/2,z=(c+d)/2
    if(dir==='z'){
      for(const s of side){
        const X=x+s*(w/2-.13)
        box(red,X,y-.34,z,.265,.675,l)
        if(guard)railing(X,c,X,d,y)
      }
      for(let t=c+4.2;t<d-1;t+=8.4){
        box(ivory,x,y-.75,t,w-.2,.55,.36)
        if(y===Y)for(const X of (w>9?[a+1.25,b-1.25]:[x]))column(X,t,0,4.1,.39,gray,8)
      }
    }else{
      for(const s of side){
        const Z=z+s*(l/2-.13)
        box(red,x,y-.34,Z,w,.675,.265)
        if(guard)railing(a,Z,b,Z,y)
      }
      for(let t=a+4.2;t<b-1;t+=8.4){
        box(ivory,t,y-.75,z,.36,.55,l-.2)
        if(y===Y)for(const Z of (l>9?[c+1.25,d-1.25]:[z]))column(t,Z,0,4.1,.39,gray,8)
      }
    }
  }
  // A bypass leads past both sides of the library before joining the central hall.
  spine(-64.3,-59.35,26.27,57.77)
  spine(-64.3,-59.35,77.52,109.02)
  spine(-16.4,47.32,26.27,57.77)
  for(const y of [9.258,13.72]){
    spine(-64.3,-59.35,26.27,57.77,'z',true,y)
    spine(-64.3,-59.35,77.52,109.02,'z',true,y)
  }
  // The upper wings on the studio side have a void around a square garden.
  spine(-15.82,47.5,-25.84,6.68)
  spine(-15.82,47.5,-76.35,-43.55)
  for(const y of [9.26,13.72]){
    for(const X of [-13.19,43.94]){
      spine(X-2.31,X+2.31,-25.84,6.68,'z',true,y)
      spine(X-2.31,X+2.31,-76.35,-43.55,'z',true,y)
    }
  }
  for(const [cx,cz,w,l] of [[-4,-58,12,11],[32,-58,13,11],[-3,-7,12,7],[34,-8,11,8],[-4,91,6,12]]){
    box(brick,cx,5.04,cz,w,.495,l)
    box(ivory,cx,5.32,cz,w+.25,.12,l+.19)
    box(k.mat(0x556838,'grass'),cx,5.407,cz,w-.54,.13,l-.52)
    solid(cx,cz,w+.25,l+.19,Y,5.43)
    for(let j=0;j<29;j++){
      const a=k.random(),b=k.random()
      k.shrubs(cx+(a-.5)*(w-1.36),5.4,cz+(b-.5)*(l-1.28),1.01,.73+k.random()*.74,1.02)
    }
  }
  // Main-to-museum connector, with a return towards the circular lakeside deck.
  spine(87.53,150.1,116.48,126.98,'x',false)
  railing(87.53,116.62,150.1,116.62,Y)
  railing(87.53,126.84,108,126.84,Y)
  railing(113,126.84,139.6,126.84,Y)
  spine(139.6,150.1,126.98,142.55,'z',false)
  railing(139.72,126.98,139.72,142.55,Y)
  railing(150,116.48,150,126.98,Y)
  deck(150.1,161,126.98,142.55)
  railing(150.1,127.1,164.4,127.1,Y)
  k.stairs(110.5,141.98,0,110.5,126.98,Y,5)
  // The flyover begins beyond the north studios. Its grade is continuous and
  // the two narrow platforms leave 6.5 metres clear above the road.
  deck(-1.45,31.94,-108.73,-93.92,Y)
  for(const X of [0,30.6])for(const z of [-107,-97])column(X,z,0,4.58,.52,pillar)
  for(const X of [2,29]){
    box(brick,X,6.77,-101.4,5.7,3.92,10.8)
    solid(X,-101.4,5.7,10.8,Y,8.82)
    box(windows[1],X,6.85,-106.86,4.9,2.72,.16)
  }
  deck(-1.45,31.94,-108.73,-93.92,9,k.roof)
  railing(-1.35,-108.61,10.9,-108.61,Y)
  railing(21.1,-108.61,31.87,-108.61,Y)
  const spans=[[-108.73,4.8],[-133.3,7.2],[-166.4,7.2],[-209.8,4.8]]
  for(let i=1;i<spans.length;i++){
    const [a,y0]=spans[i-1],[b,y1]=spans[i],z=(a+b)/2,y=(y0+y1)/2
    const run=Math.hypot(a-b,y0-y1),pitch=Math.atan2(y1-y0,a-b)
    box(stone,16,y-.268,z,10.12,.54,run,0,0,pitch)
    k.ramp(16,a,y0,16,b,y1,10.12)
    for(const s of side){
      const X=16+s*4.94
      box(brick,X,y-.53,z,.27,.98,run,0,0,pitch)
      box(steel,X,y+.112,z,.22,.23,run,0,0,pitch)
      railing(X,a,X,b,y0,{end:y1,tube:true})
      for(let j=2;j<run;j+=3){
        const t=j/run
        box(light,X-s*.123,y0+(y1-y0)*t+.133,a+(b-a)*t,.056,.076,.96,0,0,pitch)
      }
    }
  }
  for(const [z,y] of [[-117.2,5.6],[-131,6.95],[-167.1,7.15],[-183,6.2],[-199,5.26]]){
    box(brick,16,(y-.96)*.5,z,6.73,y-.96,1.27)
    box(ivory,16,y-.94,z,9.88,.72,1.77)
    solid(16,z,6.73,1.27,0,y-.96)
  }
  // Residential precinct. Bridges run through pairs of cloistered dorm courts,
  // with transverse access to the dining hall and the gymnasium.
  spine(-22.35,47.47,-231.8,-209.8,'x',false)
  railing(-22.35,-209.95,1.07,-209.95,Y)
  railing(6.94,-209.95,10.9,-209.95,Y)
  railing(21.1,-209.95,47.47,-209.95,Y)
  railing(-22.35,-231.65,31.35,-231.65,Y)
  spine(31.35,41.2,-282,-231.8)
  spine(-22.35,47.47,-295.85,-282,'x',false)
  railing(-22.35,-282.13,31.35,-282.13,Y)
  railing(41.2,-282.13,47.47,-282.13,Y)
  railing(-22.35,-295.72,47.47,-295.72,Y)
  k.stairs(4,-195.1,0,4,-209.8,Y,5.6)
  spine(-125.13,-102.19,-230.6,-215.7,'x')
  for(let i=1;i<=3;i++){
    const a=B['d'+(i+1)],b=B['d'+i],c=a.z+a.d/2,d=b.z-b.d/2
    if(i===1){spine(-102.19,-22.35,c,d,'x',false)}
    for(const x of [-100,-62,-24.5]){
      if(i!==1)spine(x-2.1,x+2.1,c,d)
      for(let j=2;j<=6;j++)spine(x-2.1,x+2.1,c,d,'z',true,4.8+(j-1)*21.7/6)
    }
  }
  spine(-27.04,-23.24,-379.6,-354.48)
}

// In the flyover at 00:24, 03:06, 05:16 and 06:26, the cover reads as a
// continuous, shallow barrel vault with a transverse seam on each panel.
export function bridgeCover(k){
  const {box,beam,cyl,side,solid,mat,light}=k
  const sheet=mat(0x969893,'metal'),purlin=mat(0x4b4b47,'metal'),post=mat(0x967054,'metal')
  const ribs=[[-5.46,3.46],[-3.8,3.87],[-1.91,4.12],[0,4.21],[1.91,4.12],[3.8,3.87],[5.46,3.46]]
  function cover(a,b,base,end,axis){
    const length=Math.hypot(a-b,end-base)
    function at(u,v,y){
      const h=base+(end-base)*u+y
      return axis?[a+(b-a)*u,h,-221+v]:[16+v,h,a+(b-a)*u]
    }
    const pitch=Math.atan2(end-base,Math.abs(a-b))
    const count=Math.ceil(length/5.6)
    for(let i=1;i<ribs.length;i++){
      const [u,h]=ribs[i-1],[v,H]=ribs[i]
      const p=at(.5,(u+v)/2,(h+H)/2),width=Math.hypot(u-v,h-H),angle=Math.atan2(H-h,v-u)
      if(axis)box(sheet,...p,length+.06,.094,width+.036,0,0,-angle,pitch)
      else box(sheet,...p,width+.04,.094,length+.07,0,0,pitch,angle)
      for(let j=0;j<=count;j++){
        if(!axis&&j===count&&b!==-215.54)continue
        beam(purlin,at(j/count,u,h-.127),at(j/count,v,H-.127),.105,6)
      }
      if(i===1)beam(purlin,at(0,u,h),at(1,u,h),.093,6)
      beam(purlin,at(0,v,H),at(1,v,H),.093,6)
    }
    const films=Math.floor(length/.74)
    for(let i=0;i<films;i++)for(let j=1;j<ribs.length;j++){
      const [u,h]=ribs[j-1],[v,H]=ribs[j],p=at(i/films,(u+v)/2,(h+H)/2+.064)
      const width=Math.hypot(u-v,h-H),angle=Math.atan2(H-h,v-u)
      if(axis)box(purlin,...p,.076,.038,width,0,250,-angle)
      else box(purlin,...p,width,.038,.076,0,250,0,angle)
    }
    for(let i=0;i<=count;i++){
      if(!axis&&i===count&&b!==-215.54)continue
      for(const s of side){
        const [x,y,z]=at(i/count,s*4.67,0)
        // At the T joint leave the centre clear.
        if(axis&&s>0&&x>10.7&&x<21.3)continue
        cyl(post,x,y+1.789,z,.103,.103,3.578,8)
        solid(x,z,.2,.2,y,y+3.6)
        beam(post,[x,y+2.61,z],at(i/count,s*3.58,3.77),.076,6)
      }
      box(light,...at(i/count,0,3.83),axis?.22:1.24,.087,axis?1.24:.22,0,155)
    }
  }
  cover(-108.73,-133.3,4.8,7.2,false)
  cover(-133.3,-166.4,7.2,7.2,false)
  cover(-166.4,-209.8,7.2,4.8,false)
  cover(-209.8,-215.54,4.8,4.8,false)
  cover(-22.35,47.47,4.8,4.8,true)
  // Flashing at the transition between two perpendicular vaulted roofs.
  box(sheet,16,8.625,-215.54,10.92,.82,.086)
}
