import test from 'node:test';
import assert from 'node:assert/strict';
import {makeId, referralUrl, returnUrl, receiptFrom, stages} from '../dist/smartgift-model.js';
const base='https://example.test/smartgift.html';
test('a product referral survives opening on a different device',()=>{
  const ref=makeId('SGR');
  const link=new URL(referralUrl(base,ref,'note'));
  assert.equal(link.hash,'#quote/note?ref='+ref);
  assert.equal(new URL(referralUrl(base,ref,'')).hash,'#catalog?ref='+ref);
});
test('a portable receipt has no buyer contact or commission status and matches only its referrer',()=>{
  const ref=makeId('SGR'), id=makeId('SGQ');
  const job={ref,id,model:'kit',qty:200,org:'private',contact:'buyer@example.test',practice:[1]};
  const receipt=new URL(returnUrl(base,job));
  const fields=Object.fromEntries(new URLSearchParams(receipt.hash.split('?')[1]));
  assert.deepEqual(Object.keys(fields).sort(),['id','model','qty','ref']);
  assert.deepEqual(receiptFrom(fields,ref),{ref,id,model:'kit',qty:200,imported:true});
  assert.equal(receiptFrom(fields,makeId('SGR')),null);
  for(const invalid of [{qty:'0'},{qty:'-1'},{model:'other'},{id:'bad'}])assert.equal(receiptFrom({...fields,...invalid},ref),null);
  assert.equal(stages.at(-1),'ผู้แนะนำได้รับเงิน');
});
