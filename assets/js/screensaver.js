/* Nono Desktop: original ambient screen animations + local idle controller. */
(function(root){
 "use strict";
 const modes=['stars','ribbons','mosaic','blank','off'];
 const delays=[10,30,60,180,300,600,900];
 function normalize(value={},reduced=false){
  const mode=modes.includes(value?.mode)?value.mode:(reduced?'blank':'stars');
  const seconds=Number(value?.seconds);
  return {mode,seconds:delays.includes(seconds)?seconds:60};
 }
 function createIdle({onEnter,onExit,now=()=>Date.now(),schedule=(fn,ms)=>setTimeout(fn,ms),cancel=id=>clearTimeout(id),visible=()=>true,prefs={}}){
  let config=normalize(prefs),timer=null,active=false,last=now();
  const clear=()=>{if(timer!==null){cancel(timer);timer=null;}};
  function arm(){clear();if(active||config.mode==='off'||!visible())return;timer=schedule(check,Math.max(0,config.seconds*1000-(now()-last)));}
  function check(){timer=null;if(!active&&config.mode!=='off'&&visible()&&now()-last>=config.seconds*1000){enter(false);}else arm();}
  function enter(preview){clear();if(active||!visible()||config.mode==='off'){arm();return false;}active=true;onEnter(config.mode,preview);return true;}
  function wake(){const was=active;if(was){active=false;onExit();}last=now();arm();return was;}
  function configure(value){if(active)wake();config=normalize(value);last=now();arm();return {...config};}
  function visibility(){if(!visible()){clear();if(active){active=false;onExit();}}else wake();}
  arm();
  return {wake,configure,visibility,preview:()=>enter(true),active:()=>active,config:()=>({...config}),dispose:()=>{clear();if(active){active=false;onExit();}}};
 }
 const random=(a,b)=>a+Math.random()*(b-a);
 function scene(canvas,mode){
  const c=canvas.getContext('2d');let width=1,height=1,stars=[],ribbons=[],mosaic=[],last=0,t=0,frame=0;
  const palette=['#1c5e6e','#4e9693','#b2cc9a','#f0d296','#466a9d','#315067','#7f9c9b'];
  function star(first){const z=first?random(.15,1):1,scale=Math.min(width,height)*.53;return{x:random(-.5,.5)*width/scale*z,y:random(-.5,.5)*height/scale*z,z,twinkle:random(.7,1)};}
  function reset(){width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight);const ratio=Math.min(root.devicePixelRatio||1,1.5);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);if(!c)return;c.setTransform(ratio,0,0,ratio,0,0);c.fillStyle='#000';c.fillRect(0,0,width,height);stars=Array.from({length:Math.min(320,Math.max(100,Math.round(width*height/4200)))},()=>star(true));ribbons=Array.from({length:3},(_,i)=>({phase:random(0,Math.PI*2),color:['#4fbaa9','#d7b77e','#649ac6'][i]}));mosaic=Array.from({length:Math.ceil(width/42)*Math.ceil(height/42)},()=>({phase:random(0,Math.PI*2),color:palette[Math.floor(random(0,palette.length))]}));}
  function drawStars(dt){c.fillStyle='#000';c.fillRect(0,0,width,height);const scale=Math.min(width,height)*.53;for(let i=0;i<stars.length;i++){let s=stars[i];const old=s.z;s.z-=dt*.19;if(s.z<.065){stars[i]=star(false);continue;}const x=width/2+s.x/s.z*scale,y=height/2+s.y/s.z*scale;if(x<0||y<0||x>width||y>height){stars[i]=star(false);continue;}const alpha=Math.min(.98,(1-s.z)*.66+.32)*s.twinkle;c.strokeStyle='rgba(214,237,223,'+alpha+')';c.lineWidth=Math.max(1.2,Math.min(3,(1-s.z)*3.2));c.beginPath();c.moveTo(width/2+s.x/old*scale,height/2+s.y/old*scale);c.lineTo(x,y);c.stroke();c.fillStyle='rgba(228,243,230,'+alpha+')';c.fillRect(x,y,c.lineWidth,c.lineWidth);}}
  function drawRibbons(){c.fillStyle='#050c10';c.fillRect(0,0,width,height);for(const r of ribbons){for(let j=0;j<25;j++){const f=t-j*.023+r.phase,a=width*.5+Math.sin(f*.81)*width*.42,b=height*.5+Math.cos(f*.63)*height*.40,d=width*.5+Math.cos(f*.57+1.9)*width*.42,e=height*.5+Math.sin(f*.92+1.1)*height*.40;c.globalAlpha=(1-j/26)*.7;c.strokeStyle=r.color;c.lineWidth=1.5;c.beginPath();c.moveTo(a,b);c.bezierCurveTo(width*.5,b,d,height*.5,d,e);c.stroke();}}c.globalAlpha=1;}
  function drawMosaic(){c.fillStyle='#04090c';c.fillRect(0,0,width,height);const side=42,cols=Math.ceil(width/side);for(let i=0;i<mosaic.length;i++){const tile=mosaic[i],x=i%cols*side,y=Math.floor(i/cols)*side,pulse=Math.max(0,(Math.sin(tile.phase+t*.62+Math.sin(x/width*3+y/height*3))+.2)/1.2);const edge=6+(side-11)*pulse;c.globalAlpha=.15+pulse*.65;c.fillStyle=tile.color;c.fillRect(x+(side-edge)/2,y+(side-edge)/2,edge,edge);}c.globalAlpha=1;}
  function render(ts){if(!last)last=ts;const elapsed=ts-last;if(elapsed>=30){const dt=Math.min(.08,elapsed/1000);last=ts;t+=dt;if(mode==='stars')drawStars(dt);else if(mode==='ribbons')drawRibbons();else if(mode==='mosaic')drawMosaic();}frame=root.requestAnimationFrame(render);}
  reset();root.addEventListener('resize',reset);if(c&&mode!=='blank')frame=root.requestAnimationFrame(render);return()=>{if(frame)root.cancelAnimationFrame(frame);root.removeEventListener('resize',reset);};
 }
 function setup({onChange=()=>{}}={}){
  const overlay=document.querySelector('#screensaver'),canvas=overlay.querySelector('canvas'),base=document.body.dataset.home||'/',key='nono-saver-v1:'+base;
  const reduced=!!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;let stored;
  try{stored=JSON.parse(localStorage.getItem(key));}catch{}
  const config=normalize(stored,reduced);let cleanup=null,previous=null,blockClickUntil=0;
  const surfaces=()=>[document.querySelector('#desktop'),document.querySelector('.taskbar')].filter(Boolean);
  function show(mode){previous=document.activeElement;overlay.hidden=false;overlay.dataset.mode=mode;overlay.focus({preventScroll:true});surfaces().forEach(el=>el.inert=true);cleanup=scene(canvas,mode);onChange(true);}
  function hide(){cleanup?.();cleanup=null;overlay.hidden=true;surfaces().forEach(el=>el.inert=false);onChange(false);if(previous?.isConnected)previous.focus({preventScroll:true});previous=null;}
  const idle=createIdle({onEnter:show,onExit:hide,visible:()=>!document.hidden,prefs:config});
  const menuButtons=()=>document.querySelectorAll('[data-action="screensaver-preview"]');
  function updateMenu(){menuButtons().forEach(b=>b.disabled=idle.config().mode==='off');}updateMenu();
  function activity(e){const was=idle.wake();if(was){if(e.type==='pointerdown'||e.type==='touchstart')blockClickUntil=Date.now()+500;if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();}}
  // Capture input to keep a wake event from operating the hidden desktop.
  for(const type of ['pointermove','pointerdown','keydown','wheel','touchstart']) root.addEventListener(type,activity,{capture:true,passive:false});
  root.addEventListener('click',e=>{if(Date.now()<blockClickUntil){e.preventDefault();e.stopImmediatePropagation();blockClickUntil=0;}},{capture:true});
  document.addEventListener('visibilitychange',()=>idle.visibility());
  function update(value){const next=idle.configure(value);try{localStorage.setItem(key,JSON.stringify(next));}catch{}updateMenu();return next;}
  function bind(el){const mode=el.querySelector('[data-ui="saver-mode"]'),delay=el.querySelector('[data-ui="saver-delay"]'),preview=el.querySelector('[data-ui="saver-preview"]');if(!mode||!delay||!preview)return;
   function refresh(){const v=idle.config();mode.value=v.mode;delay.value=String(v.seconds);delay.disabled=preview.disabled=v.mode==='off';}function change(){update({mode:mode.value,seconds:delay.value});refresh();}
   mode.addEventListener('change',change);delay.addEventListener('change',change);preview.addEventListener('click',()=>idle.preview());refresh();}
  return {bind,preview:idle.preview,active:idle.active,config:idle.config};
 }
 const api={normalize,createIdle,setup};root.NonoSaver=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
