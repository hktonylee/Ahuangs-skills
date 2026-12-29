// Run from the source checkout after python3 tools/package.py.
import {open} from './preview.mjs'
import {resolve,join} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import {mkdtemp,rm,symlink,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const root=process.cwd()
const temp=await mkdtemp(join(tmpdir(),'gafa-check-'))
const cwd=join(temp,'GAFA ThreeJS')
try{
  execFileSync(process.platform==='win32'?'python':'python3',['-m','zipfile','-e',resolve(process.argv[2]||'GAFA-ThreeJS.zip'),temp])
  process.chdir(cwd)
  const {browser,page,errors,external}=await open(1280,800,'?tour=18')
  try{
    const state=async()=>page.evaluate(()=>[campus.motion.mode,campus.motion.tourTime,campus.ctx.renderer.getContext().getError()])
    const check=async expected=>{
      await page.waitForFunction(m=>campus.motion.mode===m && !campus.motion.transitioning,expected,{timeout:15000})
      const info=await state()
      console.log('Offline',info)
      assert.equal(info[0],expected)
      assert.equal(info[2],0)
    }
    await check('tour')
    await page.keyboard.press('w')
    await check('drone')
    await page.keyboard.press('3')
    await check('walk')
    await page.waitForTimeout(2600)
    await check('walk')
    await page.goto(pathToFileURL(resolve('comparison.html')).href)
    const count=await page.evaluate(async()=>{
      const pics=Array.from(document.images)
      for(const p of pics)p.loading='eager'
      await Promise.all(pics.map(p=>p.decode()))
      return pics.length
    })
    console.log('Portable images',count)
    assert(count>=23)
    await page.goto(pathToFileURL(resolve('changes.html')).href+'#test-apron')
    assert.equal(await page.locator('#choose').inputValue(),'test-apron')
    await page.locator('#next').click()
    assert.equal(await page.locator('#choose').inputValue(),'refBull')
    const pairs=await page.evaluate(async()=>{
      const images=Array.from(document.querySelectorAll('#film img'))
      for(const p of images)p.loading='eager'
      for(const p of images){
        const old=new Image()
        old.src=p.src.replace('/shots/','/before/')
        await Promise.all([old.decode(),p.decode()])
        if(old.naturalWidth!==p.naturalWidth || old.naturalHeight!==p.naturalHeight)throw Error(old.src)
      }
      return images.length
    })
    assert.equal(pairs,32)
    console.log('Portable pairs',pairs)
    assert.deepEqual(errors,[])
    assert.deepEqual(external,[])
  } finally{await browser.close()}
  await symlink(join(root,'node_modules'),join(cwd,'node_modules'),'junction')
  execFileSync(process.execPath,['build.mjs'],{cwd,stdio:'inherit'})
  assert((await readFile(join(root,'index.html'))).equals(await readFile(join(cwd,'index.html'))))
  console.log('Offline run and rebuild from ZIP passed. HTML files identical.')
}finally{
  process.chdir(root)
  await rm(temp,{recursive:true,force:true})
}
