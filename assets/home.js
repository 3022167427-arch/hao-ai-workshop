const films=[
 ['brand-reel','常铭视觉实验','视觉实验','24','鲸游过楼宇，巨龙从云里现身。以人物的尺度为参照，把城市、神话和梦境剪进同一段旅程。'],
 ['coffee-time','一杯时间','产品短片','24','从手指触碰瓶盖，到冰块落入杯中。用一扇窗外的天色变化，拍出一杯咖啡的时间。'],
 ['nova','NOVA','产品概念','16','以一束流动的光牵引视线，从机身轮廓到屏幕上的每一次触碰。'],
 ['store','隐岚茶室','空间影像','16','从门口的灯笼到桌前的茶汤，让视线沿着木纹与暖光，走进一间雨中的茶室。']
]
const $=s=>document.querySelector(s)
if($('#cards')){
 films.forEach(([id,name,kind,time],i)=>{
 const a=document.createElement('a')
 a.href='works/?film='+id
 a.innerHTML='<div class="still"><img loading="lazy" src="assets/portfolio/'+id+'.jpg" alt=""><span>▶　00:'+time+'</span></div><div class="line"><strong>'+name+'</strong><span>'+kind+' ↗</span></div>'
 $('#cards').append(a)
 })
 const v=$('#loop'),motion=$('#motion')
 let auto=!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData
 const update=()=>{if(auto&&!document.hidden&&v.getBoundingClientRect().bottom>0)v.play().catch(()=>{});else v.pause()}
 v.onplay=()=>{motion.textContent='Ⅱ';motion.setAttribute('aria-label','暂停动态封面')}
 v.onpause=()=>{motion.textContent='▶';motion.setAttribute('aria-label','播放动态封面')}
 motion.onclick=()=>{auto=v.paused;update()}
 document.addEventListener('visibilitychange',update)
 if(window.IntersectionObserver)new IntersectionObserver(update).observe(v)
 update()
}else{
 const i=Math.max(0,films.findIndex(f=>f[0]===new URLSearchParams(location.search).get('film')))
 const [id,name,kind,time,story]=films[i]
 document.title=name+' · 常铭传媒'
 $('h1').textContent=name
 $('#category').textContent='自主创作样片　 /　'+kind+' · '+time+'s'
 $('#story').textContent=story
 $('video').poster='../assets/portfolio/'+id+'.jpg'
 $('video').src='../assets/portfolio/'+id+'.mp4'
 $('#next').href='?film='+films[(i+1)%films.length][0]
}
const brief=$('#brief')
if(brief)brief.onclick=async()=>{
 const outline=['项目名称：','产品或品牌：','想拍的内容：','发布平台：','成片时长：','期望交付时间：'].join('\n')
 try{await navigator.clipboard.writeText(outline);brief.textContent='已复制项目需求模板'}catch{prompt('请复制项目需求模板',outline)}
}
