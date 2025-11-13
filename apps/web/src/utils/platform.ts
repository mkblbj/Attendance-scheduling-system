// Tauri detection
export const isTauri = () => {
  return typeof window !== 'undefined' && '__TAURI__' in window;
};

export const isDesktop = () => {
  return isTauri();
};

// Capacitor detection
export const isCapacitor = () => {
  // Check if Capacitor is available
  if (typeof window !== 'undefined' && 'Capacitor' in window) {
    const capacitor = (window as any).Capacitor;
    return capacitor?.isNativePlatform?.() || false;
  }
  return false;
};

export const isMobile = () => {
  return isCapacitor();
};

export const isIOS = () => {
  if (typeof window !== 'undefined' && 'Capacitor' in window) {
    const capacitor = (window as any).Capacitor;
    return capacitor?.getPlatform?.() === 'ios';
  }
  return false;
};

export const isAndroid = () => {
  if (typeof window !== 'undefined' && 'Capacitor' in window) {
    const capacitor = (window as any).Capacitor;
    return capacitor?.getPlatform?.() === 'android';
  }
  return false;
};

export const getPlatform = (): 'web' | 'desktop' | 'mobile' => {
  if (isDesktop()) return 'desktop';
  if (isMobile()) return 'mobile';
  return 'web';
};

