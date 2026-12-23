const films=[
 ['whale','鲸落长安','城市幻想','45','鲸的眼睛里，映着一座亮灯的钟楼。跟它穿过飞檐，沿着灯河游到大雁塔，看长安的月亮从水中升起。'],
 ['changan','长安入夜','城市动画','36','掠过暮色里的城墙，穿过拱门，长街的灯笼在头顶一盏盏亮起。一滴水落下，大雁塔和月亮在涟漪里翻了个身。'],
 ['brand-reel','常铭视觉实验','视觉实验','24','鲸游过楼宇，巨龙从云里现身。以人物的尺度为参照，把城市、神话和梦境剪进同一段旅程。'],
 ['coffee-time','一杯时间','产品短片','24','从手指触碰瓶盖，到冰块落入杯中。用一扇窗外的天色变化，拍出一杯咖啡的时间。'],
 ['nova','NOVA','产品概念','16','以一束流动的光牵引视线，从机身轮廓到屏幕上的每一次触碰。'],
 ['store','隐岚茶室','空间影像','16','从门口的灯笼到桌前的茶汤，让视线沿着木纹与暖光，走进一间雨中的茶室。']
]
const $=s=>document.querySelector(s)
const localFile=location.protocol==='file:'
if(localFile){
 document.querySelectorAll('a[href]').forEach(a=>{
  if(a.pathname.endsWith('/'))a.pathname+='index.html'
 })
}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
if($('#cards')){
 const show=$('#show'), track=$('#track')
 const slides=[...films]
 slides.splice(2,0,['comics','小院放映室','敏煨记 · 委托作品',''])
 track.style.setProperty('--slides',slides.length)
 track.setAttribute('aria-valuemax',slides.length)
 $('#count').textContent=String(slides.length).padStart(2,'0')
 const thumbURL=id=>'assets/cinematic/thumb-'+(id==='comics'?'A01':id)+'.webp'
 const poster=id=>id==='comics'?'comics/media/A01.webp':'assets/portfolio/'+id+'.jpg'
 // 首页首屏不请求其余四张大图。先用小图承接拖动，停稳后按需替换。
 let fullTimer
 function loadArt(n){
  clearTimeout(fullTimer)
  const photo=scenes[n].querySelector('img[data-large]')
  if(!photo||photo.dataset.full)return
  if(!photo.hasAttribute('src'))photo.src=thumbURL(slides[n][0])
  fullTimer=setTimeout(()=>{
   if(index!==n||navigator.connection?.saveData)return
   const full=new Image()
   full.onload=()=>{photo.src=full.src;photo.dataset.full='1'}
   full.src=photo.dataset.large
  },230)
 }
 function reveal(el){if(el.dataset.cover&&!el.hasAttribute('src'))el.src=el.dataset.cover}
 function revealStrip(){thumbs.forEach(reveal)}
 const page=localFile?'index.html':''
 const url=id=>id==='comics'?'comics/'+page:'works/'+page+'?film='+id
 let onScreen=true,index=0, drag, scrubbing=false, moved=false, lastWheel=0
 for(const [id,name] of slides){
  if(id!=='whale'){
   const layer=document.createElement('div')
   layer.className='scene'
   layer.innerHTML='<img draggable="false" alt="" data-large="'+poster(id)+'">'
   $('#scenes').append(layer)
  }
  const thumb=new Image()
  thumb.dataset.cover=thumbURL(id);thumb.alt='';thumb.draggable=false
  $('#peek').append(thumb)
 }
 const scenes=[...$('#scenes').children], thumbs=[...$('#peek').children]
 function select(i){
  const old=index
  index=(i+slides.length)%slides.length
  const [id,name,type,time]=slides[index]
  loadArt(index)
  running()
  scenes.forEach((s,n)=>{
   s.style.removeProperty('opacity')
   s.classList.toggle('live',n===index)
   thumbs[n].classList.toggle('live',n===index)
  })
  $('#num').textContent=String(index+1).padStart(2,'0')
  $('#meta').textContent=type+(time?'　 /　 00:'+time:'')
  $('h1').textContent=name
  $('#open').href=url(id)
  $('#open').classList.toggle('premiere',id==='whale')
  $('#open').setAttribute('aria-label',(id==='whale'?'进入长安，观看':id==='comics'?'进入':'查看')+name)
  track.style.setProperty('--progress',index*100+'%')
  track.setAttribute('aria-valuenow',index+1)
  track.setAttribute('aria-valuetext',name)
  if(!reduce&&old!==index&&!scrubbing)$('.details>div').animate?.([{opacity:.4,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:320})
 }
 select(0);$('#scenes').classList.add('ready')
 $('#back').onclick=()=>select(index-1)
 $('#forward').onclick=()=>select(index+1)
 document.addEventListener('keydown',e=>{
  if(show.getBoundingClientRect().bottom<50)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1))}
  if(e.target===track&&['Home','End'].includes(e.key)){e.preventDefault();select(e.key==='Home'?0:slides.length-1)}
 })
 function scrub(e){
  const rect=track.getBoundingClientRect()
  const fraction=Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width))
  const target=Math.min(slides.length-1,Math.floor(fraction*slides.length))
  if(target!==index)select(target)
  track.style.setProperty('--progress',fraction*(slides.length-1)*100+'%')
 }
 track.onfocus=revealStrip
 track.onpointerenter=revealStrip
 track.onpointerdown=e=>{
  revealStrip()
  e.stopPropagation()
  scrubbing=true;track.setPointerCapture(e.pointerId);track.classList.add('moving');scrub(e)
 }
 track.onpointermove=e=>{if(scrubbing)scrub(e)}
 track.onlostpointercapture=()=>{scrubbing=false;track.classList.remove('moving');select(index)}
 function parallax(x,y){
  if(reduce||index!==0||scrollY>innerHeight)return
  show.style.setProperty('--tx',x*17+'px')
  show.style.setProperty('--ty',y*11+'px')
 }
 show.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('a,button,#track'))return
  moved=false;drag={x:e.clientX,y:e.clientY,t:performance.now()}
  show.setPointerCapture(e.pointerId)
 }
 show.onpointermove=e=>{
  if(!drag){
   if(e.pointerType==='mouse')parallax(2*e.clientX/innerWidth-1,2*e.clientY/innerHeight-1)
   return
  }
  const delta=drag.x-e.clientX
  if(Math.abs(delta)<6&&!moved)return
  moved=true
  show.classList.add('dragging')
  const r=Math.min(.97,Math.abs(delta)/Math.min(420,innerWidth*.65))
  const dest=(index+Math.sign(delta)+slides.length)%slides.length
  const next=scenes[dest].querySelector('img[data-large]')
  if(next&&!next.hasAttribute('src'))next.src=thumbURL(slides[dest][0])
  if(!reduce)scenes.forEach((s,n)=>s.style.opacity=n===index?1-r:n===dest?r:0)
 }
 show.onpointerup=e=>{
  if(!drag)return
  const dx=drag.x-e.clientX,dy=drag.y-e.clientY
  const shift=Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>((performance.now()-drag.t)<250?25:55)
  drag=null;show.classList.remove('dragging');select(index+(shift?Math.sign(dx):0))
 }
 show.onpointercancel=()=>{drag=null;show.classList.remove('dragging');select(index)}
 show.onpointerleave=()=>parallax(0,0)
 show.addEventListener('wheel',e=>{
  if(e.ctrlKey)return
  if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){
   e.preventDefault()
   if(Math.abs(e.deltaX)>12&&performance.now()-lastWheel>600){select(index+Math.sign(e.deltaX));lastWheel=performance.now()}
  }
 },{passive:false})
 // 离屏或切换到后台时暂停呼吸、摆尾和微光。

 function running(){show.classList.toggle('rest',document.hidden||!onScreen||index!==0)}
 if(window.IntersectionObserver)new IntersectionObserver(([e])=>{onScreen=e.isIntersecting;running()}).observe(show)
 document.addEventListener('visibilitychange',running)
 running()
 const tilt=$('#tilt')
 if(!reduce&&window.DeviceOrientationEvent&&matchMedia('(pointer:coarse)').matches){
  tilt.hidden=false
  let neutral=null,enabled=false
  const limit=a=>Math.max(-1,Math.min(1,a/14))
  function motion(e){
   if(e.beta==null||e.gamma==null)return
   neutral??=[e.gamma,e.beta]
   parallax(limit(e.gamma-neutral[0]),limit(e.beta-neutral[1]))
  }
  tilt.onclick=async()=>{
   if(enabled){window.removeEventListener('deviceorientation',motion);neutral=null;parallax(0,0);enabled=false;tilt.textContent='开启倾斜视差';return}
   try{
    if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error()
    window.addEventListener('deviceorientation',motion);enabled=true;tilt.textContent='关闭倾斜视差'
   }catch{tilt.textContent='未开启视差'}
  }
 }
 if(!reduce&&matchMedia('(hover:hover)').matches){
  const a=$('#open')
  a.onpointermove=e=>{const r=a.getBoundingClientRect();a.style.transform='translate('+(e.clientX-r.left-r.width/2)*.28+'px,'+(e.clientY-r.top-r.height/2)*.28+'px)'}
  a.onpointerleave=()=>a.style.transform=''
 }
 for(const [id,name,kind,time] of films){
  const a=document.createElement('a')
  a.className='entry';a.href=url(id)
  a.innerHTML='<img loading="lazy" data-cover="'+thumbURL(id)+'" alt=""><div><small>'+kind+'　 /　 自主样片</small><h3>'+name+'</h3></div><span>00:'+time+'</span><b>↗</b>'
  $('#cards').append(a)
 }
 const covers=[...document.querySelectorAll('.entry img[data-cover]')]
 if(window.IntersectionObserver){
  const observer=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){reveal(e.target);observer.unobserve(e.target)}
  },{rootMargin:'0px 0px 60px 0px'})
  covers.forEach(el=>observer.observe(el))
 }else covers.forEach(reveal)
}else{
 const requested=new URLSearchParams(location.search).get('film')
 const found=films.findIndex(f=>f[0]===requested)
 const i=found<0?films.findIndex(f=>f[0]==='brand-reel'):found
 const [id,name,kind,time,story]=films[i]
 document.title=name+' · 常铭传媒'
 $('h1').textContent=name
 $('#category').textContent='自主创作样片　 /　'+kind+' · '+time+'s'
 $('#story').textContent=story
 const video=$('video')
 video.poster='../assets/portfolio/'+id+'.jpg'
 video.setAttribute('aria-label',name)
 const pair={whale:'changan',changan:'whale'}[id]
 const player=createStream(video,$('#quality'),$('#status'))
 const original=(play,time=0)=>player.open(id,'../assets/portfolio/'+id+'.mp4',play,time)
 const bili=window.createBiliPlayer?.($('.viewer'),$('#routeToggle'))
 if(bili)bili.open(id,name,original,()=>player.close())
 else original(false)
 if(pair){
  document.body.classList.add('nightFilm')
  $('#category').textContent='西安双片　 /　 '+kind+'　 ·　 00:'+time
  const chapters=$('.chapters')
  const cues=id==='whale'
   ? [[0,'云海'],[11.4,'钟楼'],[24.85,'灯河'],[32.68,'望月']]
   : [[0,'城墙'],[8,'穿城'],[12,'钟楼'],[24,'月影']]
  chapters.replaceChildren(...cues.map(([at,label])=>{
   const button=document.createElement('button')
   button.dataset.at=at
   const stamp=document.createElement('small')
   stamp.textContent='00:'+String(Math.round(at)).padStart(2,'0')
   button.append(label,stamp)
   return button
  }))
  chapters.hidden=false
  const markers=Array.from(chapters.children)
  function update(){
   const active=!bili?.active&&markers.filter(el=>Number(el.dataset.at)<=video.currentTime).pop()
   markers.forEach(el=>el.setAttribute('aria-pressed',String(el===active)))
  }
  markers.forEach(el=>el.onclick=()=>{
   const time=Number(el.dataset.at)
   // 跨域播放器不能直接定位。先卸载嵌入页，再从原版指定时间起播。
   if(bili?.active)return bili.openOriginalAt(time)
   video.currentTime=time
   video.play().catch(()=>{$('#status').textContent='轻触播放'})
  })
  video.addEventListener('timeupdate',update)
  video.addEventListener('emptied',update)
  update()
 }
 $('#next').href='?film='+(pair||films[(i+1)%films.length][0])
 if(pair)$('#next').textContent=films.find(f=>f[0]===pair)[1]+' →'
}
const brief=$('#brief')
const wechat=$('#wechat'), wechatDialog=$('#wechatDialog')
if(wechat&&wechatDialog?.showModal){
 wechat.setAttribute('aria-haspopup','dialog')
 wechat.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  wechatDialog.showModal()
 }
 wechatDialog.onclick=e=>{if(e.target===wechatDialog)wechatDialog.close()}
}
if(brief)brief.onclick=async()=>{
 const outline=['项目名称：','产品或品牌：','想拍的内容：','发布平台：','成片时长：','期望交付时间：'].join('\n')
 try{await navigator.clipboard.writeText(outline);brief.textContent='已复制项目需求模板'}catch{prompt('请复制项目需求模板',outline)}
}
