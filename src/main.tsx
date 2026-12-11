import {createRoot} from 'react-dom/client';
import {Capacitor} from '@capacitor/core';
import App from './App.tsx';
import {AccountGate} from './components/AccountGate';
import {createAccountApi} from './utils/accountApi';
import '@fontsource-variable/fraunces/standard.css';
import '@fontsource-variable/plus-jakarta-sans';
import './index.css';

// Only the installed iPhone app uses a fixed-scale viewport; the web keeps zoom.
if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios') {
  document.querySelector('meta[name="viewport"]')?.setAttribute(
    'content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover',
  );
}

const enableAccountTest = import.meta.env.VITE_FAMIVELLE_ACCOUNT_TEST === '1';
const root = createRoot(document.getElementById('root')!);
if (enableAccountTest) {
  try {
    const api = createAccountApi(import.meta.env.VITE_FAMIVELLE_AUTH_URL, import.meta.env.VITE_FAMIVELLE_ANON_KEY, fetch, import.meta.env.DEV);
    root.render(<AccountGate api={api} />);
  } catch {
    root.render(<main className="fv-safe-content" role="alert">Famivelle test · Giriş servisi ayarlanmamış. / Sign-in service not configured.</main>);
  }
} else root.render(<App />);
