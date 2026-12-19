const params=new URLSearchParams(location.search),boardPet=params.has('board')
function late(){const h=new Date().getHours();return params.get('clock')==='night'||(params.get('clock')!=='day'&&(h>=23||h<7))}
if(boardPet){
 document.documentElement.classList.add('embedded')
 let lastPet=-Infinity
 window.reportPet=()=>{
 const t=performance.now()
 if(t-lastPet>650){parent.postMessage('ivy:pet',location.origin);lastPet=t}
 }
}
let previousSpeech=''
function speak(line){
 if(boardPet&&previousSpeech!==line){
  previousSpeech=line
  parent.postMessage({type:'ivy:speech',line},location.origin)
 }
}
if(boardPet)window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==parent)return
 if(e.data?.type==='ivy:leave'){
  if(typeof beginLeave==='function')beginLeave()
  return
 }
 if(e.data?.type!=='ivy:track')return
 const {u,v,action,kind}=e.data
 const point={clientX:u*innerWidth,clientY:v*innerWidth,isPrimary:true,pointerType:kind}
 if(document.querySelector('#play')){
  if(action==='press'){pointer(point);if(front(performance.now()))petMe(performance.now(),3000)}
  else if(action==='stroke')pointer(point)
  else{
   focus=performance.now();tx=Math.tanh((u-.5)*2.6);ty=Math.tanh((v-.38)*2.4);last=null
  }
 }else{
  aim(point)
  if(action==='press')down(point)
  else if(action==='stroke')move(point)
  else if(action==='release')end()
  else prev=null
 }
})
