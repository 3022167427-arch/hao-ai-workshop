const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const icons={search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0',play:'M6 3L21 12 6 21Z',pause:'M8 5v14M16 5v14',bookmark:'M5 3h14v18l-7-5-7 5Z',home:'M3 10l9-8 9 8v11h-7v-7h-4v7H3Z',grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',clock:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M12 6v6l4 2',back:'M15 4l-8 8 8 8',full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',heart:'M12 21C-8 8 7-2 12 7C17-2 32 8 12 21Z',send:'M3 11L22 2 14 22 11 13ZM11 13L22 2',close:'M5 5l14 14M19 5L5 19',sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14',silent:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6M22 9l-6 6'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="'+(k==='play'?'currentColor':'none')+'"><path d="'+icons[k]+'"/></svg>'
all('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const series=['外星人老七打工记','感情反转剧场','黄桃总监巡院日记','敏姐小院实战课']
const lines=['老七降落地球，第一份工作竟是看火。','人情有价，一句真话能值多少钱？','小院新来的总监，第一天就用上了鼻子。','开一家小院，第一口灶该怎么砌？']
const group=f=>'ABCD'.indexOf(f.id[0]), cover=f=>'media/'+f.id+'.webp',lead=i=>films.find(f=>group(f)===i)
let data={}
try{data=JSON.parse(localStorage.getItem('hao-film-v2'))||{}}catch{}
function persist(){try{localStorage.setItem('hao-film-v2',JSON.stringify(data))}catch{}}
const info=f=>data[f.id]??={}, v=$('video'), player=$('#player'),sheet=$('#sheet'),touch=$('#touch')
let hero=0,tab=-1,current=films[0],hideTimer,noticeTimer,tapTimer,rate=1,mode,ready=false
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function btn(where,html,fn,label){
 const b=document.createElement('button');b.innerHTML=html;b.onclick=fn
 if(label)b.setAttribute('aria-label',label)
 $(where).append(b);return b
}
function active(q,i){all(q).forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-current',i===j?'true':'false')})}
function mark(q,val){$(q).classList.toggle('on',!!val);$(q).setAttribute('aria-pressed',!!val)}

function resume(){
 const f=films.filter(a=>info(a).pos>3&&info(a).percent<97).sort((a,b)=>info(b).at-info(a).at)[0]
 const b=$('#resume')
 b.hidden=!f
 if(!f)return
 b.innerHTML='<img alt="" src="'+cover(f)+'"><div><small>继续观看 · '+f.id+'　'+info(f).percent+'%</small><br>'+f.title+'</div>'+icon('play')
 b.onclick=()=>play(f)
}
const art=$('#art'),heroBox=$('#hero')
series.forEach((title,i)=>{
 const img=new Image()
 img.alt='';img.draggable=false;img.fetchPriority=i===0?'high':'low'
 img.src=cover(lead(i));art.append(img)
})
function feature(i){
 hero=(i+series.length)%series.length
 const f=lead(hero),items=films.filter(a=>group(a)===hero)
 all('#art img').forEach((el,n)=>{
  el.style.removeProperty('opacity');el.style.removeProperty('transform')
  el.classList.toggle('current',n===hero)
 })
 $('#edition').textContent='敏煨记　 /　 '+String.fromCharCode(65+hero)+' 系列'
 $('h1').textContent=series[hero];$('#intro').textContent=lines[hero]
 $('#episodeLabel').textContent='选集　·　共 '+items.length+' 集'
 const cuts=$('#cuts')
 cuts.replaceChildren();cuts.classList.toggle('four',items.length>=4)
 items.forEach(a=>btn('#cuts','<img draggable="false" alt="" src="'+cover(a)+'"><span>'+a.id.slice(1)+'</span>'+a.title,()=>play(a),a.title))
 cuts.scrollLeft=0
 refreshLead()
 active('#dots button',hero)
}
function startEpisode(){
 return films.filter(a=>group(a)===hero&&info(a).pos>3&&info(a).percent<97).sort((a,b)=>info(b).at-info(a).at)[0]||lead(hero)
}
function refreshLead(){
 const f=startEpisode()
 $('#start').innerHTML=icon('play')+(info(f).pos>3&&info(f).percent<97?'继续观看 · '+f.id.slice(1):'播放第一集')
 mark('#save',info(f).saved)
 active('#cuts button',films.filter(a=>group(a)===hero).indexOf(f))
}
function gallery(i){
 tab=i;active('#tabs button',i+1)
 $('#grid').replaceChildren()
 const list=films.filter(f=>i<0||group(f)===i)
 $('#count').textContent=list.length+' 集 / '+films.length
 list.forEach(f=>{
 const a=info(f)
 const b=btn('#grid','<div class="poster"><img loading="lazy" alt="" src="'+cover(f)+'"><i>▶ '+f.time+'</i><span>'+f.id+'</span>'+(a.saved?'<b>'+icon('bookmark')+'</b>':'')+'<u style="width:'+(a.percent||0)+'%"></u></div><em>'+series[group(f)]+'</em><strong>'+f.title+'</strong>',()=>play(f))
 b.className='card'
 })
}
btn('#tabs','全部',()=>gallery(-1))
series.forEach((s,i)=>{
 btn('#dots', ['老七','反转','黄桃','敏姐'][i],()=>feature(i),s)
 btn('#tabs',s,e=>{gallery(i);e.currentTarget.scrollIntoView({block:'nearest',inline:'center'})})
})
feature(0);gallery(-1);resume()
let pan=null
heroBox.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('#cuts,#dots,a,button'))return
 pan=[e.clientX,e.clientY,performance.now()]
 heroBox.setPointerCapture(e.pointerId)
})
heroBox.onpointermove=e=>{
 if(!pan||reduced)return
 const dx=e.clientX-pan[0]
 if(Math.abs(dx)<6)return
 const r=Math.min(1,Math.abs(dx)/(innerWidth*.68))
 const dest=(hero-Math.sign(dx)+series.length)%series.length
 heroBox.classList.add('tracking')
 all('#art img').forEach((el,i)=>{
  el.style.opacity=i===hero?1-r:i===dest?r:0
  el.style.transform='translateX('+(i===hero?dx*.13:dx*.13-Math.sign(dx)*innerWidth*.09)+'px)'
 })
}
heroBox.onpointerup=e=>{
 if(!pan)return
 const dx=e.clientX-pan[0]
 const slide=Math.abs(dx)>Math.abs(e.clientY-pan[1])&&Math.abs(dx)>(performance.now()-pan[2]<250?26:58)
 heroBox.classList.remove('tracking');pan=null;feature(hero-(slide?Math.sign(dx):0))
}
heroBox.onpointercancel=()=>{if(pan){heroBox.classList.remove('tracking');pan=null;feature(hero)}}
$('#start').onclick=()=>play(startEpisode())
$('#save').onclick=()=>save(startEpisode())
function save(f){
 const a=info(f);a.saved=!a.saved;persist()
 mark('#star',info(current).saved);mark('#save',info(startEpisode()).saved)
 gallery(tab);if(player.open)notice(a.saved?'已收藏到本机':'已取消收藏')
}
function results(){
 const q=$('#query').value.trim().toLowerCase()
 const list=films.filter(f=>mode===2?info(f).saved:mode===3?info(f).at:(f.id+f.title+series[group(f)]).toLowerCase().includes(q))
 if(mode===3)list.sort((a,b)=>info(b).at-info(a).at)
 $('#results').innerHTML=list.length?'':'<p>'+(['没有匹配的剧集','','收藏喜欢的剧集，下次来这里找。','看过的剧集会保存在本机。'][mode])+'</p>'
 list.forEach(f=>btn('#results','<img alt="" loading="lazy" src="'+cover(f)+'"><div>'+f.title+'<small>'+f.id+' · '+f.time+(info(f).percent?' · 已看 '+info(f).percent+'%':'')+'</small></div>',()=>{sheet.close();play(f)}))
}
function panel(i){
 mode=i;$('#label').textContent=['搜索剧集','选集','我的收藏','观看足迹'][i]
 $('#query').hidden=i!==0;$('#query').value='';results();sheet.showModal();sheet.scrollTop=0
 if(i===0)$('#query').focus()
}
$('#query').oninput=results;$('#search').onclick=()=>panel(0);$('#done').onclick=()=>sheet.close()
$('#library').onclick=()=>panel(2)
$('#history').onclick=()=>panel(3)
function notice(t){clearTimeout(noticeTimer);$('#notice').textContent=t;noticeTimer=setTimeout(()=>$('#notice').textContent='',1900)}
function wake(){
 player.classList.remove('clean');clearTimeout(hideTimer)
 if(!v.paused&&!seeking)hideTimer=setTimeout(()=>{if(!v.paused&&!sheet.open)player.classList.add('clean')},3700)
}
function record(){
 if(!ready||!v.duration||!isFinite(v.duration))return
 Object.assign(info(current),{at:Date.now(),pos:v.currentTime,percent:Math.round(100*v.currentTime/v.duration)})
 persist()
}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function sync(){
 $('#pause').innerHTML=icon(v.paused?'play':'pause')
 $('#toggle').hidden=!v.paused;$('#mute').innerHTML=icon(v.muted?'silent':'sound')
 $('#auto').textContent='连播 '+(data.auto===false?'关':'开')
 $('#speed').textContent=rate+'×';wake()
}
const picture=$('#picture'), adjacent=$('#adjacent'), preview=$('#preview')
const warm=new Image()
let prefetch=null, seeking=false
function preloadNext(){
 const next=films[films.indexOf(current)+1]
 if(!next||navigator.connection?.saveData||navigator.connection?.effectiveType?.includes('2g'))return
 warm.src=cover(next)
 if(data.auto===false||!window.fetch||!window.AbortController)return
 prefetch?.abort()
 prefetch=new AbortController()
 // 只预取下一集开头。服务器忽略范围时立即取消，不下载整片。
 fetch('media/'+next.id+'.mp4',{headers:{Range:'bytes=0-131071'},signal:prefetch.signal})
  .then(r=>r.status===206?r.arrayBuffer():r.body?.cancel()).catch(()=>{})
}
function play(f,initial=false){
 if(!f)return
 clearTimeout(tapTimer);tapTimer=null;resetGesture();record();ready=false;current=f
 prefetch?.abort();preview.hidden=true;seeking=false
 warm.removeAttribute('src')
 adjacent.hidden=true;picture.style.transform='';picture.getAnimations?.().forEach(a=>a.cancel())
 const j=films.indexOf(f)
 const opening=!player.open
 if(opening){player.showModal();if(!initial)history.pushState({film:true},'','?film='+f.id)}
 history.replaceState(history.state,'','?film='+f.id)
 $('#title').textContent=f.id+' · '+f.title
 $('#prev').disabled=j===0;$('#next').disabled=j===films.length-1
 mark('#star',info(f).saved);mark('#love',info(f).liked)
 if(!reduced&&opening)picture.animate?.([{opacity:.3,transform:'scale(.86)'},{opacity:1,transform:'scale(1)'}],{duration:330,easing:'ease-out'})
 v.poster=cover(f);v.src='media/'+f.id+'.mp4';v.playbackRate=rate
 $('#seek').value=0;$('output').textContent='0:00 / '+f.time
 sync();if(!initial)v.play().catch(sync)
}
v.onloadedmetadata=()=>{
 const t=info(current).pos
 if(t>3&&t<v.duration-2)v.currentTime=t
 ready=true
 preview.style.backgroundImage="url(../assets/cinematic/"+current.id+".jpg)"
}
v.ontimeupdate=()=>{
 if(!ready||!v.duration||seeking)return
 $('#seek').value=1000*v.currentTime/v.duration
 $('output').textContent=clock(v.currentTime)+' / '+clock(v.duration)
 if(!v.paused&&Date.now()-(info(current).at||0)>2000)record()
}
v.onplaying=()=>{if(!warm.hasAttribute('src'))preloadNext()}
v.onplay=()=>{sync();if(!data.hint){notice('上下滑切集 · 双击喜欢 · 长按倍速');data.hint=true;persist()}}
v.onpause=()=>{record();sync()}
v.onended=()=>{record();if(data.auto!==false)step(1)}
v.onerror=()=>{if(v.hasAttribute('src'))notice('载入失败，请重新选集')}
window.addEventListener('pagehide',record)
function step(n){play(films[films.indexOf(current)+n])}
function toggle(){if(v.paused)v.play().catch(()=>notice('请重新选择剧集'));else v.pause()}
$('#pause').onclick=$('#toggle').onclick=toggle
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1)
$('#auto').onclick=()=>{data.auto=data.auto===false;persist();sync()}
$('#speed').onclick=()=>{rate=rate>=2?1:rate+.25;v.playbackRate=rate;sync()}
$('#mute').onclick=()=>{v.muted=!v.muted;sync()}
const seek=$('#seek')
seek.onpointerdown=()=>{seeking=true;wake();clearTimeout(hideTimer)}
seek.oninput=()=>{
 if(!ready||!v.duration)return
 const ratio=seek.value/1000,t=ratio*v.duration
 if(!seeking){v.currentTime=t;wake();return}
 const frame=Math.min(24,Math.floor(ratio*25))
 preview.hidden=false
 preview.style.backgroundPosition=(frame%5)*25+'% '+Math.floor(frame/5)*25+'%'
 preview.style.left=(seek.offsetLeft+seek.clientWidth*ratio)+'px'
 preview.firstElementChild.textContent=clock(t)
 $('output').textContent=clock(t)+' / '+clock(v.duration)
}
function seekDone(){
 if(seeking&&ready&&v.duration)v.currentTime=v.duration*seek.value/1000
 seeking=false;preview.hidden=true;wake()
}
seek.onchange=seekDone;seek.onpointerup=seekDone;seek.onpointercancel=seekDone;seek.onblur=seekDone
$('#star').onclick=()=>save(current)
function like(force){const a=info(current);a.liked=force||!a.liked;persist();mark('#love',a.liked);if(a.liked&&!reduced&&touch.animate){const heart=document.createElement('div');heart.className='burst';heart.textContent='♥';touch.append(heart);heart.animate([{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1.2)'},{opacity:0,transform:'translateY(-50px)'}],650).onfinish=()=>heart.remove()}notice(a.liked?'♥ 已喜欢':'已取消喜欢')}
$('#love').onclick=()=>like(false)
$('#share').onclick=async()=>{
 try{if(navigator.share)await navigator.share({title:current.title,url:location.href});else{await navigator.clipboard.writeText(location.href);notice('本集链接已复制')}}
 catch(e){if(e.name!=='AbortError')prompt('复制链接',location.href)}
}
$('#choose').onclick=()=>{v.pause();panel(1)}
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(player.requestFullscreen)await player.requestFullscreen();else v.webkitEnterFullscreen()}catch{notice('当前浏览器不支持全屏')}}
function shut(){
 if(!player.open)return
 record();ready=false;resetGesture();clearTimeout(tapTimer);tapTimer=null;prefetch?.abort()
 v.pause();v.removeAttribute('src');v.load();player.close();gallery(tab);resume();refreshLead()
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
}
function exitFilm(){if(history.state?.film)history.back();else{history.replaceState(null,'',location.pathname);shut()}}
$('#exit').onclick=exitFilm;player.oncancel=e=>{e.preventDefault();exitFilm()}
function route(){const f=films.find(a=>a.id===new URLSearchParams(location.search).get('film'));if(f)play(f,true);else shut()}
window.onpopstate=route
let point,hold,fast=false
function resetGesture(){clearTimeout(hold);point=null;if(fast){v.playbackRate=rate;fast=false;notice(rate+'×')}}
touch.onpointerdown=e=>{
 if(!e.isPrimary)return
 touch.setPointerCapture(e.pointerId);point=[e.clientX,e.clientY,performance.now()];picture.getAnimations?.().forEach(a=>a.cancel());wake()
 hold=setTimeout(()=>{if(!v.paused){v.playbackRate=2;fast=true;notice('▶▶ 2×')}},420)
}
function dragPicture(dy){
 const next=films[films.indexOf(current)-Math.sign(dy)]
 const height=picture.clientHeight||innerHeight
 if(next){
  const src=cover(next)
  if(adjacent.getAttribute('src')!==src)adjacent.src=src
  adjacent.style.transform='translateY('+(-Math.sign(dy)*100)+'%)'
 }
 adjacent.hidden=!next
 picture.style.transform='translateY('+Math.max(-height,Math.min(height,next?dy:dy*.16))+'px)'
}
function settlePicture(){
 const from=picture.style.transform
 picture.style.transform=''
 if(!reduced&&from&&picture.animate){
  const motion=picture.animate([{transform:from},{transform:'none'}],{duration:205,easing:'ease-out'})
  motion.onfinish=()=>{if(!point)adjacent.hidden=true}
 }else adjacent.hidden=true
}
touch.onpointermove=e=>{
 if(e.pointerType==='mouse')wake()
 if(!point)return
 const dy=e.clientY-point[1]
 if(Math.abs(dy)>9||Math.abs(e.clientX-point[0])>9)clearTimeout(hold)
 if(!reduced&&Math.abs(dy)>5&&!fast)dragPicture(dy)
}
touch.onpointercancel=()=>{resetGesture();settlePicture()}
touch.onpointerup=e=>{
 if(!point)return
 const dy=e.clientY-point[1],dx=e.clientX-point[0],held=fast,dt=performance.now()-point[2]
 resetGesture()
 if(held){settlePicture();return}
 const n=-Math.sign(dy)
 if(Math.abs(dy)>(dt<250?42:86)&&Math.abs(dy)>Math.abs(dx)&&films[films.indexOf(current)+n]){
  const height=picture.clientHeight||innerHeight
  step(n)
  if(!reduced)picture.animate?.([{transform:'translateY('+(height*n+dy)+'px)'},{transform:'none'}],{duration:245,easing:'cubic-bezier(.16,.8,.3,1)'})
  return
 }
 settlePicture()
 if(Math.abs(dx)+Math.abs(dy)>20)return
 if(tapTimer){clearTimeout(tapTimer);tapTimer=null;like(true)}
 else tapTimer=setTimeout(()=>{tapTimer=null;toggle()},245)
}
player.addEventListener('pointerdown',wake)
player.onkeydown=e=>{
 if(sheet.open||e.target=== $('#seek'))return
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();step(e.key==='ArrowDown'?1:-1)}
 if(e.code==='Space'){e.preventDefault();toggle()}
}
route()
