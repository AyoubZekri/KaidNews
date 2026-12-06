/**
 * The phone app (Capacitor) and its plugins, as the voice notes use them (as OEO's): in the Android app the phone's own
 * speech recognition and Google's voice (VoiceNotePlugin.java); in a browser none of them runs (isNativePlatform false).
 */
export { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
export { SpeechRecognition } from '@capacitor-community/speech-recognition';
