const atlas=new Image(),surface=document.createElement('canvas')
surface.width=surface.height=384
surface.style.cssText='width:100%;height:100%;display:block;transform-origin:50% 82%;'
const ctx=surface.getContext('2d')
dog.append(surface)
let ready=false,amount=0,speed=0,lean=0,stamp=0,prior=-1
atlas.onload=()=>{ready=true}
atlas.src='poses.webp'
function render(t,engaged,idle){
 const dt=Math.max(0,Math.min(.045,(t-stamp)/1000));stamp=t
 if(night&&dream(t))return
 if(night||!ready){
 surface.hidden=true;surface.style.display='none'
 dog.style.backgroundImage='url(bibi.png)'
 dog.style.backgroundPosition=night?'100% 100%':'0 0'
 amount=speed=lean=0;prior=-1;return
 }
 const target=engaged&&jaw<.06&&Math.abs(hx)+Math.abs(hy)<.11?1:0
 const rate=target?6:5.2
 const diff=amount-target,impulse=speed+rate*diff,decay=Math.exp(-rate*dt)
 amount=target+(diff+impulse*dt)*decay
 speed=(speed-rate*impulse*dt)*decay
 lean+=((idle<650?tx:0)-lean)*(1-Math.exp(-dt*5))
 const breathe=quiet?0:Math.sin(t*.0026)
 const progress=quiet?target:Math.max(0,Math.min(1,amount*(.965+.035*breathe)))
 const frame=Math.round(progress*47)
 
 if(frame!==prior){
 surface.hidden=false;surface.style.display='block';dog.style.backgroundImage='none'
 ctx.clearRect(0,0,384,384)
 ctx.drawImage(atlas,frame%8*384,Math.floor(frame/8)*384,384,384,0,0,384,384)
 prior=frame
 }
 look(dt,engaged,frame,t)
 if(!quiet)surface.style.transform='skewX('+(-lean*1.6)+'deg) scaleY('+(1+.006*breathe)+')'
}
let entering=true
function ease(t,a,b){
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
function entrance(ms){
 const t=ms/1000
 const rise=ease(t,2.52,3.83),light=ease(t,2.84,3.82)
 const left=ease(t,3.51,3.98),right=ease(t,3.78,4.29)
 const blink=1-ease(t,2.34,2.405)+ease(t,2.43,2.54)
 surface.hidden=false;surface.style.display='block';surface.style.transform='none'
 dog.style.backgroundImage='none'
 ctx.clearRect(0,0,384,384)
 if(t<2)return
 ctx.save()
 ctx.beginPath()
 ctx.rect(0,0,384,316)
 ctx.rect(0,315,192,1+68*left)
 ctx.rect(192,315,192,1+68*right)
 ctx.clip()
 const scale=.72+.28*rise
 ctx.translate(192+5*Math.sin(2*Math.PI*rise),172+63*(1-rise)-5*Math.sin(Math.PI*rise))
 ctx.scale(scale,scale);ctx.translate(-192,-172)
 ctx.drawImage(atlas,0,0,384,384,0,0,384,384)
 if(light<1){
 ctx.globalCompositeOperation='destination-in'
 const mask=entrance.mask||(entrance.mask=document.createElement('canvas'));mask.width=mask.height=384
 const m=mask.getContext('2d')
 m.fillStyle='rgba(0,0,0,'+light+')';m.fillRect(0,0,384,384)
 function spot(x,y,r,h,opacity){
 if(opacity<=0)return
 m.save();m.translate(x,y);m.scale(1,h)
 const g=m.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,'rgba(255,255,255,'+opacity+')');g.addColorStop(.42,'rgba(255,255,255,'+opacity*.9+')');g.addColorStop(1,'rgba(255,255,255,0)')
 m.fillStyle=g;m.fillRect(-r,-r,2*r,2*r);m.restore()
 }
 const eyes=ease(t,2,2.22)*blink
 spot(158,109,24,.6,eyes);spot(240,101,24,.6,eyes)
 spot(210,184,54,.9,ease(t,2.55,2.94))
 ctx.drawImage(mask,0,0)
 }
 ctx.restore()
}

