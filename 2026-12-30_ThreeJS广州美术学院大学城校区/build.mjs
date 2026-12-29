import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
const {outputFiles}=await build({
 entryPoints:['src/main.js'],bundle:true,target:'es2022',charset:'utf8',format:'iife',
 minify:true,write:false,loader:{'.svg':'text','.jpg':'binary','.hdr':'binary','.gz':'binary','.webp':'dataurl','.png':'dataurl'},legalComments:'inline'
})
const read=file=>readFile(file,'utf8')
const css=await read('src/style.css'),tpl=await read('src/shell.html'),license=await read('node_modules/three/LICENSE')
const html=tpl.replace('/* STYLE */',()=>css).replace('/* APP */',()=>'/* Three.js\n'+license+'*/\n'+outputFiles[0].text.replaceAll('</script','<\\/script'))
await writeFile('index.html',html)
console.log('Offline HTML',Buffer.byteLength(html),'bytes')
