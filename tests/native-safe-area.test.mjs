import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('native safe area applies to all primary screen content and controls, including bottom, sides and sheet',()=>{
  const css=read('src/index.css'),app=read('src/App.tsx');
  for(const side of ['top','right','bottom','left'])assert.match(css,new RegExp('safe-area-inset-'+side));
  assert.match(app,/fv-safe-main/);assert.match(app,/fv-main-with-nav/);assert.match(app,/fv-main-no-nav/);
  assert.match(css,/padding-top: calc\(1rem \+ var\(--fv-safe-top\)\)/);
  assert.match(css,/padding-bottom: calc\(var\(--fv-content-bottom\) \+ var\(--fv-safe-bottom\)\)/);
  assert.match(css,/padding-right: calc\(var\(--fv-content-gutter\) \+ var\(--fv-safe-right\)\)/);
  assert.match(css,/padding-left: calc\(var\(--fv-content-gutter\) \+ var\(--fv-safe-left\)\)/);
  assert.match(read('src/components/OnboardingView.tsx'),/fv-safe-onboarding/);
  assert.match(read('src/components/BottomNav.tsx'),/fv-safe-bottom-nav/);
  assert.match(read('src/components/BottomSheet.tsx'),/fv-safe-sheet-panel/);
  assert.match(read('index.html'),/viewport-fit=cover/);
});
test('simulator capture retries blank frames and fails closed before packaging unusable screenshots',()=>{
  const s=read('scripts/capture-store-screenshots.sh');
  assert.match(s,/swiftc scripts\/check-store-capture.swift/);
  assert.match(s,/for attempt in 1 2 3 4 5/);
  assert.match(s,/if "\$checker" "\$raw"; then/);
  assert.match(s,/sleep 15/);
  assert.match(s,/FV_CAPTURE_CASES/);
  assert.match(s,/UI did not render/);
});
test('capture checker rejects centered splash and retry loop resets the app process',()=>{
 const swift=read('scripts/check-store-capture.swift'),capture=read('scripts/capture-store-screenshots.sh');
 assert.match(swift,/row <= 18 \|\| row >= 32/);
 assert.match(swift,/outerColors.count >= 8/);
 assert.match(capture,/for cycle in 1 2 3/);
 assert.match(capture,/if \[\[ "\$cycle" = 3 \]\]/);
 assert.match(capture,/Retrying cold launch/);
 assert.match(capture,/FV_CAPTURE_LANGUAGES/);
 assert.match(capture,/FV_CAPTURE_SCREENS/);
});
