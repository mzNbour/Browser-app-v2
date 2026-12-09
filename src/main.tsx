import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

type AboardHostWindow = Window & {
  __ABOARD_HOST__?: boolean;
  __ABOARD_TAB_ORIGINS__?: Record<string, string>;
  __ABOARD_RESOLVE_PROXY__?: (url: string) => string;
};

let isInsideAboardFrame = false;
try {
  isInsideAboardFrame =
    window.parent !== window && Boolean((window.parent as AboardHostWindow).__ABOARD_HOST__);
} catch {
  isInsideAboardFrame = false;
}

if (isInsideAboardFrame) {
  try {
    const p = window.parent as AboardHostWindow;
    const frameId = window.frameElement?.id || "";
    const targetOrigin =
      frameId && p.__ABOARD_TAB_ORIGINS__ ? p.__ABOARD_TAB_ORIGINS__[frameId] : "";
    if (targetOrigin && /^https?:\/\//i.test(targetOrigin)) {
      const intendedUrl = new URL(
        window.location.pathname + window.location.search + window.location.hash,
        targetOrigin
      ).toString();
      const proxied = p.__ABOARD_RESOLVE_PROXY__
        ? p.__ABOARD_RESOLVE_PROXY__(intendedUrl)
        : `/api/proxy?url=${encodeURIComponent(intendedUrl)}`;
      if (proxied) {
        p.postMessage({ type: "IFRAME_URL_SYNC", url: intendedUrl }, "*");
        window.location.replace(proxied);
      }
    }
  } catch {
    // ignore recovery failure
  }
} else {
  (window as AboardHostWindow).__ABOARD_HOST__ = true;
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
