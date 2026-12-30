(()=>{
const base=new URL('media/',document.currentScript.src),src=f=>new URL(f,base).href
window.criarFigurinhas=({hero,notas})=>{
let current,video
function prepare(){
 if(video)return
 video=document.createElement('video');video.defaultMuted=video.muted=video.playsInline=true;video.setAttribute('muted','');video.setAttribute('playsinline','');video.preload='auto';video.poster=src('/ensaio-alvo/media/tiro.jpg')
 for(const ext of ['mp4','webm']){const s=document.createElement('source');s.src=src('/ensaio-alvo/media/tiro.'+ext);s.type='video/'+ext;video.append(s)}
}
function stop(){current?.()}
function key(e){if(e.key==='Escape')stop()}
function hidden(){if(document.hidden)stop()}
function play(id,trigger){
 if(current||!['polegar','fogo','luz','alvo'].includes(id))return
 const items=Array.from(notas()).filter(n=>n.getBoundingClientRect().width),anim=[],timers=[]
 const root=document.createElement('div'),shadow=root.attachShadow({mode:'open'})
 root.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:9999'
 if(id==='luz'){
   root.style.cssText+=';position:fixed;inset:0;z-index:2147483646;pointer-events:auto'
   document.body.append(root)
 }else hero.append(root)
 function node(css='',tag='div'){let n=document.createElement(tag);n.style.cssText='position:absolute;'+css;shadow.append(n);return n}
 const w=root.clientWidth,h=root.clientHeight,low=matchMedia('(prefers-reduced-motion:reduce)').matches
 let extra=()=>{}
 const saved=[]
 if(id!=='luz')for(const stamp of hero.querySelectorAll('.v2-board-stamp,.v2-stamp-ghost')){
   saved.push([stamp,stamp.style.visibility])
   stamp.style.visibility='hidden'
 }
 let audio,frame
 let titleCleared=false
 function complete(){
   if(!current)return
   stop()
   if(titleCleared)hero.dispatchEvent(new Event('ivy:reassemble'))
 }
 function later(fn,t){timers.push(setTimeout(fn,t))}
 function run(n,k,d,delay=0,easing='ease-in-out'){const a=n.animate(k,{duration:d,delay,easing,fill:'both'});anim.push(a)}
 const close=node('pointer-events:auto;cursor:pointer;top:14px;right:14px;z-index:5;border:0;border-radius:50%;background:white;color:black;font:24px/42px sans-serif;width:44px;height:44px','button')
 close.textContent='×';close.ariaLabel='Encerrar efeito';close.onclick=stop
 const prior=document.activeElement
 current=()=>{current=null;extra();saved.forEach(([n,v])=>n.style.visibility=v);timers.forEach(clearTimeout);cancelAnimationFrame(frame);anim.forEach(a=>a.cancel());audio?.pause()
 if(id==='alvo'){video.onended=video.onerror=null;video.pause();video.currentTime=0;video.remove()}
 root.remove();document.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',hidden)
 if(prior?.isConnected)prior.focus({preventScroll:true})}
 document.addEventListener('keydown',key);document.addEventListener('visibilitychange',hidden)
 function msg(t){let n=node('bottom:12%;width:100%;text-align:center;color:white;text-shadow:0 2px 6px black;font:bold 26px system-ui');n.textContent=t;return n}
 function clearTitle(){
   if(low)return
   titleCleared=true
   for(const el of hero.querySelectorAll('.ivy-home__papers,.ivy-home__sub,.ivy-home__down,.ivy-crew')){
     run(el,[{opacity:getComputedStyle(el).opacity},{opacity:0}],275)
   }
 }
 if(id==='polegar'){close.style.right='calc(50% - 22px)'
 // Coordinates measured in the original 1199 x 1312 transparent sheet.
 const edges=[
 [[0,0],[1199,0]],
 [[0,400],[750,400],[920,331],[1199,331]],
 [[0,717],[750,717],[930,662],[1199,662]],
 [[0,1050],[750,1050],[930,995],[1199,995]],
 [[0,1312],[1199,1312]]]
 for(let i=0;i<12;i++){
 const j=(i+Math.floor(i/4))%4,r=i%2,s=Math.min(w*.48,h*.445)*(1-.095*(i*7%3)),dy=[0,331,662,995][j]
 const line=edges[j].concat(edges[j+1].slice().reverse()).map(([x,y])=>100*x/1199+'% '+100*y/1312+'%').join(',')
 const wrap=node((r?'right':'left')+':0;top:'+((i>>1)*15.9+1.5)+'%;width:'+s+'px;height:'+s*.33+'px;transform:scaleX('+(r?-1:1)+')')
 const arm=document.createElement('div');wrap.append(arm)
 arm.style.cssText='position:absolute;left:0;width:100%;aspect-ratio:1199/1312;top:'+(-dy*s/1199)+'px;background:url("'+src('bracos.png')+'") center/contain no-repeat;clip-path:polygon('+line+')'
 run(wrap,low?[{opacity:0},{opacity:1},{opacity:0}]:[-105,-1,-9,0,-108].map((x,k)=>({translate:(r?-x:x)+'% 0',offset:[0,.24,.48,.72,1][k]})),2450,((i*5)%12)*65)
 }later(complete,3300)
 }else if(id==='alvo'){
   prepare()
   const box=hero.getBoundingClientRect(),hit=trigger?.getBoundingClientRect()
   const x=hit?.width?Math.max(1,Math.min(w-1,hit.left+hit.width/2-box.left)):w*.52
   const y=hit?.height?Math.max(1,Math.min(h-1,hit.top+hit.height/2-box.top)):h*.48
   const session=current
   // The media lives under the real, sticky board. Cut the board itself.
   const oldZ=hero.style.zIndex
   const level=Math.max(2,Number.parseInt(getComputedStyle(hero).zIndex)||0)
   hero.style.zIndex=String(level)
   hero.before(root)
   root.style.cssText='position:fixed;overflow:hidden;pointer-events:none;left:'+box.left+'px;top:'+box.top+'px;width:'+w+'px;height:'+h+'px;z-index:'+(level-1)
   const portrait=h>w
   if(portrait){root.style.height='auto';root.style.bottom='0'}
   const scene=node('inset:0;overflow:hidden;background:#d6bfae')
   if(portrait)scene.style.transformOrigin='50% 100%'
   const back=document.createElement('div')
   back.style.cssText='position:absolute;inset:-10%;background:url("'+video.poster+'") right top/730% 125%;filter:blur(30px)'
   const width=Math.min(Math.max(w,h*16/9),w*2.02)
   video.style.cssText='position:absolute;left:50%;'+(portrait?'bottom:0;transform:translateX(-50%);':'top:50%;transform:translate(-50%,-50%);')+'width:'+width+'px;height:auto;max-width:none;display:block'
   if(width*9/16<h-1){
     const mask='linear-gradient(transparent,black 7%)'
     video.style.maskImage=mask;video.style.webkitMaskImage=mask
   }
   scene.append(back,video)
   const front=document.createElement('div')
   front.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:9998'
   front.style.position="fixed";front.style.left=box.left+"px";front.style.top=box.top+"px";front.style.width=w+"px";front.style.height=h+"px";hero.after(front);close.remove()
   const dart=document.createElement('div')
   dart.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;width:'+Math.min(460,w*.61)+'px;height:54px;margin-top:-27px;transform-origin:0 50%;filter:drop-shadow(3px 10px 6px #0006)'
   dart.innerHTML='<svg viewBox="0 0 460 54" width="100%" height="100%" preserveAspectRatio="none"><path fill="#422516" d="M25 22H460V32H25z"/><path fill="#d2a165" d="M25 24H460V27H25z"/><path fill="#1e1b21" d="M0 27L64 6 50 27 64 48Z"/><path fill="#c6c6d0" d="M0 27L64 6 50 27Z"/><path fill="#e1d4ff" d="M330 21L369 1 454 1 432 21ZM330 33L369 53 454 53 432 33Z"/></svg>'
   front.append(dart)
   const rim=node('inset:0;filter:drop-shadow(0 6px 12px #14090399)')
   const edges=[-1,1].map(()=>{const e=document.createElement('div');e.style.cssText='position:absolute;inset:0;background:linear-gradient(95deg,#dccfc1,#fff 40%,#ede2d6)';rim.append(e);return e})
   const pieces=items.map(n=>{
     const r=n.getBoundingClientRect()
     return {n,dir:r.left+r.width/2-box.left<x? -1:1,dist:Math.hypot(r.left-box.left-x,r.top-box.top-y)}
   })
   const points=Array.from({length:85},(_,i)=>{
     const v=h*i/84
     return {v,jag:Math.sin(i*37)*5+Math.cos(i*13.9)*3+Math.sin(i*.48)*7,dy:v-y}
   })
   const previousClip=hero.style.clipPath
   const resize=()=>{if(Math.abs(hero.clientWidth-w)>2)stop()}
   const clean=()=>{
     hero.style.clipPath=previousClip;hero.style.zIndex=oldZ;front.remove()
     window.removeEventListener('resize',resize)
     video.onplaying=null
   }
   extra=clean
   window.addEventListener('resize',resize)
   video.disablePictureInPicture=true
   video.setAttribute('playsinline','')
   video.setAttribute('webkit-playsinline','')
   function tear(q){
     const sides=[-1,1].map((dir,k)=>{
       const inner=[],outer=[]
       for(const {v,jag,dy} of points){
         const local=Math.max(0,Math.min(1,(q-Math.abs(dy)/h*.26)/.74))
         const distance=w*.405
         const seam=x+(w*.5-x)*local+local*(jag+dy*.045)+dir*distance*local**1.45
         const lip=local>0?(4+Math.abs(jag)*.6)*Math.min(1,local*8):0
         inner.push(seam+'px '+v+'px')
         outer.push((seam-dir*lip)+'px '+v+'px')
       }
       edges[k].style.clipPath='polygon('+inner.concat(outer.reverse()).join(',')+')'
       return inner
     })
     hero.style.clipPath='polygon(0 0,'+sides[0].join(',')+',0 100%,0 0,100% 0,100% 100%,'+sides[1].reverse().join(',')+',100% 0,0 0)'
   }
   function animateTear(reverse){
     const begin=performance.now(),duration=low?1:reverse?390:485
     const step=now=>{
       const u=Math.max(0,Math.min(1,(now-begin)/duration))
       const q=reverse?1-u*u*(3-2*u):u
       tear(q)
       scene.style.transform='scale('+(low?1:1.28-.28*q)+')'
       scene.style.filter='brightness('+(.55+.45*q)+')'
       if(u<1)frame=requestAnimationFrame(step)
       else if(reverse)complete()
     }
     frame=requestAnimationFrame(step)
   }
   if(!low)run(dart,[
     {transform:'rotate(14deg) translateX('+w+'px) scale(2.7)'},
     {transform:'rotate(14deg) translateX(0) scale(.8)',offset:.54},
     {transform:'rotate(14deg) translateX(-12px) scale(.02)',opacity:0}
   ],280,0,'ease-out')
   else dart.hidden=true
   const finish=()=>{
     if(current!==session)return
     if(!low)for(const {n,dir} of pieces)run(n,[{translate:dir*w*.24+'px 0'},{translate:'0px 0px'}],365,0,'ease-out')
     animateTear(true)
   }
   video.onended=finish
   video.onerror=()=>{if(current===session)stop()}
   later(()=>{
     if(!low)for(const {n,dir,dist} of pieces){
       run(n,[{translate:'0px 0px',rotate:'0deg'},{translate:dir*w*.24+'px '+(dist%130-65)+'px',rotate:dir*26+'deg'}],470,Math.min(85,dist*.14),'ease-in')
     }
     animateTear(false)
   },low?0:105)
   // Start inside the placement gesture so iOS retains user activation.
   video.playbackRate=low?1:0.5
   video.play().catch(()=>{if(current===session)stop()})
   later(()=>{video.playbackRate=1},410)
   later(complete,6500)
 }else if(id==='luz'){
 const session=current
 audio=new Audio(src('disco.mp3'));audio.play().catch(()=>{if(session===current)msg('Som indisponível')})
 const stage=node('inset:0;background:#03031b;overflow:hidden')
 const duration=9000
 const crowd=document.createElement('video')
 crowd.playsInline=crowd.defaultMuted=crowd.muted=true
 crowd.src=src('gatos-wide.mp4')
 crowd.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;opacity:.85'
 stage.append(crowd)
 const finish=()=>{if(current===session)complete()}
 later(clearTitle,650)
 crowd.onended=crowd.onerror=crowd.onabort=finish
 // One timeline for the entire sticker, including the handoff to the live hero.
 run(root,[{opacity:1},{opacity:1,offset:.87,easing:'ease-in-out'},{opacity:0}],duration,0,'linear')
 const timeline=anim.at(-1)
 timeline.onfinish=finish
 later(finish,duration+180)
 const fadeAudio=()=>{
   if(current!==session)return
   const elapsed=Number(timeline.currentTime||0)
   audio.volume=Math.min(1,Math.max(0,(duration-elapsed)/1100))
   if(elapsed<duration)volumeFrame=requestAnimationFrame(fadeAudio)
 }
 let volumeFrame=requestAnimationFrame(fadeAudio)
 if(low)crowd.preload='auto'
 else crowd.play().catch(finish)
 const rays=document.createElement('div');stage.append(rays)
 rays.style.cssText='position:absolute;inset:0;background:linear-gradient(#03003299,transparent 70%),repeating-conic-gradient(from 25deg at 50% 20%,transparent 0deg 9deg,#6855ff42 10deg,transparent 12deg)'
 const sphere=node('top:0;left:50%;translate:-50% 0;width:min(55vw,37vh);aspect-ratio:1;filter:drop-shadow(0 0 18px #8274fe)','canvas')
 sphere.width=sphere.height=400
 const ctx=sphere.getContext('2d')
 const texture=new Image()
 const radius=168
 const columns=Array.from({length:radius},(_,i)=>{
 const x=(i+.5)*2/radius-1
 return {longitude:Math.asin(x),height:2*radius*Math.sqrt(1-x*x)}
 })
 texture.onload=()=>{
 if(current!==session)return
 const start=performance.now()
 const scale=texture.naturalWidth/400
 const imageX=17*scale,imageY=11*scale,imageSize=168*scale
 function spin(now){
 const angle=low?0:(now-start)*Math.PI/3200
 ctx.clearRect(0,0,400,400)
 ctx.fillStyle='#a5a4b5';ctx.fillRect(199,0,2,43)
 ctx.save();ctx.translate(200,206)
 ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.clip()
 for(let i=0;i<columns.length;i++){
 const {longitude,height}=columns[i]
 const sourceX=(1+Math.sin(longitude-angle))/2
 const sourceHeight=imageSize*Math.sqrt(1-(2*sourceX-1)**2)
 ctx.drawImage(texture,imageX+sourceX*(imageSize-1),imageY+(imageSize-sourceHeight)/2,1,sourceHeight,i*2-radius,-height/2,2,height)
 }
 const shade=ctx.createRadialGradient(-45,-60,55,0,0,radius)
 shade.addColorStop(0,'transparent')
 shade.addColorStop(1,'#08061680')
 ctx.fillStyle=shade;ctx.fillRect(-radius,-radius,2*radius,2*radius)
 ctx.restore()
 if(!low)frame=requestAnimationFrame(spin)
 }
 spin(start)
 }
 texture.src=src('fx.png')
 run(sphere,low?[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.82},{opacity:0}]:[{transform:'translateY(-110%)',opacity:0},{transform:'none',opacity:1,offset:.1},{transform:'none',opacity:1,offset:.84},{transform:'translateY(-110%)',opacity:0}],duration,0,'ease-in-out')
 if(!low){
 for(let i=0;i<42;i++){let p=node('width:4px;height:4px;border-radius:50%;background:white;box-shadow:0 0 12px 4px hsl('+i*43+' 100% 65%);left:'+Math.random()*100+'%;top:'+Math.random()*100+'%');run(p,[{opacity:0},{opacity:1,translate:'62px 35px'},{opacity:0,translate:'-80px 75px'}],1900,i*5);anim.at(-1).effect.updateTiming({iterations:5})}
 }
 // Render the papers in viewport coordinates, outside the transformed hero.
 items.forEach((source,i)=>{
 const bounds=source.getBoundingClientRect()
 const paper=node('left:'+bounds.left+'px;top:'+bounds.top+'px;width:'+bounds.width+'px;height:'+bounds.height+'px;pointer-events:none')
 const note=document.createElement('img')
 note.src=source.currentSrc||source.src
 note.alt=''
 note.style.cssText='display:block;width:100%;height:100%;object-fit:contain'
 paper.append(note)
 const normalOpacity=Number(getComputedStyle(source).opacity)
 run(note,[
   {opacity:normalOpacity},
   {opacity:normalOpacity*.5,offset:.12},
   {opacity:normalOpacity*.5,offset:.76,easing:'ease-in-out'},
   {opacity:normalOpacity},
  ],duration,0,'linear')
 if(low)return
 const x=bounds.left,y=bounds.top
 const maxX=Math.max(0,w-bounds.width),maxY=Math.max(0,h-bounds.height)
 const phase=i*2.39996
 const keyframes=Array.from({length:61},(_,index)=>{
 const progress=index/60
 const drift=progress<.25 ? Math.sin(progress*2*Math.PI)**2 :
   progress<.78 ? 1 : Math.cos((progress-.78)/.22*Math.PI/2)**2
 const angle=progress*2*Math.PI
 const targetX=maxX*(.5+.43*Math.cos(angle+phase))
 const targetY=maxY*(.5+.43*Math.sin(angle*2+phase))
 return {translate:drift*(targetX-x)+'px '+drift*(targetY-y)+'px'}
 })
 run(paper,keyframes,duration,0,'linear')
 })
 extra=()=>{
 cancelAnimationFrame(volumeFrame)
 timeline.onfinish=null
 crowd.onended=crowd.onerror=crowd.onabort=null
 crowd.pause()
 crowd.removeAttribute('src')
 crowd.load()

 }

 }else{
   // All coordinates are in hero pixels, including transformed gallery tiles.
   const box=root.getBoundingClientRect()
   const notes=items.filter(n=>n.complete && n.naturalWidth).map(n=>{
     const a=n.getBoundingClientRect()
     return {n,x:a.left-box.left,y:a.top-box.top,W:a.width,H:a.height}
   })
   if(!notes.length){stop();return false}
   if(low){
     items.forEach(n=>run(n,[{filter:'none'},{filter:'sepia(1) saturate(4)'},{filter:'none'}],1300))
     later(stop,1350)
     return true
   }
   const clamp=x=>Math.min(1,Math.max(0,x))
   const ease=x=>clamp(x)**2*(3-2*clamp(x))
   const left=Math.min(...notes.map(p=>p.x)),right=Math.max(...notes.map(p=>p.x+p.W))
   const top=Math.min(...notes.map(p=>p.y)),bottom=Math.max(...notes.map(p=>p.y+p.H))
   const cy=(bottom+top)/2,span=Math.max(1,right-left)
   const canvas=node('inset:0;width:100%;height:100%','canvas')
   const g=canvas.getContext('2d'),ratio=Math.min(devicePixelRatio||1,1600/w,2)
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);g.scale(ratio,ratio)
   const size=Math.min(w*.31,h*.34)
   const ext=node('width:'+size+'px;transform-origin:5% 59%;opacity:0','img')
   ext.src=src('extintor.png');ext.alt='Extintor'
   const start=performance.now()
   // Propagate heat up from each irregular paper edge on a low-resolution grid.
   const field=document.createElement('canvas'),scale=Math.min(1,440/w)
   const cols=field.width=Math.ceil(w*scale),rows=field.height=Math.ceil(h*scale)
   const ctx=field.getContext('2d'),pixels=ctx.createImageData(cols,rows)
   const colors=new Uint32Array(pixels.data.buffer)
   const palette=new Uint32Array(256)
   for(let i=0;i<256;i++){
     const v=i/255
     palette[i]=255 | (Math.round(244*v**1.5)<<8) | (Math.round(164*v**5)<<16) | (Math.round(255*ease((v-.08)*1.6))<<24)
   }
   const heat=new Float32Array(cols*rows)
   const minRow=Math.max(0,Math.floor(top*scale)-64),maxRow=Math.min(rows-2,Math.ceil(bottom*scale)+1)
   const clouds=Array.from({length:220},()=>[Math.random(),Math.random()-.5,Math.random()])
   const mist=document.createElement('canvas');mist.width=mist.height=64
   const brush=mist.getContext('2d'),fade=brush.createRadialGradient(32,32,0,32,32,32)
   fade.addColorStop(0,'#fff');fade.addColorStop(.42,'#e1f3ffd0');fade.addColorStop(1,'#daefff00')
   brush.fillStyle=fade;brush.fillRect(0,0,64,64)
   function paper({n,x,y,W,H},t){
     const u=(x-left)/span
     const age=t-.15-u*1.52-.18*Math.sin(y*.08+x)
     const restore=ease((t-4.01-(1-u)*.55)/.76)
     const burn=ease(age/1.82)*(.76+.17*Math.sin(x+y))*(1-restore)
     const power=ease(age*4)*(1-ease((t-2.55-(1-u)*1.12)/.43))
     if(burn===0){g.drawImage(n,x,y,W,H);return}
     g.save();g.beginPath();g.moveTo(x,y);g.lineTo(x+W,y)
     for(let j=16;j>=0;j--){
       const px=x+W*j/16
       const noise=.08*Math.sin(px*.31+y)+.045*Math.sin(px*.81)+.024*Math.sin(px*1.7)
       const py=y+H*clamp(1-burn+noise*Math.min(burn*5,1))
       g.lineTo(px,py)
       if(power>.01){
         const row=Math.floor(py*scale),col=Math.floor(px*scale)
         if(row>0&&row<rows-1&&col>0&&col<cols-1){
           const index=row*cols+col,energy=(155+100*Math.random())*power
           heat[index]=heat[index-1]=heat[index+1]=energy
           heat[index-cols]=energy*.87
         }
       }
     }
     g.closePath();g.clip();g.drawImage(n,x,y,W,H)
     const edge=y+H*(1-burn),shade=g.createLinearGradient(0,edge-H*.32,0,edge+H*.08)
     shade.addColorStop(0,'#47160100');shade.addColorStop(.5,'#672d0dce')
     shade.addColorStop(.78,'#21130efa');shade.addColorStop(1,'#fc5c0c')
     g.globalAlpha=clamp(burn*8);g.fillStyle=shade;g.fillRect(x,y,W,H)
     g.restore()
   }
   function flames(t){
     for(let row=minRow;row<=maxRow;row++){
       const wind=Math.sin(row*.18+t*5)*.4
       for(let i=row*cols+1;i<(row+1)*cols-1;i++){
         const k=i+cols+(Math.random()+wind>.7?1:-1)
         const value=Math.max(0,(heat[k]+heat[k+1]+heat[k-1]+heat[i])*.25-2-Math.random()*8)
         colors[i]=palette[Math.floor(Math.max(value,heat[i]))]
         heat[i]=value
       }
     }
     ctx.putImageData(pixels,0,0)
     g.drawImage(field,0,0,cols/scale,rows/scale)
   }
   function spray(t){
     const enter=ease((t-1.6)/.73),exit=ease((t-4.32)/.88)
     const ox=w-size*1.11+(1-enter+exit)*size*1.2
     const oy=Math.min(h-size*.49,cy+Math.min(h*.21,w*.23))
     const target=right-span*(.23+.72*ease((t-2.32)/1.44))
     const angle=Math.min(.91,Math.atan2(oy-cy,Math.max(size*.8,ox-target)))
     ext.style.left=ox-size*.05+'px';ext.style.top=oy-size*.646+'px'
     ext.style.transform='rotate('+angle+'rad)';ext.style.opacity=enter-exit
     const pressure=ease((t-2.25)*6)*(1-ease((t-3.85)*2))
     if(!pressure)return
     const distance=Math.hypot(ox-target,oy-cy)
     for(const [offset,spread,r] of clouds){
       const u=(offset+t*1.74)%1
       const length=u*distance*1.1
       const drift=spread*u*Math.min(170,w*.2)
       const radius=(3+u*Math.min(w*.057,58))*(.45+r)
       const x=ox-Math.cos(angle)*length+Math.sin(angle)*drift
       const y=oy-Math.sin(angle)*length-Math.cos(angle)*drift+u*u*14
       g.globalAlpha=pressure*(1-u**3)*(.15+.45*r)
       g.drawImage(mist,x-radius,y-radius,radius*2,radius*2)
     }
     g.globalAlpha=1
   }
   let last=-100
   function draw(now){
     const t=(now-start)/1000
     if(now-last>=30){
       last=now;g.clearRect(0,0,w,h)
       for(const note of notes)paper(note,t)
       if(t<4.4)flames(t)
       spray(t)
     }
     frame=requestAnimationFrame(draw)
   }
   later(()=>run(canvas,[{opacity:1},{opacity:0}],300),5000)
   for(const {n} of notes){saved.push([n,n.style.visibility]);n.style.visibility='hidden'}
   draw(start);later(clearTitle,4900);later(complete,5400)
 }
 return true
}
return {play,prepare,stop}
}
})()
