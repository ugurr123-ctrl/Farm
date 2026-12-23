import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('HealthKit purpose strings meet bundle validation without enabling write access',()=>{
  const plist=read('ios/App/App/Info.plist');
  assert.match(plist,/<key>NSHealthShareUsageDescription<\/key>\s*<string>[^<]{30,}<\/string>/);
  assert.match(plist,/<key>NSHealthUpdateUsageDescription<\/key>\s*<string>[^<]*does not request permission[^<]*does not write health data\.<\/string>/);
  assert.match(plist,/<key>ITSAppUsesNonExemptEncryption<\/key>\s*<false\/>/);
  const swift=read('ios/App/App/AppDelegate.swift');
  const begin=swift.indexOf('@objc(FamivelleHealthPlugin)');
  assert.ok(begin>=0);
  const end=swift.indexOf('@objc(',begin+20);
  assert.ok(end>begin);
  const health=swift.slice(begin,end);
  assert.match(health,/requestAuthorization\(toShare: \[\], read: read\)/);
  assert.doesNotMatch(health,/\bstore\.(?:save|delete|add|enableBackgroundDelivery)\s*\(/);
  const ent=read('ios/App/App/App.entitlements');
  assert.match(ent,/<key>com.apple.developer.healthkit<\/key>\s*<true\/>/);
  assert.doesNotMatch(ent,/healthkit\.access|healthkit\.background-delivery/);
});
test('all eight actual app localizations have bundled native HealthKit purpose strings',()=>{
  const project=read('ios/App/App.xcodeproj/project.pbxproj');
  assert.match(project,/InfoPlist\.strings in Resources/);
  assert.match(project,/InfoPlist\.strings \*\/ = \{\s*isa = PBXVariantGroup/);
  for(const lang of ['en','tr','es','de','fr','it','pt','ar']){
    const local=read('ios/App/App/'+lang+'.lproj/InfoPlist.strings');
    for(const key of ['NSHealthShareUsageDescription','NSHealthUpdateUsageDescription']){
      assert.match(local,new RegExp('"'+key+'" = "[^"\\n]{30,}";'));
    }
    assert.ok(project.includes(lang+'.lproj/InfoPlist.strings'));
    assert.match(project,new RegExp('knownRegions = \\([\\s\\S]*?\\b'+lang+','));
  }
});
