import {execFileSync} from 'node:child_process'
import {writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {gzipSync} from 'node:zlib'
const tmp=mkdtempSync(tmpdir()+'/gafa-')
try{
 execFileSync('c++',['-O3','-std=c++17','-pthread','tools/cloud.cpp','-o',tmp+'/cloud'])
 const data=execFileSync(tmp+'/cloud',[],{maxBuffer:4e6})
 if(data.length!==2048*512*2)throw new Error('Unexpected sky resolution')
 writeFileSync('assets/cloud.gz',gzipSync(data,{level:9}))
}finally{rmSync(tmp,{recursive:true,force:true})}
