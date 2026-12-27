const test = require('node:test');
const assert = require('node:assert/strict');
const {boxes,rank} = require('./grid.js');
const bounds = {x:15,y:20,width:588,height:532};
test('3 columns with header offset',()=>{
  assert.deepEqual(boxes(bounds,3,2)[5],{x:415,y:300,width:188,height:252});
});
test('5 columns in one row',()=>{
  const cells=boxes({...bounds,width:988},5,1);
  assert.equal(cells.length,5);
  assert.ok(Math.abs(cells[4].height-532)<1e-8);
});
test('reject invalid grids',()=>{
  for (const args of [[4,1],[3,0],[3,2.4],[5,2,-1],[5,41]])
    assert.throws(()=>boxes(bounds,...args),RangeError);
});
const catalog = [70,60,0,20].map(n=>({id:String(n),pixels:[n,n]}));
test('best three in distance order',()=>{
  const result=rank([1,3],catalog);
  assert.deepEqual(result.top.map(c=>c.id),['0','20','60']);
  assert.equal(result.review,false);
});
test('ties, poor fits and lone references need review',()=>{
  assert.ok(rank([10,10],catalog).review);
  assert.ok(rank([210,240],catalog).review);
  assert.ok(rank([70,70],catalog.slice(0,1)).review);
});
test('reject empty or incompatible data',()=>{
  assert.throws(()=>rank([2],[]));
  assert.throws(()=>rank([2],catalog));
});
