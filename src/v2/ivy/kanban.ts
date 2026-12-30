import "./kanban.css";

type Beat = [number, number, number, number?];

export function playKanban(hero: HTMLElement, en: boolean) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = hero.clientWidth < 680 && hero.clientHeight > hero.clientWidth;
  const width = mobile ? 360 : 900;
  const height = mobile ? 492 : 440;
  const scale = Math.min(hero.clientWidth*.96/width,hero.clientHeight*.72/height,1.4);
  const scene = document.createElement("div");
  scene.className = mobile ? "ivy-kanban compact" : "ivy-kanban";
  scene.setAttribute("aria-hidden","true");
  scene.style.cssText = "width:"+width+"px;height:"+height+"px;transform:translate(-50%,-50%) scale("+scale+")";
  hero.append(scene);
  hero.classList.add("playing-kanban");
  const animations: Animation[] = [];
  const lead=3;
  const seconds=14;
  const duration = reduced ? 3400 : seconds*1000;
  const cue=(s:number)=>(lead+s)/seconds;
  function animate(el: Element, frames: Keyframe[]) {
    const animation = el.animate(frames,{duration,fill:"both"});
    animations.push(animation);
    return animation;
  }
  let stopped=false;
  function stop(){
    if(stopped)return;
    stopped=true;
    animations.forEach(a=>a.cancel());
    scene.remove();
    hero.classList.remove("playing-kanban");
    window.removeEventListener("keydown",escape);
    window.removeEventListener("resize",resize);
  }
  function escape(e:KeyboardEvent){if(e.key==="Escape") stop();}
  const initialWidth = innerWidth;
  function resize(){if(innerWidth!==initialWidth) stop();}
  window.addEventListener("keydown",escape);
  window.addEventListener("resize",resize);
  const end = animate(scene,reduced ? [{opacity:1},{opacity:1}] :
    [{opacity:1},{offset:.965,opacity:1},{opacity:0}]);
  end.onfinish = ()=>{
    if(stopped)return;
    stop();
    if(!reduced)hero.dispatchEvent(new Event("ivy:reassemble"));
  };
  const x = mobile ? [61,180,299] : [157,450,743];
  const y = mobile ? 112 : 141;
  const bottom = mobile ? 246 : 317;
  const notes = [...hero.querySelectorAll<HTMLElement>(".ivy-home__paper")];
  const rects = notes.map(el=>el.getBoundingClientRect());
  const board = scene.getBoundingClientRect();
  function tool(labels:string[],fallback:number){
    const button=hero.querySelector<HTMLElement>(labels.map(name=>'.ivy-home__rail-slot button[aria-label="'+name+'"]').join(","));
    const bounds=button?.getBoundingClientRect();
    return {
      button,
      x:bounds?.width?(bounds.left+bounds.width/2-board.left)/scale:width*fallback,
      y:bounds?.height?(bounds.top+bounds.height/2-board.top)/scale:height
    };
  }
  const sticky=tool(["Post-it","Sticky note"],.45);
  const pen=tool(["Caneta","Pen"],.55);
  const fade=[{opacity:1},{opacity:0,offset:.06},{opacity:0}];
  for(const copy of hero.querySelectorAll<HTMLElement>(".ivy-home__sub,.ivy-home__down")){
    animate(copy,reduced?[{opacity:0},{opacity:0}]:fade);
  }
  notes.forEach((note,i)=>{
    const r=rects[i];
    const dx=board.left+sticky.x*scale-r.left-r.width/2;
    const dy=board.top+sticky.y*scale-r.top-r.height/2;
    const home={translate:"0px 0px",opacity:getComputedStyle(note).opacity};
    const away={translate:dx+"px "+dy+"px",opacity:0};
    const delay=(i%11)*.002;
    animate(note,reduced ? [{opacity:0},{opacity:0}] : [
      home,{...home,offset:delay},{...away,offset:.054+delay},away]);
  });
  function put(cls:string,label:string,beats:Beat[],color?:string){
    const el=document.createElement("div");
    el.className="ik-"+cls;
    el.textContent=label;
    if(color) el.style.setProperty("--ik",color);
    scene.append(el);
    if(cls==="chip")return el;
    const frames=beats.map(([s,a,b,r=0])=>({
      opacity:cls.startsWith("peer") && (a<0 || a>width || b>height) ? 0 : 1,
      offset:cue(s),transform:"translate("+a+"px,"+b+"px) rotate("+r+"deg)",
      easing:"cubic-bezier(.45,0,.24,1)"
    }));
    if(reduced) el.style.transform=frames[frames.length-1].transform;
    else {
      if(frames[0].offset>0) frames.unshift({...frames[0],offset:0});
      frames.push({...frames[frames.length-1],offset:1});
      animate(el,frames);
    }
    return el;
  }
  ["TO DO","DOING","DONE"].forEach((label,i)=>{
    const head=put("head",label,[[0,x[i],20]]);
    if(!reduced)animate(head,[{opacity:0},{opacity:0,offset:(1+i*.18)/seconds},
      {opacity:1,offset:(1.25+i*.18)/seconds},{opacity:1}]);
  });
  if(!reduced){
    const pencil=document.createElement("div");
    pencil.className="ik-pencil";
    const icon=pen.button?.querySelector("svg")?.cloneNode(true);
    if(icon)pencil.append(icon);
    else pencil.textContent="✎";
    scene.append(pencil);
    const path:Keyframe[]=[];
    const travel=(time:number,u:number,v:number,opacity=1)=>{
      path.push({offset:time/seconds,transform:"translate("+u+"px,"+v+"px)",opacity});
    };
    travel(0,pen.x,pen.y,0);
    travel(.54,pen.x,pen.y,0);
    travel(.69,pen.x,pen.y,1);
    function stroke(start:number,finish:number,u:number,v:number,dx:number,dy:number){
      const line=document.createElement("div");
      line.className="ik-stroke";
      line.style.left=u+"px";
      line.style.top=v+"px";
      line.style.width=(dx||2)+"px";
      line.style.height=(dy||2)+"px";
      scene.append(line);
      const empty=dx?"scaleX(0)":"scaleY(0)";
      animate(line,[{transform:empty},{offset:start/seconds,transform:empty},
        {offset:finish/seconds,transform:"scale(1)"},{transform:"scale(1)"}]);
      if(dx===0)animate(line,[{opacity:1},{offset:cue(7.85),opacity:1},{offset:cue(8.15),opacity:0},{opacity:0}]);
      travel(start,u,v);
      travel(finish,u+dx,v+dy);
    }
    const edge=mobile?6:20;
    stroke(1,1.58,edge,49,width-edge*2,0);
    stroke(1.82,2.14,(x[1]+x[2])/2,49,0,height-65);
    stroke(2.44,2.78,(x[0]+x[1])/2,49,0,height-65);
    travel(3.08,pen.x,pen.y);
    travel(3.18,pen.x,pen.y,0);
    travel(seconds,pen.x,pen.y,0);
    animate(pencil,path);
  }
  const [a,b,c]=x;
  const finalY=mobile?360:bottom;
  put("note",en?"Find a designer":"Encontrar uma designer",
    [[0,c,y,-3],[7.38,c,y,-3],[7.94,c-(mobile?0:74),y,-4]]);
  put("note",en?"Explore the portfolio":"Conhecer o portfólio",
    [[0,b,y,2],[2,b,y,2],[2.5,(b+c)/2,y-15,9],[3,c,bottom,3],
    [7.38,c,bottom,3],[7.94,c+(mobile?0:76),mobile?235:y,3]]);
  const tug:Beat[]=[[4.6,b,y,-4],[5.53,b,y,-4],[6,b+(c-b)*.58,y+70,7],
    [6.4,b-10,y,-8],[6.76,b+(c-b)*.48,y+47,5],[7,b+14,y+10,-5],
    [7.23,b+42,y+32,7],[7.43,b+19,y+18,-8]];
  put("note",en?"Hire Ivy":"Contratar a Ivy",
    [[0,a,y,-3],[3.75,a,y,-3],[4.16,(a+b)/2,y-16,8],...tug,
    [7.88,c+(mobile?6:30),finalY-15,13],[8.14,c,finalY,-3]],"var(--ivy-lime)");
  if(!reduced){
    const names=["hiring manager","recruiter",en?"me":"euzinho"];
    const colors=["var(--ivy-lav)","#fff","var(--ivy-lime)"];
    scene.querySelectorAll<HTMLElement>(".ik-note").forEach((card,i)=>{
      const dest=x[2-i];
      const start=3.12+i*.36,finish=start+.66;
      const dx=sticky.x-dest,dy=sticky.y-y;
      const pickup={translate:dx+"px "+dy+"px",scale:".08",opacity:0};
      const place={translate:"0px 0px",scale:"1",opacity:1};
      const ease="cubic-bezier(.36,.03,.19,1)";
      animate(card,[pickup,{...pickup,offset:start/seconds,easing:ease},
        {...place,offset:finish/seconds},place]);
      const peer=document.createElement("div");
      peer.className="ik-peer"+(i===0?" left":"");
      peer.textContent=names[i];
      peer.style.setProperty("--ik",colors[i]);
      scene.append(peer);
      const from={transform:"translate("+sticky.x+"px,"+sticky.y+"px)"};
      const to={transform:"translate("+(dest+(i===0?32:-32))+"px,"+(y+28)+"px)"};
      animate(peer,[{...from,opacity:0},{...from,opacity:0,offset:(start-.15)/seconds},
        {...from,opacity:1,offset:start/seconds,easing:ease},
        {...to,opacity:1,offset:finish/seconds},
        {...to,opacity:0,offset:(finish+.24)/seconds},{...to,opacity:0}]);
    });
  }
  const msg=put("line",en?"There. Checked that off your list!":"Pronto. Resolvi essa pendência pra você.",
    [[8.1,mobile?117:315,mobile?262:214,0],[8.55,mobile?117:315,mobile?248:193,0]]);
  if(!reduced){
    animate(msg,[{opacity:0},{offset:cue(8.15),opacity:0},{offset:cue(8.55),opacity:1},{opacity:1}]);
    const follow=(side:number):Beat[]=>tug.slice(1).map(([time,u,v])=>[time,u+side*(mobile?37:61),v-side*34]);
    const right=width+190;
    put("peer left","recruiter",[[1.42,right,95],[2,b+39,y+5],[2.5,(b+c)/2+39,y-10],
      [3,c+39,bottom+5],[4.95,c+38,bottom+5],...follow(1),[7.85,c+36,54],[8.48,right,44]],"#fff");
    put("peer","hiring manager",[[2.91,-190,300],[3.75,a-31,y+20],[4.16,(a+b)/2-31,y+4],
      [4.6,b-31,y+20],[5.2,a-49,bottom+69],[7.44,a-49,bottom+69],[7.9,a-29,bottom],[8.27,-190,300]],"var(--ivy-lav)");
    // Hand off to the actor, then release the live cursor as the scene clears.
    const liveCursor = document.querySelector("#ivy-cursor-host .v2-board-presence__self");
    if (liveCursor) animate(liveCursor, [
      {offset:.19,opacity:1}, {offset:.20,opacity:0},
      {offset:.98,opacity:0}, {offset:1,opacity:1}
    ]);
    put("peer",en?"me":"euzinho",[[4.68,b,height+100],[5.2,b-42,y+90],...follow(-1),
      [7.86,c-65,finalY+40],[8.55,mobile?85:390,mobile?345:307]],"var(--ivy-lime)");
    for(let i=0;i<55;i++){
      const vx=(Math.random()-.78)*width,vy=160+Math.random()*245;
      const chip=put("chip","",[[0,c,finalY]],["white","var(--ivy-lime)","var(--ivy-lav)"][i%3]);
      chip.style.opacity="0";
      animate(chip,Array.from({length:15},(_,j)=>{
        const f=j/14;
        return {offset:cue(7.9+i*.003+2.35*f),opacity:j===0?0:Math.min(1,4-4*f),
          transform:"translate("+(c+vx*f)+"px,"+(finalY-vy*3*f+1100*f*f)+"px) rotate("+f*900+"deg)"};
      }));
    }
  }
  return stop;
}
