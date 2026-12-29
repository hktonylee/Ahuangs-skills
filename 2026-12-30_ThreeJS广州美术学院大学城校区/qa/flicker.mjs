import {open} from './preview.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'qa/lookdev/temporal'
const full=!!process.env.SPLIT,live=!!process.env.ANIMATE
process.env.PLATE_FREEZE='1'
await mkdir(dir,{recursive:true})
const {page,browser,errors}=await open(1120,700)
try{
 const cameraTests={
  plaza:[[33,1.65,194],[33,.4,186],64],
  apron:[[95,2,171],[124,-.1,171],62],
  platform:[[34,6.45,114],[36,4.75,125],65],
  road:[[18,2.8,219],[122,.42,243],58],
  track:[[-121,3,-52],[-121,1.8,51],55],
  raised:[[51,18,207],[44,0,155],56],
  field:[[-122,52,-94],[-122,0,32],45],
  south:[[37.2283,84.5866,339.9339],[17.6271,22.3331,47.1195],41.2479],
  path:[[119,1.72,-11.7],[180,.15,-11.7],59]
 }
 if(process.env.SITE_ONLY)console.log('Isolated scene',await page.evaluate(()=>{
  const hidden=new Set()
  campus.ctx.scene.traverse(o=>{
    if(/学生与单车|环路车流|大学城巴士|高架货车/.test(o.name)){
      o.layers.set(15)
      o.castShadow=false
      hidden.add(o.name)
    }
  })
  return Array.from(hidden)
 }))
 console.log(await page.evaluate(()=>{
  const {renderer:r,scene,camera}=campus.ctx, gl=r.getContext()
  const water=scene.children.find(m=>m.material?.uniforms?.birds)
  const old=r.render.bind(r),offset=camera.setViewOffset.bind(camera)
  window.stage='normal'
  camera.setViewOffset=(...args)=>{if(stage!=='noTAA'&&stage!=='plain')offset(...args)}
  r.render=(sc,cam)=>{
    if(sc===scene&&cam===camera){
      if(stage==='noReflect'||stage==='plain')water.material.uniforms.gReflect.value=0
      for(let light of [campus.sun.close,campus.sun.far])light.shadow.intensity=stage==='noShadow'||stage==='plain'?0:1
    }
    const u=sc.children[0]?.material?.uniforms
    if(u?.aoStrength){
      if(u.blend&&(stage==='noTAA'||stage==='plain'))u.blend.value=0
      u.aoStrength.value=stage==='noAO'||stage==='plain'?0:1
    }
    return old(sc,cam)
  }
  return {rev:gl.getSupportedExtensions().includes('EXT_clip_control'),eye:camera.position.toArray(),water:!!water}
 }))
 const suite={}
 for(const stage of full?['normal','noReflect','noShadow','noAO','noTAA','plain']:['normal']){
  suite[stage]={}
  for(const [name,cam] of Object.entries(cameraTests)){
   if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue
   const {snap,statistics}=await page.evaluate(([cam,test,live])=>{
    window.stage=test
    const {renderer:r}=campus.ctx, gl=r.getContext()
    const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight
    const [eye,look,fov]=cam
    function place(dx){
      campus.motion.teleport('drone',[eye[0]+dx,eye[1],eye[2]],[look[0]+dx,look[1],look[2]],fov)
    }
    place(0)
    campus.draw(3)
    for(let i=0;i<14;i++)campus.draw(0)
    let snap
    const statistics={}
    for (const mode of (live?['animated']:['still','glide'])){
      // Keep the clock frozen for isolated rendering tests. ANIMATE=1 runs
      // 62 simulated 60 Hz frames of regular scene, wind and shadow updates.
      const x=width*.16|0,y=height*.072|0,w=width*.68|0,h=height*.33|0
      let buffer=new Uint8Array(w*h*4),prev=new Uint8Array(w*h*4)
      let sum=0,sd=0,large=0,huge=0,max=0,total=0
      for(let j=0;j<(live?62:12);j++){
        if(mode==='glide')place(.0005*j)
        campus.draw(live?1/60:0)
        gl.readPixels(x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buffer)
        if(j>1)for(let k=1;k<buffer.length;k+=4){
          const val=Math.abs(buffer[k]-prev[k])
          sum+=val;sd+=val*val;large+=+(val>12);huge+=+(val>36);max=Math.max(max,val);total++
        }
        ;[buffer,prev]=[prev,buffer]
        if(j===4&&mode!=='still')snap=r.domElement.toDataURL('image/jpeg',.98).split(',')[1]
      }
      const rnd=(n)=>Math.round(n*10000)/10000
      statistics[mode]={mean:rnd(sum/total),rms:rnd(Math.sqrt(sd/total)),over12:rnd(100*large/total),over36:rnd(100*huge/total),max,error:gl.getError()}
    }
    return {statistics,snap}
   },[cam,stage,live])
   if(live)console.log(stage,name,statistics.animated)
   else console.log(stage,name,statistics.still.rms,statistics.glide.rms,statistics.glide.over12,statistics.glide.over36,statistics.glide.max)
   await writeFile(dir+'/'+stage+'-'+name+'.jpg',Buffer.from(snap,'base64'))
   suite[stage][name]=statistics
   for(const s of Object.values(statistics))assert.equal(s.error,0)
  }
  await writeFile(dir+'/temporal.json',JSON.stringify(suite,null,2))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
