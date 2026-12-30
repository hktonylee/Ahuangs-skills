import * as T from 'three'
import {nursery,rng} from './landFlora.js'
import {roads,riverbank} from './landPlan.js'

// All species and dimensions are deterministic; density is controlled with
// minimum canopy spacing rather than a regularly repeated planting grid.
export function plantCampus(ctx,{blocked,waterside,inside,distPath,shore}){
  const {mat,box,cyl,solid,add}=ctx
  const r=rng(19286),jitter=d=>(2*r()-1)*d
  const {tree,finish}=nursery(ctx)
  const occupied=new Map(),trees=[]
  const bucket=(i,j)=>i+2048*j
  function plant(x,z,h,species=0,spread=1,force=false,pad=1.5){
    const a=Math.floor(x/10),b=Math.floor(z/10)
    // Canopy clearances measured against the elevated secondary galleries
    // and the transverse canteen link. Avoid ground-level trunk intrusions.
    if(x>-69&&x< -56&&z>23&&z<111)return
    if(x>-33&&x< -17&&z>77&&z<110)return
    if(x>-129&&x< -18&&z> -236&&z< -210)return
    if(x>-31&&x< -19&&z> -382&&z< -352)return
    if(z< -102&&z> -219&&Math.abs(x-16)<14.6)return
    if(z< -209&&z> -233&&x> -29&&x<53)return
    if(!force){
      if(blocked(x,z,pad))return
      for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
        for(const other of occupied.get(bucket(i,j))||[]){
          if((other.x-x)**2+(other.z-z)**2<((h+other.h)*(species===4?.124:.207))**2)return
        }
      }
    }
    let list=occupied.get(bucket(a,b))
    if(!list)occupied.set(bucket(a,b),list=[])
    let crown=spread*(species<4?(force?1.08:1.26):1)
    if(x>86&&x<150&&z>104&&z<116&&species<4){
      crown=Math.min(crown,Math.max(.42,(116.7-z)/(.71*h)))
    }
    const t=tree(x,z,h,species,crown)
    trees.push(t);list.push(t)
    return t
  }
  function grove(x,z,w,d,n,h=11,palmChance=.05,test=()=>true){
    for(let i=0;i<n;i++){
      const X=x+jitter(w*.5),Z=z+jitter(d*.5)
      if(!test(X,Z))continue
      const type=r()<palmChance?5:r()<.065?3:r()<.285?1:0
      plant(X,Z,h*(.68+r()*.61),type,.78+.48*r())
    }
  }
  const brick=mat(0x888379,'rock'), soil=mat(0x56422e,'rock')
  function planter(x,z,w,d,angle=0,height=.28){
    box(brick,x,height/2-.043,z,w,height+.034,d,angle)
    box(soil,x,height-.027,z,w-.42,.055,d-.42,angle)
    for(let k=0;k<w*d*.31;k++){
      const u=jitter(w/2-.41),v=jitter(d/2-.41)
      tree(x+u*Math.cos(angle)+v*Math.sin(angle),z+v*Math.cos(angle)-u*Math.sin(angle),.51+r()*.37,6,1.49,height-.04)
    }
    solid(x,z,w,d,-.25,height,angle)
  }
  // Street inscription and the older, dense banyan behind it.
  planter(21.2,176,10.6,4.9,0,.23)
  plant(21,176,13.9,2,1.44,true)
  for(const [x,z,size] of [[-6,169,12.1],[5.2,171.5,10.9],[12,163.7,9.7],[39.1,174,9.3],[88.7,190.5,10.4],[101.6,185,9.7],[108,155,10.1],[100,201.3,11.3]]){
    planter(x,z,5.8,5.8)
    plant(x,z,size*(x>78?.988:1.15),x===39.1||x===108?2:x===88.7?3:0,x>78?.963:1.22,true)
  }
  // These three beds coincide with the openings drawn in archEntrance.
  for(const [x,z,a] of [[-4.3,142.4,0],[26,146,-.36],[76.7,150,.51]]){
    planter(x,z,5.71,12,a,.21)
    plant(x,z,12.6+Math.sin(x)*1.16,2,1.05+.12*Math.cos(x),true)
    plant(x+2.93*Math.sin(a),z+2.93*Math.cos(a),9.64+Math.sin(x*.86)*.61,0,1.12,true)
  }
  // The broad landing strip must remain free of branches in front of the facade.
  grove(-94,157,129,27,130,12.1,.23,(x,z)=>z<174+.24*x)
  grove(-121,145,90,18,60,10,.05)
  grove(146,222,71,30,53,10,.14,(x,z)=>z<193+.244*x)
  for(const [x,z,h] of [[118,148,8.5],[117,190,9.1],[111,147,8.5],[110,193,10.7],[119,193,9.1],[179,211,8.6]])plant(x,z,h,0,1,true)
  for(const [x,z,h] of [[149,23,10.5],[160.7,26.1,9.2],[155.5,23.2,11.2],[163,36.8,8.5],[141.3,27.8,8.7]]){
    plant(x,z,h,0,1.22,true)
  }
  // The sequoia grove follows the lip of the lake, plus a second wooded
  // court in front of each recessed red end wall.
  for(const [x,z,h] of [[102,87,13.5],[107,88,14],[111,85,15.4],[116,85.5,14.2],[122,83,12.6],[126,84,14.4],[131,87,12.8],[134,90,11.6],[137,92,12.6],[137.9,97,12.8],[132.7,103,13.1],[128,103,12.5],[121,101,13.7],[110,104,13.8],[100,100,12.1],[105.4,99,11.7],[100,92,11.2],[81.9,81,13.6],[88.4,80,11.2],[70.4,89,13.5]]){
    if(distPath(x,z,waterside)>1.66&&!inside(x,z,shore))plant(x,z,h,4,1.25,true)
  }
  for(let i=0;i<24;i++){
    const x=83+r()*22,z=3+r()*54
    if(Math.abs(z-41)>5)plant(x,z,11+r()*6,r()<.55?4:0,.82)
  }
  for(const [x,z,h] of [[112,4,11],[124,3.9,12.5],[146,-23,11.2],[151,-23,13],[158,-23,10.5],[169,-26,12.6],[88,36.5,10.2],[96,33,9],[100,44,9.8],[83,70,12.5],[87,94,12],[72,103,11.2],[83,108,9.8],[120,114,12],[129,111,12.5]]){
    if(!inside(x,z,shore))plant(x,z,h,0,.88,true)
  }
  grove(81,52,42,108,86,9.7,.07,(x,z)=>Math.abs(z-41)>4&&!(x<78&&z>75&&z<101))
  grove(157,-71,27,112,38,12.4,.08)
  grove(183,-144,27,15,12,9)
  grove(106,-46,71,67,50,10,.09)
  grove(-43,40,31,20,24,10,.01)
  grove(-39,93,25,19,16,9.4,.03)
  grove(-50,-63,34,21,22,10,.03)
  for(let j=0;j<4;j++)for(const x of [-82,-42]){
    const z=-329+j*47.28
    if(j===3)continue
    for(let k=-1;k<=1;k++)plant(x+k*7,z+jitter(2),8.8+r()*2,5,.97)
    for(let k=0;k<15;k++)tree(x+jitter(13),z+jitter(4),.8+r()*.9,6,1.44)
  }

  // Campus edge. Taller rows along the highway screen traffic. Open gaps
  // are retained at the north/south entrances and every road crossing.
  grove(-229,-35,77,328,658,13.45,.025)
  grove(-237,-350,51,314,263,11,.045,(x,z)=>x<-228||z<-429)
  grove(-153,-451,148,67,114,9.9,.12)
  grove(-64,-504,176,65,122,11.9,.07)
  grove(-8,-168,407,35,261,11,.07,(x,z)=>Math.abs(x-16)>9.5&&x<162)
  grove(3,-121,332,30,188,11,.06,(x,z)=>Math.abs(x-16)>9.5&&x<119)
  grove(13,-202,49,43,55,11.6,.07,(x,z)=>Math.abs(x-16)>9.5)
  grove(131,-324,114,138,167,11.8,.12)
  grove(-13,-421,90,72,105,9.3,.08)
  grove(-143,-197,104,94,80,9.8,.05,(x,z)=>x<-120&&z>-252)
  for(let i=0;i<roads.length;i++){
    const {points,w}=roads[i]
    if(i>3&&![9,10,11].includes(i))continue
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1],[u,v]=points[j],d=Math.hypot(u-x,v-z)
      const X=(u-x)/d,Z=(v-z)/d
      for(const s of [-1,1])for(let k=1;k<d;k+=6.8+r()*4.6){
        const off=s*(w/2+(i<4?3.1:2.7)+r()*1.1)
        const a=x+X*k+off*Z,b=z+Z*k-off*X
        if(Math.abs(a)>680||Math.abs(b)>650||Math.abs(a-16)<10&&b>-214&&b<130)continue
        if(i===0&&s===1&&a>-19&&a<123)continue
        if(a>178&&a<218&&b>140)continue
        if(a<-122&&a>-208&&b<-261&&b>-411)continue
        plant(a,b,8.1+r()*5.2,r()<.13?1:0,.95+r()*.27,false,1.51)
      }
    }
  }
  // Trees of the riverside sculpture park and the wooded perimeter.
  for(let j=0;j<1175;j++){
    const x=jitter(592),z=riverbank(x)-6-r()*109
    if(Math.cos(x*.071+z*.017)+Math.sin(z*.121)<-.89)continue
    plant(x,z,9+r()*7.4,r()<.27?4:r()<.065?5:r()<.04?3:0,1.27)
  }
  grove(-140,-155,213,48,126,13.7,.04,(x,z)=>Math.abs(z+145)>14)
  grove(94,29,24,105,74,12.1,.015,(x,z)=>Math.abs(z-41)>4.9)
  grove(110,100,61,28,75,11.5,.015,(x,z)=>z<113&&x<134)
  grove(63,89,38,19,12,11.4,.03,(x,z)=>x>63)
  // The eastern and western ends of the shared corridor emerge through
  // mature crowns in the drone frames, not through empty lawn.
  for(const [x,z,h,type] of [
    [117,108,13.4,0],[111,109,12.4,0],[101,109,12,0],[95,104,13.2,1],
    [87,97,12.4,0],[81,95,14.5,0],[76,97,11.9,1],[66,100,10.6,3],
    [82,28,12.6,0],[85,32,13.7,0],[95,31,14,4],[100,22,12.8,1],
    [83,55,12.9,0],[81.4,62.6,13.9,1],[84,73,12.6,0],[97,49,12,4],
    [76,1,11.7,0],[69,-1.5,12.5,3],[119,-20.6,11.6,0],[128,-20,9.8,0],
    [139,-22,13.7,0],[166.2,-32,10.5,1],[166,-46,12.8,0],[165,-60,12.2,0],
    [191,-119,10.7,3],[196,-139,11,1],[213,65,12.8,3],[212,53,11.8,0],
    [-37,149,11.8,3]
  ])if(!inside(x,z,shore)&&distPath(x,z,waterside)>1.99)plant(x,z,h,type,1.14,true)
  for(let z=-127;z<224;z+=5.66+r()*3.15){
    const x=214-z*.029+jitter(2.5)
    if(Math.abs(z+11.75)<7.5||inside(x,z,shore))continue
    plant(x,z,10.3+r()*3.7,r()<.117?3:0,1.27)
  }
  for(let i=0;i<84;i++){
    const x=-183+r()*184,z=-124+jitter(10)
    plant(x,z,10+r()*4.2,r()<.18?4:0,1.27)
  }
  grove(-73,150,83,27,90,12,.21,(x,z)=>x<-20&&z<175+x*.267)
  grove(-432,-123,260,691,681,12,.03)
  grove(4,-684,721,311,565,14.7,.04)
  for(let k=0;k<520;k++){
    const x=jitter(435),z=-582+r()*1020
    if(x>-293&&x<261&&z<222+x*.26)continue
    if(x>266&&z>-161&&z<215)continue
    plant(x,z,10+r()*10.6,0,1.28)
  }

  // Ground cover and low-power lights follow the actual 2022 walk alignment.
  const lamp=mat(0xffc26f,'glow'), black=mat(0x404345,'metal')
  const glows=[]
  for(let i=2;i<waterside.length;i+=4){
    const [x,z]=waterside[i],[u,v]=waterside[i+1]||waterside[i-1]
    const d=Math.hypot(u-x,v-z),s=(Math.floor(i/4)%2?1.79:-1.79)
    const X=x+s*(v-z)/d,Z=z-s*(u-x)/d
    if(inside(X,Z,shore))continue
    box(black,X,.35,Z,.119,.76,.099,0,111)
    box(lamp,X,.65,Z,.134,.088,.116,0,214)
    glows.push([X,.045,Z,2.7])
    for(let k=0;k<19;k++){
      const a=X+jitter(1.86),b=Z+jitter(1.64)
      if(!blocked(a,b,.25))tree(a,b,.26+r()*.29,8,1.13)
    }
  }
  for(const [x,z] of [[103,87],[108,88],[113,86],[119,85],[125,83],[130,86],[135,91],[138,96],[137,101],[101,100],[107,102],[88,84],[84,77],[83,21],[83,27]]){
    cyl(black,x,.16,z,.12,.09,.39,8,111)
    cyl(lamp,x,.365,z,.11,.12,.042,8,214)
    glows.push([x,.02,z,4.2])
  }
  const canopy=trees.slice()
  for(const t of canopy){
    const {x,z}=t
    if(Math.abs(x)>248||z< -438||z>194||x>-14&&x<180&&z>123)continue
    if(r()<.41){
      for(let i=0;i<4;i++){
        const a=x+jitter(3.5),b=z+jitter(3.5)
        if(!blocked(a,b,.42)&&!(a<-66&&a>-183&&b>-78&&b<110))tree(a,b,.82+r()*.94,6,1.43)
      }
    }
    if(x>61&&x<202&&z>0&&z<124&&r()>.43) {
      for(let i=0;i<12;i++){
        const a=x+jitter(1.7),b=z+jitter(1.7)
        if(!blocked(a,b,.23))tree(a,b,.21+r()*.35,8,1.52)
      }
    }
  }
  // Shaded liriope and fern patches, concentrated under the waterside
  // canopy. An independent seed keeps all established trunk positions fixed.
  const under=rng(86357)
  for(const t of canopy){
    if(t.z>119||t.x<68||t.x>150||t.z<1||under()<.41)continue
    const a=under()*Math.PI*2
    for(let i=0;i<4;i++){
      const b=a+i*.46,d=.66+under()*1.31
      const u=t.x+Math.sin(b)*d,v=t.z+Math.cos(b)*d
      for(let j=0;j<9;j++){
        const x=u+.83*(under()-.5),z=v+.83*(under()-.5)
        if(!blocked(x,z,.24))tree(x,z,.22+under()*.45,8,1.33,-.015)
      }
    }
  }
  const boulder=new T.IcosahedronGeometry(1,0)
  for(let i=0;i<112;i++){
    const x=94+r()*51,z=83+r()*33
    if(!blocked(x,z,1.24)&&distPath(x,z,waterside)>3.22&&r()>.68) {
      const size=.55+r()*.82
      for(let j=0;j<3;j++){
        const a=.3+.23*j,b=1-j*.13
        // One shared rough boulder silhouette with color and axial variation.
        ctx.instance(boulder,mat(0x696d63,'rock'),x+jitter(.31),.095,z+jitter(.23),a*size,.49*size*b,.79*size,2*r(),138,.21+jitter(.46),jitter(.52))
      }
      solid(x,z,size*.94,size*.83,0,.5)
    }
  }
  finish()
  function haloTexture(){
    const c=document.createElement('canvas');c.width=c.height=96
    const p=c.getContext('2d')
    const grad=p.createRadialGradient(48,48,0,48,48,48)
    for(const [t,a] of [[0,1],[.19,.63],[.48,.26],[.74,.082],[1,0]])grad.addColorStop(t,'rgba(255,255,255,'+a+')')
    p.fillStyle=grad;p.fillRect(0,0,96,96)
    return new T.CanvasTexture(c)
  }
  const alpha=haloTexture(),geo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
  function decals(list,color,opacity,light=false){
    const mat=new T.MeshBasicMaterial({map:alpha,color,transparent:true,opacity,depthWrite:false,
      blending:light?T.AdditiveBlending:T.NormalBlending})
    const mesh=new T.InstancedMesh(geo,mat,list.length)
    const m=new T.Matrix4()
    for(let i=0;i<list.length;i++){
      const [x,y,z,d]=list[i]
      m.makeScale(d,1,d);m.setPosition(x,y,z);mesh.setMatrixAt(i,m)
    }
    mesh.name=light?'剪影 · 水杉灯':'树下 · 环境遮蔽'
    add(mesh)
    if(light)ctx.tick((dt,t,night)=>{mat.opacity=night*.69;mesh.visible=night>.02})
  }
  decals(canopy.map(({x,z,h,spread})=>[x,.017,z,h*1.39*spread]),0x122123,.56)
  decals(glows,0xffa54b,0,true)
}
