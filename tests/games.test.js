const assert=require('node:assert/strict');
const G=require('../assets/js/games.js');
let seed=12345; const rng=()=>((seed=(seed*1664525+1013904223)>>>0)/2**32);
for(const [size,count] of [[8,8],[10,15]]) {
 for(const safe of [0,Math.floor(size*size/2),size*size-1]) {
  const field=G.field(size,count,safe,rng);
  assert.equal(field.length,size*size);
  assert.equal(field.filter(x=>x===-1).length,count);
  assert.equal(field[safe],0);
  assert(G.neighbors(safe,size).every(i=>field[i]>=0));
  field.forEach((n,i)=>{if(n>=0)assert.equal(n,G.neighbors(i,size).filter(j=>field[j]===-1).length);});
  const revealed=G.flood(field,size,safe,new Set(),new Set());
  assert(revealed.has(safe)); assert([...revealed].every(i=>field[i]>=0));
  assert.equal(G.flood(field,size,safe,new Set([safe]),new Set()).size,0);
 }
}
let trail=G.newTrail(rng);
assert(!trail.body.includes(trail.food)&&!trail.walls.includes(trail.food));
let next=G.trailStep({...trail,food:103},'right',rng);
assert.equal(next.score,1);assert.equal(next.body.length,4);
assert.equal(next.body[0],103);assert.equal(G.trailStep(trail,'left',rng).direction,'right');
next=G.trailStep({...trail,score:2,food:103},'right',rng);
assert.equal(next.score,3);assert.equal(next.walls.length,trail.walls.length+1);
assert(!next.walls.includes(next.food));assert(!next.walls.some(x=>next.body.includes(x)));
assert.equal(G.trailStep({...trail,body:[111,110,109]},'right',rng).outcome,'collision');
assert.equal(G.trailStep({...trail,walls:[103]},'right',rng).outcome,'collision');
assert.equal(G.trailStep(trail,'up',rng).body[0],86);
const cards=G.memoryDeck(rng);assert.equal(cards.length,16);for(let i=0;i<8;i++)assert.equal(cards.filter(x=>x===i).length,2);
assert.equal(G.slide2048([2,2,2,2]).join(','),'4,4,0,0');
assert.equal(G.slide2048([2,2,4,4]).join(','),'4,8,0,0');
const board2048=[[2,0,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
const moved2048=G.move2048(board2048,'left');assert.equal(moved2048.changed,true);assert.equal(moved2048.board[0].join(','),'4,0,0,0');
assert(G.canMove2048([[2,4],[4,2],[0,0],[0,0]])===true);
assert.equal(G.ticWinner(['X','X','X',null,null,null,null,null,null]),'X');
assert.equal(G.ticWinner(['O',null,null,'O',null,null,'O',null,null]),'O');
let deterministic=0;const ai=G.ticComputer(['X','X',null,null,'O',null,null,null,null],()=>{deterministic++;return 0;});assert.equal(ai,2);
assert(G.rectHit({x:10,y:10,w:20,h:20},{x:25,y:25,w:20,h:20}));
assert(!G.rectHit({x:10,y:10,w:20,h:20},{x:31,y:31,w:20,h:20}));
assert.deepEqual(G.rotateMatrix([[1,2],[3,4]]),[[3,1],[4,2]]);
console.log('PASS: Games, arcade collision, and matrix rotation.');
