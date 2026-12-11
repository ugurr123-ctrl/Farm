import {test} from 'node:test';
import assert from 'node:assert/strict';
import {storeSku, verifiedPlan} from './billing';
test('only configured Apple subscription products unlock a tier', () => {
  assert.equal(verifiedPlan({ids:[],outcome:'pending'}),undefined);
  assert.equal(verifiedPlan({ids:['com.other.solo.monthly'], outcome:'purchased'}),undefined);
  assert.equal(verifiedPlan({ids:[storeSku('solo','monthly')],outcome:'checked'}),'solo');
  assert.equal(verifiedPlan({ids:[storeSku('solo','yearly'),storeSku('family','monthly')],outcome:'checked'}),'family');
});
