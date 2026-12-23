import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('native cloud is disabled in every checked-in iOS configuration and UI only enables after native config',()=>{
  const project=read('ios/App/App.xcodeproj/project.pbxproj');
  assert.equal((project.match(/FAMIVELLE_API_ORIGIN = "";/g)||[]).length,2);
  const plist=read('ios/App/App/Info.plist');
  assert.match(plist,/<key>FamivelleAPIOrigin<\/key>\s*<string>\$\(FAMIVELLE_API_ORIGIN\)<\/string>/);
  const app=read('src/App.tsx');
  assert.match(app,/CloudFamilyPanel/);
  const panel=read('src/components/CloudFamilyPanel.tsx');
  assert.match(panel,/discoverNativeFamivelleCloud/);
  assert.match(panel,/if\(!ready\|\|!cloud\)return null/);
  assert.doesNotMatch(panel,/localStorage|sessionStorage/);
  assert.match(app,/sanitizePublicState/);
  assert.match(app,/health-sync','family-invite','plan-picker','sharing-permissions/);
});
test('native bridge is Keychain-based, origin-bound, and does not return auth tokens',()=>{
  const all=read('ios/App/App/AppDelegate.swift');
  const s=all.slice(all.indexOf('private enum FamivelleCloudError:'));
  assert.match(all,/registerPluginInstance\(FamivelleCloudPlugin\(\)\)/);
  assert.match(s,/kSecAttrAccessibleWhenUnlockedThisDeviceOnly/);
  assert.match(s,/kSecAttrSynchronizable as String: false/);
  assert.match(s,/SecItemCopyMatching/);
  assert.match(s,/SecItemUpdate/);
  assert.match(s,/SecItemDelete/);
  assert.match(s,/c\.scheme == "https"/);
  assert.match(s,/s\.origin == origin/);
  assert.match(s,/completionHandler\(nil\)/);
  assert.match(s,/httpShouldSetCookies = false/);
  assert.match(s,/URLSessionConfiguration\.ephemeral/);
  assert.match(s,/call\.getString\("userId"\) == active\.userId/);
  assert.match(s,/self\.routes\.contains\(path\)/);
  assert.match(s,/q\["owner_id"\]=="eq\."\+ownerId/);
  assert.match(s,/Mutations must identify exactly one row/);
  assert.match(s,/Set\(dict\.keys\)==expected/);
  assert.match(s,/throw FamivelleCloudError\.invalidInput/);
  assert.doesNotMatch(s,/UserDefaults|localStorage|NSLog\s*\(|print\s*\(/);
  for(const line of s.split('\n').filter(l=>l.includes('return ['))) {
    assert.doesNotMatch(line,/accessToken|refreshToken|access_token|refresh_token/);
  }
  assert.doesNotMatch(s,/fv_measurement/);
  assert.match(s,/method=="GET" \|\| owner=="eq\."\+ownerId/);
  assert.match(s,/URLQueryItem\(name:"scope",value:"local"\)/);
});

test('native deletion validates explicit boolean and clears secure session only on verified server result',()=>{
  const all=read('ios/App/App/AppDelegate.swift');
  const section=all.slice(all.indexOf('private enum FamivelleCloudError:'));
  assert.match(section,/case "\/rest\/v1\/rpc\/fv_delete_account"/);
  assert.match(section,/CFGetTypeID\(confirmation\)==CFBooleanGetTypeID\(\), confirmation.boolValue/);
  assert.match(section,/expected=\["confirm_delete"\]/);
  assert.match(section,/guard result=="true" \|\| result=="false" else \{ throw FamivelleCloudError.malformedResponse \}\s*try self.clearSession\(\)/);
  const panel=read('src/components/CloudFamilyPanel.tsx');
  assert.match(panel,/disabled=\{!deleteConfirmed\}/);
  assert.match(panel,/window.confirm\(t\("Confirm permanent account deletion\?"\)\)/);
  assert.match(panel,/await c.api.deleteOwnAccount\(true\);clear\(\);/);
  assert.doesNotMatch(panel,/clearFamivelleState|localStorage|sessionStorage/);
});
