/* Original plain-text prompt collection with safe copy and search. */
(function(root){
 "use strict";
 const normalize=value=>String(value??'').normalize('NFKC').toLocaleLowerCase().trim();
 function matches(record,query,category=''){
  const words=normalize(query).split(/\s+/).filter(Boolean);
  const haystack=normalize([record.title,record.category,record.description,record.tags,record.text].join(' '));
  return (!category||record.category===category)&&words.every(word=>haystack.includes(word));
 }
 function mount(w,options={}){
  const catalog=w.querySelector('[data-ui="prompt-catalog"]'), detail=w.querySelector('[data-prompt-detail]');
  if(!catalog&&!detail)return;
  const scopes=catalog?Array.from(catalog.querySelectorAll('.prompt-record')):[detail];
  for(const scope of scopes){
   const area=scope.querySelector('[data-prompt-text]'),copy=scope.querySelector('[data-prompt-copy]'),download=scope.querySelector('[data-prompt-download]'),status=scope.querySelector('[data-prompt-status]');
   if(!area)continue;
   function select(){area.hidden=false;area.focus({preventScroll:true});area.select();}
   async function copyText(){
    try{if(!root.navigator?.clipboard?.writeText)throw Error('Clipboard unavailable');await root.navigator.clipboard.writeText(area.value);status.textContent='Copied!';}
    catch{const wasHidden=area.hidden;select();let ok=false;try{ok=document.execCommand('copy');}catch{}if(ok){if(wasHidden)area.hidden=true;copy.focus({preventScroll:true});status.textContent='Copied!';}else status.textContent='Press Ctrl/Cmd+C';}
   }
   copy?.addEventListener('click',copyText);
   download?.addEventListener('click',()=>{const blob=new Blob([area.value],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');const title=w.querySelector('h1')?.textContent||'Prompt';a.href=url;a.download=title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')+'.txt';a.setAttribute('download',a.download);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);});
  }
  if(!catalog)return;
  const search=w.querySelector('[data-ui="prompt-search"]'),cat=w.querySelector('[data-ui="prompt-category"]'),reset=w.querySelector('[data-ui="prompt-reset"]'),status=w.querySelector('[data-ui="prompt-status"]');
  const records=scopes.map(el=>({el,title:el.querySelector('h2')?.textContent||'',category:el.dataset.promptCategory,description:el.querySelector('.prompt-record-content > p')?.textContent||'',tags:el.querySelector('.prompt-tags')?.textContent||'',text:el.querySelector('[data-prompt-text]')?.value||''}));
  for(const category of [...new Set(records.map(r=>r.category).filter(Boolean))].sort()){const opt=document.createElement('option');opt.value=category;opt.textContent=category;cat.append(opt);}
  function render(){let found=0;for(const record of records){const show=matches(record,search.value,cat.value);record.el.hidden=!show;if(show)found++;}status.textContent=found+' dari '+records.length+' prompts';options.onCount?.(found);}
  search.addEventListener('input',render);cat.addEventListener('change',render);reset.addEventListener('click',()=>{search.value='';cat.value='';render();search.focus();});render();
  return {applyQuery(value){search.value=value;cat.value='';render();}};
 }
 const api={matches,mount};root.NonoPrompts=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