// Gaze has a faster response than neck rotation. All distances in atlas pixels.
let jaw=0,smile
const joy=new Image()
joy.onload=()=>{
 const tmp=document.createElement('canvas');tmp.width=tmp.height=384
 const g=tmp.getContext('2d');g.drawImage(joy,0,0,384,384)
 smile=g.getImageData(0,0,384,384).data
}
joy.src="alegre.png"
let gx=0,gy=0,ex=0,ey=0,hx=0,hy=0,lookPixels,depth,eyeMask,output,drawn=''
function centerLook(){jaw=0;gx=gy=ex=ey=hx=hy=0;drawn=''}
function aim(e){
 if(night||quiet||entering||leaving||e.isPrimary===false)return
 active=performance.now()
 const b=hole.getBoundingClientRect()
 gx=Math.tanh(((e.clientX-b.left)/b.width-.52)*2.7)
 gy=Math.tanh(((e.clientY-b.top)/b.width-.39)*2.3)
}
function releaseLook(){gx=gy=0}
for(const event of ['pointermove','pointerdown'])window.addEventListener(event,aim,{passive:true})
for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{if(e.pointerType!=='mouse')releaseLook()})
window.addEventListener('blur',releaseLook)
window.addEventListener('pointerout',e=>{if(!e.relatedTarget&&e.pointerType==='mouse')releaseLook()})
function prepareLook(){
 const base=ctx.getImageData(0,0,384,384)
 lookPixels=base.data;output=ctx.createImageData(384,384);output.data.set(lookPixels)
 depth=new Float32Array(384*384);eyeMask=new Float32Array(depth.length)
 for(let y=0;y<267;y++)for(let x=0;x<384;x++){
 const i=y*384+x,dx=x-197,dy=y-120
 depth[i]=(1-ease(y,168,265))*(7+7*Math.exp(-((dx/85)**2+(dy/97)**2))+12*Math.exp(-(((x-209)/62)**2+((y-182)/67)**2)))
 const l=x<198,u=x-(l?158:240),v=y-(l?109:101)+(l?-.13:.22)*u
 eyeMask[i]=1-ease((u/15)**2+(v/10)**2,.16,1.33)
 }
}
function look(dt,engaged,frame,t){
 const eyeGain=1-Math.exp(-dt*22),headGain=1-Math.exp(-dt*(engaged?23:6.2))
 const following=!engaged&&frame===0;ex+=((following?gx:0)-ex)*eyeGain;ey+=((following?gy:0)-ey)*eyeGain
 hx+=(ex-hx)*headGain;hy+=(ey-hy)*headGain
 if(frame!==0||quiet){drawn='';return}
 if(!lookPixels)prepareLook()
 const a=hx*.38,b=hy*.29,c=ex*5.85-hx*.6,d=ey*3.65-hy*.45
 const goal=smile&&!engaged&&t-start>4680?(.91+.075*Math.sin(t*.009)+.014*Math.sin(t*.019)):0
 jaw+=(goal-jaw)*(1-Math.exp(-dt*(engaged?18:4)))
 const key=[a,b,c,d].map(v=>Math.round(v*110)).join(",")+":"+Math.round(jaw*90)
 if(drawn===key)return
 drawn=key
 const src=lookPixels,dst=output.data
 for(let y=1;y<266;y++)for(let x=12;x<372;x++){
 const i=y*384+x
 let z=depth[i],u=x-a*z,v=y-b*z
 const j=(v+.5|0)*384+(u+.5|0)
 z=depth[j]||0
 u=x-a*z;v=y-b*z
 if(u<0||v<0||u>=383||v>=383)continue
 const X=u|0,Y=v|0,p=(Y*384+X)*4,q=i*4,rx=u-X,ry=v-Y
 const w=(1-rx)*(1-ry),r=rx*(1-ry),s=(1-rx)*ry,h=rx*ry
 for(let k=0;k<4;k++)dst[q+k]=w*src[p+k]+r*src[p+k+4]+s*src[p+k+1536]+h*src[p+k+1540]
 if(y>80&&y<130&&(x>130&&x<185||x>211&&x<266))iris(src,dst,q,u,v,c,d)
 if(jaw>.008&&y>145&&x>132&&x<280)mouth(dst,q,u,v,jaw)
 }
 ctx.putImageData(output,0,0)
}
function sample(p,x,y,k){
 const i=~~x,j=~~y,n=(j*384+i)*4+k,a=x-i,b=y-j
 return (p[n]*(1-a)+p[n+4]*a)*(1-b)+(p[n+1536]*(1-a)+p[n+1540]*a)*b
}
function iris(src,dst,q,u,v,c,d){
 const left=u<196,cx=left?157:239,cy=left?108:100
 const x=u-cx,y=v-cy
 const aperture=((x-(left?.7:0))/13.5)**2+((y+(left?-.10:.22)*x-1)/8.6)**2
 if(aperture>=1)return
 const alpha=1-ease(aperture,.64,1)
 const dx=x-c,dy=y-d
 const rad=(dx/11.15)**2+(dy/10.45)**2
 const cover=1-ease(rad,.79,1.08)
 const shade=(1-.42*aperture)*(.82+.18*ease(y,-6,3))
 for(let k=0;k<3;k++){
 const sclera=(k===0?152:k===1?123:110)*shade
 const color=sample(src,cx+dx*.92,cy+dy*.92,k)*cover+sclera*(1-cover)
 dst[q+k]+=alpha*(color-dst[q+k])
 }
}
function mouth(dst,q,u,v,f){
 const x=u-209
 if(Math.abs(x)>69||v>265)return
 const arc=210-.012*x*x
 const delta=v-arc
 const spread=ease(f,.01,.58),length=ease(f,.14,1)
 const h=.12+.88*length
 const a=ease(delta,-12,-1)*(1-ease(delta,44*h+2,44*h+10))*(1-ease(Math.abs(x),49,65))*spread
 if(a<=0)return
 const sy=204-.012*x*x+(delta<0?delta:delta/h)
 const sx=208+x*(1+.055*(1-length))
 const shade=.83+.17*length
 for(let k=0;k<3;k++)dst[q+k]+=a*(sample(smile,sx,sy,k)*shade-dst[q+k])
}

