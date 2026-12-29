import type { Member, Slot } from '../Program/program_model';

/** «تقويم التغطيات»: a coverage in its cell (its member and its slot on its day), as CoverageController::present gives it */
export interface Coverage {
  id: number;
  title: string;
  /** «YYYY-MM-DD» */
  date: string;
  user_id: number;
  slot_id: number;
  /** How many slots it covers, from its slot on */
  span: number;
  /** Its first slot's start and its last one's end («HH:MM») */
  from: string;
  to: string;
  /** The coverage's poster (its link), or none */
  poster: string | null;
  /** Its state — none (to come), «تمّت» or «أُلغيت» — and the note: each on its own */
  status: CoverageStatus | null;
  status_at: string | null;
  status_by: string | null;
  note: string | null;
  /** Its appointment's task on the home page (its name only, external, alerted two hours before) */
  task_id: number | null;
  task_status: string | null;
  /** Until when it may still be edited or deleted (ms): ten minutes after it was added; null: always (a leader) */
  editable_until?: number | null;
}

export interface CoveragesRange {
  from: string;
  to: string;
  today: string;
  slots: Slot[];
  members: Member[];
  data: Coverage[];
}

/** Its attachment a picture (shown), or a file (an icon)? */
export const isImage = (link: string | null | undefined) => !!link && /\.(jpe?g|png|webp|gif)(\?|#|$)/i.test(link);

/** What can be attached: a picture or a document */
export const ATTACH_ACCEPT = 'image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt';

/** What the server takes: its type, and 20 MB at most */
export const canAttach = (f: File) => /\.(jpe?g|png|webp|gif|pdf|docx?|xlsx?|pptx?|txt)$/i.test(f.name) && f.size <= 20 * 1024 * 1024;

/** A coverage dragged (to another cell, or another day) */
export const COVERAGE_DRAG = 'application/x-kn-coverage';

export type CoverageStatus = 'in_progress' | 'done' | 'cancelled';

/** A coverage's cell: a new one there, or one being edited */
export interface CoverageDraft {
  /** Several cells taken together */
  span?: number;
  /** A picture dropped on the cell from the computer: only its name is asked */
  poster?: File;
  coverage?: Coverage;
  date: string;
  user_id: number;
  slot_id: number;
}

/** Its time has passed: grey (its icon, done or cancelled, stays), still there to look back at */
export const isPast = (c: Pick<Coverage, 'date' | 'to'>, today: string) => {
  if (c.date !== today) return c.date < today;
  // Today: once its time has ended
  const now = new Date();
  return c.to <= `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};
