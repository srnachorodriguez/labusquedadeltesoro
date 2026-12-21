// Puente con Capacitor. En navegador (pruebas) todo cae en alternativas web.
import { Capacitor, registerPlugin } from '../vendor/capacitor-core.js';

const isNative = Capacitor.isNativePlatform();

export const native = {
  isNative,
  prefs: isNative ? registerPlugin('Preferences') : null,
  tts: isNative ? registerPlugin('TextToSpeech') : null,
  haptics: isNative ? registerPlugin('Haptics') : null,
  app: isNative ? registerPlugin('App') : null,
  share: isNative ? registerPlugin('Share') : null,
  clipboard: isNative ? registerPlugin('Clipboard') : null,
  fs: isNative ? registerPlugin('Filesystem') : null
};

export function vibrate(kind = 'light') {
  try {
    if (native.haptics) {
      if (kind === 'error') native.haptics.notification({ type: 'ERROR' });
      else if (kind === 'success') native.haptics.notification({ type: 'SUCCESS' });
      else native.haptics.impact({ style: 'LIGHT' });
    } else if (navigator.vibrate) navigator.vibrate(kind === 'error' ? [40, 60, 40] : 25);
  } catch {}
}
