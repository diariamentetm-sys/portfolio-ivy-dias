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
  let video:HTMLVideoElement|undefined;
  let frame=0, audio:AudioContext|undefined, sounded=false, stopped=false;
  function stop(){
    if(stopped)return;
    stopped=true;
    cancelAnimationFrame(frame);
    animations.forEach(a=>a.cancel());
    if(video){video.pause();video.removeAttribute("src");video.load();}
    scene.remove();sky.remove();
    hero.classList.remove("ivy-wishing","ivy-collapse");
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
    {opacity:0},{offset:.13,opacity:1},{offset:.72,opacity:1},{opacity:0}]);
  clock.onfinish=stop;
  me.style.opacity="0";
  if(reduced){
    markShown();
    ask.remove();
    end.textContent="⭐ "+end.textContent;
    return stop;
  }
  hero.classList.add("ivy-collapse");
  try{audio=new AudioContext();}catch{ /* Silent playback. */ }
  run(ask,[{opacity:0},{offset:.54,opacity:0},{offset:.58,opacity:1},{offset:.66,opacity:1},{offset:.70,opacity:0},{opacity:0}]);
  run(end,[{opacity:0},{offset:.77,opacity:0},{offset:.81,opacity:1},{offset:.945,opacity:1},{opacity:0}]);
  if(trigger)run(trigger,[{opacity:0},{opacity:0}]);
  const live=document.querySelector("#ivy-cursor-host .v2-board-presence__self");
  if(live)run(live,[{offset:.17,opacity:1},{offset:.21,opacity:0},{offset:.80,opacity:0},{offset:.83,opacity:1}]);
  const cx=w/2, cy=h/2;
  const portal=el("wish-portal",sky);
  video=document.createElement("video");
  video.muted=true;
  video.playsInline=true;
  video.src="/wish/hole.mp4";
  portal.append(video);
  void video.play().catch(()=>video?.remove());
  const size=Math.min(w*.97,h*.89);
  const zoom=Math.hypot(w,h)*5.5/size;
  portal.style.width=size+"px";
  run(portal,[
    {offset:0,scale:"0",opacity:0},{offset:.045,scale:"0",opacity:1},
    {offset:.105,scale:".65"},{offset:.21,scale:"1",easing:"cubic-bezier(.72,0,.98,.5)"},
    {offset:.28,scale:String(zoom),opacity:1},{offset:.302,scale:String(zoom),opacity:0},
    {scale:"0",opacity:0}
  ]);
  const guest=new Image();
  guest.className="wish-guest";
  guest.alt="";
  guest.src="/wish/guest.webp";
  scene.append(guest);
  // Two opposing cuts from the single transparent frame.
  run(guest,[
    {opacity:0},{offset:.325,opacity:0,transform:"translate(-54%,10%) rotate(-5deg)"},
    {offset:.365,opacity:1,transform:"translate(-51%,0) rotate(-2deg)"},
    {offset:.415,transform:"translate(-50%,0)",easing:"steps(1,end)"},
    {offset:.417,transform:"translate(-50%,0) scaleX(-1)"},
    {offset:.495,opacity:1,transform:"translate(-46%,0) scaleX(-1) rotate(-3deg)"},
    {offset:.54,opacity:0,transform:"translate(-47%,12%) scaleX(-1)"},{opacity:0}
  ]);
  // Individual transforms preserve the toolbar's existing horizontal centering.
  const parts=Array.from(hero.querySelectorAll<HTMLElement>(
    ".ivy-home__header,.ivy-home__sub,.ivy-home__down,.ivy-home__rail-slot,.ivy-crew,.ivy-home__playground"
  ));
  const boxes=parts.map(node=>node.getBoundingClientRect());
  parts.forEach((node,i)=>{
    const box=boxes[i];
    const dx=cx-box.left-box.width/2,dy=cy-box.top-box.height/2;
    const rest={translate:"0px 0px",scale:"1",rotate:"0deg",opacity:getComputedStyle(node).opacity};
    const sink={translate:dx+"px "+dy+"px",scale:"0.001",rotate:"225deg",opacity:0};
    run(node,[rest,{...rest,offset:.082+i*.008,easing:"ease-in"},
      {offset:.16+i*.005,translate:(dx*.55-dy*.21)+"px "+(dy*.55+dx*.21)+"px",rotate:"40deg",scale:".53",opacity:rest.opacity},
      {...sink,offset:.217+i*.004},{...sink,offset:.77,rotate:"0deg",easing:"ease-out"},
      {...rest,offset:.87},rest]);
  });
  // Measure before animating. Paper transforms are anchored at the top left.
  const layout=papers.map(p=>{
    const rect=p.getBoundingClientRect();
    const style=getComputedStyle(p);
    return {x:rect.left-left+rect.width/2,y:rect.top-top+rect.height/2,
      matrix:new DOMMatrix(style.transform==="none"?undefined:style.transform),
      opacity:Number(style.opacity)};
  });
  papers.forEach((p,i)=>{
    const {x,y,matrix,opacity}=layout[i];
    if(!opacity)return;
    const dx=x-cx,dy=y-cy;
    const delay=.70+.5*Math.min(1,Math.hypot(dx,dy)/(.44*w))+.23*(i%13)/13;
    const home={transform:matrix.toString(),opacity};
    const spiral=Array.from({length:26},(_,j)=>{
      const f=j/25;
      const turn=f*f*5.6;
      const r=1-f*f;
      const nx=cx+r*(dx*Math.cos(turn)-dy*Math.sin(turn));
      const ny=cy+r*(dx*Math.sin(turn)+dy*Math.cos(turn))*Math.min(1,h/w+.45);
      const ty=ny+(y-cy)*(1-Math.min(1,h/w+.45))*(1-f)**3;
      const transform=new DOMMatrix().translate(nx,ty).rotate(turn*95)
        .scale(Math.max(.01,1-f**3)).translate(-x,-y).multiply(matrix);
      return {offset:(delay+1.78*f)/14,transform:transform.toString(),
        opacity:opacity*Math.min(1,(1-f)*6)};
    });
    const restore=p===green?10.7:8.75+.48*(i%17)/17;
    const seed=new DOMMatrix().translate(p===green?x:cx,p===green?y:cy)
      .scale(.06).translate(-x,-y).multiply(matrix);
    run(p,[home,...spiral,{transform:seed.toString(),opacity:0,offset:restore/14,
      easing:"cubic-bezier(.15,.74,.26,1)"},{...home,offset:(restore+(p===green ? .32:1.28))/14},home]);
  });
  const catchX=w*.56, catchY=h*.50;
  const chase:Beat[]=[[7.5,w*.18,h*.75],[8.35,catchX,catchY],[8.65,catchX,catchY],
    [9.5,(catchX+gx)/2,Math.min(gy,catchY)-h*.09],[10.7,gx,gy],[11.3,gx,gy+16]];
  const flight:Beat[]=[[0,ox,oy],[.67,cx,cy],[7.42,cx,cy],[7.8,w*.74,h*.42],[8.35,catchX,catchY]];
  function position(t:number):Point{
    return at(t,t>=8.35?chase:flight);
  }
  const draw=(g:CanvasRenderingContext2D)=>{
    const t=Number(clock.currentTime??0)/1000;
    g.clearRect(0,0,w,h);

    const [x,y]=position(t);
    const [mx,my]=at(t,chase);
    me.style.opacity=String(Math.max(0,Math.min(1,(t-7.5)*3,(11.2-t)*3)));
    me.style.transform="translate("+mx+"px,"+my+"px)";
    if(t>=10.7&&!sounded){sounded=true;if(audio)glass(audio);}
    g.save();
    g.fillStyle="#fffbd0";
    if(t<.74 || (t>7.42 && t<10.85)){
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
