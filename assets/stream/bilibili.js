// 只登记已经公开、逐一核对过片名和分 P 顺序的稿件。
function createBiliPlayer(host,switcher){
 const groups=[
  ['BV1x4UkzvEY8', ['A01','A02','A03','B01','B02','B03','B04','C01','C02','C03','D01','D02','D03']],
  ['BV1pYUkzhEGU', ['brand-reel','coffee-time','nova','store']],
  ['BV1ypUSzHEag', ['whale']],
  ['BV1k4USzmEwi', ['changan']]
 ]
 let frame=null,preferOriginal=false,openOriginalAt=null
 function close(){
  frame?.remove()
  frame=null
  host.classList.remove('bili-active')
  switcher.hidden=true
  switcher.onclick=null
  openOriginalAt=null
 }
 function open(id,title,original,stop,autoplay=false){
  close()
  const group=groups.find(([bv,ids])=>/^BV[a-zA-Z0-9]{10}$/.test(bv)&&ids.includes(id))
  if(!group)return original(autoplay)
  const [bvid,ids]=group
  function select(play,time=0){
   switcher.hidden=false
   switcher.textContent=preferOriginal?'切换到 B 站':'切换到原版'
   if(preferOriginal){
    frame?.remove();frame=null
    host.classList.remove('bili-active')
    original(play,time)
    return
   }
   stop()
   host.classList.add('bili-active')
   const params=new URLSearchParams({bvid,p:ids.indexOf(id)+1,danmaku:0,autoplay:play?1:0,poster:1})
   frame=document.createElement('iframe')
   frame.title=title+' · 哔哩哔哩'
   frame.allow='autoplay; fullscreen; picture-in-picture'
   frame.allowFullscreen=true
   frame.src='https://player.bilibili.com/player.html?'+params
   host.prepend(frame)
  }
  switcher.onclick=()=>{preferOriginal=!preferOriginal;select(true)}
  openOriginalAt=time=>{preferOriginal=true;select(true,time)}
  select(autoplay)
 }
 return {open,close,get active(){return !!frame},get openOriginalAt(){return openOriginalAt}}
}
