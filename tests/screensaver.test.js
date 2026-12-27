const assert=require('node:assert/strict');
const {normalize,createIdle}=require('../assets/js/screensaver.js');
assert.deepEqual(normalize(),{mode:'stars',seconds:60});
assert.deepEqual(normalize(null,true),{mode:'blank',seconds:60});
assert.deepEqual(normalize({mode:'ribbons',seconds:'30'}),{mode:'ribbons',seconds:30});
assert.deepEqual(normalize({mode:'invalid',seconds:4}),{mode:'stars',seconds:60});
let t=0,seq=0,visible=true;const timers=new Map(),events=[];
const idle=createIdle({prefs:{mode:'stars',seconds:10},now:()=>t,schedule:(fn,ms)=>{const id=++seq;timers.set(id,{fn,at:t+ms});return id;},cancel:id=>timers.delete(id),visible:()=>visible,onEnter:(mode,preview)=>events.push([mode,preview]),onExit:()=>events.push('exit')});
function advance(ms){const end=t+ms;while(true){const due=[...timers].filter(([,x])=>x.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!due)break;timers.delete(due[0]);t=due[1].at;due[1].fn();}t=end;}
advance(9000);assert.equal(idle.active(),false);idle.wake();advance(9999);assert.equal(idle.active(),false);advance(1);assert.equal(idle.active(),true);assert.deepEqual(events,[['stars',false]]);
assert.equal(idle.wake(),true);assert.equal(idle.active(),false);assert.equal(events.at(-1),'exit');
idle.configure({mode:'mosaic',seconds:30});assert(idle.preview());assert.deepEqual(events.at(-1),['mosaic',true]);assert.equal(idle.preview(),false);idle.wake();
visible=false;idle.visibility();advance(60000);assert(!idle.active());assert.equal(timers.size,0);
visible=true;idle.visibility();advance(29999);assert(!idle.active());advance(1);assert(idle.active());visible=false;idle.visibility();assert(!idle.active());assert.equal(events.at(-1),'exit');
visible=true;idle.visibility();idle.configure({mode:'off',seconds:10});assert.equal(idle.preview(),false);advance(90000);assert(!idle.active());assert.equal(timers.size,0);
idle.configure({mode:'blank',seconds:10});advance(10000);assert(idle.active());assert.deepEqual(events.at(-1),['blank',false]);idle.dispose();assert.equal(timers.size,0);assert(!idle.active());
console.log('PASS: screen saver defaults, idle reset, timed activation, preview, wake, off, visibility and disposal.');
