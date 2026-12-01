/* eslint-disable @typescript-eslint/no-explicit-any -- stand-ins for OEO's phone app plugins */
/**
 * OEO's phone app (Capacitor) and its plugins, as the voice tasks use them. KaidNews is a website: never the phone app,
 * so their native parts never run — the browser's microphone and speech recognition are used (as OEO on a computer).
 */
export type PluginListenerHandle = { remove: () => Promise<void> };

const unavailable = () => Promise.reject(new Error('Not the phone app'));

export const Capacitor = {
  isNativePlatform: () => false,
};

/** A plugin that is not there: every call fails (none is made outside the phone app) */
export const registerPlugin = <T,>(name: string): T =>
  new Proxy({}, { get: () => (..._args: unknown[]) => { void name; return unavailable(); } }) as T;

/** @capacitor-community/speech-recognition: not there either */
export const SpeechRecognition: any = registerPlugin<any>('SpeechRecognition');
