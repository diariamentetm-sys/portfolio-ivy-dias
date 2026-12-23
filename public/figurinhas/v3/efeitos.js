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
 if(current||!['polegar','fogo','luz','alvo'].includes(id))return
 const items=Array.from(notas()).filter(n=>n.getBoundingClientRect().width),anim=[],timers=[]
 const root=document.createElement('div'),shadow=root.attachShadow({mode:'open'})
 root.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:9999'
 hero.append(root)
 function node(css='',tag='div'){let n=document.createElement(tag);n.style.cssText='position:absolute;'+css;shadow.append(n);return n}
 const w=root.clientWidth,h=root.clientHeight,low=matchMedia('(prefers-reduced-motion:reduce)').matches
 let extra=()=>{}
 const saved=[]
 function copyNote(n){
 const rect=n.getBoundingClientRect(),b=root.getBoundingClientRect(),cs=getComputedStyle(n)
 const img=node('left:'+(rect.x-b.x)+'px;top:'+(rect.y-b.y)+'px;width:'+rect.width+'px;height:'+rect.height+'px;','img')
 img.src=n.currentSrc||n.src;img.style.filter=cs.filter
 saved.push([n,n.style.visibility]);n.style.visibility='hidden'
 return img
 }
 let audio,frame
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
 if(id==='polegar'){close.style.right='calc(50% - 22px)'
 // Coordinates measured in the original 1199 x 1312 transparent sheet.
 const edges=[
 [[0,0],[1199,0]],
 [[0,400],[750,400],[920,331],[1199,331]],
 [[0,717],[750,717],[930,662],[1199,662]],
 [[0,1050],[750,1050],[930,995],[1199,995]],
 [[0,1312],[1199,1312]]]
 for(let i=0;i<12;i++){
 const j=(i+Math.floor(i/4))%4,r=i%2,s=Math.min(w*.48,h*.445),dy=[0,331,662,995][j]
 const line=edges[j].concat(edges[j+1].slice().reverse()).map(([x,y])=>100*x/1199+'% '+100*y/1312+'%').join(',')
 const wrap=node((r?'right':'left')+':0;top:'+((i>>1)*15.9+1.5)+'%;width:'+s+'px;height:'+s*.33+'px;transform:scaleX('+(r?-1:1)+')')
 const arm=document.createElement('div');wrap.append(arm)
 arm.style.cssText='position:absolute;left:0;width:100%;aspect-ratio:1199/1312;top:'+(-dy*s/1199)+'px;background:url("'+src('bracos.png')+'") center/contain no-repeat;clip-path:polygon('+line+')'
 run(wrap,low?[{opacity:0},{opacity:1},{opacity:0}]:[-105,-1,-9,0,-108].map((x,k)=>({translate:(r?-x:x)+'% 0',offset:[0,.24,.48,.72,1][k]})),2450,i*65)
 }later(stop,3300)
 }else if(id==='alvo'){
 prepare();const rect=trigger?.getBoundingClientRect(),box=root.getBoundingClientRect()
 const x=rect?rect.left+rect.width/2-box.left:w/2,y=rect?rect.top+rect.height/2-box.top:h/2
 let screen=node('inset:0;background:#050505;display:grid;place-items:center;transform-origin:'+x+'px '+y+'px')
 screen.append(video);video.style.cssText='width:100%;height:100%;object-fit:contain;position:absolute'
 if(!low)run(screen,[{clipPath:'circle(0px at '+x+'px '+y+'px)',transform:'scale(1.5)'},{clipPath:'circle('+Math.hypot(w,h)+'px at '+x+'px '+y+'px)',transform:'none'}],275,0,'ease-out')
 video.onended=()=>{screen.remove();msg('Na mosca!');later(stop,1300)}
 const fail=()=>{if(current===session){screen.remove();msg('Vídeo indisponível. Tente novamente.');later(stop,1800)}}
 const session=current;video.onerror=fail;video.play().catch(fail);later(stop,11000)
 }else if(id==='luz'){
 const session=current
 audio=new Audio(src('disco.mp3'));audio.play().catch(()=>{if(session===current)msg('Som indisponível')})
 const stage=node('inset:0;background:#03031b;overflow:hidden')
 run(stage,[{opacity:0},{opacity:1,offset:.06},{opacity:1,offset:.89},{opacity:0}],10000,0,'linear')
 const crowd=document.createElement('video');crowd.playsInline=crowd.muted=crowd.loop=true;crowd.poster=src('pista.jpg');crowd.src=src('pista.mp4')
 crowd.style.cssText='width:100%;height:100%;object-fit:cover;opacity:.78'
 stage.append(crowd);extra=()=>crowd.pause()
 if(!low)crowd.play().catch(()=>{crowd.removeAttribute('src');crowd.load()})
 const rays=document.createElement('div');stage.append(rays)
 rays.style.cssText='position:absolute;inset:0;background:linear-gradient(#03003299,transparent 70%),repeating-conic-gradient(from 25deg at 50% 20%,transparent 0deg 9deg,#6855ff42 10deg,transparent 12deg)'
 const sphere=node('top:0;left:50%;translate:-50% 0;width:min(55vw,37vh);aspect-ratio:1;filter:drop-shadow(0 0 18px #8274fe)','canvas')
 sphere.width=sphere.height=400
 const ctx=sphere.getContext('2d'),texture=new Image();texture.src=src('fx.png')
 const start=performance.now()
 // Project rotating mirrored facets on a sphere with stationary lighting.
 function spin(now){
 const t=low?0:(now-start)/1000
 ctx.clearRect(0,0,400,400);ctx.fillStyle='#ccc';ctx.fillRect(198,0,4,50)
 ctx.save();ctx.translate(200,206);ctx.beginPath();ctx.arc(0,0,168,0,Math.PI*2);ctx.clip()
 if(texture.naturalWidth)ctx.drawImage(texture,55,40,526,524,-168,-168,336,336)
 for(let row=0;row<28;row++){
 const a=(row/28-.5)*Math.PI,b=a+Math.PI/28
 for(let k=0;k<32;k++){
 const u=(k+(t*11%1))*Math.PI/32-Math.PI/2,v=u+Math.PI/32
 const x=Math.sin(u)*Math.cos(a),y=Math.sin(a)
 const gleam=Math.max(0,Math.cos(8*x-5*t+2*y))**12 * Math.max(0,1-Math.abs(y+.2))
 ctx.beginPath()
 for(const [lat,lon] of [[a,u],[a,v],[b,v],[b,u]])ctx.lineTo(168*Math.cos(lat)*Math.sin(Math.min(Math.PI/2,lon)),168*Math.sin(lat))
 ctx.closePath();ctx.fillStyle='rgba(185,224,255,'+(.03+gleam*.9+.13*Math.cos(k-Math.floor(t*11)+row*7))+')'
 ctx.fill();ctx.strokeStyle='#00063299';ctx.lineWidth=1;ctx.stroke()
 }}
 ctx.restore()
 if(!low)frame=requestAnimationFrame(spin)
 }
 texture.onload=()=>{if(current===session)spin(performance.now())}
 run(sphere,low?[{opacity:0},{opacity:1},{opacity:0}]:[{transform:'translateY(-110%)'},{transform:'none',offset:.08},{transform:'none',offset:.91},{transform:'translateY(-120%)'}],10000,0,'linear')
 if(!low){
 for(let i=0;i<42;i++){let p=node('width:4px;height:4px;border-radius:50%;background:white;box-shadow:0 0 12px 4px hsl('+i*43+' 100% 65%);left:'+Math.random()*100+'%;top:'+Math.random()*100+'%');run(p,[{opacity:0},{opacity:1,translate:'62px 35px'},{opacity:0,translate:'-80px 75px'}],1900,i*5);anim.at(-1).effect.updateTiming({iterations:5})}
 items.forEach((n,i)=>{const copy=copyNote(n),kf=[{translate:'0px 0px',rotate:'0deg',filter:'none'}]
 copy.style.zIndex='0';sphere.style.zIndex='2';const a=copy.getBoundingClientRect(),b=root.getBoundingClientRect()
 for(let j=0;j<4;j++)kf.push({translate:(Math.random()*(w-a.width)+b.left-a.left)+'px '+(Math.random()*(h-a.height)+b.top-a.top)+'px',rotate:(j+1)*180+'deg',filter:'brightness(1.35) saturate(3)',offset:[.09,.36,.63,.87][j]})
 run(copy,[...kf,{translate:'0px 0px',rotate:'1080deg',filter:'none'}],9950)})
 }later(stop,10000)
 }else{
 const box=root.getBoundingClientRect(), clamp=x=>Math.max(0,Math.min(1,x))
 const notes=items.map(n=>{const a=n.getBoundingClientRect(),copy=copyNote(n);return{copy,x:a.left-box.left,y:a.top-box.top,W:a.width,H:a.height}})
 if(!notes.length){msg('Não encontrei os post-its da hero.');later(stop,2000);return}
 const cx=notes.reduce((s,n)=>s+n.x+n.W/2,0)/notes.length,cy=notes.reduce((s,n)=>s+n.y+n.H/2,0)/notes.length
 const c=node('inset:0;width:100%;height:100%','canvas'),g=c.getContext('2d')
 const ratio=Math.min(1.6,1400/w);c.width=w*ratio;c.height=h*ratio;g.scale(ratio,ratio)
 const ext=node('width:'+Math.min(w*.34,h*.42)+'px;transform-origin:10% 59%;','img');ext.src=src('extintor.png');ext.alt='Extintor'
 const start=performance.now(),size=Math.min(w*.34,h*.42)
 function draw(now){
 const t=(now-start)/1000
 g.clearRect(0,0,w,h)
 const foam=clamp((t-2.45)/1.6),enter=clamp((t-1.6)/.75),out=clamp((t-4.45)/.72)
 const X=w-size*.95+(1-enter+out)*size*1.3,Y=Math.min(h-size*1.1,cy+Math.min(h*.18,150)-size*.64)
 ext.style.left=X+'px';ext.style.top=Y+'px';ext.style.opacity=low?enter-out:1
 const ox=X+size*.05,oy=Y+size*.64
 ext.style.transform='rotate('+Math.atan2(oy-cy,ox-cx)+'rad)'
 for(const {copy,x,y,W,H} of notes){
 const age=t-.18-1.35*x/w-.2*Math.sin(y*.08),burn=clamp(age/1.35),restore=clamp((t-4.05-(1-x/w)*.55)/.76)
 const cut=burn*(1-restore),fire=clamp(age*5)*clamp((3.95-t-(x/w)*1.23)*3)
 copy.style.clipPath='inset(0 0 '+cut*100+'% 0)'
 copy.style.filter='brightness('+(1-.81*cut)+') sepia('+cut+') saturate('+(1+cut*6)+')'
 if(!fire)continue
 for(let j=0;j<4;j++){
 const u=x+W*(j+.5)/4,v=y+H*(1-cut*.9),a=low?0:now*.013+x+j*3
 const len=(H*.85+9)*(1+.42*Math.sin(a*1.1)+.28*Math.cos(y+x*2+j*9))*fire
 g.globalAlpha=fire;const flame=g.createLinearGradient(u,v,u,v-len);flame.addColorStop(0,'#ffb100');flame.addColorStop(.42,'#ff5000');flame.addColorStop(1,'#ff190032');g.fillStyle=flame;g.beginPath();g.moveTo(u-W*.31,v+2);g.quadraticCurveTo(u-W*.17,v-len*.48,u+W*.21*Math.sin(a),v-len);g.quadraticCurveTo(u+W*.28,v-len*.39,u+W*.28,v+2);g.fill()
 g.fillStyle='#ffdc42';g.beginPath();g.ellipse(u,v-len*.19,W*.15,len*.19,0,0,7);g.fill()
 if(!low){g.fillStyle='#ffd064';g.fillRect(u+5*Math.sin(a),v-len-((t*44+x+j*4)%30),2,2)}
 }
 }
 g.globalAlpha=1
 if(t>2.35&&t<4.7){
 const strength=clamp((t-2.35)*5)*clamp((4.7-t)*2)
 for(let i=0;i<165;i++){
 let u=((low?0:t*1.35)+i*.618)%1,px=ox-(ox-w*.03)*u,py=oy+(cy-oy)*Math.min(u*3,1)+Math.sin(i*565.31)*u*Math.min(h*.24,w*.18)
 const r=(3+u*Math.min(55,w*.065))*(.8+.25*Math.sin(i))
 const grad=g.createRadialGradient(px,py,0,px,py,r);grad.addColorStop(0,'rgba(250,254,255,'+strength*(1-u*.68)+')');grad.addColorStop(1,'#ffffff00')
 g.fillStyle=grad;g.fillRect(px-r,py-r,2*r,2*r)
 }}
 frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw);later(stop,5600)
 }
 return true
}
return {play,prepare,stop}
}
})()
