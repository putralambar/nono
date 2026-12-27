const assert=require('node:assert/strict');
const G=require('../assets/js/window-geometry.js');
const view={width:1440,height:860};
const home=G.initial(view,'home',0), pubs=G.initial(view,'publications',1), projects=G.initial(view,'projects',2);
assert.notDeepEqual(pubs,projects);
assert.deepEqual(G.move(view,pubs,40,30),{...pubs,x:pubs.x+40,y:pubs.y+30});
assert.deepEqual(G.move(view,pubs,-10000,-10000),{...pubs,x:0,y:0});
const edge=G.move(view,pubs,10000,10000);
assert.equal(edge.x+edge.width,view.width);assert.equal(edge.y+edge.height,view.height);
const grow=G.resize(view,pubs,10000,10000);
assert.equal(grow.x+grow.width,view.width);assert.equal(grow.y+grow.height,view.height);
const shrink=G.resize(view,pubs,-10000,-10000);assert.equal(shrink.width,340);assert.equal(shrink.height,260);
for(const v of [{width:390,height:700},{width:320,height:200},{width:768,height:550}])for(const section of ['home','research','publications','projects','teaching','search']){
 const r=G.initial(v,section,5);assert(r.x>=0&&r.y>=0&&r.x+r.width<=v.width&&r.y+r.height<=v.height);
 const b=G.bounds(v,home);assert(b.x+b.width<=v.width&&b.y+b.height<=v.height);
}
assert.notDeepEqual(G.move(view,pubs,40,30),pubs);
console.log('Window geometry tests passed.');
const icons=Array.from({length:10},(_,i)=>G.iconInitial(view,i));
assert.equal(new Set(icons.map(p=>p.x+','+p.y)).size,10);
assert.deepEqual(G.iconBounds(view,{x:-25,y:9999}),{x:0,y:786});
assert.deepEqual(G.iconBounds(view,{x:320.5,y:120}),{x:320.5,y:120});
for(const v of [{width:390,height:700},{width:320,height:580},{width:768,height:550}])for(let i=0;i<10;i++){
 const p=G.iconInitial(v,i);assert(p.x>=0&&p.y>=0&&p.x+86<=v.width&&p.y+74<=v.height);
}
console.log('Desktop icon geometry tests passed.');
const M=require('../assets/js/window-memory.js');
const cfg={origin:'https://example.test',base:'/academic/',sections:['/academic/','/academic/books/','/academic/publications/']};
const remembered={version:1,kind:'page',route:'/academic/books/prinsip/',rect:home,maximized:true};
assert.deepEqual(M.parse(JSON.stringify(remembered),cfg),remembered);
assert.equal(M.parse(null,cfg),null);
assert.equal(M.parse(JSON.stringify({...remembered,route:'https://elsewhere.test/academic/books/'}),cfg),null);
assert.equal(M.parse(JSON.stringify({...remembered,route:'/academic/assets/evil.js'}),cfg),null);
assert.equal(M.parse(JSON.stringify({...remembered,route:'/academic/books/../../unrelated/'}),cfg),null);
assert.deepEqual(M.parse(JSON.stringify({version:1,kind:'search',query:'network',maximized:false}),cfg),{version:1,kind:'search',query:'network',maximized:false});
const a={key:'a',z:2},b={key:'b',z:3};let records=new Map([['a',a],['b',b]]);
assert.equal(M.latest(a,records),a);assert.equal(M.latest(null,records),b);records.delete('a');assert.equal(M.latest(a,records),b);records.clear();assert.equal(M.latest(null,records),null);
assert.deepEqual(M.snapshot({key:'@search',rect:home,maximized:false},'abc'),{version:1,kind:'search',query:'abc',rect:home,maximized:false});
console.log('Last-window memory tests passed.');
const tiled=G.tile({width:1363,height:900},2);assert.deepEqual(tiled,[{x:0,y:0,width:681,height:900},{x:681,y:0,width:681,height:900}]);
assert.deepEqual(G.tile(view,0),[]);for(const count of [1,2,3,4,6])for(const r of G.tile(view,count)){assert(r.x>=0&&r.y>=0&&r.x+r.width<=view.width&&r.y+r.height<=view.height);}
console.log('Tile layout tests passed.');
