import {createRoot} from 'react-dom/client';
import {Capacitor} from '@capacitor/core';
import App from './App.tsx';
import '@fontsource-variable/fraunces/standard.css';
import '@fontsource-variable/plus-jakarta-sans';
import './index.css';

// Only the installed iPhone app uses a fixed-scale viewport; the web keeps zoom.
if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios') {
  document.querySelector('meta[name="viewport"]')?.setAttribute(
    'content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover',
  );
}

createRoot(document.getElementById('root')!).render(<App />);
