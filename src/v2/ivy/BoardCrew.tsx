import "./BoardCrew.css";

const colors = ["var(--ivy-lime)", "var(--ivy-lav)", "#fff"];
function roles(slug:string, en:boolean) {
  const facilitation = en ? "Facilitation" : "Facilitação";
  const projects:Record<string,string[]> = {
    claro: ["Service Design",facilitation,en ? "Requirements" : "Requisitos"],
    "gerenciador-de-riscos-com-ai": ["CX Lead","Service Design","UX Research"],
    eskgo: ["Product Builder",en ? "Creative Direction" : "Direção criativa",en ? "AI Development" : "Dev com IA"],
    etitulo: ["CX Lead","UX Research",en ? "Accessibility" : "Acessibilidade"],
    gopan: ["Product Design","UX/UI","Service Design"],
    cashlog: ["UX Research","UX Design","UI Design"],
    bbnk: ["UX Design","UI Design",en ? "Innovation" : "Inovação"],
    trusthub: ["UX Design","UI Design",en ? "Information Architecture" : "Arquitetura da informação"],
    "policia-federal": ["Service Design",facilitation,en ? "Workshop Design" : "Roteirização"],
    unilever: ["Service Design","Discovery",facilitation],
  };
  return projects[slug] ?? ["Product Designer","CX","UX/UI"];
}

export function BoardCrew({slug,en,internal}:{slug:string;en:boolean;internal?:boolean}) {
  return (
    <div className="ivy-crew" data-project={internal || undefined} aria-hidden="true">
      {roles(slug,en).map((name,i) => (
        <div className="ivy-peer" key={colors[i]}>
          <div className="ivy-roam">
            <svg width="22" height="25" viewBox="0 0 22 25" fill={colors[i]}>
              <path d="M1 1L20 14L11 15.5L6 23Z" stroke="#101010" strokeWidth="1.4" strokeLinejoin="round"/>
            </svg>
            <span style={{background:colors[i]}}>{name}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

type Point = { x:number; y:number; w:number; h:number; green?:boolean };
const move = (x:number,y:number) => `translate3d(${x}px,${y}px,0)`;
const pace = 1.4;
const sequence = 3650;
export const introMs = sequence * pace;

export function positionCrew(layer: HTMLElement, project: boolean, dot?: Point) {
  const crew = layer.parentElement!.querySelector<HTMLElement>(".ivy-crew")!;
  const w = layer.clientWidth, h = layer.clientHeight;
  const compact = w < 740;
  const home = [[.105,.19],[.59,.16],[.82,compact ? .565 : .60]];
  const gap = compact ? 25 : 30;
  crew.toggleAttribute("data-project", project);
  const widest = Math.max(...Array.from(crew.querySelectorAll("span"), label=>label.offsetWidth));
  crew.querySelectorAll<HTMLElement>(".ivy-peer").forEach((el,i) => {
    let x = w*home[i][0], y = h*home[i][1];
    el.removeAttribute("data-flip");
    if(project && dot){
      x = dot.x + dot.w + (i===1 ? 24 : 2);
      y = dot.y + dot.h/2 + (i-1)*gap;
      const width = el.querySelector("span")!.offsetWidth;
      if(compact || dot.x+dot.w+widest+52>w){
        el.setAttribute("data-flip","");
        x = Math.max(width+40, dot.x + dot.w*.5 + (compact ? 0 : Math.min(58, w*.045)) + (i===1 ? 8 : -8));
        y = dot.y + dot.h + 4 + i*gap + (compact ? Math.min(dot.h*2,24) : 0);
      }
    }
    el.style.transform = move(Math.max(12,Math.min(w-(el.hasAttribute("data-flip")?27:74),x)),Math.max(58,Math.min(h-65,y)));
  });
}

export function assemble(layer:HTMLElement, notes:HTMLElement[], slideRail=true) {
  const board = layer.parentElement!;
  const crew = board.querySelector<HTMLElement>(".ivy-crew")!;
  const peers=Array.from(crew.querySelectorAll<HTMLElement>(".ivy-peer"));
  const animations:Animation[]=[];
  const fly=(el:HTMLElement,frames:Keyframe[],delay=0,duration=sequence)=>{
    animations.push(el.animate(frames,{duration:duration*pace,delay:delay*pace,fill:"backwards",easing:"linear"}));
  };
  const rail=board.querySelector<HTMLElement>(".ivy-home__rail-slot");
  const easing="cubic-bezier(.36,.03,.19,1)";
  const boxes=notes.map(note=>{
    const el=note.parentElement!;
    const p=new DOMMatrix(el.style.transform);
    return {el,x:p.e+p.a*50,y:p.f+p.d*50,green:note.hasAttribute("data-green")};
  }).sort((a,b)=>a.x-b.x);
  const papers=boxes.filter(p=>!p.green);
  const dot=boxes.find(p=>p.green);
  const rect=board.getBoundingClientRect();
  const button=rail?.querySelector<HTMLElement>('button[aria-label="Sticky note"],button[aria-label="Post-it"]');
  const bounds=button?.getBoundingClientRect();
  const x=bounds?.width ? bounds.left+bounds.width/2-rect.left : rect.width*.46;
  const y=bounds?.height ? bounds.top+bounds.height/2-rect.top : rect.height*.92;
  const pickup=move(x,y);
  if(rail && slideRail) fly(rail,[
    {opacity:0,translate:"0 145%",easing:"cubic-bezier(.2,.8,.2,1.08)"},
    {opacity:1,translate:"0 0"}
  ],220,510);
  if(button)fly(button,[{scale:"1"},{scale:"0.87"},{scale:"1"}],2830,240);
  function carry(el:HTMLElement,at:number,duration:number){
    fly(el,[
      {opacity:0,transform:move(x-8,y-8)+" scale(.16) rotate(-8deg)",easing},
      {opacity:1,transform:el.style.transform}
    ],at,duration);
  }
  peers.forEach((peer,i)=>{
    const group=papers.slice(Math.round(i*papers.length/3),Math.round((i+1)*papers.length/3));
    const frames:Keyframe[]=[
      {transform:move(x+(i-1)*90,y-115),opacity:0,offset:0},
      {transform:move(x+(i-1)*90,y-115),opacity:0,offset:(640+i*65)/sequence},
      {transform:move(x+(i-1)*80,y-90),opacity:1,offset:(850+i*65)/sequence,easing},
    ];
    for(let n=0;n<3;n++){
      const batch=group.filter((_,j)=>j%3===n);
      const lead=batch[0];
      if(!lead)continue;
      const at=1040+n*580+i*110;
      frames.push({transform:pickup,offset:at/sequence,easing},
        {transform:move(lead.x,lead.y),offset:(at+340)/sequence,easing});
      batch.forEach(({el},j)=>carry(el,at+j*26,340));
    }
    if(i===0 && dot){
      frames.push({transform:pickup,offset:2950/sequence,easing},
        {transform:move(dot.x,dot.y),offset:3380/sequence,easing});
      carry(dot.el,2950,430);
    }
    frames.push({transform:peer.style.transform,opacity:1,offset:1});
    fly(peer,frames);
  });
  board.querySelectorAll<HTMLElement>(".ivy-home__sub,.ivy-home__down").forEach(el=>{
    fly(el,[{opacity:0},{opacity:1}],3280,370);
  });
  return animations;
}
