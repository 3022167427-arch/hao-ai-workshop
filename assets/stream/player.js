// 流畅版默认优先，高清只在用户选择时请求。
function createStream(video,button,status,events={}){
 let low='',high='',hd=false,waitingTimer,slowTimer,pending=null,active=false,attempted=false
 function say(text){status.textContent=text}
 function clear(){
  clearTimeout(waitingTimer);clearTimeout(slowTimer);say('')
 }
 function setSource(play,time){
  clear()
  pending={time,play}
  active=true
  events.changing?.()
  button.textContent=hd?'高清 ⇄':'流畅 ⇄'
  button.title=hd?'切换到流畅':'切换到高清'
  button.setAttribute('aria-label',(hd?'当前高清，':'当前流畅，')+button.title)
  video.src=hd?high:low
  video.playbackRate=events.rate?.()||1
  if(play)video.play().catch(err=>{
   if(err.name==='NotAllowedError')say('轻触播放')
  })
 }
 function choose(next){
  const time=pending?.time??video.currentTime
  const resume=pending?.play??(!video.paused&&!video.ended)
  hd=next
  setSource(resume,time)
 }
 button.onclick=()=>{if(active){attempted=false;choose(!hd)}}
 video.addEventListener('loadedmetadata',()=>{
  if(!pending||!active)return
  const time=pending.time
  pending=null
  if(time>0&&time<video.duration-.1)video.currentTime=time
  video.playbackRate=events.rate?.()||1
  events.ready?.()
 })
 video.addEventListener('waiting',()=>{
  clear()
  waitingTimer=setTimeout(()=>{
   if(active&&!video.paused&&video.readyState<3)say(hd?'高清缓冲中…':'正在缓冲…')
  },650)
  slowTimer=setTimeout(()=>{
   if(active&&hd&&!attempted&&!video.paused&&video.readyState<3){
    choose(false)
    say('已自动切回流畅')
   }
  },5500)
 })
 video.addEventListener('playing',clear)
 video.addEventListener('pause',()=>{if(!pending)clear()})
 video.addEventListener('error',()=>{
  if(!active||!video.hasAttribute('src'))return
  clear()
  if(!attempted){
   attempted=true
   choose(!hd);say('正在尝试另一清晰度…')
  }else say('载入失败，点清晰度重试')
 })
 return {
  open(id,original,play=false,time=0){
   low='../assets/stream/'+id+'.mp4';high=original
   attempted=false;setSource(play,time)
  },
  close(){active=false;pending=null;clear();video.pause();video.removeAttribute('src');video.load()}
 }
}
