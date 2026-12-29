import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import fs from 'node:fs'
const out=await build({bundle:true,entryPoints:['qa/white.js'],write:false})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
const page=await browser.newPage({viewport:{width:1600,height:1420}})
page.on('pageerror',console.error)
await page.setContent('<style>body{margin:0}</style>')
await page.addScriptTag({content:out.outputFiles[0].text})
for(const name of ['plan','google','perspective']){
 const uri=await page.evaluate(n=>window.draw(n),name)
 fs.writeFileSync('qa/white-'+name+'.png',Buffer.from(uri.split(',')[1],'base64'))
}
await browser.close()
