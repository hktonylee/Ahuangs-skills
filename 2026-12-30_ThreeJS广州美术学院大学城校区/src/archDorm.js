import * as T from 'three'

// A single reusable strip of pleated cloth. Small offsets at the hem make
// the line of clothes on the gallery behave like fabric seen from below.
function cloth(type){
  const g=new T.BufferGeometry(),coord=[],uv=[],tri=[]
  const cols=8
  for(let j=0;j<=3;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,v=j/3,wave=Math.sin(u*17.65+v*.965)
    const x=(u-.5)*(type===0?1:(j===1?1.28:.85))+.053*v*v
    const y=-v*(.933+.037*wave+.043*u)+(!j&&type===1?-.176*Math.abs(2*u-1):0)
    const z=.042*wave*(1+.51*v)+.083*v*v
    coord.push(x,y,z)
    uv.push(u,1-v)
    if(i&&j){
      const b=j*(cols+1)+i
      tri.push(b-cols-2,b-1,b,b,b-cols-1,b-cols-2)
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(coord,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(tri);g.computeVertexNormals()
  return g
}
export function dormDetails(k){
  const {box,mat,ivory,gray,rail,steel,chrome,random,instance}=k
  // Reuse one screen geometry for all fins. Horizontal blades and the
  // channel stiles share one draw per spatial cell.
  function screenGeometry(){
    const slab=new T.BoxGeometry().toNonIndexed()
    const positions=[],normals=[],tex=[]
    function bar(x,y,z,w,h,d){
      const b=slab.clone().scale(w,h,d).translate(x,y,z)
      positions.push(...b.attributes.position.array)
      normals.push(...b.attributes.normal.array)
      tex.push(...b.attributes.uv.array)
      b.dispose()
    }
    for(let p=-1;p<=1;p++)bar(p*.431,0,.091,.076,1,.053)
    for(let p=0;p<10;p++)bar(0,-.441+p*.098,.117,1.17,.016,.053)
    slab.dispose()
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
    return g
  }
  const fins=screenGeometry()
  const fabric=[cloth(0),cloth(1)]
  const tones=[0xc8c6b4,0x929a9d,0x515c6d,0x706353,0x42403b,0x7b8492,0xa79798,0x677372,0xe6e0d7,0x444657,0x566371,0xc2d1cf].map(t=>mat(t))
  const screens=[mat(0x73787b,'metal'),mat(0x82776d,'metal'),mat(0x777976,'metal'),mat(0x676768,'metal')]
  const slat=mat(0xa5a199,'metal')
  return (id,i,j,X,y,H,Z,bay,s,plantBox)=>{
    const bal=Z+s*.91,face=Z+s*1.746
    const linked=/^d[1234]$/.test(id)&&[-100,-62,-24.5].some(t=>Math.abs(t-X)<2.83)
    box(ivory,X+bay*.5,y+H/2,bal,.138,H,1.97)
    if(!i||linked||id==='guest'&&i===1)return
    // Paired privacy fins seen in school 18. Thin slabs read darker against
    // the bright white floor edges, revealing the concrete returns.
    const sign=j%2===0?1:-1,U=X+sign*(bay/2-.79)
    const screenHeight=H-.66
    const finish=screens[(j*3+i*6)%screens.length]
    if(random()<.78){
      box(finish,U,y+H*.47,face,1.19,screenHeight,.127)
      box(slat,U,y+H-.464,face,.98,.078,.23,0,245)
      instance(fins,slat,U,y+H*.47,face,1,screenHeight,1,s<0?Math.PI:0,102)
    }
    const V=X-.69*sign
    const rodY=y+H*(.576+.117*random()),rodZ=bal+s*(.22+.41*random())
    if(random()>.21){
      box(steel,V,rodY,rodZ,2.24,.044,.052,0,278)
      for(const p of [-1,1])box(chrome,V+p*.952,(rodY+y+H-.39)/2,rodZ,.033,y+H-.39-rodY,.031,0,128)
      const count=1+(random()*3|0)
      for(let f=0;f<count;f++){
        const type=random()<.49?1:0
        const h=.66+random()*.71,w=.48+random()*.23+(count===1?.42:0)
        const u=V+((f+.5)/count-.5)*2.07
        instance(fabric[type],tones[random()*tones.length|0],u,rodY,rodZ,w,h,.9,
          (s===1?0:Math.PI)+random()*.49-.24,289)
      }
    }
    if(random()<.29){
      box(steel,V,y+.51,face,.13,.99,.18,0,165)
      box(gray,V,y+.36,face,.81,.655,.42,0,225)
      box(rail,V,y+.67,face,.88,.057,.48,0,141)
    }
    if(random()<.68)plantBox(U,y,Z,s)
  }
}
