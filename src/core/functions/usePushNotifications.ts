import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import client from '../api/client';
import { DATA_CHANGED } from '../api/dataChanged';
import { useAuth } from '../context/AuthContext';
import { NAVIGATE_EVENT } from './router';
import { playAlertSound, playReceptionSound } from './alertSound';

// The notifications' channel (the server sends to it): heard, at the top of the screen, on the lock screen.
// Its sound is the app's own (res/raw/kaid_alert.wav): some phones (Redmi) play no sound with their default one.
// A channel's sound cannot be changed once made: a new channel («alerts» was the first, without it). It is kept by the
// file's name, so a new recording in the same file is heard without a new channel.
const CHANNEL = 'kaid_alerts';
const OLD_CHANNEL = 'alerts';
// The reception's (a visitor, a member's answer), with its own siren (res/raw/kaid_reception.wav)
const RECEPTION_CHANNEL = 'kaid_reception';

// The phone's last token: sent again at every sign-in, even before Firebase gives it again
const SAVED = 'push.token';

const sendToken = (token: string) => {
  try {
    localStorage.setItem(SAVED, token);
  } catch {
    // Not kept: Firebase gives it again next time
  }
  // Its answer in the app's log (adb logcat: «push:»), to follow it on a phone
  // This version has the reception's channel: the server sends to it (an older one gets the usual sound)
  client.post('/me/push-token', { token, reception: true })
    .then(() => console.info('push: token saved'))
    .catch(e => console.warn('push: token not saved', e?.response?.status ?? e?.message));
};

/** A tapped notification's place: the page in its data (link), or its task on the home page */
const go = (data: Record<string, string> | undefined) => {
  const id = Number(data?.task_id) || null;
  const place = data?.link || (id ? `/?task=${id}` : '/');
  window.dispatchEvent(new CustomEvent(NAVIGATE_EVENT, { detail: place }));
};

/**
 * The Android app's notifications (Firebase, OEO's): at every sign-in (each account), the phone asks for permission
 * and its token goes to the server for that account (who gets which notification is decided there); a tapped
 * notification opens its place. The «التنبيهات» channel (CHANNEL): the phone's sound, vibration, on the lock screen.
 * Nothing on a computer or in a phone's browser: there, the alerts show inside the app.
 */
export const usePushNotifications = () => {
  const { user } = useAuth();
  const account = user?.id || '';

  useEffect(() => {
    if (!Capacitor.isNativePlatform() || !account) return;
    let closed = false;
    (async () => {
      // This account: the token it had on this phone, at once
      const saved = localStorage.getItem(SAVED);
      if (saved) sendToken(saved);

      await PushNotifications.removeAllListeners();
      await PushNotifications.createChannel({
        id: CHANNEL,
        name: 'التنبيهات',
        description: 'المهام، المواعيد والشبكة البرامجية',
        importance: 5,
        visibility: 1,
        vibration: true,
        lights: true,
        lightColor: '#EF4444',
        sound: 'kaid_alert.wav',
      });
      await PushNotifications.createChannel({
        id: RECEPTION_CHANNEL,
        name: 'الاستقبال',
        description: 'الزوار وردود الأعضاء',
        importance: 5,
        visibility: 1,
        vibration: true,
        lights: true,
        lightColor: '#EF4444',
        sound: 'kaid_reception.wav',
      });
      await PushNotifications.deleteChannel({ id: OLD_CHANNEL }).catch(() => undefined);
      await PushNotifications.addListener('registration', t => {
        if (!closed) sendToken(t.value);
      });
      // A notification came with the app open (Android shows none then): its sound here, and the in-app alerts reload
      await PushNotifications.addListener('pushNotificationReceived', n => {
        if (String(n.data?.type || '').startsWith('visit')) playReceptionSound();
        else playAlertSound();
        window.dispatchEvent(new Event(DATA_CHANGED));
      });
      await PushNotifications.addListener('pushNotificationActionPerformed', a => {
        window.dispatchEvent(new Event(DATA_CHANGED));
        go(a.notification.data);
      });
      let perm = await PushNotifications.checkPermissions();
      if (perm.receive === 'prompt' || perm.receive === 'prompt-with-rationale') perm = await PushNotifications.requestPermissions();
      if (perm.receive !== 'granted' || closed) return;
      // Firebase gives the token (again) with «registration»
      await PushNotifications.register();
    })().catch(() => undefined);

    return () => {
      closed = true;
      PushNotifications.removeAllListeners().catch(() => undefined);
    };
  }, [account]);
};

/** Signing out: this phone gets no more notifications for the account (sent with the token still in hand) */
export const forgetPushToken = (token: string | null) => {
  if (!token || !Capacitor.isNativePlatform()) return;
  client.post('/me/push-token', { token: null }, { headers: { Authorization: `Bearer ${token}` } }).catch(() => undefined);
};
