let auth: any | null = null;

(async () => {
  try {
    const raw = (import.meta as any).env?.VITE_FIREBASE_CONFIG || "";
    if (!raw) return;
    const config = typeof raw === 'string' ? JSON.parse(raw) : raw;
    // load firebase dynamically so Vite won't error if firebase isn't installed
    const modName = 'firebase/app';
    const authName = 'firebase/auth';
    const appMod = await import(/* @vite-ignore */ modName);
    const authMod = await import(/* @vite-ignore */ authName);
    const { initializeApp, getApps } = appMod as any;
    const { getAuth } = authMod as any;
    if (!getApps().length) initializeApp(config);
    auth = getAuth();
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('firebase client init failed', e);
    auth = null;
  }
})();

export { auth };
