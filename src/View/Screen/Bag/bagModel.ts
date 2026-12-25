import { FileText, Link2, NotebookPen, type LucideIcon } from 'lucide-react';

export type BagType = 'document' | 'link' | 'note';

/** «الحقيبة الرقمية»: a document (its file), a link, or a note («مذكرة»: its text) */
export interface BagItem {
  id: number;
  type: BagType;
  title: string;
  link: string | null;
  body: string | null;
  file_name: string | null;
  file_size: number | null;
  created_by: string | null;
  created_at: string | null;
}

export const TYPES: { value: BagType; label: string; icon: LucideIcon }[] = [
  { value: 'document', label: 'وثيقة', icon: FileText },
  { value: 'link', label: 'رابط', icon: Link2 },
  { value: 'note', label: 'مذكرة', icon: NotebookPen },
];
export const typeOf = (t: BagType) => TYPES.find(x => x.value === t)!;

/** The files a document may be (as the server's) */
export const ACCEPT = '.pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt';
export const MAX_BYTES = 10 * 1024 * 1024;

/** "example.com" → "https://example.com"; '' when it is no web address */
export const webLink = (text: string) => {
  const t = text.trim();
  if (!t || /\s/.test(t)) return '';
  try {
    const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(t) && !/^[^/]+:\d+(\/|$)/.test(t) ? t : `https://${t}`);
    return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : '';
  } catch {
    return '';
  }
};

/** What it holds, on one line */
export const gist = (b: BagItem) => (b.type === 'link' ? b.link : b.type === 'note' ? b.body : b.file_name) || '';

const ext = (b: BagItem) => (b.file_name?.split('.').pop() || '').toLowerCase();
/** Shown in the app's viewer (the others are handed to the phone or downloaded) */
export const viewable = (b: BagItem) => ['pdf', 'jpg', 'jpeg', 'png', 'webp'].includes(ext(b));
export const isPdf = (b: BagItem) => ext(b) === 'pdf';
