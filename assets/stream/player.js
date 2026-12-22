// 流畅版默认优先，高清只在用户选择时请求。
function createStream(video,button,status,events={}){
 let low='',high='',hd=false,waitingTimer,slowTimer,pending=null,active=false,attempted=false
 const params=new URLSearchParams(location.search)
 const trial=params.get('film')==='A01'&&params.get('pilot')==='1'
 let testing=false,split=false,dispose
 function release(){
  dispose?.();dispose=null;split=false
 }
 function fallback(){
  if(!active||!split)return
  testing=false
  setSource(!video.paused||!!pending?.play,pending?.time??video.currentTime)
  say('已切回普通流畅版')
 }
 function say(text){status.textContent=text}
 function clear(){
  clearTimeout(waitingTimer);clearTimeout(slowTimer);say('')
 }
 function setSource(play,time){
  clear()
  release()
  pending={time,play}
  active=true
  events.changing?.()
  const mime='video/mp4; codecs="avc1.64001e, mp4a.40.2"'
  const mse=testing&&!hd&&window.MediaSource?.isTypeSupported(mime)
  split=!!(mse||(testing&&!hd&&video.canPlayType('application/vnd.apple.mpegurl')))
  const quality=hd?'高清':split?'分片':'流畅'
  button.textContent=quality+' ⇄'
  button.title=hd?'切换到流畅':'切换到高清'
  button.setAttribute('aria-label','当前'+quality+'，'+button.title)
  if(mse){
   try{dispose=attachPilot(video,mime,time,fallback)}
   catch{fallback();return}
  }else video.src=split?'../assets/stream/pilot/index.m3u8':hd?high:low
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
   if(split&&!video.paused&&video.readyState<3){fallback();return}
   if(active&&hd&&!attempted&&!video.paused&&video.readyState<3){
    choose(false)
    say('已自动切回流畅')
   }
  },split?10000:5500)
 })
 video.addEventListener('playing',clear)
 video.addEventListener('pause',()=>{if(!pending)clear()})
 video.addEventListener('error',()=>{
  if(!active||!video.hasAttribute('src'))return
  clear()
  if(split){fallback();return}
  if(!attempted){
   attempted=true
   choose(!hd);say('正在尝试另一清晰度…')
  }else say('载入失败，点清晰度重试')
 })
 return {
  open(id,original,play=false,time=0){
   testing=trial&&id==='A01'
   if(testing)history.replaceState(history.state,'','?film=A01&pilot=1')
   low='../assets/stream/'+id+'.mp4';high=original
   attempted=false;setSource(play,time)
  },
  close(){active=false;pending=null;clear();release();video.pause();video.removeAttribute('src');video.load()}
 }
}

// 仅 A01 对照链接使用。时间表来自同目录 pilot/index.m3u8，首片不等待清单请求。
function attachPilot(video,mime,resume,fail){
 const starts=[0,2,4,7.208,9.208,11.208,13.208,14.833,16.833,19.958,21.625,23.625,25.625,27.625,29.625,31.542,33.542,35.542,37.542,39.542,41.542,43.542,45.542,47.25,49.25,51.25,52.458,54.458,56.458,58.458,60.458,62.458,64.458,66.458,69.542,71.542,73.542,75.542,77.083,79.083,81.083,83.083,85.083,87.083,89.083,90.833,92.833,94.833,97.875,99.875,101.875,103.875,105.875,107.25,109.25,111.25,113.25,114.375,116.375,118.375,121.875,123.333,125.333]
 const source=new MediaSource(),url=URL.createObjectURL(source)
 const data=new Map(),inflight=new Map(),done=new Set()
 const triggers=['play','timeupdate','seeking','waiting','ratechange']
 let buffer,closed=false,start=resume
 function stop(){
  closed=true
  triggers.forEach(name=>video.removeEventListener(name,pump))
  for(const request of inflight.values())request.abort()
  URL.revokeObjectURL(url)
 }
 function error(){if(!closed)fail()}
 async function fetchPart(i){
  const file=i<0?'init.mp4':'s'+String(i).padStart(2,'0')+'.m4s'
  for(let attempt=0;attempt<2&&!closed;attempt++){
   const request=new AbortController()
   inflight.set(i,request)
   const timer=setTimeout(()=>request.abort(),7000)
   try{
    const res=await fetch('../assets/stream/pilot/'+file,{signal:request.signal})
    if(!res.ok)throw Error(String(res.status))
    const bytes=await res.arrayBuffer()
    if(closed||inflight.get(i)!==request)return
    data.set(i,bytes)
    inflight.delete(i)
    pump()
    return
   }catch{
    if(closed||inflight.get(i)!==request)return
    if(attempt===1)error()
   }finally{clearTimeout(timer)}
  }
 }
 function pump(){
  if(closed)return
  const now=start??video.currentTime
  let first=0
  // 拖动时多留一个关键帧段，覆盖音视频边界的轻微偏移。
  while(first+1<starts.length&&starts[first+1]<=now)first++
  const end=now+(video.paused?5:16*Math.max(1,video.playbackRate))
  const queue=done.has(-1)?[]:[-1]
  for(let i=Math.max(0,first-1);i<starts.length&&starts[i]<end;i++){
   if(!done.has(i))queue.push(i)
  }
  for(const [i,request] of inflight){
   if(!queue.includes(i)){inflight.delete(i);request.abort()}
  }
  const limit=video.readyState<3||queue[0]<=first+1?3:2
  for(const i of queue){
   if(inflight.size>=limit)break
   if(!inflight.has(i)&&!data.has(i))fetchPart(i)
  }
  if(!buffer||buffer.updating)return
  const next=queue[0]
  try{
   if(data.has(next)){
    buffer.appendBuffer(data.get(next))
    done.add(next);data.delete(next)
   }else if(!queue.length&&done.has(starts.length-1)&&source.readyState==='open'){
    source.endOfStream()
   }
  }catch{error()}
 }
 source.addEventListener('sourceopen',()=>{
  if(closed)return
  try{
   buffer=source.addSourceBuffer(mime)
   source.duration=126.125
   buffer.addEventListener('error',error)
   buffer.addEventListener('updateend',pump)
   pump()
  }catch{error()}
 },{once:true})
 video.addEventListener('loadedmetadata',()=>{
  if(closed)return
  start=null
  if(!video.currentTime)video.currentTime=.084
  pump()
 },{once:true})
 triggers.forEach(name=>video.addEventListener(name,pump))
 video.src=url
 pump()
 return stop
}
