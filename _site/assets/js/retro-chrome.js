/* Original retro shell: context menus for shortcuts, desktop, taskbar and windows; local calendar. */
(function(root){
 "use strict";
 function setup(o){
  const $=s=>document.querySelector(s),menu=$("#context-menu"),calendar=$("#calendar-panel"),tray=$("#tray-clock");
  const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!=null)el.textContent=txt;return el;};
  function closeMenu(){menu.hidden=true;menu.replaceChildren();}
  function closeCalendar(){calendar.hidden=true;tray.setAttribute("aria-expanded","false");}
  const startGroups=Array.from(document.querySelectorAll("#start-menu [data-start-submenu]"));
  function closeSubmenus(except=null){for(const b of startGroups){if(b===except)continue;b.setAttribute("aria-expanded","false");const panel=b.parentElement.querySelector("[data-start-panel]");panel.hidden=true;}}
  function openSubmenu(b,focus=false){closeSubmenus(b);const panel=b.parentElement.querySelector("[data-start-panel]");panel.hidden=false;b.setAttribute("aria-expanded","true");if(window.innerWidth>540){const rect=b.getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight,limit=o.taskbar.getBoundingClientRect().top;panel.style.left=Math.max(4,Math.min(rect.right-2,window.innerWidth-w-4))+"px";panel.style.top=Math.max(4,Math.min(rect.top,limit-h-3))+"px";}else{panel.style.left="";panel.style.top="";}if(focus)panel.querySelector("a,button")?.focus();}
  for(const b of startGroups){b.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&window.innerWidth>540)openSubmenu(b);});b.addEventListener("click",e=>{e.stopPropagation();openSubmenu(b);});b.addEventListener("keydown",e=>{const index=startGroups.indexOf(b);if(e.key==="ArrowRight"||e.key==="Enter"||e.key===" "){e.preventDefault();openSubmenu(b,true);}else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const next=startGroups[(index+(e.key==="ArrowDown"?1:startGroups.length-1))%startGroups.length];next.focus();openSubmenu(next);}});const panel=b.parentElement.querySelector("[data-start-panel]");panel.addEventListener("keydown",e=>{const items=Array.from(panel.querySelectorAll("a,button"));const i=items.indexOf(document.activeElement);if(e.key==="ArrowLeft"){e.preventDefault();closeSubmenus();b.focus();}else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();items[(i+(e.key==="ArrowDown"?1:items.length-1))%items.length]?.focus();}});}
  root.addEventListener("resize",()=>closeSubmenus());
  function closeAll(){closeMenu();closeCalendar();closeSubmenus();}
  // Menu item actions are real commands; disabled window commands are not offered as active controls.
  function show(x,y,items){o.closeMenus();for(const row of items){if(row===null){menu.append(make("div","context-separator"));continue;}const b=make("button","context-command");b.type="button";b.setAttribute("role","menuitem");b.disabled=!!row.disabled;b.append(make("span","context-check",row.marker||""),make("span","context-label",row.label));if(row.key){const k=make("span","context-key",row.key);k.setAttribute("aria-hidden","true");b.append(k);}if(row.primary)b.classList.add("context-primary");b.addEventListener("click",e=>{e.stopPropagation();closeMenu();row.run();});menu.append(b);}menu.style.left="0px";menu.style.top="0px";menu.hidden=false;const width=menu.offsetWidth,height=menu.offsetHeight;menu.style.left=Math.max(3,Math.min(x,window.innerWidth-width-3))+"px";menu.style.top=Math.max(3,Math.min(y,window.innerHeight-height-3))+"px";}
  const cmd=(label,run,extras={})=>({label,run,...extras});
  const iconCommands=()=>[cmd("Sort icons by name",o.iconManager.sortByName),cmd("Align icons to grid",o.iconManager.align),cmd("Restore default order",o.iconManager.reset)];
  const desktopCommands=()=>[...iconCommands(),null,cmd("Refresh desktop",()=>{o.iconManager.refresh();o.clock();}),null,cmd("Search archive",o.openSearch),cmd("Desktop settings",o.openSettings)];
  const taskCommands=()=>[cmd("Cascade windows",o.cascade),cmd("Tile windows",o.tileWindows),cmd("Show / restore desktop",o.showDesktop),null,cmd("Desktop settings",o.openSettings)];
  function windowCommands(w){return [cmd("Restore",()=>o.restore(w),{disabled:!w.maximized&&!w.minimized}),cmd("Minimize",()=>o.minimize(w),{disabled:w.minimized}),cmd("Maximize",()=>o.maximize(w),{disabled:w.maximized&&!w.minimized}),null,cmd("Close",()=>o.closeWindow(w),{primary:true})];}
  document.addEventListener("contextmenu",e=>{
   const icon=e.target.closest(".desktop-icons > a,.desktop-icons > button"),task=e.target.closest(".task-entry"),bar=e.target.closest(".titlebar");
   if(icon){e.preventDefault();o.iconManager.select(icon);show(e.clientX,e.clientY,[cmd("Open",()=>o.iconManager.launch(icon),{primary:true,key:"Enter"}),null,...iconCommands(),null,cmd("Desktop settings",o.openSettings)]);}
   else if(task){const w=o.taskFor(task);if(w){e.preventDefault();show(e.clientX,e.clientY,windowCommands(w));}}
   else if(bar){const w=o.windowFor(bar.closest(".app-window"));if(w){e.preventDefault();o.activate(w);show(e.clientX,e.clientY,windowCommands(w));}}
   else if(e.target.closest(".app-window"))return;
   else if(e.target.closest(".taskbar")){e.preventDefault();show(e.clientX,e.clientY,taskCommands());}
   else if(e.target.closest("#desktop")){e.preventDefault();show(e.clientX,e.clientY,desktopCommands());}
  });
  document.addEventListener("click",e=>{const b=e.target.closest("[data-system-menu]");if(b){const w=o.windowFor(b.closest(".app-window"));if(w){e.stopPropagation();const r=b.getBoundingClientRect();o.activate(w);show(r.left,r.bottom+2,windowCommands(w));}}},true);
  document.addEventListener("pointerdown",e=>{if(!e.target.closest("#context-menu"))closeMenu();if(!e.target.closest("#calendar-panel,#tray-clock"))closeCalendar();});
  document.addEventListener("keydown",e=>{
   if(e.key==="Escape"){closeAll();return;}
   if(e.shiftKey&&e.key==="F10"){
    const icon=document.activeElement?.closest(".desktop-icons > a,.desktop-icons > button");if(icon){e.preventDefault();const r=icon.getBoundingClientRect();show(r.left+10,r.bottom,[cmd("Open",()=>o.iconManager.launch(icon),{primary:true}),null,...iconCommands(),null,cmd("Desktop settings",o.openSettings)]);menu.querySelector("button:not(:disabled)")?.focus();}
   }
   if(menu.hidden)return;const buttons=Array.from(menu.querySelectorAll("button:not(:disabled)"));if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();let i=buttons.indexOf(document.activeElement);i=(i+(e.key==="ArrowDown"?1:buttons.length-1))%buttons.length;buttons[i]?.focus();}
  });
  const timezone="Asia/Jakarta";let calendarYear,calendarMonth;
  function jakartaDate(){const parts=new Intl.DateTimeFormat("en-CA",{timeZone:timezone,year:"numeric",month:"numeric",day:"numeric"}).formatToParts(new Date());const get=t=>Number(parts.find(p=>p.type===t).value);return {y:get("year"),m:get("month")-1,d:get("day")};}
  function renderCalendar(){const now=jakartaDate(),first=new Date(Date.UTC(calendarYear,calendarMonth,1)),days=new Date(Date.UTC(calendarYear,calendarMonth+1,0)).getUTCDate(),grid=$("#calendar-grid");$("#calendar-date").textContent=new Intl.DateTimeFormat("id-ID",{timeZone:timezone,dateStyle:"full"}).format(new Date());$("#calendar-month").textContent=new Intl.DateTimeFormat("id-ID",{timeZone:"UTC",month:"long",year:"numeric"}).format(first);grid.replaceChildren();["Min","Sen","Sel","Rab","Kam","Jum","Sab"].forEach(s=>grid.append(make("span","calendar-weekday",s)));for(let i=0;i<first.getUTCDay();i++)grid.append(make("span","calendar-empty"));for(let day=1;day<=days;day++){const today=calendarYear===now.y&&calendarMonth===now.m&&day===now.d;const n=make("span",today?"calendar-day is-today":"calendar-day",day);if(today)n.setAttribute("aria-current","date");grid.append(n);}}
  tray.addEventListener("click",e=>{e.stopPropagation();const was=calendar.hidden;o.closeMenus();if(was){const d=jakartaDate();calendarYear=d.y;calendarMonth=d.m;renderCalendar();calendar.hidden=false;tray.setAttribute("aria-expanded","true");}});
  calendar.addEventListener("click",e=>{e.stopPropagation();if(e.target.closest("[data-calendar-close]")){closeCalendar();return;}const delta=e.target.closest("[data-calendar-prev]")?-1:e.target.closest("[data-calendar-next]")?1:0;if(delta){const date=new Date(Date.UTC(calendarYear,calendarMonth+delta,1));calendarYear=date.getUTCFullYear();calendarMonth=date.getUTCMonth();renderCalendar();}});
  return{closeAll};
 }
 root.NHChrome={setup};
})(window);
