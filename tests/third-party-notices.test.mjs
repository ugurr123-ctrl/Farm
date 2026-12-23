import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {composeNotices,runtimeLicenses,noticePath} from '../scripts/third-party-notices.mjs';
test('bundled third-party notices preserve actual installed runtime license and copyright texts',()=>{
 const text=readFileSync(noticePath,'utf8').replace(/\r\n/g,'\n');
 assert.equal(text,composeNotices());
 assert.equal(runtimeLicenses.length,12);
 for(const marker of ['ISC License','Lucide Contributors','Cole Bemis','The MIT License (MIT) (for portions derived from Feather)','Microsoft Corporation','Apache Software Foundation','Fraunces-OFL.txt','Plus-Jakarta-Sans-OFL.txt'])assert.ok(text.includes(marker),marker);
 assert.ok(text.includes('Apache License'));
});
