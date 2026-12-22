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
let hero=0,tab=-1,current=films[0],timer,hideTimer,noticeTimer,tapTimer,rate=1,mode,ready=false
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function btn(where,html,fn,label){
 const b=document.createElement('button');b.innerHTML=html;b.onclick=fn
 if(label)b.setAttribute('aria-label',label)
 $(where).append(b);return b
}
function active(q,i){all(q).forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-current',i===j?'true':'false')})}
function mark(q,val){$(q).classList.toggle('on',!!val);$(q).setAttribute('aria-pressed',!!val)}
let cycling=!reduced
function resume(){
 const f=films.filter(a=>info(a).pos>3&&info(a).percent<97).sort((a,b)=>info(b).at-info(a).at)[0]
 const b=$('#resume')
 b.hidden=!f
 if(!f)return
 b.innerHTML='<img alt="" src="'+cover(f)+'"><div><small>继续观看 · '+f.id+'　'+info(f).percent+'%</small><br>'+f.title+'</div>'+icon('play')
 b.onclick=()=>play(f)
}
$('#cycle').onclick=()=>{cycling=!cycling;feature(hero)}
function feature(i){
 $('#cycle').textContent=cycling?'Ⅱ':'▶'
 $('#cycle').setAttribute('aria-label',cycling?'暂停轮播':'继续轮播')
 hero=(i+4)%4
 const f=lead(hero)
 $('#art').innerHTML='<img alt="" src="'+cover(f)+'"><img alt="" fetchpriority="high" src="'+cover(f)+'">'
 $('#edition').textContent='敏煨记　/　SERIES 0'+(hero+1)+'　·　'+films.filter(a=>group(a)===hero).length+' 集'
 $('h1').textContent=series[hero];$('#intro').textContent=lines[hero]
 active('#dots button',hero);mark('#save',info(f).saved)
 clearInterval(timer)
 if(cycling)timer=setInterval(()=>{if(!document.hidden&&!player.open&&!sheet.open&&scrollY<150)feature(hero+1)},8500)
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
let x0
$('#hero').addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true})
$('#hero').addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>55)feature(hero-Math.sign(dx))})
$('#start').onclick=()=>play(lead(hero))
$('#save').onclick=()=>save(lead(hero))
function save(f){
 const a=info(f);a.saved=!a.saved;persist()
 mark('#star',info(current).saved);mark('#save',info(lead(hero)).saved)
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
 $('#query').hidden=i!==0;$('#query').value='';results();sheet.showModal();dock();sheet.scrollTop=0
 if(i===0)$('#query').focus()
}
$('#query').oninput=results;$('#search').onclick=()=>panel(0);$('#done').onclick=()=>sheet.close()
all('#dock button').forEach((b,i)=>b.onclick=()=>i>1?panel(i):$(i?'#list':'#hero').scrollIntoView({behavior:reduced?'instant':'smooth'}))
function dock(){active('#dock button',!sheet.open||mode<2?($('#list').getBoundingClientRect().top<innerHeight*.48?1:0):mode)}
window.addEventListener('scroll',dock,{passive:true});dock()
sheet.onclose=dock
function notice(t){clearTimeout(noticeTimer);$('#notice').textContent=t;noticeTimer=setTimeout(()=>$('#notice').textContent='',1900)}
function wake(){
 player.classList.remove('clean');clearTimeout(hideTimer)
 if(!v.paused)hideTimer=setTimeout(()=>{if(!v.paused&&!sheet.open)player.classList.add('clean')},3700)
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
function play(f,initial=false){
 if(!f)return
 clearTimeout(tapTimer);tapTimer=null;resetGesture();record();ready=false;current=f
 const j=films.indexOf(f)
 if(!player.open){player.showModal();if(!initial)history.pushState({film:true},'','?film='+f.id)}
 history.replaceState(history.state,'','?film='+f.id)
 $('#title').textContent=f.id+' · '+f.title
 $('#prev').disabled=j===0;$('#next').disabled=j===films.length-1
 mark('#star',info(f).saved);mark('#love',info(f).liked)
 if(!reduced&&v.animate)v.animate([{opacity:.25,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:280});v.poster=cover(f);v.src='media/'+f.id+'.mp4';v.playbackRate=rate
 $('#seek').value=0;$('output').textContent='0:00 / '+f.time
 sync();if(!initial)v.play().catch(sync)
}
v.onloadedmetadata=()=>{
 const t=info(current).pos
 if(t>3&&t<v.duration-2)v.currentTime=t
 ready=true
}
v.ontimeupdate=()=>{
 if(!ready||!v.duration)return
 $('#seek').value=1000*v.currentTime/v.duration
 $('output').textContent=clock(v.currentTime)+' / '+clock(v.duration)
 if(!v.paused&&Date.now()-(info(current).at||0)>2000)record()
}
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
$('#seek').oninput=e=>{if(v.duration)v.currentTime=v.duration*e.target.value/1000;wake()}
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
 record();ready=false;resetGesture();clearTimeout(tapTimer)
 v.pause();v.removeAttribute('src');v.load();player.close();gallery(tab);resume()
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
 touch.setPointerCapture(e.pointerId);point=[e.clientX,e.clientY];wake()
 hold=setTimeout(()=>{if(!v.paused){v.playbackRate=2;fast=true;notice('▶▶ 2×')}},420)
}
touch.onpointermove=e=>{if(point&&Math.abs(e.clientY-point[1])>12)clearTimeout(hold);if(e.pointerType==='mouse')wake()}
touch.onpointercancel=resetGesture
touch.onpointerup=e=>{
 if(!point)return
 const dy=e.clientY-point[1],dx=e.clientX-point[0],held=fast
 resetGesture();if(held)return
 if(Math.abs(dy)>55&&Math.abs(dy)>Math.abs(dx)){step(-Math.sign(dy));return}
 if(Math.abs(dx)+Math.abs(dy)>20)return
 if(tapTimer){clearTimeout(tapTimer);tapTimer=null;like(true)}
 else tapTimer=setTimeout(()=>{tapTimer=null;toggle()},255)
}
player.addEventListener('pointerdown',wake)
player.onkeydown=e=>{
 if(sheet.open||e.target=== $('#seek'))return
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();step(e.key==='ArrowDown'?1:-1)}
 if(e.code==='Space'){e.preventDefault();toggle()}
}
route()
