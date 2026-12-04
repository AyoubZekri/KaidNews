import type { CapacitorConfig } from '@capacitor/cli';

/**
 * The Android app (OEO's way): the built site (dist) inside an app, with Firebase's notifications.
 * The Firebase project's Android app must have this package name (appId); its google-services.json goes in
 * android/app/.
 */
const config: CapacitorConfig = {
  appId: 'com.kaidnews.app',
  appName: 'القائد NEWS',
  webDir: 'dist',
  plugins: {
    // Notifications show in every case: the app closed or in the background (Android shows them), and open too
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
};

export default config;
