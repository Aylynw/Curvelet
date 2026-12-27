import { isNativeApp } from '../pwa';

/** what the browser says about the connection (Chrome and Android only; Safari and Firefox say nothing) */
export interface Connection {
  saveData?: boolean;
  type?: string;
  effectiveType?: string;
}

/**
 * Whether to load the symbolic engine before it is asked for. The installed
 * apps carry it already. On the web it is a download of about 17 MB, so a
 * connection known to be metered or slow waits until it is needed.
 */
export function mayWarmUp(native: boolean, connection?: Connection): boolean {
  if (native || !connection) return true;
  if (connection.saveData || connection.type === 'cellular') return false;
  return !connection.effectiveType || connection.effectiveType === '4g';
}

/**
 * Calls `start` once the app has opened and gone quiet. On the web it first
 * waits for the service worker to be in charge of the page, so the download
 * is kept for offline use. Returns a cancel function.
 */
export function scheduleWarmUp(start: () => void): () => void {
  const native = isNativeApp();
  if (!mayWarmUp(native, (navigator as { connection?: Connection }).connection)) return () => {};
  let live = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  // past the opening screen (about 1.4 s), then at the first idle moment
  const settle = () => {
    timer = setTimeout(() => {
      const go = () => live && start();
      // Safari has no requestIdleCallback
      if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 3000 });
      else go();
    }, 1500);
  };
  const sw = import.meta.env.PROD && !native ? navigator.serviceWorker : undefined;
  if (sw && !sw.controller) sw.addEventListener('controllerchange', settle, { once: true });
  else settle();
  return () => {
    live = false;
    clearTimeout(timer);
    sw?.removeEventListener('controllerchange', settle);
  };
}
