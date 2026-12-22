const $=s=>document.querySelector(s)
const groups={A:'外星人老七打工记',B:'感情反转剧场',C:'黄桃总监巡院日记',D:'敏姐小院实战课'}
const video=$('video'), modal=$('dialog')
let current=0
function button(parent,html,action,label){
 const b=document.createElement('button')
 b.innerHTML=html
 if(label)b.setAttribute('aria-label',label)
 b.onclick=action
 $(parent).append(b)
 return b
}
function filter(k){
 $('#grid').replaceChildren()
 for(const tab of $('#tabs').children){
  tab.classList.toggle('active',tab.dataset.key===k)
  tab.setAttribute('aria-pressed',tab.dataset.key===k)
 }
 const selected=films.filter(f=>f.id.startsWith(k))
 $('#count').textContent=selected.length+' 部作品 / '+films.length
 selected.forEach(f=>{
 const {id,title,time}=f
 button('#grid','<div class="poster"><img loading="lazy" alt="" src="media/'+id+'.webp"><i>▶</i><span>'+time+'</span></div><em>'+groups[id[0]]+' · '+id.slice(1)+'</em><strong>'+title+'</strong>',()=>play(films.indexOf(f))).className='card'
 })
}
button('#tabs','全部',()=>filter('')).dataset.key=''
for(const [k,title] of Object.entries(groups)){
 button('#tabs',title,()=>filter(k)).dataset.key=k
 button('#strip','<img src="media/'+k+'01.webp" alt=""><span>'+k+'</span>',()=>{filter(k);$('#list').scrollIntoView()},title)
}
filter('')
function play(i,auto=true){
 if(!films[i])return
 current=i
 const {id,title}=films[i]
 $('#name').textContent=id+'　'+title
 $('#share').textContent='复制链接'
 $('#prev').disabled=i===0
 $('#next').disabled=i===films.length-1
 video.poster='media/'+id+'.webp'
 video.src='media/'+id+'.mp4'
 if(!modal.open)modal.showModal()
 history.replaceState(null,'','?film='+id)
 if(auto)video.play().catch(()=>{})
}
$('#start').onclick=()=>play(0)
$('#prev').onclick=()=>play(current-1)
$('#next').onclick=()=>play(current+1)
$('#close').onclick=()=>modal.close()
modal.onclose=()=>{video.pause();video.removeAttribute('src');video.load();history.replaceState(null,'',location.pathname)}
$('#share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('#share').textContent='已复制'}catch{prompt('复制本集链接',location.href)}}
play(films.findIndex(f=>f.id===new URLSearchParams(location.search).get('film')),false)
