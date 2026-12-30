import "./wish.css";

const endings = [
  ["Seu pedido entrou no backlog.", "Your wish is in the backlog."],
  ["Agora é com o universo.", "Now it’s up to the universe."],
  ["O meu eu já fiz.", "I’ve already made mine."],
];
const endingKey = "ivy.wish.next";
let nextEnding = 0;
try {
  const saved = Number(sessionStorage.getItem(endingKey));
  if (Number.isInteger(saved) && endings[saved]) nextEnding = saved;
} catch { /* Keep rotating in memory when storage is disabled. */ }

type Point = [number,number];
type Beat = [number,number,number];

function at(time:number, beats:Beat[]):Point {
  for(let i=1;i<beats.length;i++){
    const [start,x,y]=beats[i-1], [end,a,b]=beats[i];
    if(time>end) continue;
    const f=Math.max(0,(time-start)/(end-start));
    const u=f*f*(3-2*f);
    return [x+(a-x)*u,y+(b-y)*u];
  }
  return beats[beats.length-1].slice(1) as Point;
}

// A soft glass ping with inharmonic overtones, triggered by the landing.
function glass(audio:AudioContext) {
  if(audio.state!=="running") return;
  const now=audio.currentTime;
  for(const frequency of [940,2370,3920]){
    const voice=audio.createOscillator(), gain=audio.createGain();
    voice.frequency.value=frequency;
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(.035*940/frequency,now+.012);
    gain.gain.exponentialRampToValueAtTime(.00001,now+1.5);
    voice.connect(gain).connect(audio.destination);
    voice.start(now);
    voice.stop(now+1.51);
  }
}

