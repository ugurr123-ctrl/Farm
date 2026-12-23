import test from 'node:test';
import assert from 'node:assert/strict';
import { makeScreenshotState,screenshotLanguages,screenshotScreens } from '../scripts/store-screenshot-state.ts';
import { hasSampleHousehold } from '../src/utils/publicRelease.ts';
import { readFileSync } from 'node:fs';
test('screenshot state is always fictional, localized, local-only and date-relative',()=>{
  for(const language of screenshotLanguages)for(const screen of screenshotScreens){
    const s=makeScreenshotState(language,screen,'2026-12-23');
    assert.equal(s.settings.language,language);
    assert.equal(s.settings.onboardingCompleted,screen!=='onboarding');
    assert.equal(hasSampleHousehold(s),screen!=='onboarding');
    assert.equal(s.vitalRecords.length,0);
    assert.equal(s.familyCircle.inviteCode,'');
    assert.equal(s.settings.healthSync.connected,false);
    assert.equal(s.settings.healthSync.shareWithFamily,false);
    assert.ok(s.members.every(m=>m.connectionStatus==='local'&&!m.emergencyPhone&&!m.primaryDoctor));
    assert.ok(s.medications.every(m=>!m.instructions&&!m.prescribedBy&&m.dosage==='—'));
    if(screen!=='onboarding'){
      assert.equal(s.appointments[0].date,'2026-12-23');
      assert.equal(s.medicationHistory[0].date,'2026-12-23');
    }
  }
  assert.throws(()=>makeScreenshotState('invalid','today'));
  const prod=readFileSync(new URL('../src/main.tsx',import.meta.url),'utf8');
  assert.doesNotMatch(prod,/store-screenshot|__FV_SCREENSHOT_CASE__/);
});

test('onboarding/settings privacy copy distinguishes local from explicit optional cloud records',async()=>{
  const {getStrings}=await import('../src/utils/i18n.ts');
  const {localIntro}=await import('../src/utils/publicRelease.ts');
  for(const language of screenshotLanguages){
    const strings=getStrings(language);
    assert.doesNotMatch(strings.settingsSubtitle,/browser|navegador|tarayıcı|Browser|navigateur|المتصفح/i);
    assert.doesNotMatch(strings.localStorageNotice,/exclusively|exclusivamente|ausschließlich|uniquement.*navigateur/i);
    assert.ok(strings.localStorageNotice.length>strings.settingsSubtitle.length);
    assert.equal(localIntro(language).slide1Points.length,3);
  }
  assert.match(getStrings('en').localStorageNotice,/explicitly enter there/);
  assert.match(getStrings('tr').localStorageNotice,/açıkça eklediğiniz/);
});
