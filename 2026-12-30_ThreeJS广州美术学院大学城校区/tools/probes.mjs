import {buildings} from '../src/layout.js'
import {execFileSync} from 'node:child_process'
import {writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {gzipSync} from 'node:zlib'
const volumes=[]
for (const {x,z,w,d,id,h,type,floors} of buildings){
 const tower=type==='teaching'||type==='lecture', dorm=type==='dorm'
 const base=id==='main'?14.4:(tower||dorm?4.8:0)
 if(id==='main') volumes.push([-91,z,157,d-5,0,14.4,1])
 volumes.push([x,z,w-2,d-(tower?6:dorm?4:0),base,h,tower||type==='museum'?1:dorm?3:2])
 if(tower||dorm)for(let j=1;j<=floors;j++){
   const y=h*j/floors
   if(y>base-.6) volumes.push([x,z,w,d,y-.63,y+.63,2])
 }
}
volumes.push([15,22,60,214,3.75,5.05,2],[42,131,90,20,3.75,5.05,2],[16,-140,9,104,5.3,6.7,2],[-123,12,77,150,-1,0,4])
const tmp=mkdtempSync(tmpdir()+'/gafa-')
try{
 execFileSync('c++',['-O3','-std=c++17','tools/bake.cpp','-o',tmp+'/bake'])
 const data=execFileSync(tmp+'/bake',[],{input:volumes.map(v=>v.join(' ')).join('\n'),maxBuffer:12e6})
 const gzip=gzipSync(data,{level:8})
 console.log(data.length/4,'probes,',gzip.length,'compressed bytes')
 writeFileSync('assets/probes.gz',gzip)
}finally{rmSync(tmp,{recursive:true,force:true})}
