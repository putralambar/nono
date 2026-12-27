/* Pure geometry functions shared by the desktop manager and unit tests. */
(function(root){
 "use strict";
 const clamp=(v,min,max)=>Math.min(Math.max(v,min),Math.max(min,max));
 function bounds(view,rect,min={width:340,height:260}){
  const width=clamp(rect.width,Math.min(min.width,view.width),view.width);
  const height=clamp(rect.height,Math.min(min.height,view.height),view.height);
  return {x:clamp(rect.x,0,view.width-width),y:clamp(rect.y,0,view.height-height),width,height};
 }
 function move(view,rect,dx,dy){return bounds(view,{...rect,x:rect.x+dx,y:rect.y+dy});}
 function resize(view,rect,dx,dy){
  const w=clamp(rect.width+dx,Math.min(340,view.width-rect.x),view.width-rect.x);
  const h=clamp(rect.height+dy,Math.min(260,view.height-rect.y),view.height-rect.y);
  return bounds(view,{...rect,width:w,height:h});
 }
 function initial(view,section,index=0){
  const mobile=view.width<720;
  const defaults={home:[1000,720],about:[770,660],research:[850,640],publications:[900,680],books:[840,680],prompts:[760,740],settings:[610,800],games:[640,700],help:[680,620],articles:[780,590],projects:[850,650],teaching:[790,630],contact:[640,510],search:[610,520]};
  const [w,h]=defaults[section]||[780,620];
  if(mobile)return bounds(view,{x:8,y:12,width:view.width-16,height:view.height-24});
  const cascade=index%6, x=section==="home"?164:200+cascade*30,y=section==="home"?37:64+cascade*27;
  return bounds(view,{x,y,width:Math.min(w,view.width-150),height:Math.min(h,view.height-46)});
 }
 function iconBounds(view,point,size={width:86,height:74}){
  return {x:clamp(Number.isFinite(point.x)?point.x:0,0,view.width-size.width),y:clamp(Number.isFinite(point.y)?point.y:0,0,view.height-size.height)};
 }
 function iconInitial(view,index,size={width:86,height:74}){
  const pad=12,dx=size.width+6,dy=size.height+2;
  const rows=Math.max(1,Math.floor((view.height-2*pad+2)/dy));
  const cols=Math.max(1,Math.floor((view.width-2*pad+6)/dx));
  const compact=view.width<720;
  return iconBounds(view,{x:pad+(compact?index%cols:Math.floor(index/rows))*dx,y:pad+(compact?Math.floor(index/cols):index%rows)*dy},size);
 }
 function tile(view,count){
  if(!count)return [];
  const cols=Math.min(count,Math.max(1,Math.min(Math.ceil(Math.sqrt(count*view.width/Math.max(1,view.height))),Math.floor(view.width/340))));
  const rows=Math.ceil(count/cols),w=Math.floor(view.width/cols),h=Math.floor(view.height/rows);
  return Array.from({length:count},(_,i)=>bounds(view,{x:(i%cols)*w,y:Math.floor(i/cols)*h,width:w,height:h}));
 }
 root.NHGeometry={bounds,move,resize,initial,iconBounds,iconInitial,tile};
 if(typeof module!=="undefined")module.exports=root.NHGeometry;
})(typeof window!=="undefined"?window:globalThis);
