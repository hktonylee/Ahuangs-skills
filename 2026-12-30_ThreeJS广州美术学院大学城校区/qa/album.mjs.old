// Create a local proof sheet and gallery from the original camera captures.
import {readFile,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
const root=resolve('摄影集'),pagePath=join(root,'index.html')
const {views,width,height}=JSON.parse(await readFile(join(root,'机位.json'),'utf8'))
assert.ok(views.length)
const links=views.map(({id,file,title})=>`<a class="frame" href="原图/${file}" aria-label="${id} ${title}"><img width="${width}" height="${height}" src="原图/${file}" alt="${title}"><span><i>${id}</i>${title}</span></a>`).join('\n')
await writeFile(pagePath,`<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>雨后广美 · 广州美术学院大学城校区</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f7f6f2;color:#252923;font:16px/1.4 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}
header,main{max-width:2240px;margin:auto;padding:0 2.4vw}
header{display:flex;align-items:baseline;gap:1.45vw;padding-top:1.8vw;padding-bottom:1.7vw}
h1{font:600 clamp(32px,2.65vw,60px)/1.25 "Songti SC","STSong","Noto Serif CJK SC",serif;margin:0;letter-spacing:.09em}
p{margin:0;font-size:clamp(15px,1.04vw,24px);letter-spacing:.1em}
small,i{font-family:ui-monospace,monospace;font-weight:500;font-style:normal;letter-spacing:.045em}
small{margin-left:auto;font-size:clamp(12px,.84vw,21px);color:#61665f}
main{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.14vw .95vw;padding-bottom:1.5vw}
a{color:inherit;text-decoration:none}
.frame{display:block}
.frame img{display:block;width:100%;height:auto;aspect-ratio:3/2}
.frame span{display:flex;align-items:baseline;gap:.75em;padding-top:.5em;font-size:clamp(14px,.95vw,23px);letter-spacing:.075em}
i{color:#9b5038;font-size:.87em}
.frame:hover span{color:#a84028}
:focus-visible{outline:2px solid #ae633a;outline-offset:3px}
dialog{background:#121514;padding:0;border:0;color:#f5f5f3;width:100vw;height:100dvh;max-height:100dvh;max-width:100vw}
dialog[open]{display:flex;flex-direction:column;align-items:center;justify-content:center}
body:has(dialog[open]){overflow:hidden}
#large{width:100%;height:calc(100% - 64px);object-fit:contain}
nav{height:64px;display:flex;align-items:center;justify-content:center;gap:1.5vw}
button,nav a{font:inherit;font-size:14px;cursor:pointer;padding:.7em;color:inherit;border:0;background:none}
button:hover,nav a:hover{color:#efb592}
output{font-size:15px;text-align:center;letter-spacing:.04em}
@media(max-width:1000px){main{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 12px}header{flex-wrap:wrap;padding-block:24px}small{width:100%}}
@media(max-width:580px){header,main{padding-inline:16px}header{display:grid;gap:9px}small{font-size:11px}main{grid-template-columns:1fr}nav{gap:3px}nav button,nav a{padding:.65em .4em}output{font-size:13px}}
</style>
<header><h1>雨后广美</h1><p>广州美术学院 · 大学城校区</p><small>THREE.JS　/　${views.length} FRAMES　/　3840 × 2560</small></header>
<main>
${links}
</main>
<dialog aria-label="大图浏览">
<img id="large" alt="">
<nav><button id="back" aria-label="上一张">←</button><output aria-live="polite"></output>
<button id="next" aria-label="下一张">→</button><a id="full" target="_blank" rel="noopener">原图</a><button id="close">关闭</button></nav>
</dialog>
<script>
const frames=Array.from(document.querySelectorAll('.frame')),modal=document.querySelector('dialog')
const large=modal.querySelector('img')
let index=0
function show(n) {
 index=(n+frames.length)%frames.length
 const link=frames[index]
 large.src=link.href;large.alt=link.querySelector('img').alt
 modal.querySelector('output').textContent=link.getAttribute('aria-label')
 document.getElementById('full').href=link.href
 if(!modal.open)modal.showModal()
}
frames.forEach((link,k)=>link.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault();show(k)
})
document.getElementById('back').onclick=()=>show(index-1)
document.getElementById('next').onclick=()=>show(index+1)
document.getElementById('close').onclick=()=>modal.close()
modal.onkeydown=e=>{
 if(e.key==='ArrowRight')show(index+1)
 if(e.key==='ArrowLeft')show(index-1)
}
let x0=null
large.addEventListener('touchstart',e=>{x0=e.touches.length===1?e.touches[0].clientX:null})
large.addEventListener('touchend',e=>{
 if(x0===null)return
 const dx=e.changedTouches[0].clientX-x0
 if(Math.abs(dx)>60)show(index+(dx<0?1:-1))
 x0=null
})
</script>
</html>`)
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({viewport:{width:2048,height:1200},offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(pagePath).href)
 const ok=await page.evaluate(async([w,h,n])=>{
  const images=Array.from(document.querySelectorAll('.frame img'))
  for(const el of images)await el.decode()
  await document.fonts.ready
  return images.length===n && images.every(el=>el.naturalWidth===w&&el.naturalHeight===h)
 },[width,height,views.length])
 assert.ok(ok)
 await page.screenshot({path:join(root,'总览.jpg'),type:'jpeg',quality:96,fullPage:true})
 await page.locator('.frame').first().click()
 await page.keyboard.press('ArrowLeft')
 assert((await page.locator('output').innerText()).startsWith(views.at(-1).id))
 await page.keyboard.press('ArrowRight')
 assert((await page.locator('output').innerText()).startsWith(views[0].id))
 await page.keyboard.press('Escape')
 assert(!await page.locator('dialog').isVisible())
 await page.setViewportSize({width:390,height:844})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.locator('.frame').last().click()
 await page.locator('#large').evaluate(el=>el.decode())
 assert((await page.locator('#large').getAttribute('alt'))===views.at(-1).title)
 await page.locator('#close').click()
 assert.deepEqual(errors,[])
 console.log(views.length,'original frames, contact sheet, desktop and narrow screens verified.')
}finally{await browser.close()}
