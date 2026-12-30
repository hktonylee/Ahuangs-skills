import assert from 'node:assert/strict'
import {open} from './preview.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
const dir=process.env.OUT||'qa/lookdev/occlusion'
process.env.PLATE_FREEZE='1'
await mkdir(dir,{recursive:true})
const {page,browser,errors}=await open(1120,700)
try {
 await page.evaluate(()=>{
  const {renderer:r,scene,camera}=campus.ctx
  const water=scene.children.find(m=>m.material?.uniforms?.birds)
  const old=r.render.bind(r)
  window.stage='normal'
  r.render=(sc,cam)=>{
    if(sc===scene&&cam===camera){
      water.material.uniforms.gReflect.value=stage==='noReflect'?0:1
      for(let light of [campus.sun.close,campus.sun.far])light.shadow.intensity=stage==='noShadow'?0:1
    }
    const u=sc.children[0]?.material?.uniforms
    if(u?.aoStrength)u.aoStrength.value=stage==='noAO'?0:1
    return old(sc,cam)
  }
  campus.motion.teleport('drone',[119,1.72,-11.7],[180,.15,-11.7],59)
  campus.draw(35.26666666667)
  for(let i=0;i<5;i++)campus.draw(1/60)
 })
 for(const stage of ['normal','noAO','noShadow','noReflect']){
  const snap=await page.evaluate(test=>{
   window.stage=test
   campus.draw(0)
   return campus.ctx.renderer.domElement.toDataURL('image/jpeg',.99).split(',')[1]
  },stage)
  await writeFile(dir+'/'+stage+'.jpg',Buffer.from(snap,'base64'))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
