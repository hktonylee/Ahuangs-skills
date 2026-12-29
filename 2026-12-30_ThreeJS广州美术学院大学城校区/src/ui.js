import * as T from 'three'
import {buildings} from './layout.js'

const icons={
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
 moon:'M20 15A9.4 9.4 0 0 1 9 4a9 9 0 1 0 11 11ZM17 3v6m-3-3h6',
 orbit:'M2 8l10-5 10 5-10 5L2 8Zm0 4 10 5 10-5M2 16l10 5 10-5',
 drone:'M6 6l5 5m2 0 5-5M6 18l5-5m2 0 5 5M9 6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Zm13 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM9 18a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Zm13 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
 walk:'M16 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM4 13l3-4 5-1 3 4 4 1M12 8l-2 6 5 3 1 5M10 14l-2 5-4 2',
 tour:'M6 4.5v15l13-7.5Z',
 stop:'M6 5h12v14H6Z',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 top:'M4 16v4h4m8 0h4v-4M4 8V4h4m8 0h4v4M6.5 12l5.5-5.5 5.5 5.5-5.5 5.5Z',
 help:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM9 9a3 3 0 0 1 6 0c0 2.7-3 2.4-3 5m0 3v.2',
 full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
 drop:'m5 9 7 7 7-7'
}
const icon=k=>`<svg viewBox="0 0 24 24" fill="${k==='tour'||k==='stop'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const el=s=>document.querySelector(s)
function btn(parent,id,name,tip,fn){
 const b=document.createElement('button')
 b.innerHTML=icon(id)+name
 b.dataset.tip=tip;b.setAttribute('aria-label',tip)
 b.id=id
 b.addEventListener('click',()=>{b.blur();fn()})
 el(parent).append(b)
 return b
}
export function controls(app){
 const {ctx,motion}=app,{camera}=ctx
 const names={orbit:'沙盘',drone:'航拍',walk:'漫游',tour:'自动航拍'}
 const cues={orbit:'拖动旋转　·　双击地面漫游',walk:'WASD 行走　·　Shift 快走　·　F 升空',drone:'WASD 飞行　·　Q / E 升降',tour:'拖动或按方向键接管航拍'}
 const keys={Digit1:'orbit',Digit2:'drone',Digit3:'walk',KeyT:'tour',KeyH:'home',KeyN:'sky',KeyV:'top',KeyL:'pin',Slash:'help'}
 const features=[
   ['江畔广场',39,8,165],['广美湖',161,6,62],['田径场',-122,5,13],['跨路天桥',16,11,-149],
   ['学生宿舍',-65,29,-235],['艺术设计南楼',-34,35,118],['造型艺术楼',49,36,-79],['篮球场',-156,6,-302],
   ...buildings.filter(b=>['museum','library','canteen','gym','d6'].includes(b.id)).map(b=>[b.name,b.x,b.h+2,b.z])
 ].map(([name,x,y,z])=>{
   const pin=document.createElement('div')
   pin.textContent=name;el('#pins').appendChild(pin)
   return {pin,x,y,z}
 })
 let pins=false
 el('#pins').hidden=true
 const buttons={}
 for(const [id,name] of Object.entries(names)){
   if(id==='tour')el('nav').appendChild(document.createElement('em'))
   buttons[id]=btn('nav',id,name,({orbit:'沙盘视角  1',drone:'自由航拍  2',walk:'从江畔广场出发  3',tour:'从珠江飞向校园  T'})[id],()=>{
     if(id==='tour'&&motion.mode==='tour')motion.setMode('drone')
     else motion.setMode(id)
   })
 }
 const label=btn('#maptools','pin','','地标名称  L',()=>{
   pins=!pins;el('#pins').hidden=!pins;label.setAttribute('aria-pressed',pins)
 })
 btn('#maptools','top','','垂直俯视  V',motion.top)
 const help=btn('#maptools','help','','操作说明  /',()=>{
   const aside=el('aside');aside.hidden=!aside.hidden;help.setAttribute('aria-pressed',!aside.hidden)
 })
 btn('#maptools','full','','全屏',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())
 el('#home').onclick=()=>motion.home()
 const sky=el('#sky')
 function syncSky(){
   sky.classList.toggle('night',!!app.targetNight)
   sky.innerHTML=(app.targetNight?icon('moon')+'蓝色时刻':icon('sun')+'黄金时刻')
   sky.dataset.tip=app.targetNight?'切换黄金时刻  N':'切换蓝色时刻  N'
   sky.setAttribute('aria-label',sky.dataset.tip)
 }
 sky.onclick=()=>{sky.blur();app.setNight(!app.targetNight);syncSky()};syncSky()
 const instructions=[['旋转 / 环顾','拖动鼠标'],['平移沙盘','右键拖动'],['缩放 / 调焦','滚轮'],['聚焦建筑','单击'],['降落漫游','双击地面'],['移动 / 加速','WASD  /  Shift'],['下降 / 上升','Q  /  E'],['锁定 / 解锁视线','漫游时单击  /  Esc'],['原地升空','F'],['自动航拍 / 接管','T'],['返回全景 / 俯视','H  /  V'],['地标 / 时刻','L  /  N'],['隐藏界面','I']]
 el('#tips').innerHTML=instructions.map(([a,b])=>`<div><span>${a}</span>${b}</div>`).join('')
 ctx.canvas.addEventListener('pointerdown',()=>{if(!el('aside').hidden)help.click()})
 window.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
   if(e.code==='KeyI')document.body.classList.toggle('hidden')
   if(e.code==='Escape'){document.body.classList.remove('hidden');if(!el('aside').hidden)help.click()}
   const id=keys[e.code]
   if(id){e.preventDefault();el('#'+id)?.click()}
 })
 const v=new T.Vector3(),meter=el('#meter'),compass=el('#compass'),prog=el('#progress i')
 let mode='',ticks=0
 function update(){
   if(sky.classList.contains('night')!==!!app.targetNight)syncSky()
   if(mode!==motion.mode){
     mode=motion.mode
     document.body.dataset.mode=mode
     for(const [id,b] of Object.entries(buttons))b.setAttribute('aria-pressed',id===mode)
     buttons.tour.innerHTML=mode==='tour'?icon('stop')+'接管航拍':icon('tour')+'自动航拍'
     buttons.tour.dataset.tip=mode==='tour'?'切换自由飞行  T':'从珠江飞向校园  T'
     el('#cue').textContent=cues[mode]
   }
   if(mode==='tour')prog.style.width=100*motion.tourTime/motion.tourDuration+'%'
   camera.getWorldDirection(v)
   const theta=Math.atan2(v.x,-v.z)
   compass.style.transform=`rotate(${-theta}rad)`
   if(ticks++%4===0||app.paused){
     const radius=camera.position.y/Math.max(-v.y,.1)
     const ppm=innerHeight/(2*radius*Math.tan(camera.fov*Math.PI/360))
     const size=[.5,1,2,5,10,20,50,100,200,500,1000].find(s=>s*ppm>=43)||1000
     meter.textContent=mode==='drone'||mode==='tour'?Math.round(camera.position.y)+' m ↑':size+' m'
     meter.style.width=(mode==='orbit'?Math.max(38,Math.min(108,ppm*size)):52)+'px'
     meter.hidden=mode==='walk'
   }
   if(!pins)return
   const used=[]
   for(const p of features){
     v.set(p.x,p.y,p.z).project(camera)
     const x=(1+v.x)*.5*innerWidth, y=(1-v.y)*.5*innerHeight
     const hidden=v.z>1||v.z<0||x<55||x>innerWidth-55||y<102||y>innerHeight-70||used.some(([a,b])=>Math.abs(a-x)<107&&Math.abs(b-y)<37)
     p.pin.hidden=hidden
     if(!hidden){used.push([x,y]);p.pin.style.transform=`translate3d(${x}px,${y-14}px,0) translate(-50%,-100%)`}
   }
 }
 return {update}
}