// A second canvas holds a clean rendering so movement never accumulates.
const clean=document.createElement('canvas'),paw=document.createElement('canvas')
clean.width=clean.height=paw.width=paw.height=384
const cleanCtx=clean.getContext('2d'),pc=paw.getContext('2d')
let snapshot,pawReady=false,requestLevel=0,lastPaint=0,stopped=-Infinity,petting=false,leaving=0,composited=false
function restartScene(){
 requestLevel=lastPaint=leaving=0;stopped=-Infinity;petting=composited=false
 dog.style.opacity='1';dog.style.transform='';surface.style.transform='none'
}
function preparePaw(){
 pc.save();pc.beginPath()
 pc.moveTo(81,319);pc.bezierCurveTo(85,292,87,269,109,270)
 pc.bezierCurveTo(131,270,131,295,149,316)
 pc.lineTo(158,376);pc.lineTo(72,376);pc.closePath();pc.clip()
 pc.drawImage(atlas,0,0,384,384,0,0,384,384);pc.restore()
 pawReady=true
}
function drawRequest(level){
 if(!pawReady)preparePaw()
 // Lift the carpus on a vertical axis. The digits follow the wrist.
 const rise=level*77,flex=ease(level,.03,.87)
 const wrist=288-rise,tip=366-rise-9*flex
 ctx.save()
 ctx.clearRect(65,317,100,66)
 // Forearm, anchored at the chest. Hide the original wrist crease under the lifted paw.
 ctx.save();ctx.beginPath()
 ctx.moveTo(64,316)
 ctx.bezierCurveTo(68,296,73,wrist+8,93,wrist)
 ctx.bezierCurveTo(122,wrist-7,142,wrist+14,145,316)
 ctx.closePath();ctx.clip()
 ctx.globalAlpha=flex
 ctx.drawImage(atlas,72,211,65,58,65,wrist-8,84,324-wrist)
 ctx.restore()
 ctx.translate(113,wrist)
 ctx.scale(1+.025*flex,(tip-wrist)/78)
 ctx.translate(-113,-288)
 ctx.shadowColor='rgba(48,21,5,'+.43*flex+')';ctx.shadowBlur=6*flex;ctx.shadowOffsetY=6*flex
 ctx.drawImage(paw,0,0)
 ctx.restore()
}
function restoreScene(){
 if(!composited)return
 ctx.putImageData(snapshot,0,0);composited=false
}
function finale(t,stroke,away){
 const dt=Math.max(0,Math.min(60,t-lastPaint));lastPaint=t
 if(stroke)stopped=-Infinity
 else if(petting)stopped=t
 petting=stroke
 const wait=t-stopped
 const ask=wait>450&&wait<4090&&!stroke
 const level=quiet?Number(ask):ease(wait,450,1040)*(1-ease(wait,3280,4080))*(1-.055*Math.exp(-(((wait-1380)/210)**2)))
 if(quiet)requestLevel=level
 else requestLevel+= (level-requestLevel)*(1-Math.exp(-dt/(stroke?60:43)))
 if(requestLevel<.002)requestLevel=0
 if(!boardPet&&!leaving&&away>=8000&&!stroke)leaving=t
 if(!requestLevel&&!leaving)return ask
 if(quiet&&leaving)return false
 snapshot=ctx.getImageData(0,0,384,384);cleanCtx.putImageData(snapshot,0,0);composited=true
 if(requestLevel)drawRequest(requestLevel)
 if(leaving){
 const elapsed=t-leaving
 const a=ease(elapsed,0,505),b=ease(elapsed,248,790)
 const sink=ease(elapsed,630,1780),zoom=1-.23*sink
 ctx.clearRect(0,0,384,384)
 ctx.save();ctx.beginPath();ctx.rect(0,0,384,316)
 ctx.rect(0,315,192,69*(1-a));ctx.rect(192,315,192,69*(1-b))
 ctx.clip()
 ctx.translate(192,316+240*sink);ctx.scale(zoom,zoom)
 ctx.drawImage(clean,0,0,384,317,-192,-316,384,317)
 ctx.restore()
 for(const [x,p] of [[0,a],[192,b]]){
  if(p<1)ctx.drawImage(clean,x,316,192,66,x,316,192,66*(1-p))
 }
 dog.style.opacity=String(1-ease(elapsed,920,1770))
 }
 return ask&&!leaving
}

