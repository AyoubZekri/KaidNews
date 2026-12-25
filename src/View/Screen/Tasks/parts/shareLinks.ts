import { showSnackbar } from '../../../../core/functions/Snacpar';

/** «إرسال»'s helpers, shared by the tasks' and the files' (TaskShare, shareFiles) */

export const PHONE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

/** Opened outside the app: another app on the phone (WhatsApp, Telegram, mail…), a new tab on a computer */
export const go = (url: string) => {
  if (url.startsWith('mailto:') || url.includes('://') && !url.startsWith('http')) {
    window.location.href = url;
    return;
  }
  const tab = window.open(url, '_blank');
  if (!tab) window.location.href = url;
};

/** A text sent in the app chosen. Messenger takes none in a link: it is copied first, to paste there */
export const sendText = async (app: 'whatsapp' | 'messenger' | 'telegram' | 'email', text: string, subject: string) => {
  const enc = encodeURIComponent(text);
  if (app === 'whatsapp') return go(`https://wa.me/?text=${enc}`);
  if (app === 'telegram') return go(`https://t.me/share/url?url=${enc}`);
  if (app === 'email') return go(`mailto:?subject=${encodeURIComponent(subject)}&body=${enc}`);
  const ok = await navigator.clipboard.writeText(text).then(() => true, () => false);
  showSnackbar(ok ? 'تم النسخ' : 'تعذّر النسخ', ok ? 'الصق النص في المحادثة على ماسنجر' : '', ok ? '#10b981' : '#f59e0b');
  go(PHONE ? 'fb-messenger://' : 'https://www.messenger.com/');
};
