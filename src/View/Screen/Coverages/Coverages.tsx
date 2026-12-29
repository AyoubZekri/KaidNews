import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import { MobileLoader } from '../../Mobile/widgets/MobileLoader';
import { TopbarSearch } from '../../widget/TopbarSearch';
import { localToday } from '../Program/program_model';
import { useCoverages } from './useCoverages';
import { WeekNav } from './WeekNav';
import { CoverageGrid } from './CoverageGrid';
import { CoverageTeam } from './CoverageTeam';
import { CoverageMine } from './CoverageMine';
import { CoverageForm } from './CoverageForm';
import { CoverageSelectBar } from './CoverageSelectBar';
import { CoverageFileDialog } from './CoverageFileDialog';
import { NoteDialog } from './EvaluateDialog';
import { MemberBar } from '../Program/MemberBar';
import '../../Mobile/MobileMembers/MobileMembers.css';
import '../../shared/kit.css';
import '../Tasks/Tasks.css';
import '../Program/Program.css';
import './Coverages.css';

/**
 * «تقويم التغطيات», as «الشبكة البرامجية» (no seasons): the month, its four weeks, the days; then the day's grid —
 * the members down the side, the program's slots across. A tap on a cell adds a coverage there (its poster and its
 * name: the member and the time are the cell's); a tap on one edits it, a long press chooses it, as the program (edit,
 * «تمّت» / «أُلغيت», note, delete). Each is an
 * appointment's task of its member (external, alerted two hours before). A day passed: grey, still there.
 */
export const Coverages: React.FC = () => {
  const mobile = useIsMobile();
  const c = useCoverages();
  const [query, setQuery] = useState('');
  const today = c.range?.today || localToday();
  const q = query.trim().toLowerCase();
  const members = (c.range?.members || []).filter(m => !q || m.name.toLowerCase().includes(q));

  // Escape: the member let go
  const picked = c.pickedMember;
  useEffect(() => {
    if (picked === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') c.pickMember(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [picked]); // eslint-disable-line react-hooks/exhaustive-deps -- c.pickMember only sets state

  const noteOf = c.noteId !== null ? c.range?.data.find(x => x.id === c.noteId) : undefined;
  const nav = <WeekNav date={c.date} today={today} setDate={c.setDate} countOn={c.countOn} mobile={mobile} onDropOn={(d, id) => c.moveTo(id, d)} />;
  // Without «view»: only one's own coverages, as a list
  const own = !c.allowed('view');
  const noSlots = c.range && c.range.slots.length === 0;
  const body = own ? <CoverageMine c={c} mobile={mobile} /> : noSlots
    ? <p className="pg-hint cv-no-slots">لا توجد فترات بعد: تُضبط الفترات من «الشبكة البرامجية».</p>
    : mobile ? <CoverageTeam c={c} members={members} /> : <CoverageGrid c={c} members={members} />;

  const overlays = (
    <>
      <CoverageSelectBar c={c} mobile={mobile} />
      <MemberBar c={c} members={members} mobile={mobile} />
      {c.viewing && <CoverageFileDialog cv={c.viewing} onClose={() => c.setViewing(null)} />}
      {noteOf && <NoteDialog mobile={mobile} coverage={noteOf} canEdit={c.allowed('evaluate')} onSave={note => c.evaluate(noteOf.id, { note })} onClose={() => c.setNoteId(null)} />}
      {c.draft && c.range && <CoverageForm key={c.draft.coverage?.id ?? `${c.draft.user_id}-${c.draft.slot_id}`} c={c} mobile={mobile} />}
    </>
  );

  if (mobile) {
    return (
      <div className={`pg-page phone tk-scope cv-page ${c.date < today ? 'cv-past' : ''}`}>
        <div className="pg-phone-top">
          {nav}
          {!own && (
            <label className="mm-search pg-search">
              <Search size={18} />
              <input type="search" placeholder="ابحث عن عضو..." value={query} onChange={e => setQuery(e.target.value)} />
            </label>
          )}
        </div>
        {c.loading && !c.range ? <MobileLoader text="جاري تحميل التغطيات..." /> : body}
        {overlays}
      </div>
    );
  }

  return (
    <div className={`pg-page tk-scope cv-page ${c.date < today ? 'cv-past' : ''}`}>
      <div className="pg-top pg-sticky">{nav}</div>
      {!own && <TopbarSearch value={query} onChange={setQuery} placeholder="ابحث عن عضو..." />}
      {c.loading && !c.range ? (
        <div className="loading-container" style={{ padding: '64px 0' }}>
          <div className="premium-loader"><div className="loader-ring"></div><div className="loader-ring"></div><div className="loader-ring"></div><div className="loader-dot"></div></div>
          <p className="loading-text">جاري تحميل التغطيات...</p>
        </div>
      ) : body}
      {overlays}
    </div>
  );
};
