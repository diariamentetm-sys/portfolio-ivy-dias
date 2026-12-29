import "./BoardCrew.css";

const people = [
  ["Vinicius", "var(--ivy-lime)"],
  ["Julliane", "var(--ivy-lav)"],
  ["Thiago", "#fff"],
];

export function BoardCrew() {
  return (
    <div className="ivy-crew" aria-hidden="true">
      <div className="ivy-pad"><i /></div>
      {people.map(([name, color]) => (
        <div className="ivy-peer" key={name}>
          <div className="ivy-roam">
            <svg width="22" height="25" viewBox="0 0 22 25" fill={color}>
              <path d="M1 1L20 14L11 15.5L6 23Z" stroke="#101010" strokeWidth="1.4" strokeLinejoin="round"/>
            </svg>
            <span style={{background:color}}>{name}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

type Point = { x:number; y:number; w:number; h:number; green?:boolean };
const move = (x:number,y:number) => `translate3d(${x}px,${y}px,0)`;
export const introMs = 2620;

export function positionCrew(layer: HTMLElement, project: boolean, dot?: Point) {
  const crew = layer.parentElement!.querySelector<HTMLElement>(".ivy-crew")!;
  const w = layer.clientWidth, h = layer.clientHeight;
  const compact = w < 740;
  const home = [[.105,.19],[.59,.16],[.82,compact ? .565 : .60]];
  const gap = compact ? 30 : 42;
  crew.toggleAttribute("data-project", project);
  crew.querySelectorAll<HTMLElement>(".ivy-peer").forEach((el,i) => {
    let x = w*home[i][0], y = h*home[i][1];
    if(project && dot){
      x = dot.x + dot.w + (i===1 ? 24 : 2);
      y = dot.y + dot.h/2 + (i-1)*gap;
      if(compact){
        x = dot.x + dot.w/2 + (i===1 ? 4 : -14);
        y = dot.y + dot.h/2 + (i-1)*gap;
      }
    }
    el.style.transform = move(Math.max(12,Math.min(w-(compact?29:98),x)),Math.max(58,Math.min(h-65,y)));
  });
}

export function assemble(layer:HTMLElement, notes:HTMLElement[]) {
  const board = layer.parentElement!;
  const crew = board.querySelector<HTMLElement>(".ivy-crew")!;
  const pad = crew.querySelector<HTMLElement>(".ivy-pad")!;
  const peers = Array.from(crew.querySelectorAll<HTMLElement>(".ivy-peer"));
  const animations:Animation[]=[];
  const w=layer.clientWidth,h=layer.clientHeight;
  const cx=w/2,cy=h/2;
  const side=Math.min(134,w*.22,h*.18);
  const fly = (el:HTMLElement,frames:Keyframe[],delay=0,duration=introMs) => {
    animations.push(el.animate(frames,{duration,delay,fill:"backwards",easing:"linear"}));
  };
  const boxes=notes.map(note=>{
    const el=note.parentElement!;
    const p=new DOMMatrix(el.style.transform);
    return {el,x:p.e+p.a*50,y:p.f+p.d*50};
  }).sort((a,b)=>a.x-b.x);
  fly(pad,[
    {opacity:0,transform:"scale(.74) rotate(-8deg)"},
    {opacity:1,transform:"scale(1) rotate(-4deg)",offset:.09},
    {opacity:1,transform:"scale(.97) rotate(-4deg)",offset:.63},
    {opacity:0,transform:"scale(.28) rotate(7deg)"}
  ],0,1940);
  const easing="cubic-bezier(.36,.03,.19,1)";
  peers.forEach((peer,i)=>{
    const group=boxes.slice(Math.round(i*boxes.length/3),Math.round((i+1)*boxes.length/3));
    const x=cx+(i-1)*side*.41, y=cy+(i===1?-.36:.24)*side;
    const start=move(x,y);
    const frames:Keyframe[]=[
      {transform:move(x+(i-1)*110,y+(i===1?-96:96)),opacity:0,offset:0},
      {transform:start,opacity:1,offset:.17,easing},
    ];
    for(let n=0;n<3;n++){
      const batch=group.filter((_,j)=>j%3===n);
      const lead=batch[0];
      if(!lead)continue;
      const at=460+n*550+i*42;
      frames.push({transform:start,offset:at/introMs,easing},
        {transform:move(lead.x,lead.y),offset:(at+372)/introMs,easing});
      batch.forEach(({el},j)=>{
        const k=side*.006;
        fly(el,[
          {opacity:0,transform:move(x-k*50,y-k*50)+" scale("+k+") rotate(-7deg)",easing},
          {opacity:1,transform:el.style.transform}
        ],at+j*28,372);
      });
    }
    frames.push({transform:peer.style.transform,opacity:1,offset:1});
    fly(peer,frames);
  });
  board.querySelectorAll<HTMLElement>(".ivy-home__sub,.ivy-home__rail-slot,.ivy-home__down").forEach(el=>{
    fly(el,[{opacity:0},{opacity:1}],1830,570);
  });
  return animations;
}
