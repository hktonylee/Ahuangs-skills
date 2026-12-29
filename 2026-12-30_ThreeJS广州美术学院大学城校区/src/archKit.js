import * as T from 'three'

// Painted glass is modelled bay by bay. Each atlas contains a different pattern
// of half-open blinds, transoms and reflective panes behind the real mullions.
export function canvasMap(w,h,paint){
  const c=document.createElement('canvas')
  c.width=w; c.height=h; paint(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace; t.anisotropy=4
  return t
}
export function studioKit(ctx){
  const {mat,box,cyl,beam,solid,floor}=ctx
  let seed=443
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const side=[-1,1]
  const red=mat(0xc55f45,'wall'), brick=mat(0xbc5641,'wall'), darkRed=mat(0xa44c3f,'wall')
  const ivory=mat(0xd9d5ca,'concrete'), gray=mat(0x928d82,'concrete'), shadow=mat(0x4c4c49,'concrete')
  const stone=mat(0xc4b9a7,'tile'), pillar=mat(0x797975,'concrete')
  const rail=mat(0x252729,'metal'), steel=mat(0x6d7172,'metal'), chrome=mat(0xb6bbba,'metal')
  const glass=mat(0x527179,'glass'), light=mat(0xece6ca,'glow')
  const roof=mat(0xb47666,'roof'), roofGray=mat(0xc3bfb2,'roof')
  const lights=[]
  const windows=Array.from({length:7},(_,variant)=>{
    const warm=variant<2
    const tex=canvasMap(768,320,(g,w,h)=>{
      g.fillStyle='#262628';g.fillRect(0,0,w,h)
      const n=variant===4?4:6
      for(let i=0;i<n;i++){
        const l=i*w/n+3, ww=w/n-6
        const blind=random()<(variant===2?.8:variant===3?.14:.38)
        const grad=g.createLinearGradient(0,0,0,h)
        grad.addColorStop(0,'#313031')
        grad.addColorStop(.3,warm?'#aaa595':'#546870')
        grad.addColorStop(.53,blind?'#a6a69f':'#7f9296')
        grad.addColorStop(1,warm?'#65645d':'#344647')
        g.fillStyle=grad;g.fillRect(l,5,ww,h-10)
        if(blind){
          let end=35+random()*210
          g.fillStyle=warm?'#b6ac96':'#888c89';g.fillRect(l,4,ww,end)
          g.fillStyle='#0002'
          for(let y=5;y<end+4;y+=5)g.fillRect(l,y,ww,1)
        }
        
        // Furniture, easels and suspended luminaires show through different panes.
        if(!blind){
          g.fillStyle='#17161450'
          for(let k=0;k<4;k++)g.fillRect(l+ww*.23*k,h*(.68+.055*random()),ww*.25,72)
          if(random()>.53){
            g.save();g.translate(l+ww/2,h*.61);g.rotate(random()*.12-.06)
            g.fillStyle=warm?'#d0b89793':'#c5c4b24a';g.fillRect(-ww*.28,-41,ww*.56,69)
            g.fillStyle='#29251f8a';g.fillRect(-ww*.31,27,ww*.62,6)
            g.restore()
          }
          if(random()>.44){
            g.fillStyle=warm?'#ffecd4':'#bbbeb975';g.fillRect(l+7,25+random()*36,ww-19,5)
          }
        }
        if(variant===5 || variant===3&&random()<.35){
          g.fillStyle='#050c18a1';g.fillRect(l,5,ww,h-10)
        }
        if(variant===6){
          for(let x=0;x<ww;x+=8){
            g.fillStyle=random()>.32?'#f6efe042':'#3233306e'
            g.fillRect(l+x,4,7,h*(.52+.34*random()))
          }
        }
        g.fillStyle='#29292b';g.fillRect(l,h*.27,ww,7);g.fillRect(l,h*.74,ww,6)
        g.fillStyle='#ffffff65';g.fillRect(l,4,1,h-9);g.fillRect(l,h*.27+7,ww,1)
        g.fillStyle='#13171350';g.fillRect(l,h*.75+2,3,h*.25-8)
        g.fillStyle='#20292a61';g.fillRect(l,h*.27+8,ww,2)
        for(let j=0;j<12;j++){
          g.fillStyle='#21180a08';g.fillRect(l+random()*(ww-5),4,2.6,random()*210)
        }
      }
    })
    
    const m=new T.MeshStandardMaterial({map:tex,roughness:[.26,.34,.47,.23,.32,.54,.4][variant],
      color:[0xebd9c6,0xa59580,0xc6deed,0x98a09f,0xbbc2c7,0x767577,0xe7dfd1][variant],
      metalness:[.21,.12,.3,.32,.25,.19,.14][variant],envMapIntensity:[.65,.58,.75,.45,.52,.23,.8][variant]})
    if(warm){
      m.emissive.set(variant?0xffca86:0xffedcc);m.emissiveMap=tex;m.emissiveIntensity=0
      lights.push([m,variant?1.15:1.4])
    }
    ctx.glaze?.(m)
    return m
  })
  ctx.tick((_,__,t)=>{for(const [m,n] of lights)m.emissiveIntensity=n*t})
  // All widths and heights in metres. Rails have four horizontal 100 mm pipes.
  function railing(x1,z1,x2,z2,y,{end=y,blocked=true,tube=false,sp=2.2,metal=rail,lod=0}={}){
    const len=Math.hypot(x2-x1,z2-z1)
    if(len<.05)return
    const angle=Math.atan2(z1-z2,x2-x1)
    for(let k=0;k<4;k++){
      const h=.34+k*.248
      if(tube||end!==y)beam(metal,[x1,y+h,z1],[x2,end+h,z2],.05,6,lod)
      else box(metal,(x1+x2)/2,y+h,(z1+z2)/2,len,.092,.092,angle,lod)
    }
    const posts=Math.ceil(len/sp)
    for(let j=0;j<=posts;j++){
      const t=j/posts
      box(metal,x1+(x2-x1)*t,y+(end-y)*t+.54,z1+(z2-z1)*t,.071,1.08,.071,angle,135)
    }
    if(blocked) solid((x1+x2)/2,(z1+z2)/2,len,.122,Math.min(y,end),Math.max(y,end)+1.1,angle)
  }
  // Unbroken access ways are carved out before laying each structural span.
  function strips(a,b,voids,fn){
    let x=a
    for(const [start,end] of voids){
      if(start>b) break
      if(start>x+.01)fn(x,Math.min(start,b))
      x=Math.max(x,end)
    }
    if(x<b-.01)fn(x,b)
  }
  function deck(x1,x2,z1,z2,y=4.8,m=stone,d=.43){
    box(m,(x1+x2)/2,y-d*.5,(z1+z2)/2,x2-x1,d,z2-z1)
    floor((x1+x2)/2,(z1+z2)/2,x2-x1,z2-z1,y)
  }
  function column(x,z,y0,y1,r=.43,m=pillar,segments=10){
    cyl(m,x,(y1+y0)/2,z,r,r,y1-y0,segments)
    solid(x,z,r*1.84,r*1.84,y0,y1)
    cyl(rail,x,y0+.06,z,r+.024,r+.024,.12,segments,105)
  }
  function textPlane(label,w,h,x,y,z,ry=0,face='bold 125px Arial, sans-serif',color='#fff7df',dist=0){
    const u=2048,v=Math.max(160,Math.round(u*h/w))
    const map=canvasMap(u,v,(g,w,h)=>{
      g.font=face;g.textAlign='center';g.textBaseline='middle'
      g.translate(w/2,h/2);g.scale(w*.98/g.measureText(label).width,h/140)
      g.fillStyle=color;g.fillText(label,0,0)
    })
    const m=new T.MeshStandardMaterial({map,alphaTest:.48,roughness:.64,metalness:.2,emissive:0xffedcb,emissiveMap:map})
    lights.push([m,1.1])
    ctx.instance(new T.PlaneGeometry(1,1),m,x,y,z,w,h,1,ry,dist)
  }
  // The treads have physical nosings. Their matching collision is a continuous grade.
  function stairs(x1,z1,y1,x2,z2,y2,width,material=stone,guard=true){
    const n=Math.max(2,Math.ceil((y2-y1)/.164)),len=Math.hypot(x2-x1,z2-z1),ang=Math.atan2(x2-x1,z2-z1)
    const dx=(x2-x1)/n,dz=(z2-z1)/n,dy=(y2-y1)/n
    const h= Math.min(.32,(y2-y1)/2)
    for(let i=0;i<n;i++)box(material,x1+dx*(i+.5),y1+dy*(i+1)-h/2,z1+dz*(i+.5),width,h,len/n+.003,ang)
    box(roofGray,(x1+x2)/2,(y1+y2)*.5-.21,(z1+z2)/2,width-.05,.24,Math.hypot(len,y2-y1),ang,0,-Math.atan2(y2-y1,len))
    ctx.ramp(x1,z1,y1,x2,z2,y2,width)
    if(guard) for(const s of side){
      const sx=Math.cos(ang)*s*(width/2-.055),sz=-Math.sin(ang)*s*(width/2-.055)
      railing(x1+sx,z1+sz,x2+sx,z2+sz,y1,{end:y2,sp:1.7})
    }
  }
  return {...ctx,random,side,red,brick,darkRed,ivory,gray,stone,pillar,rail,steel,chrome,glass,light,roof,roofGray,shadow,windows,lights,
    railing,strips,deck,column,textPlane,stairs}
}
