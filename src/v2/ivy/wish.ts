import "./wish.css";

const endings = [
  ["Meu portfólio de volta, por favor!", "My portfolio back, please!"],
  ["Dá pra desfazer a última ação?", "Can we undo that last action?"],
  ["Um Ctrl + Z no universo, por favor!", "One cosmic Ctrl + Z, please!"],
];
const endingKey = "ivy.wish.next";
let nextEnding = 0;
try {
  const saved = Number(sessionStorage.getItem(endingKey));
  if (Number.isInteger(saved) && endings[saved]) nextEnding = saved;
} catch { /* Keep rotating in memory when storage is disabled. */ }

const guests=["dafoe.mp4","scott.mp4","look.mp4"];
let guestIndex=0;
function takeGuest(){
  const key="ivy.wish.guest";
  try{
    const saved=Number(sessionStorage.getItem(key));
    if(Number.isInteger(saved)&&guests[saved]) guestIndex=saved;
  }catch{ /* In-memory rotation */ }
  const file=guests[guestIndex];
  guestIndex=(guestIndex+1)%guests.length;
  try{sessionStorage.setItem(key,String(guestIndex));}catch{ /* In-memory rotation */ }
  return file;
}

function suction(audio:AudioContext){
  const noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  const source=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
  const t=audio.currentTime+.5;
  source.buffer=noise;
  filter.type="bandpass";
  filter.Q.value=.74;
  filter.frequency.setValueAtTime(120,t);
  filter.frequency.exponentialRampToValueAtTime(1300,t+2.35);
  filter.frequency.exponentialRampToValueAtTime(85,t+2.84);
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(.14,t+2.35);
  gain.gain.linearRampToValueAtTime(0,t+2.9);
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start(t);
}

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
  const duration=reduced?3400:15600;
  const {width:w,height:h,left,top}=hero.getBoundingClientRect();
  const origin=trigger?.getBoundingClientRect();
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
  if(w*.68>w-100) me.classList.add("wish-left");
  hero.classList.add("ivy-wishing");
  const animations:Animation[]=[];
  function run(node:Element,frames:Keyframe[]){
    const a=node.animate(frames,{duration,fill:"both"});
    animations.push(a);
    return a;
  }
  // Play the original 14 s timeline's opening beats, hold, then retrace them.
  function rewind(node:Element,frames:Keyframe[]){
    const beats=frames.map(f=>({...f,offset:Number(f.offset)*14000/(duration/2)}));
    beats.push({...beats[beats.length-1],offset:1});
    const a=node.animate(beats,
      {duration:duration/2,iterations:2,direction:"alternate",fill:"both"});
    animations.push(a);
    return a;
  }
  function absorb(node:HTMLElement,frames:Keyframe[]){
    const beats=frames.map(f=>({...f,offset:Number(f.offset)*14000/duration}));
    run(node,[...beats,{...beats[beats.length-1],offset:1}]);
  }
  const clips:HTMLVideoElement[]=[];
  function clip(src:string){
    const v=document.createElement("video");
    v.muted=true;
    v.playsInline=true;
    v.preload="auto";
    v.src="/wish/"+src;
    clips.push(v);
    return v;
  }
  let frame=0, audio:AudioContext|undefined, sounded=false, stopped=false;
  function stop(){
    if(stopped)return;
    stopped=true;
    cancelAnimationFrame(frame);
    animations.forEach(a=>a.cancel());
    for(const v of clips){v.pause();v.removeAttribute("src");v.load();}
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
  const clock=reduced ? run(sky,[{opacity:.72},{opacity:.72}]) :
    rewind(sky,[{offset:0,opacity:0},{offset:.13,opacity:1},{offset:.32,opacity:1}]);
  clock.onfinish=()=>{
    stop();
    if(!reduced)hero.dispatchEvent(new CustomEvent("ivy:reassemble",{detail:{restoreRail:true}}));
  };
  me.style.opacity="0";
  if(reduced){
    ask.remove();
    end.textContent="⭐";
    end.style.top="23%";
    return stop;
  }
  hero.classList.add("ivy-collapse");
  try{audio=new AudioContext();suction(audio);}catch{ /* Silent playback. */ }
  function caption(node:HTMLElement,start:number,finish:number){
    run(node,[{opacity:0},{offset:start/15.6,opacity:0},{offset:(start+.24)/15.6,opacity:1},
      {offset:(finish-.24)/15.6,opacity:1},{offset:finish/15.6,opacity:0},{opacity:0}]);
  }
  caption(ask,6.65,8.48);
  caption(end,8.58,11.12);
  if(trigger)run(trigger,[{opacity:0},{opacity:0}]);
  const live=document.querySelector("#ivy-cursor-host .v2-board-presence__self");
  if(live)run(live,[{offset:.17,opacity:1},{offset:.21,opacity:0},{offset:.85,opacity:0},{offset:.89,opacity:1}]);
  const cx=w/2, cy=h/2;
  const portal=el("wish-portal",sky);
  const video=clip("hole.mp4"),back=clip("return.mp4");
  portal.append(video);
  void video.play().catch(()=>video.remove());
  const size=Math.min(w*.97,h*.89);
  const zoom=Math.hypot(w,h)*5.5/size;
  portal.style.width=size+"px";
  rewind(portal,[
    {offset:0,scale:"0",opacity:0},{offset:.045,scale:"0",opacity:1},
    {offset:.105,scale:".65"},{offset:.21,scale:"1",easing:"cubic-bezier(.72,0,.98,.5)"},
    {offset:.28,scale:String(zoom),opacity:1},{offset:.302,scale:String(zoom),opacity:0},
  ]);
  const file=takeGuest();
  const actor=clip(file);
  const guest=document.createElement("canvas");
  guest.className="wish-guest";
  const reverseStart=11.4;
  const isDafoe=file==="dafoe.mp4";
  const guestStart=4.35;
  const guestEnd=reverseStart+.24;
  actor.addEventListener("loadedmetadata",()=>{
    if(Number.isFinite(actor.duration) && actor.duration>0){
      actor.playbackRate=Math.min(1,actor.duration/(guestEnd-guestStart));
    }
  },{once:true});
  guest.style.width=isDafoe ? "min(98vw,67vh,680px)" : "min(98vw,48vh,680px)";
  if(isDafoe){
    guest.style.left="0";
    guest.style.transform="none";
  }
  scene.append(guest);
  caption(guest,guestStart,guestEnd);
  const output=guest.getContext("2d");
  // The lower half of the silent clip stores the alpha matte for iOS and desktop.
  const buffer=document.createElement("canvas");

  const pixels=buffer.getContext("2d",{willReadFrequently:true});
  let last=-1,started=false,returning=false;
  function footage(t:number){
    if(t>=reverseStart&&!returning){
      returning=true;
      portal.replaceChildren(back);
      void back.play().catch(()=>back.remove());
    }
    if(t<guestStart||t>guestEnd)return;
    if(!started){started=true;void actor.play().catch(()=>{});}
    const index=Math.floor(actor.currentTime*20);
    if(!pixels||!output||actor.readyState<2||index===last)return;
    last=index;
    const width=actor.videoWidth, height=actor.videoHeight/2;
    if(buffer.width!==width||buffer.height!==height*2){
      guest.width=buffer.width=width;
      guest.height=height;
      buffer.height=height*2;
    }
    pixels.drawImage(actor,0,0);
    const rgb=pixels.getImageData(0,0,width,height);
    const matte=pixels.getImageData(0,height,width,height).data;
    for(let i=0;i<matte.length;i+=4)rgb.data[i+3]=matte[i];
    output.putImageData(rgb,0,0);
  }
  // Individual transforms preserve the toolbar's existing horizontal centering.
  const parts=Array.from(hero.querySelectorAll<HTMLElement>(
    ".ivy-home__header,.ivy-home__sub,.ivy-home__down,.ivy-home__rail-slot,.ivy-crew,.ivy-home__playground"
  ));
  const boxes=parts.map(node=>node.getBoundingClientRect());
  parts.forEach((node,i)=>{
    const box=boxes[i];
    const dx=cx-box.left-box.width/2,dy=cy-box.top-box.height/2;
    const rest={translate:"0px 0px",scale:"1",rotate:"0deg",opacity:getComputedStyle(node).opacity};
    const orbit=Array.from({length:53},(_,j)=>{
      const f=j/52,angle=f*f*8.6+f*1.6;
      const r=1-f**3;
      const rx=dx*Math.cos(angle)-dy*w/h*Math.sin(angle);
      const ry=dy*Math.cos(angle)+dx*h/w*Math.sin(angle);
      return {offset:(.76+i*.085+2.13*f)/14,
        translate:(dx-r*rx)+"px "+(dy-r*ry)+"px",
        rotate:(angle*57.296)+"deg",scale:String(Math.max(.001,(1-f*f)*(1-.55*Math.sin(f*Math.PI)))),
        opacity:Number(rest.opacity)*Math.min(1,(1-f)*8)};
    });
    const motion=node.matches(".ivy-home__sub,.ivy-home__down,.ivy-crew,.ivy-home__rail-slot")?absorb:rewind;
    motion(node,[{...rest,offset:0},...orbit]);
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
    const spiral=Array.from({length:61},(_,j)=>{
      const f=j/60;
      const turn=f*1.7+f*f*(10.7+i%4*.57);
      const r=1-f**3;
      const nx=cx+r*(dx*Math.cos(turn)-dy*w/h*Math.sin(turn));
      const ty=cy+r*(dx*h/w*Math.sin(turn)+dy*Math.cos(turn));
      const transform=new DOMMatrix().translate(nx,ty).rotate(turn*95)
        .scale(Math.max(.01,1-f**3)).translate(-x,-y).multiply(matrix);
      return {offset:(delay+1.96*f)/14,transform:transform.toString(),
        opacity:opacity*Math.min(1,(1-f)*6)};
    });
    absorb(p,[{...home,offset:0},...spiral]);
  });
  const gx=cx,gy=cy;
  const chase:Beat[]=[[8.42,w*.18,h*.78],[9.2,w*.4,h*.58],[10.34,w*.58,h*.60],[11.3,cx,cy]];
  const flight:Beat[]=[[0,ox,oy],[.67,cx,cy],[8.46,w*.81,h*.23],[9.2,w*.4,h*.58]];
  function position(t:number):Point{
    return at(t,t>=9.2?chase:flight);
  }
  const draw=(g:CanvasRenderingContext2D)=>{
    const t=Number(clock.currentTime??0)/1000;
    footage(t);
    g.clearRect(0,0,w,h);

    // Thin curved streaks follow the same accelerating orbit as the paper.
    const phase=Math.min(t,15.6-t);
    if(phase>.65&&phase<3.45){
      g.save();
      g.translate(cx,cy);
      g.scale(w/2,h/2);
      g.lineWidth=1.6/Math.max(w,h);
      for(let j=0;j<68;j++){
        const f=((phase-.65)*.85+j*.618)%1;
        const r=.98*(1-f*f);
        const angle=j*2.4+f*f*10;
        g.strokeStyle=j%4?"#eceaff":"#ffddac";
        g.globalAlpha=.48*Math.sin(f*Math.PI)*Math.min(1,(phase-.65)*3,(3.45-phase)*3);
        g.beginPath();
        for(let k=0;k<8;k++){
          const a=angle-k*.09*f;
          g.lineTo((r+k*.009)*Math.cos(a),(r+k*.009)*Math.sin(a));
        }
        g.stroke();
      }
      g.restore();
    }
    const [x,y]=position(t);
    const [mx,my]=at(t,chase);
    me.style.opacity=String(Math.max(0,Math.min(1,(t-8.42)*3,(11.4-t)*3)));
    me.style.transform="translate("+mx+"px,"+my+"px)";
    if(t>=11.3&&!sounded){sounded=true;if(audio)glass(audio);}
    g.save();
    g.fillStyle="#fffbd0";
    if(t<.74 || (t>8.46 && t<11.42)){
      for(let j=40;j>0;j--){
        const [u,v]=position(Math.max(t>8?8.46:0,t-j*.014));
        g.globalAlpha=(1-j/41)*.72;
        g.beginPath();g.arc(u,v+Math.sin(j*13)*j*.13,3.8-j*.08,0,Math.PI*2);g.fill();
      }
      g.globalAlpha=Math.min(1,Math.max(0,(11.42-t)*7));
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
    const f=(t-11.3)/1.05;
    if(f>0&&f<1){
      for(let i=0;i<42;i++){
        const r=(1-(1-f)**3)*(32+i%8*13);
        g.fillStyle=i%2?"#fff":"#d6fa19";g.globalAlpha=1-f;
        g.beginPath();g.arc(gx+r*Math.cos(i*2.4),gy+r*Math.sin(i*2.4),3*(1-f),0,Math.PI*2);g.fill();
      }
      g.globalAlpha=1;
    }
    if(t>=8.86 && t<11.12) markShown();
    if(t<15.6)frame=requestAnimationFrame(()=>draw(g));
  };
  draw(ctx);
  return stop;
}
