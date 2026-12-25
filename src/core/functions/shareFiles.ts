import { Capacitor, registerPlugin } from './native';
import { showSnackbar } from './Snacpar';
import { go, PHONE } from '../../View/Screen/Tasks/parts/shareLinks';
import type { ShareApp } from '../../View/Screen/Tasks/parts/TaskShare';

export interface SharedFile { blob: Blob; name: string }

/** The phone app's own (ShareToPlugin.java): the files straight to the chosen app */
const ShareTo = registerPlugin<{ send: (o: { app: ShareApp; files: { data: string; name: string; mime: string }[] }) => Promise<void> }>('ShareTo');

const base64Of = (blob: Blob) => new Promise<string>((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1] || '');
  r.onerror = () => reject(r.error);
  r.readAsDataURL(blob);
});

/** Where each app is opened in a browser, the files then attached there */
const WEB: Record<ShareApp, string> = {
  whatsapp: 'https://web.whatsapp.com/',
  messenger: 'https://www.messenger.com/',
  telegram: 'https://web.telegram.org/',
  email: 'mailto:',
};

/** The user closing the share is no error */
const cancelled = (e: unknown) => /cancel|abort/i.test(String((e as { message?: string })?.message ?? e));

/**
 * Sends the files themselves (not a link, no text) to the app chosen: in the phone app straight to it (WhatsApp,
 * Messenger, Telegram, an email app; not installed: the phone's share sheet). In a phone's browser, its share; on a
 * computer they are downloaded and the app opened (WhatsApp Web…), to attach them there.
 */
export const shareFiles = async (files: SharedFile[], app: ShareApp, title?: string) => {
  if (!files.length) return;
  try {
    if (Capacitor.isNativePlatform()) {
      await ShareTo.send({
        app,
        files: await Promise.all(files.map(async f => ({ data: await base64Of(f.blob), name: f.name, mime: f.blob.type || 'application/octet-stream' }))),
      });
      return;
    }
    const list = files.map(f => new File([f.blob], f.name, { type: f.blob.type || 'application/octet-stream' }));
    // A phone's browser: its share (it cannot open the app itself with a file); a computer: downloaded, the app opened
    if (PHONE && navigator.canShare?.({ files: list })) {
      await navigator.share({ files: list, title });
      return;
    }
    files.forEach(f => {
      const url = URL.createObjectURL(f.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = f.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    });
    showSnackbar('تم التنزيل', 'أرفقها في المحادثة', '#10b981');
    go(WEB[app]);
  } catch (e) {
    if (!cancelled(e)) showSnackbar('خطأ', 'تعذّر الإرسال', '#ef4444');
  }
};
