/** Opens a document in the app's viewer (<DocViewerHost />), never in another tab */
export const OPEN_EVENT = 'app:open-document';

import type { ShareApp } from '../Screen/Tasks/parts/TaskShare';

/** «إرسال» in the viewer: sends the file itself to the app chosen */
export interface OpenedDoc { url: string; title: string; send?: (app: ShareApp) => Promise<void> }

export const openDocument = (url: string | null | undefined, title = 'عرض الوثيقة', send?: (app: ShareApp) => Promise<void>) => {
  if (!url) return;
  window.dispatchEvent(new CustomEvent<OpenedDoc>(OPEN_EVENT, { detail: { url, title, send } }));
};
