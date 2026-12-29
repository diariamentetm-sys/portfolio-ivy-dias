(()=>{
const base=new URL('media/',document.currentScript.src),src=f=>new URL(f,base).href
window.criarFigurinhas=({hero,notas})=>{
let current,video
function prepare(){
 if(video)return
 video=document.createElement('video');video.muted=video.playsInline=true;video.preload='auto';video.poster=src('ivy-alvo-v2.jpg')
 for(const ext of ['mp4','webm']){const s=document.createElement('source');s.src=src('ivy-alvo-v2.'+ext);s.type='video/'+ext;video.append(s)}
}
function stop(){current?.()}
function key(e){if(e.key==='Escape')stop()}
function hidden(){if(document.hidden)stop()}
function play(id,trigger){
 if(current||!['polegar','fogo','luz','alvo','fogo-base'].includes(id))return
 const items=Array.from(notas()).filter(n=>n.getBoundingClientRect().width),anim=[],timers=[]
 const root=document.createElement('div'),shadow=root.attachShadow({mode:'open'})
 root.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:9999'
 hero.append(root)
 function node(css='',tag='div'){let n=document.createElement(tag);n.style.cssText='position:absolute;'+css;shadow.append(n);return n}
 const w=root.clientWidth,h=root.clientHeight,low=matchMedia('(prefers-reduced-motion:reduce)').matches
 let audio,frame
 function later(fn,t){timers.push(setTimeout(fn,t))}
 function run(n,k,d,delay=0,easing='ease-in-out'){const a=n.animate(k,{duration:d,delay,easing,fill:'both'});anim.push(a)}
 function noteScale(n){const box=n.getBoundingClientRect(),lw=n.offsetWidth||box.width,lh=n.offsetHeight||box.height;return{x:lw?box.width/lw:1,y:lh?box.height/lh:1}}
 function localShift(n,dx,dy){const s=noteScale(n);return (dx/(s.x||1))+'px '+(dy/(s.y||1))+'px'}
 const close=node('pointer-events:auto;cursor:pointer;top:14px;right:14px;z-index:5;border:0;border-radius:50%;background:white;color:black;font:24px/42px sans-serif;width:44px;height:44px','button')
 close.textContent='×';close.ariaLabel='Encerrar efeito';close.onclick=stop
 const prior=document.activeElement
 current=()=>{current=null;timers.forEach(clearTimeout);cancelAnimationFrame(frame);anim.forEach(a=>a.cancel());audio?.pause()
 if(id==='alvo'){video.onended=video.onerror=null;video.pause();video.currentTime=0;video.remove()}
 root.remove();document.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',hidden)
 if(prior?.isConnected)prior.focus({preventScroll:true})}
 document.addEventListener('keydown',key);document.addEventListener('visibilitychange',hidden)
 function msg(t){let n=node('bottom:12%;width:100%;text-align:center;color:white;text-shadow:0 2px 6px black;font:bold 26px system-ui');n.textContent=t;return n}
 if(id==='polegar'){
 const shapes=['0 8,100 13,100 25,0 27','0 32,65 36,76 36,81 25,100 25,100 49,0 54','0 56,62 59,82 60,85 51,100 51,100 74,0 78','0 81,70 85,86 84,88 76,100 76,100 100,0 100']
 for(let i=0;i<12;i++){
 let j=i%4,r=i%2,s=Math.min(w*.42,h*.49),y=(i>>1)*15+2
 let wrap=node((r?'right':'left')+':0;top:'+y+'%;width:'+s+'px;height:'+s*.33+'px;transform:scaleX('+(r?-1:1)+')')
 let arm=document.createElement('div');wrap.append(arm)
 let poly=shapes[j].split(',').map(p=>p.split(' ').join('% ')+'%').join(',')
 arm.style.cssText='position:absolute;left:-4%;width:100%;aspect-ratio:1199/1312;top:'+(-j*.25*s*1312/1199)+'px;background:url("'+src('bracos.png')+'") center/contain no-repeat;clip-path:polygon('+poly+')'
 run(wrap,low?[{opacity:0},{opacity:1},{opacity:0}]:[-105,-5,-12,0,-108].map((x,k)=>({translate:(r?-x:x)+'% 0',offset:[0,.24,.48,.72,1][k]})),2450,i*65)
 }later(stop,3300)
 }else if(id==='alvo'){
 prepare();const rect=trigger?.getBoundingClientRect(),box=root.getBoundingClientRect()
 const x=rect?rect.left+rect.width/2-box.left:w/2,y=rect?rect.top+rect.height/2-box.top:h/2
 const session=current
 let screen,shotOpen=false
 video.muted=true;video.playsInline=true;video.currentTime=0
 const unlock=video.play();if(unlock&&unlock.then)unlock.then(()=>{if(!shotOpen){video.pause();video.currentTime=0}}).catch(()=>{})
 const fail=()=>{if(current===session){screen&&screen.remove();msg('Vídeo indisponível. Tente novamente.');later(stop,1800)}}
 const openShot=()=>{
  if(current!==session)return
  shotOpen=true
  screen=node('inset:0;display:grid;place-items:center;transform-origin:'+x+'px '+y+'px;background:transparent')
  screen.append(video);video.style.cssText='width:100%;height:100%;object-fit:cover;object-position:center 42%;position:absolute;background:transparent'
  if(!low)run(screen,[{clipPath:'circle(0px at '+x+'px '+y+'px)',transform:'scale(1.5)'},{clipPath:'circle('+Math.hypot(w,h)+'px at '+x+'px '+y+'px)',transform:'none'}],420,0,'ease-out')
  video.onended=()=>{screen.remove();msg('Na mosca!');later(stop,1300)}
  video.onerror=fail;video.currentTime=0;video.play().catch(fail)
 }
 if(low)openShot()
 else{
  const arrow=node('left:0;top:0;width:96px;height:28px;z-index:4;filter:drop-shadow(0 2px 2px #0006)')
  arrow.innerHTML='<svg viewBox="0 0 96 28" width="96" height="28" aria-hidden="true"><path d="M2 14 L22 7 L22 21 Z" fill="#d9d3c7"/><rect x="20" y="12.2" width="52" height="3.6" rx="1.2" fill="#c6a36a"/><path d="M70 14 L90 3 L84 14 L90 25 Z" fill="#6a4630"/></svg>'
  const flight=arrow.animate([{transform:'translate('+(w+36)+'px,'+Math.max(18,y-78)+'px) rotate(-16deg)'},{transform:'translate('+(x-18)+'px,'+(y-14)+'px) rotate(-4deg)'}],{duration:560,easing:'cubic-bezier(.15,.75,.2,1)',fill:'both'})
  anim.push(flight)
  flight.onfinish=()=>{
   if(current!==session)return
   arrow.remove()
   const hole=node('left:'+(x-10)+'px;top:'+(y-10)+'px;width:20px;height:20px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 10px #0728eb88;z-index:3')
   run(hole,[{transform:'scale(.4)',opacity:1},{transform:'scale(2.4)',opacity:0}],220,0,'ease-out')
   openShot()
  }
 }
 later(stop,11000)
 }else if(id==='luz'){
 audio=new Audio(src('disco.mp3'));const session=current;audio.play().catch(()=>{if(session===current)msg('Som indisponível')})
 const dark=node('inset:0;background:repeating-conic-gradient(from 25deg at 50% 15%,#010017e0 0deg 5deg,#602bd177 8deg,#060321ed 12deg);mix-blend-mode:multiply')
 run(dark,[{opacity:0},{opacity:.83,offset:.08},{opacity:.8,offset:.87},{opacity:0}],10000)
 let globe=node('top:0;left:50%;translate:-50% 0;width:min(47vw,34vh);aspect-ratio:1;background:url("'+src('fx.png')+'") 0 0/200% 200%;filter:drop-shadow(0 0 22px #83f)')
 run(globe,low?[{opacity:0},{opacity:1},{opacity:0}]:[{transform:'translateY(-110%)'},{transform:'none',offset:.08},{transform:'rotate(12deg)',offset:.91},{transform:'translateY(-120%)'}],10000,0,'linear')
 if(!low){
 for(let i=0;i<55;i++){let p=node('width:5px;height:5px;border-radius:50%;background:white;box-shadow:0 0 12px 4px hsl('+i*43+' 100% 65%);left:'+Math.random()*100+'%;top:'+Math.random()*100+'%');run(p,[{opacity:0},{opacity:1,translate:'62px 35px'},{opacity:0,translate:'-80px 75px'}],1900,i*5);anim.at(-1).effect.updateTiming({iterations:5})}
 const b=root.getBoundingClientRect()
 items.forEach((n,i)=>{const a=n.getBoundingClientRect(),kf=[{translate:'0px 0px',rotate:'0deg',filter:'none'}]
 for(let j=0;j<4;j++)kf.push({translate:localShift(n,Math.random()*(w-a.width)+b.left-a.left,Math.random()*(h-a.height)+b.top-a.top),rotate:(j+1)*180+'deg',filter:'brightness(1.8) saturate(3)',offset:[.09,.36,.63,.87][j]})
 run(n,[...kf,{translate:'0px 0px',rotate:'1080deg',filter:'none'}],9950)})
 }later(stop,10000)
 }else{
 if(!low)items.forEach((n,i)=>run(n,[{translate:'0 0',filter:'none'},{translate:localShift(n,0,-32),filter:'sepia(1) saturate(9)'},{translate:'0 0',filter:'none'}],850,i*30))
 if(id==='fogo-base'||low){for(let i=0;i<(low?1:24);i++){let p=node('font-size:6vw;left:'+(low?47:Math.random()*95)+'%;bottom:'+(low?24:-14)+'%');p.textContent='🔥';if(!low)run(p,[{translate:'0 0'},{translate:'0 -135vh',rotate:'40deg'}],2000,i*47)}}
 else{
 const c=node('inset:0;width:100%;height:100%','canvas');c.width=Math.min(w,920);c.height=c.width*h/w
 const g=c.getContext('2d'),start=performance.now(),W=c.width,H=c.height
 const particles=Array.from({length:170},()=>[Math.random()*W,Math.random(),500+Math.random()*900,Math.random()*7])
 function tick(t){let ms=t-start;g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter'
 g.globalAlpha=Math.max(0,Math.min(ms/350,1,(3200-ms)/750))
 particles.forEach(([x,o,d,a],i)=>{let u=(ms/d+o)%1,y=H*(1-u*(i<40?.78:.27)),r=i<40?2:W*.078*(1-u),z=x+Math.sin(a+u*5)*22
 const grad=g.createRadialGradient(z,y,0,z,y,r);grad.addColorStop(0,'#ffb000');grad.addColorStop(.4,'#ff410077');grad.addColorStop(1,'#ff210000');g.fillStyle=grad;g.fillRect(z-r,y-r,2*r,2*r)})
 frame=requestAnimationFrame(tick)}frame=requestAnimationFrame(tick)}
 later(stop,3300)
 }
 return true
}
return {play,prepare,stop}
}
})()
