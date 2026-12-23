/** Simulator capture only: never imported by src/main.tsx or the release build. */
import { createRoot } from 'react-dom/client';
import App from '../src/App';
import { saveFamivelleState, saveUiViewState } from '../src/utils/storage';
import { getStrings } from '../src/utils/i18n';
import { setAppleHealthEnabled } from '../src/utils/appleHealth';
import { setDoseNotificationsEnabled } from '../src/utils/doseNotifications';
import { makeScreenshotState,screenshotLanguages,screenshotScreens, type ScreenshotScreen } from './store-screenshot-state';
import type { AppLanguage } from '../src/types/famivelle';
import '@fontsource-variable/fraunces/standard.css';
import '@fontsource-variable/plus-jakarta-sans';
import '../src/index.css';

declare global { interface Window { __FV_SCREENSHOT_CASE__?: {language:AppLanguage;screen:ScreenshotScreen} } }
const config=window.__FV_SCREENSHOT_CASE__;
if(!config||!screenshotLanguages.includes(config.language)||!screenshotScreens.includes(config.screen))throw Error('Capture config missing or invalid');
const {language,screen}=config;
document.documentElement.lang=language;
document.documentElement.dir=language==='ar'?'rtl':'ltr';
setAppleHealthEnabled(false);setDoseNotificationsEnabled(false);
saveFamivelleState(makeScreenshotState(language,screen));
saveUiViewState({activeTab:screen==='calendar'?'calendar':'today',selectedMemberId:'all',healthSubTab:'vitals',profileGateOpen:false});
createRoot(document.getElementById('root')!).render(<App/>);
if(screen==='settings'){
  const label=getStrings(language).settings;
  let attempts=0;
  const id=setInterval(()=>{
    const settings=[...document.querySelectorAll<HTMLButtonElement>('button[aria-label]')].find(b=>b.getAttribute('aria-label')===label);
    if(settings){clearInterval(id);settings.click();}
    else if(++attempts>100){clearInterval(id);throw Error('Settings button did not render');}
  },50);
}