export function playWish(hero:HTMLElement,en:boolean,trigger?:Element|null){
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration=reduced?3400:14000;
  const {width:w,height:h,left,top}=hero.getBoundingClientRect();
  const origin=trigger?.getBoundingClientRect();
  const green=hero.querySelector<HTMLElement>(".ivy-home__sheet[data-green]")?.closest<HTMLElement>(".ivy-home__paper");
  const target=green?.getBoundingClientRect();
  const gx=target?target.left-left+target.width/2:w*.8;
  const gy=target?target.top-top+target.height/2:h*.5;
  const ox=origin?origin.left-left+origin.width/2:w*.45;
  const oy=origin?origin.top-top+origin.height/2:h*.72;
  const papers=Array.from(hero.querySelectorAll<HTMLElement>(".ivy-home__paper"));
  const opacities=papers.map(p=>getComputedStyle(p).opacity);
  const el=(cls:string,parent:HTMLElement,label="")=>{
    const div=document.createElement("div");
    div.className=cls;
    div.setAttribute("aria-hidden","true");
    div.textContent=label;
    parent.append(div);
    return div;
  };
  const scene=el("ivy-wish",hero);
  const sky=el("ivy-wish-sky",hero);
  const canvas=document.createElement("canvas");
  const dpr=Math.min(devicePixelRatio,2);
  canvas.width=w*dpr; canvas.height=h*dpr;
  scene.append(canvas);
  const ctx=canvas.getContext("2d");
  if(!ctx){scene.remove();sky.remove();return ()=>{};}
  ctx.scale(dpr,dpr);
  const ask=el("wish-copy",scene,en?"Quick, make a wish!":"Rápido, faz um pedido!");
  const end=el("wish-copy wish-end",scene,endings[nextEnding][en ? 1 : 0]);
  let shown = false;
  function markShown(){
    if(shown) return;
    shown = true;
    nextEnding = (nextEnding+1) % endings.length;
    try { sessionStorage.setItem(endingKey,String(nextEnding)); } catch { /* In-memory fallback. */ }
  }
  const me=el("wish-me",scene,en?"me":"euzinho");
  if(Math.max(gx,w*.68)>w-100) me.classList.add("wish-left");
  hero.classList.add("ivy-wishing");
  const animations:Animation[]=[];
  function run(node:Element,frames:Keyframe[]){
    const a=node.animate(frames,{duration,fill:"both"});
    animations.push(a);
    return a;
  }
  let frame=0, audio:AudioContext|undefined, sounded=false, stopped=false;
  function stop(){
    if(stopped)return;
    stopped=true;
    cancelAnimationFrame(frame);
    animations.forEach(a=>a.cancel());
    scene.remove();sky.remove();
    hero.classList.remove("ivy-wishing");
    window.removeEventListener("keydown",key);
    window.removeEventListener("resize",resize);
    document.removeEventListener("visibilitychange",hide);
    if(audio) void audio.close().catch(()=>{});
  }
  function key(e:KeyboardEvent){if(e.key==="Escape")stop();}
  function hide(){if(document.hidden)stop();}
  function resize(){if(Math.abs(hero.clientWidth-w)>2||Math.abs(hero.clientHeight-h)>60) stop();}
  window.addEventListener("keydown",key);
  window.addEventListener("resize",resize);
  document.addEventListener("visibilitychange",hide);
  const clock=run(sky,reduced?[{opacity:.72},{opacity:.72}]:[
    {opacity:0},{offset:.14,opacity:1},{offset:.78,opacity:1},{opacity:0}]);
  clock.onfinish=stop;
  me.style.opacity="0";
  if(reduced){
    markShown();
    ask.remove();
    end.textContent="⭐ "+end.textContent;
    return stop;
  }
  try{audio=new AudioContext();}catch{ /* Silent playback. */ }
  run(ask,[{opacity:0},{offset:.21,opacity:0},{offset:.26,opacity:1},{offset:.46,opacity:1},{offset:.51,opacity:0},{opacity:0}]);
  run(end,[{opacity:0},{offset:.77,opacity:0},{offset:.81,opacity:1},{offset:.945,opacity:1},{opacity:0}]);
  if(trigger)run(trigger,[{opacity:0},{opacity:0}]);
  const live=document.querySelector("#ivy-cursor-host .v2-board-presence__self");
  if(live)run(live,[{offset:.29,opacity:1},{offset:.315,opacity:0},{offset:.80,opacity:0},{offset:.83,opacity:1}]);
  papers.forEach((p,i)=>{
    const base={translate:"0px 0px",rotate:"0deg",opacity:opacities[i]};
    const drift=(v:number)=>({translate:Math.sin(i*9+v)*w*.048+"px "+Math.cos(i*17+v)*h*.14+"px",rotate:Math.sin(i+v)*40+"deg",opacity:p===green?0:.26});
    run(p,[base,{...base,offset:.025+(i%11)*.004},{...drift(0),offset:.23},
      {...drift(2),offset:.47},{...drift(4),offset:.62},
      {...base,offset:p===green ? .765:.72+(i%9)*.004,opacity:p===green?0:base.opacity},
      {...base,offset:.785},base]);
  });
  const catchX=w*.56, catchY=h*.50;
  const chase:Beat[]=[[4.4,w*.16,h*.83],[5.35,w*.37,h*.59],[6.1,w*.62,h*.48],
    [6.8,w*.68,h*.55],[7.8,catchX,catchY],[8.65,catchX,catchY],
    [9.5,(catchX+gx)/2,Math.min(gy,catchY)-h*.09],[10.7,gx,gy],[11.3,gx,gy+16]];
  const flight:Beat[]=[[0,ox,oy],[1.35,w*.12,h*.29],[3.25,w*.87,h*.56],
    [4.38,w*.76,h*.48],[5.25,w*.39,h*.54],[6.05,w*.77,h*.36],[6.95,w*.84,h*.45],[8.18,catchX,catchY]];
  function position(t:number):Point{
    if(t>=8.18)return at(t,chase);
    const [x,y]=at(t,flight);
    return [x,y-h*.09*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-1.35)/1.9)))];
  }
  const draw=(g:CanvasRenderingContext2D)=>{
    const t=Number(clock.currentTime??0)/1000;
    g.clearRect(0,0,w,h);
    const [x,y]=position(t);
    const [mx,my]=at(t,chase);
    me.style.opacity=String(Math.max(0,Math.min(1,(t-4.45)*3,(11.2-t)*3)));
    me.style.transform="translate("+mx+"px,"+my+"px)";
    if(t>=10.7&&!sounded){sounded=true;if(audio)glass(audio);}
    g.save();
    g.fillStyle="#fffbd0";
    if(t<10.85){
      for(let j=40;j>0;j--){
        const [u,v]=position(Math.max(0,t-j*.014));
        g.globalAlpha=(1-j/41)*.72;
        g.beginPath();g.arc(u,v+Math.sin(j*13)*j*.13,3.8-j*.08,0,Math.PI*2);g.fill();
      }
      g.globalAlpha=Math.min(1,Math.max(0,(10.85-t)*7));
      g.translate(x,y);
      g.rotate(t<8.18?t*1.52:8.18*1.52);
      g.shadowColor="#ffe781";g.shadowBlur=23;
      g.beginPath();
      for(let i=0;i<10;i++){
        const angle=i*Math.PI/5-Math.PI/2;
        const radius=(i%2 ? .46:1)*Math.min(26,w*.046)*(1+.08*Math.sin(t*6));
        g.lineTo(Math.cos(angle)*radius,Math.sin(angle)*radius);
      }
      g.closePath();g.fill();
    }
    g.restore();
    const f=(t-10.7)/1.05;
    if(f>0&&f<1){
      for(let i=0;i<42;i++){
        const r=(1-(1-f)**3)*(32+i%8*13);
        g.fillStyle=i%2?"#fff":"#d6fa19";g.globalAlpha=1-f;
        g.beginPath();g.arc(gx+r*Math.cos(i*2.4),gy+r*Math.sin(i*2.4),3*(1-f),0,Math.PI*2);g.fill();
      }
      g.globalAlpha=1;
    }
    if(t>=11.34) markShown();
    if(t<11.8)frame=requestAnimationFrame(()=>draw(g));
  };
  draw(ctx);
  return stop;
}
