// Low cylindrical stacks, stained lift cores and the two lines of studio
// skylights correspond to the north overflight (00:24, 03:06 and 06:26).
export function roofscape(k,b,dorm){
  const {box,side,ivory,gray,red,steel,chrome,rail,shadow,glass,mat,windows,
    floor,solid,railing,cyl}=k
  const {x,z,w,d,h:y,id}=b,a=x-w/2,r=x+w/2,t=z-d/2,c=z+d/2
  const screen=dorm?ivory:red
  let salt=Math.abs(Math.round(912*x+724*z))
  const rand=()=>((salt=Math.imul(salt,1664525)+1013904223>>>0)/4294967296)
  // Parapets, lightning conductors and the paving's expansion joints.
  for(const s of side){
    const Z=z+s*(d/2-.13),X=x+s*(w/2-.13)
    box(screen,x,y+.102,Z,w,.204,.26)
    box(screen,X,y+.102,z,.26,.204,d)
    if(s===1&&['middle','studioN'].includes(id)){
      railing(a+.13,Z,a+6,Z,y+.2,{lod:270,sp:2.4})
      railing(a+9.13,Z,r-.13,Z,y+.2,{lod:270,sp:2.4})
    }else railing(a+.13,Z,r-.13,Z,y+.2,{lod:270,sp:2.4})
    railing(X,t+.13,X,c-.13,y+.2,{lod:270,sp:2.4})
    box(dorm?gray:k.darkRed,x,y+.026,z+s*(d/2-.67),w-.6,.068,.23)
    const spans=Math.round(w/13.6)
    for(let j=0;j<spans;j++){
      const X=a+w*(j+.5)/spans
      box(dorm?gray:k.darkRed,X,y+.012,z+s*d*.328,.068,.033,d*.335,0,289)
    }
  }
  // Dorm roof photographs show free-standing, pale portals over each
  // lightwell. Leave the centres open to reveal the stacked galleries.
  if(dorm){
    for(let j=0;j<2;j++){
      const X=a+(j+.5)*w*.5,span=w*.38,L=d*.16
      if(id==='guest')box(shadow,X,y+.06,z,span,.135,L*2)
      for(const s of side){
        box(ivory,X,y+.55,z+s*L,span+.5,1.1,.23)
        solid(X,z+s*L,span+.5,.23,y,y+1.1)
        box(ivory,X+s*span*.5,y+.55,z,.23,1.1,2*L)
        solid(X+s*span*.5,z,.23,2*L,y,y+1.1)
        // The high frames are visible above the parapet in 18.jpg.
        box(ivory,X,y+2.91,z+s*L,span+.47,.49,.35)
        box(ivory,X+s*span*.5,y+2.91,z,.43,.49,L*2+.24)
        for(let p=0;p<=4;p++){
          const A=X+span*(p/4-.5)
          box(ivory,A,y+1.84,z+s*L,.34,1.97,.32)
          box(steel,A,y+3.18,z,.107,.082,L*2+.3,0,250)
        }
        for(let q=0;q<2;q++)box(steel,X+s*span*.5,y+1.66+q*.46,z,.12,.13,L*2,0,250)
        box(steel,X,y+.91,z+s*(L+.27),span+.54,.113,.28)
      }
      const cx=X+(j===1?1:-1)*(span/2+.168),dir=j===0?1:-1
      for(const s of side){
        box(steel,cx,y+1.26,z+L*s*.57,1.03,2.52,1.67)
        for(let p=0;p<5;p++)box(chrome,cx+dir*.536,y+.31+p*.46,z+L*s*.57,.083,.079,1.51,0,165)
      }
      box(ivory,cx,y+2.66,z,1.28,.28,L*2)
      for(const s of side){
        box(steel,X,y+.15,z+s*(L+1.3),span+.36,.29,.26)
        for(let p=-1;p<=1;p++)box(chrome,X+p*span*.27,y+.42,z+s*(L+1.3),.451,.48,.473,0,255)
      }
    }
    for(const s of side){
      const X=x+s*(w*.5-1.13)
      box(ivory,X,y+.62,z,1.05,1.24,5.8)
      box(chrome,X,y+1.29,z,1.19,.151,6)
      solid(X,z,1.1,5.8,y,y+1.28)
    }
    return
  }
  // Lift/stair room centres estimated from aerial images. The wide southern
  // wing has no monitors above the open colonnade.
  const cores={
    main:[[-152,-1],[-79,1],[-6,-1],[9,1],[54,1]],
    middle:[[-50,-1],[-8,1],[42,-1]],
    north:[[-54,1],[19,-1],[56,1]],
    studioS:[[-8,-1],[43,1],[97,-1]],
    studioN:[[1,-1],[36,1],[75,-1],[119,1],[154,-1]],
    lecture:[[-94,-1],[-64,1],[-32,-1]]
  }[id]||[[x,-1]]
  const back=mat(0xd1c6ba,'concrete')
  for(const [i,[X,s]] of cores.entries()){
    const Z=z+s*d*.255,tw=5.67+.98*(i%2),H=i%4===1?3.45:2.86
    const pale=(id==='middle'&&i===1)||(id==='studioN'&&i===1)
    box(pale?back:red,X,y+H/2,Z,tw,H,4.96)
    box(shadow,X,y+H+.034,Z,tw+.17,.127,5.21)
    solid(X,Z,tw,4.96,y,y+H+.13)
    floor(X,Z,tw+.25,5.1,y+H+.118)
    for(const s of side){
      // A thin upstand, a rain-stained roof slab and an alternating pattern
      // of borrowed lights and louvers distinguish the rooftop rooms.
      box(k.darkRed,X,y+H+.212,Z+s*2.47,tw+.13,.269,.15)
      box(k.darkRed,X+s*tw*.5,y+H+.212,Z,.15,.269,5.1)
      if(!pale||s===-1){
        box(windows[(i*2+4)%7],X,y+H*.548,Z+2.501*s,tw-.86,H*.7,.073)
        for(let u=-1;u<=1;u++)box(rail,X+u*tw*.211,y+H*.548,Z+2.574*s,.082,H*.73,.095,0,238)
      }
      box(steel,X+s*(tw/2+.04),y+1.1,Z,.08,2.2,1.26)
      box(ivory,X+s*(tw/2+.309),y+2.31,Z,.68,.127,1.56,0,144)
      if(i%2===0)railing(X-tw/2,Z+s*2.46,X+tw/2,Z+s*2.46,y+H+.17,{lod:280})
      if(i%2===0)railing(X+s*tw*.5,Z-2.46,X+s*tw*.5,Z+2.46,y+H+.17,{lod:280})
    }
    if(i%2===1){
      const A=X+tw*.5-.59
      cyl(chrome,A,y+H+1.98,Z+.6,.048,.089,3.81,6,286)
      for(let n=0;n<3;n++)box(steel,A,y+H+3.12+n*.257,Z+.6,1.14-.19*n,.056,.061,0,248)
    }
  }
  const caps=[0xc7d3d6,0x92aaab,0xbbc5c1,0xa4bbbd,0x9aa099]
  const frost=caps.map(v=>mat(v,'glass'))
  const skin=[k.roofGray,ivory,gray,back]
  // The lecture hall has denser grouped monitors. The other roofs leave
  // more space for mechanical plinths and exposed ducts.
  const lecture=id==='lecture',nc=Math.floor((w-2)/(lecture?5.36:8.27))
  for(let i=0;i<nc;i++)for(const s of side){
    const X=a+1+(i+.5)*(w-2)/nc,Z=z+s*d*.241
    if(cores.some(([x,dir])=>s===dir&&Math.abs(x-X)<5.96))continue
    if(id==='main'&&X>-6&&(s>0||X>31))continue
    if(!lecture&&rand()<.166)continue
    const sw=lecture?4.7:3.52+rand()*1.31,H=lecture?1.31:.84+rand()*.6
    const casing=skin[lecture?1:rand()*4|0]
    if(!lecture&&rand()<.224){
      box(shadow,X,y+.162,Z,sw+.15,.326,3.21)
      solid(X,Z,sw+.15,3.21,y,y+1.45)
      for(const p of side){
        const A=X+p*sw*.242
        box(casing,A,y+.868,Z,sw*.466,1.08,2.89)
        box(steel,A,y+.834,Z+1.468,sw*.403,.714,.043)
        for(const v of side){
          cyl(rail,A,y+1.441,Z+v*.644,.571,.571,.092,8)
          cyl(chrome,A,y+1.479,Z+v*.644,.151,.151,.093,8,165)
          for(let k=-1;k<=1;k++)box(steel,A+k*.212,y+1.504,Z+v*.644,.039,.041,1.06,0,165)
        }
      }
      box(steel,X,y+.484,Z-s*1.98,.78,.494,1.73,0,235)
      continue
    }
    box(casing,X,y+H/2,Z,sw,H,3.19)
    box(frost[lecture?0:rand()*5|0],X,y+H+.29,Z,sw+.06,.115,3.36,0,0,-.18)
    box(glass,X,y+H*.61,Z-1.613,sw-.32,H*.59,.11)
    box(chrome,X,y+H+.57,Z+1.61,sw+.14,.142,.111)
    box(casing,X,y+H+.192,Z+1.56,sw,.63,.11)
    box(steel,X,y+.084,Z,sw+.31,.166,3.43)
    solid(X,Z,sw+.13,3.36,y,y+H+.54)
    // Close both triangular side openings with staggered metal flashings.
    for(const p of side){
      box(chrome,X+p*sw*.5,y+H+.34,Z,.096,.095,3.45,0,250,-.18)
      box(casing,X+p*(sw*.5-.045),y+H-.048,Z,.09,.589,3.16,0,0,-.18)
    }
    for(let j=-1;j<=1;j++)box(steel,X+j*sw*.25,y+H+.36,Z,.057,.08,3.37,0,205,-.18)
  }
  box(k.darkRed,x,y+.156,z,w-.7,.25,.27)
  for(let i=a+7;i<r;i+=13.1+rand()*5.7){
    const height=.87+rand()*.72
    cyl(chrome,i,y+height*.5,z,.094,.112,height,7,295)
    box(steel,i,y+height,z,.37,.088,.36,0,245)
    if(rand()<.56)box(red,i,y+.169,z+.56,.46,.33,.53,0,266)
  }
}
