import { useEffect } from 'react';
import client from '../api/client';
import { showSnackbar } from './Snacpar';

/**
 * The presentation's publishing rule («النشر في الانترنات: يكون في كل 5 دقائق من آخر نصف ساعة، عبر منبه»), as a
 * reminder in the app: during the last half hour of one's own publishing activities today, a notice (and a short
 * sound) every 5 minutes, wherever one is in the app.
 */
const CHECK_MS = 30000;
const RELOAD_MS = 5 * 60000;

type Mine = { slots: { id: number; start_time: string; end_time: string }[]; entries: { id: number; slot_id: number; span: number; type: string; title: string | null; task_deleted?: boolean }[] };

const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };

const beep = () => {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.4);
    o.onended = () => ctx.close();
  } catch { /* no sound: the notice still shows */ }
};

export const usePublishReminders = (enabled: boolean) => {
  useEffect(() => {
    if (!enabled) return;
    let data: Mine | null = null;
    let loadedAt = 0;
    const told = new Set<string>();

    const tick = async () => {
      try {
        if (!data || Date.now() - loadedAt > RELOAD_MS) {
          data = (await client.get('/program/mine')).data as Mine;
          loadedAt = Date.now();
        }
      } catch {
        return;
      }
      const now = new Date();
      const nowMin = now.getHours() * 60 + now.getMinutes();
      const slots = data.slots;
      // Its task deleted from the home page: no reminder that day (the activity stays in the grid)
      data.entries.filter(e => e.type === 'publish' && !e.task_deleted).forEach(e => {
        const i = slots.findIndex(s => s.id === e.slot_id);
        if (i < 0) return;
        const last = slots[Math.min(slots.length - 1, i + Math.max(1, e.span) - 1)];
        const end = toMin(last.end_time);
        const start = Math.max(toMin(slots[i].start_time), end - 30);
        if (nowMin < start || nowMin >= end) return;
        // One notice per 5 minutes of the window
        const key = `${now.toDateString()}:${e.id}:${Math.floor((nowMin - start) / 5)}`;
        if (told.has(key)) return;
        told.add(key);
        showSnackbar('وقت النشر', `${e.title ? `${e.title}: ` : ''}انشر الآن — كل 5 دقائق حتى ${last.end_time}`, '#2563eb');
        beep();
      });
    };

    tick();
    const timer = window.setInterval(tick, CHECK_MS);
    return () => window.clearInterval(timer);
  }, [enabled]);
};