// Sleep gesture: the hanging foreleg folds at the elbow and wrist.
const sleeper=new Image(),restLayer=document.createElement('canvas'),sleeve=document.createElement('canvas')
restLayer.width=restLayer.height=sleeve.width=sleeve.height=384
let sleepReady=false,rubAt=-Infinity,hoverAt=-Infinity
sleeper.onload=()=>{
 const body=restLayer.getContext('2d'),leg=sleeve.getContext('2d')
 body.drawImage(sleeper,627,627,627,627,0,0,384,384)
 leg.save();leg.beginPath()
 leg.moveTo(238,383);leg.lineTo(250,279)
 leg.bezierCurveTo(263,259,260,216,301,211)
 leg.bezierCurveTo(335,207,356,237,319,277)
 leg.lineTo(346,384);leg.closePath();leg.clip()
 leg.drawImage(restLayer,0,0);leg.restore()
 // Remove the full resting elbow and dangling paw from the backing layer.
 body.save();body.globalCompositeOperation="destination-out"
 body.beginPath();body.moveTo(238,384);body.lineTo(244,276)
 body.bezierCurveTo(263,253,261,218,285,208)
 body.bezierCurveTo(312,177,339,158,365,151)
 body.lineTo(384,151);body.lineTo(384,384);body.fill();body.restore()
 sleepReady=true
}
sleeper.src='bibi.png'
function disturb(){
 const now=performance.now()
 if(night&&now-rubAt>4050)rubAt=now
}
function dream(t){
 const elapsed=t-rubAt
 if(!sleepReady||elapsed<0||elapsed>=3720)return false
 const phase=quiet?1200:elapsed
 if(quiet&&elapsed>2100)return false
 const f=(a,b)=>ease(phase,a,b)
 const up=f(130,1130)-f(2450,3690)
 const wipe=f(1110,1500)-f(1500,1910)+.72*(f(1910,2230)-f(2230,2540))
 const bend=f(270,1150)-f(2400,3510)
 const turn=1.86*up-.27*wipe
 const wrist=.27*bend-.14*wipe
 surface.hidden=false;surface.style.display='block';surface.style.transform='none'
 dog.style.backgroundImage='none'
 ctx.clearRect(0,0,384,384)
 ctx.drawImage(restLayer,0,0)
 // A single continuous foreleg. The shoulder stays attached as the elbow folds.
 const x=299-39*up-9*wipe,y=244-38*up+11*wipe
 ctx.save()
 ctx.beginPath()
 ctx.moveTo(242,125)
 ctx.lineTo(331,124)
 ctx.bezierCurveTo(385-34*up,215-40*up,367-58*up,256-33*up,349-59*up,274-45*up)
 ctx.quadraticCurveTo(304-41*up,277-40*up,x-15,y+25)
 ctx.lineTo(250,220);ctx.closePath();ctx.clip()
 ctx.drawImage(sleeper,627,627,627,627,0,0,384,384)
 ctx.restore()
 ctx.save()
 ctx.translate(x,y)
 ctx.rotate(turn+wrist*.6)
 ctx.scale(1,1+.07*up)
 ctx.translate(-299,-244)
 ctx.shadowColor='rgba(36,15,7,'+.35*up+')';ctx.shadowBlur=6*up;ctx.shadowOffsetY=4*up
 ctx.drawImage(sleeve,0,0)
 ctx.restore()
 return true
}
