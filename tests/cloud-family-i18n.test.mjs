import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cloudFamilyKeys, cloudFamilyString } from '../src/utils/cloudFamilyI18n.ts';
import { LANGUAGE_OPTIONS } from '../src/utils/i18n.ts';
test('all cloud strings have translations in all 8 app locales, and every panel label is covered',()=>{
  assert.equal(LANGUAGE_OPTIONS.length,8);
  assert.ok(cloudFamilyKeys.length>=65);
  for(const key of cloudFamilyKeys){
    for(const {code} of LANGUAGE_OPTIONS){
      const s=cloudFamilyString(code,key);
      assert.equal(typeof s,'string');assert.ok(s.trim().length>0);
      assert.doesNotMatch(s,/\uFFFD/);
    }
  }
  const panel=readFileSync(new URL('../src/components/CloudFamilyPanel.tsx',import.meta.url),'utf8');
  for(const match of panel.matchAll(/\bt\("([^"]+)"\)/g)) assert.ok(cloudFamilyKeys.includes(match[1]),match[1]);
  assert.equal(cloudFamilyString('tr','Create family'),'Aile oluştur');
  assert.equal(cloudFamilyString('ar','Create family'),'إنشاء عائلة');
  assert.equal(LANGUAGE_OPTIONS.find(l=>l.code==='ar').dir,'rtl');
});
