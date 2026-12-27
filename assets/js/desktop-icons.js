/* Desktop shortcut selection, pointer dragging, keyboard access and position persistence. */
(function(root){
 "use strict";
 function setup({desktop,nav,geometry:G,open}){
  const key="nh-icon-positions-v4",items=Array.from(nav.querySelectorAll(":scope > a, :scope > button"));
  let positions=Object.create(null),selected=null,lastTap=null;
  try{const data=JSON.parse(localStorage.getItem(key)||"{}");if(data&&typeof data==="object")for(const item of items){const point=data[item.dataset.section];if(point&&Number.isFinite(point.x)&&Number.isFinite(point.y))positions[item.dataset.section]={x:point.x,y:point.y};}}catch{}
  const area=()=>({width:desktop.clientWidth,height:desktop.clientHeight});
  const size=item=>({width:item.offsetWidth,height:item.offsetHeight});
  const place=(item,p)=>{item.style.left=p.x+"px";item.style.top=p.y+"px";};
  const point=item=>({x:item.offsetLeft,y:item.offsetTop});
  function layout(){const v=area(),used=[];const occupy=(item,p)=>{place(item,p);used.push({...p,...size(item)});};const fits=(p,sz)=>used.every(r=>p.x+sz.width<=r.x||r.x+r.width<=p.x||p.y+sz.height<=r.y||r.y+r.height<=p.y);
   for(const item of items){const p=positions[item.dataset.section];if(p)occupy(item,G.iconBounds(v,p,size(item)));}
   items.forEach((item,i)=>{if(positions[item.dataset.section])return;const sz=size(item),preferred=G.iconInitial(v,i,sz);let selected=preferred;if(!fits(preferred,sz)){for(let j=0;j<items.length+50;j++){const candidate=G.iconInitial(v,j,sz);if(fits(candidate,sz)){selected=candidate;break;}}}occupy(item,selected);});}
  function save(){try{localStorage.setItem(key,JSON.stringify(positions));}catch{}}
  function select(item){selected=item;for(const icon of items)icon.classList.toggle("is-selected",icon===item);}
  function launch(item){select(item);open(item);}
  function reset(){positions=Object.create(null);lastTap=null;select(null);save();layout();}
  function sortByName(){const sorted=[...items].sort((a,b)=>a.textContent.trim().localeCompare(b.textContent.trim()));sorted.forEach((item,i)=>{positions[item.dataset.section]=G.iconInitial(area(),i,size(item));});save();layout();}
  function align(){const used=new Set();const v=area(),sz=size(items[0]),rows=Math.max(1,Math.floor((v.height-22)/(sz.height+2))),cols=Math.max(1,Math.floor((v.width-18)/(sz.width+6))),grid=Array.from({length:Math.max(items.length,rows*cols)},(_,i)=>G.iconInitial(v,i,sz));for(const item of items){const p=point(item);let available=grid.filter(g=>!used.has(g.x+","+g.y));if(!available.length)available=grid;available.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));const chosen=available[0];used.add(chosen.x+","+chosen.y);positions[item.dataset.section]=chosen;}save();layout();}
  nav.classList.add("movable-icons");
  items.forEach(item=>{
   item.querySelectorAll("img").forEach(img=>img.draggable=false);
   item.addEventListener("dragstart",e=>e.preventDefault());
   let drag=null,lastDrag=-Infinity,pointerType="mouse";
   item.addEventListener("pointerdown",e=>{
    if(e.button!==0||!e.isPrimary)return;
    pointerType=e.pointerType;select(item);drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:point(item),moved:false};
    item.setPointerCapture(e.pointerId);
   });
   item.addEventListener("pointermove",e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<5)return;
    drag.moved=true;e.preventDefault();item.classList.add("is-moving");
    place(item,G.iconBounds(area(),{x:drag.start.x+dx,y:drag.start.y+dy},size(item)));
   });
   function finish(e){if(!drag||drag.id!==e.pointerId)return;if(drag.moved){lastDrag=performance.now();lastTap=null;positions[item.dataset.section]=point(item);save();}drag=null;item.classList.remove("is-moving");}
   item.addEventListener("pointerup",finish);item.addEventListener("pointercancel",finish);item.addEventListener("lostpointercapture",finish);
   item.addEventListener("click",e=>{
    // Menubar/Start links remain single-click. Only desktop shortcuts use double-click.
    e.preventDefault();e.stopPropagation();
    if(performance.now()-lastDrag<350)return;
    if(e.detail===0){launch(item);return;}
    select(item);
    if(pointerType==="touch"||pointerType==="pen"){
     const now=performance.now();if(lastTap?.item===item&&now-lastTap.time<500){lastTap=null;launch(item);}else lastTap={item,time:now};
    }
   });
   item.addEventListener("dblclick",e=>{e.preventDefault();e.stopPropagation();if(pointerType==="mouse"&&performance.now()-lastDrag>=350)launch(item);});
   item.addEventListener("keydown",e=>{
    if(e.key==="Enter"||e.key===" "){e.preventDefault();launch(item);}
    // Alt+arrows move an icon without a pointing device.
    const deltas={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]};
    if(e.altKey&&deltas[e.key]){e.preventDefault();const [dx,dy]=deltas[e.key],p=point(item),next=G.iconBounds(area(),{x:p.x+dx,y:p.y+dy},size(item));place(item,next);positions[item.dataset.section]=next;save();select(item);}
   });
  });
  desktop.addEventListener("pointerdown",e=>{if(!e.target.closest(".desktop-icons > a,.desktop-icons > button"))select(null);});
  root.addEventListener("resize",layout);layout();
  return{reset,sortByName,align,refresh:layout,select,launch};
 }
 root.NHDesktopIcons={setup};
})(window);
