import {open} from './preview.mjs'
import {readFile,mkdir} from 'node:fs/promises'
const folder=process.env.OUT||'shots'
await mkdir(folder,{recursive:true})
const cameras=JSON.parse(await readFile('qa/cameras.json','utf8'))
const {browser,page}=await open(1824,1026)
try{
 await page.addStyleTag({content:'main,#pins{display:none!important}'})
 for(const [key,{camera}] of Object.entries(cameras)){
    await page.evaluate(pose=>{
       campus.paused=true
       campus.motion.teleport('drone',...pose)
       campus.draw(.3)
       for(let i=0;i<12;i++)campus.draw(0)
    },camera)
    await page.waitForTimeout(245)
    await page.screenshot({path:folder+'/matched-'+key+'.jpg',quality:95})
 }
}finally{await browser.close()}
