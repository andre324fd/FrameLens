const test = require('node:test');
const assert = require('node:assert/strict');
const {parse,summarize,peaks} = require('./analysis');
test('BOM, CRLF and extra columns', () => {
  assert.deepEqual(parse('\ufeffid,MsBetweenPresents\r\n1,16.7\r\n2,11'),[16.7,11]);
});
test('malformed input', () => {
  for (const row of ['NaN','0','-1','1,2','Infinity','"10"','60001','1e2',''])
    assert.throws(() => parse('frametime_ms\n'+row));
  assert.throws(() => parse('frametime_ms,MsBetweenPresents\n1,2'));
  assert.throws(() => parse('frametime_ms\n'+'1\n'.repeat(200001)));
});
test('throughput and strict budget', () => {
  const s = summarize([10,20,30],50);
  assert.equal(s.fps,50);
  assert.equal(s.misses,1);
});
test('nearest rank p99', () => {
  assert.equal(summarize(Array.from({length:100},(_,i)=>100-i),60).p99,99);
});
test('peaks survive downsampling', () => {
  assert.deepEqual(peaks([1,99,3,4,5],2),[99,5]);
});
