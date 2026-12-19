const $=q=>document.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d'),pic=new Image(),atlas=new Image(),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
let base=0,stamp=0,until=0,playAt=-Infinity,tx=0,ty=0,x=0,y=0,pet=0,last=null,ready=false,quote=0,latest=0,leaving=0
const sayings=['ela trabalha bem. posso dar referências.','conheço essa profissional há oito anos.','se for chamar pra passear, eu vou também.']
function reset(){
 base=performance.now()-(quiet?6750:0);until=pet=tx=ty=x=y=0;last=null;playAt=-Infinity;latest=base;focus=-Infinity;ex=ey=0;leaving=0
}
function beginLeave(){
 if(!leaving)leaving=performance.now()
 until=0;playAt=-Infinity;last=null
}
function front(t){return t-base>=3400 && t-playAt>3550}
function petMe(t,d){
 if(!ready)return
 if(t-playAt<3550)return; t=Math.max(t,base+3550)
 if(t>until+900)quote=(quote+1)%sayings.length
 if(boardPet&&front(performance.now()))reportPet()
 until=Math.max(until,t+d);latest=t
}
function play(){
 if(!ready)return
 const t=performance.now()
 if(t-playAt<3550)return
 base=Math.min(base,t-6900);playAt=t;until=0;last=null
}
$('#again').onclick=reset
$('#cuddle').onclick=()=>petMe(performance.now(),4200)
$('#play').onclick=play
function pointer(e){
 if(!ready||e.isPrimary===false)return
 let r=canvas.getBoundingClientRect(),a=(e.clientX-r.left)/r.width,b=(e.clientY-r.top)/r.width,t=performance.now()
 focus=t;tx=Math.tanh((a-.5)*2.6);ty=Math.tanh((b-.38)*2.4)
 if(!front(t)||a<0||a>1||b<0||b>1.18){last=null;return}
 if(last&&t-last.t<130){
 const speed=Math.hypot(a-last.a,b-last.b)*1000/Math.max(8,t-last.t)
 if(speed>1.25&&Math.abs(a-last.a)>.026){
 if(t-last.fast<420&&last.dir*(a-last.a)<0){play();return}
 last.dir=a-last.a;last.fast=t
 }else if(speed>.05&&a>.16&&a<.84&&b<.58)petMe(t,2600)
 }
 last={a,b,t,dir:last?.dir,fast:last?.fast??-Infinity}
}
window.addEventListener('pointermove',pointer)
canvas.onpointerdown=e=>{
 pointer(e)
 if(front(performance.now()))petMe(performance.now(),3000)
 canvas.setPointerCapture?.(e.pointerId)
}
window.addEventListener('pointerup',()=>{last=null;focus=-Infinity;tx=ty=0})
const ease=(t,a,b)=>{let u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
function text(el,s){if(el.textContent!==s)el.textContent=s}
const walk=new Image()
function approach(age){
 const s=Math.max(0,Math.min(1,age/3000)),phase=s*Math.PI*8,step=Math.cos(phase)
 const size=100+545*(.32*s+.68*s*s)
 ctx.translate(200+Math.sin(phase)*size*.012,178+302*s*s+350*ease(age,2700,3000)+Math.sin(phase*2)*size*.009)
 ctx.scale(size/627,size/627)
 const col=step>0?0:627
 ctx.translate(col?8:0,0)
 ctx.drawImage(walk,col,0,627,300,-313,-436,627,300)
 for(let i=0;i<2;i++){
 const foot=step*(i?1:-1)
 const height=85+foot*20+(foot<0?20:-20)
 ctx.drawImage(walk,col+i*313,300,313,205,i*313-313,-136,313,height)
 ctx.drawImage(walk,col+i*313,505,313,111,i*313-313,-136+height,313,79)
 }
}
let ex=0,ey=0,focus=-Infinity,cache=new Map()
function face(key,source,sx,sy,sw,sh,blink,weight,breath){
 return paint(key,source,sx,sy,sw,sh,blink,weight,breath,x,y,ex,ey,(v,a,b)=>{if(v<=a)return 0;if(v>=b)return 1;const t=(v-a)/(b-a);return t*t*(3-2*t)},Math)
}
function paint(key,source,sx,sy,sw,sh,blink,weight,breath,x,y,ex,ey,ease,Math){
 if(!cache.has(key)){
 if(cache.size>=5)cache.delete(cache.keys().next().value)
 const layer=document.createElement('canvas');layer.width=layer.height=384
 const g=layer.getContext('2d')
 g.drawImage(source,sx,sy,sw,sh,0,0,384,384)
 cache.set(key,{layer,g,src:g.getImageData(0,0,384,384).data,out:g.createImageData(384,384)})
 }
 const {layer,g,src,out}=cache.get(key),dst=out.data
 const side=key==='side',game=key==='bow'
 const eyes=side?[[222,103,21,13,-.19],[302,75,11,11,.33]]:game?[[136,173,11,10,.2],[216,198,12,10,.25]]:[[142,110,15,12,.1],[240,112,15,12,-.1]]
 dst.set(src)
 const dx=x*(side?7:5),dy=y*6+breath*2
 for(let j=1;j<300;j++)for(let i=1;i<383;i++){
 let z=1-ease(j,155,300),a=i-dx*z,b=j-dy*z
 if(side){
 const ear=(1-ease(a,96,164))*(1-ease(b,100,152))
 b+=ear*(4*x+3*breath)
 }
 const [cx,cy,w,h,slope]=eyes[a<(side?267:game?175:192)?0:1]
 let u=(a-cx)/w,v=(b-cy-slope*(a-cx))/h
 if(Math.abs(u)<2&&Math.abs(v)<3){
 const mask=1-ease(u*u+v*v,.28,1.18)
 const brow=(1-ease(Math.abs(u),.4,1.7))*(1-ease(Math.abs(v+1.6),.2,1.2))
 b+=brow*(ey*-2+breath*1.6-blink*3)
 a-=mask*(side?(cx===222?6+7*ex:2+3*ex):4*ex)*weight
 b-=mask*ey*2.7*weight
 const lid=blink*(1-ease(Math.abs(u),.72,1.2))
 if(lid>0){
 const seam=.25-.35*u*u
 if(v<seam)b-=h*lid*1.48*ease(v,-2.5,seam)
 else b+=h*lid*1.03*(1-ease(v,seam,2.1))
 }
 }
 if(a<0||b<0||a>=383||b>=383)continue
 const A=a|0,B=b|0,r=a-A,s=b-B,p=(384*B+A)*4,q=(384*j+i)*4
 for(let k=0;k<4;k++)dst[q+k]=(src[p+k]*(1-r)+src[p+k+4]*r)*(1-s)+(src[p+k+1536]*(1-r)+src[p+k+1540]*r)*s
 }
 g.putImageData(out,0,0);return layer
}
function frame(t){
 const dt=Math.max(0,Math.min(.06,(t-stamp)/1000));stamp=t
 const age=t-base,game=t-playAt,playing=game<3550,walking=age<3400&&!playing
 const touching=t<until&&!walking&&!playing&&!leaving
 pet=quiet?Number(touching):Math.min(1,Math.max(0,pet+dt*(touching?.5:-.43)))
 if(leaving)pet=Math.min(pet,1-ease(t-leaving,0,420))
 const phase=(age+370)%7930
 const pulse=(v,d,r)=>ease(v,d,d+r)*(1-ease(v,d+r,d+2.6*r))
 const sleepy=boardPet&&late()
 const blink=quiet?0:Math.max(sleepy?.38+.09*Math.sin(t*.0016):0,pulse(phase,1620,90),pulse(phase,4660,110),pulse(phase,5020,76),pulse(pet,.008,.047))
 const active=t-focus<3000
 const glance=ease(phase,410,590)-ease(phase,1490,1680)+.65*(ease(phase,3520,3680)-ease(phase,5540,5650))
 const gx=active?tx:glance*1.75-.82,gy=active?ty:.52*Math.sin(phase*.003)*glance-.18
 ex+=((quiet?0:gx)-ex)*(1-Math.exp(-dt*21))
 ey+=((quiet?0:gy)-ey)*(1-Math.exp(-dt*21))
 x+=(ex-x)*(1-Math.exp(-dt*5));y+=(ey-y)*(1-Math.exp(-dt*5))
 const air=quiet?0:Math.sin(t*.0025)
 const side=pet<.16&&!playing
 ctx.clearRect(0,0,400,500);ctx.save()
 ctx.beginPath()
 if(boardPet){
  ctx.arc(200,200,200,0,2*Math.PI)
  if(!playing&&!leaving&&pet>=.43){
   for(const cx of [118,284]){
    const reach=ease(pet,cx===118?.43:.475,cx===118?.58:.625)
    ctx.moveTo(cx+29,406)
    ctx.ellipse(cx,406,29,30+39*reach,0,0,2*Math.PI)
   }
  }
 }else ctx.rect(0,0,400,(!playing&&!leaving&&pet>=.43)?470:400)
 ctx.clip()
 if(leaving){
  const sink=quiet?1:ease(t-leaving,380,1680)
  ctx.globalAlpha=1-sink
  ctx.translate(0,210*sink)
 }
 if(walking&&age<3000){
 ctx.globalAlpha=ease(age,0,350);approach(age)
 }else if(playing&&game>340&&game<2890){
 const h=quiet?1:ease(game,340,820)-ease(game,2420,2890)
 ctx.drawImage(face('bow',pic,627,627,627,627,0,1,air),0,6+(1-h)*400+(quiet?0:4*Math.sin(game*.009)),400,387)
 }else if(side||playing){
 const enter=ease(age,3000,3500)
 const down=playing?(game<=340?ease(game,0,340):1-ease(game,2890,3550)):ease(pet,.055,.16)
 ctx.translate(200-28*down,400+308*down+310*(1-enter))
 ctx.rotate(quiet?0:(.035*x+.012*air-.04*ease(pet,0,.065))*(1-down)-.055*down)
 ctx.drawImage(face('side',pic,14,0,601,621,blink,1,air),-210,-300+air*2,400,412)
 }else{
 const up=ease(pet,.16,.43)
 const f=Math.round(35*ease(pet,.5,1))
 const row=Math.floor(f/6)*384,col=f%6*384
 const top=405-318*up+air*.7
 ctx.drawImage(face(f,atlas,col,row,384,384,0,1-ease(f,0,10),air),0,0,384,318,-2,top,404,312)
 if(up===1){
 for(let i=0;i<2;i++){
 const ext=ease(pet,.43+i*.045,.58+i*.045)
 if(ext>0){
 ctx.save()
 ctx.beginPath();ctx.rect(0,top+311.5,400,68);ctx.clip()
 ctx.drawImage(atlas,col+i*192,row+318,192,66,-2+i*202,top+311.5-61*(1-ext),202,65)
 ctx.restore()
 }
 }
 }
 }
 ctx.restore()
 text($('h1'),walking?'Quem vem lá?':playing?'Bora brincar de lutinha?':touching?'Pode ficar mais um pouco?':'Faz carinho na Bela?')
 text($('p'),walking?'Ela gosta de observar primeiro.':'Deslize devagar na testa ou mova o dedo rápido de um lado para o outro pra brincar.')
 text($('#note'),side&&!walking&&age>3700&&age<5600?'tô de olho, hein.':playing&&game>850&&game<2450?'duvido você me pegar!':pet>.92&&touching?sayings[quote]:'')
 speak(playing?(game<850?'Bora brincar de lutinha?':'Duvido você me pegar!'):touching?'Pode ficar mais um pouco?':sleepy?'Ainda acordada por aqui?':$('#note').textContent)
 requestAnimationFrame(frame)
}
pic.src='bela.png';atlas.src='colo.webp?v=2';walk.src='passos.png'
Promise.all([pic.decode(),atlas.decode(),walk.decode()]).then(()=>{ready=true;reset();requestAnimationFrame(frame)}).catch(()=>text($('p'),'Não consegui carregar as fotos. Atualize a página.'))
