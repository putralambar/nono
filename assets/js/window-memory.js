/* Remember just the last active still-open window per browser and site base URL. */
(function(root){
 "use strict";
 function parse(raw,{origin,base,sections}){
  try{
   const value=JSON.parse(raw);if(!value||value.version!==1)return null;
   const result={version:1,maximized:value.maximized===true};
   if(value.kind==="search"){
    result.kind="search";result.query=typeof value.query==="string"?value.query.slice(0,500):"";
   }else if(value.kind==="page"&&typeof value.route==="string"){
    const url=new URL(value.route,origin);if(url.origin!==origin||url.username||url.password||!url.pathname.startsWith(base))return null;
    const page=url.pathname.replace(/index\.html$/,"").replace(/\/?$/,"/");
    if(page!==base&&!sections.some(prefix=>prefix!==base&&page.startsWith(prefix)))return null;
    if(/\.[a-z0-9]+$/i.test(url.pathname)&&!url.pathname.endsWith(".html"))return null;
    result.kind="page";result.route=url.pathname+url.search+url.hash;
   }else return null;
   const r=value.rect;if(r&&[r.x,r.y,r.width,r.height].every(Number.isFinite)&&r.width>0&&r.height>0)result.rect={x:r.x,y:r.y,width:r.width,height:r.height};
   return result;
  }catch{return null;}
 }
 function snapshot(w,query=""){
  if(!w)return null;const data={version:1,rect:{...w.rect},maximized:w.maximized===true};
  if(w.key==="@search")return {...data,kind:"search",query};
  if(!w.route)return null;
  return {...data,kind:"page",route:w.route.pathname+w.route.search+w.route.hash};
 }
 function latest(active,records){if(active&&records.get(active.key)===active)return active;return [...records.values()].sort((a,b)=>b.z-a.z)[0]||null;}
 root.NHWindowMemory={parse,snapshot,latest};
 if(typeof module!=="undefined")module.exports=root.NHWindowMemory;
})(typeof window!=="undefined"?window:globalThis);
