import React, { useCallback, useEffect, useState } from 'react';
import { LayoutTemplate, Plus, Pencil, Copy, Trash2, CalendarRange, Loader2, Check, X, AlertTriangle, FileText, Palette, CalendarDays } from 'lucide-react';
import client from '../../../core/api/client';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { confirmDelete } from '../../shared/confirmDelete';
import { SidePanel } from '../../shared/SidePanel';
import { PickerField } from '../../shared/PickerField';
import { shortDate, TEMPLATE_COLORS, type Template } from './program_model';
import '../../shared/kit.css';

type SeasonRow = { id: number; template_id: number; name: string; color: string; from: string; to: string };
type Preview = { count: number; clash: string | null };
/** What the window shows: the list, a new template (or a copy of one), or a template to apply */
type Mode = { kind: 'list' } | { kind: 'new'; copyOf?: Template } | { kind: 'rename'; template: Template } | { kind: 'apply'; template: Template }
  | { kind: 'season'; season: SeasonRow };

const errorText = (e: unknown, fallback: string) => {
  const msg = (e as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  return typeof msg === 'string' && msg ? msg : fallback;
};
const fail = (e: unknown, fallback: string) => showSnackbar('خطأ', errorText(e, fallback), '#ef4444');
const dmy = (iso: string) => `${shortDate(iso)}/${iso.slice(0, 4)}`;

/**
 * «النماذج»: the program's templates (Ramadan, summer, winter…) — each a model week of its own slots and activities,
 * edited in the grid itself — and the seasons they are applied in (from one day to another: the template's activities
 * in the grid then, the usual ones back after it).
 */
export const TemplatesDialog: React.FC<{
  mobile: boolean;
  /** The day shown in the grid (a new template can start from its week) */
  date: string;
  onClose: () => void;
  onEdit: (t: Template) => void;
  /** A season applied or cancelled: the grid reloads */
  onChanged: () => void;
}> = ({ mobile, date, onClose, onEdit, onChanged }) => {
  const [templates, setTemplates] = useState<Template[] | null>(null);
  const [seasons, setSeasons] = useState<SeasonRow[]>([]);
  const [mode, setMode] = useState<Mode>({ kind: 'list' });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await client.get('/program/templates');
      setTemplates(res.data.templates);
      setSeasons(res.data.seasons);
    } catch (e) {
      fail(e, 'تعذر تحميل النماذج');
      setTemplates([]);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  // A new template / a copy / a new name
  const [name, setName] = useState('');
  const [color, setColor] = useState('green');
  const [fromWeek, setFromWeek] = useState(true);
  const startNew = (copyOf?: Template) => {
    setName(copyOf ? `${copyOf.name} (نسخة)` : '');
    setColor(copyOf?.color || 'green');
    setFromWeek(true);
    setMode({ kind: 'new', copyOf });
  };
  const startRename = (t: Template) => { setName(t.name); setColor(t.color); setMode({ kind: 'rename', template: t }); };
  const saveTemplate = async () => {
    if (!name.trim()) { showSnackbar('خطأ', 'اكتب اسم النموذج', '#ef4444'); return; }
    setBusy(true);
    try {
      const body: Record<string, unknown> = { name: name.trim(), color };
      if (mode.kind === 'rename') body.id = mode.template.id;
      if (mode.kind === 'new' && mode.copyOf) body.copy_of = mode.copyOf.id;
      if (mode.kind === 'new' && !mode.copyOf && fromWeek) body.from_date = date;
      const res = await client.post('/program/templates/save', body);
      await load();
      setMode({ kind: 'list' });
      // A new one: straight to its grid, to fill / change
      if (mode.kind === 'new') onEdit(res.data.template as Template);
    } catch (e) {
      fail(e, 'تعذر حفظ النموذج');
    } finally {
      setBusy(false);
    }
  };
  const removeTemplate = async (t: Template) => {
    if (!(await confirmDelete('حذف النموذج؟', t.name))) return;
    try {
      await client.post('/program/templates/delete', { id: t.id });
      await load();
    } catch (e) {
      fail(e, 'تعذر حذف النموذج');
    }
  };

  // Applying: from / to, what it would do
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [preview, setPreview] = useState<Preview | null>(null);
  const applying = mode.kind === 'apply' ? mode.template : null;
  useEffect(() => {
    setPreview(null);
    if (!applying || !from || !to || to < from) return;
    let gone = false;
    client.post('/program/seasons/preview', { template_id: applying.id, from, to })
      .then(res => { if (!gone) setPreview(res.data as Preview); })
      .catch(() => { /* asked again on the next change */ });
    return () => { gone = true; };
  }, [applying, from, to]);
  const startApply = (t: Template) => { setFrom(''); setTo(''); setMode({ kind: 'apply', template: t }); };
  const apply = async () => {
    if (!applying || !from || !to) return;
    setBusy(true);
    try {
      await client.post('/program/seasons/apply', { template_id: applying.id, from, to });
      showSnackbar('تمت الإضافة', `تم إضافة برنامج ${applying.name}`, '#10b981');
      await load();
      setMode({ kind: 'list' });
      onChanged();
    } catch (e) {
      fail(e, 'تعذر تطبيق النموذج');
    } finally {
      setBusy(false);
    }
  };
  // A season's days changed
  const startSeason = (s: SeasonRow) => { setFrom(s.from); setTo(s.to); setMode({ kind: 'season', season: s }); };
  const saveSeason = async () => {
    if (mode.kind !== 'season' || !from || !to) return;
    if (to < from) { showSnackbar('خطأ', 'تاريخ النهاية قبل البداية', '#ef4444'); return; }
    setBusy(true);
    try {
      await client.post('/program/seasons/update', { id: mode.season.id, from, to });
      showSnackbar('تم الحفظ', `تم تعديل برنامج ${mode.season.name}`, '#10b981');
      await load();
      setMode({ kind: 'list' });
      onChanged();
    } catch (e) {
      fail(e, 'تعذر تعديل الموسم');
    } finally {
      setBusy(false);
    }
  };
  const cancelSeason = async (s: SeasonRow) => {
    if (!(await confirmDelete('إلغاء الموسم؟', `${s.name} · ${dmy(s.from)} – ${dmy(s.to)}`))) return;
    try {
      await client.post('/program/seasons/delete', { id: s.id });
      await load();
      onChanged();
    } catch (e) {
      fail(e, 'تعذر إلغاء الموسم');
    }
  };

  const dot = (c: string) => <span className="pg-tpl-dot" style={{ background: TEMPLATE_COLORS[c] || TEMPLATE_COLORS.gray }} />;
  const back = !mobile && <button type="button" className="btn-cancel tk-dlg-btn" onClick={() => setMode({ kind: 'list' })}>إلغاء</button>;

  let content: React.ReactNode;
  let footer: React.ReactNode = null;
  if (mode.kind === 'new' || mode.kind === 'rename') {
    content = (
      <div className={`tk-form calm ${mobile ? 'phone' : ''}`}>
        <label className="tk-field">
          <span className="tk-label"><FileText size={14} />اسم النموذج</span>
          <input className="tk-input" value={name} onChange={e => setName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') saveTemplate(); }} autoFocus maxLength={60} />
        </label>
        <div className="tk-field">
          <span className="tk-label"><Palette size={14} />اللون</span>
          <div className="pg-tpl-colors" role="radiogroup" aria-label="اللون">
            {Object.entries(TEMPLATE_COLORS).map(([key, value]) => (
              <button key={key} type="button" role="radio" aria-checked={color === key} className={color === key ? 'on' : ''} style={{ background: value }} onClick={() => setColor(key)}>
                {color === key && <Check size={15} strokeWidth={3} />}
              </button>
            ))}
          </div>
        </div>
        {mode.kind === 'new' && !mode.copyOf && (
          <div className="tk-field">
            <span className="tk-label"><LayoutTemplate size={14} />يبدأ</span>
            <div className="pg-tpl-choice" role="radiogroup">
              <button type="button" role="radio" aria-checked={fromWeek} className={fromWeek ? 'on' : ''} onClick={() => setFromWeek(true)}>من أنشطة هذا الأسبوع</button>
              <button type="button" role="radio" aria-checked={!fromWeek} className={!fromWeek ? 'on' : ''} onClick={() => setFromWeek(false)}>فارغاً</button>
            </div>
          </div>
        )}
      </div>
    );
    footer = (
      <>
        {back}
        <button type="button" className={`tk-btn primary ${mobile ? 'block' : 'tk-dlg-btn'}`} onClick={saveTemplate} disabled={busy}>
          {busy ? <Loader2 size={17} className="tk-spin" /> : <Check size={17} />}{mode.kind === 'rename' ? 'حفظ' : 'إنشاء'}
        </button>
      </>
    );
  } else if (mode.kind === 'season') {
    const z = mode.season;
    content = (
      <div className={`tk-form calm ${mobile ? 'phone' : ''}`}>
        <div className="pg-tpl-applying">{dot(z.color)}<strong>{z.name}</strong></div>
        <div className="pg-tpl-dates">
          <label className="tk-field"><span className="tk-label"><CalendarDays size={14} />من</span><PickerField type="date" value={from} onChange={setFrom} aria-label="من" /></label>
          <label className="tk-field"><span className="tk-label"><CalendarDays size={14} />إلى</span><PickerField type="date" value={to} onChange={setTo} aria-label="إلى" /></label>
        </div>
        {from && to && to < from && <p className="pg-tpl-warn"><AlertTriangle size={16} />تاريخ النهاية قبل البداية</p>}
      </div>
    );
    footer = (
      <>
        {back}
        <button type="button" className={`tk-btn primary ${mobile ? 'block' : 'tk-dlg-btn'}`} onClick={saveSeason} disabled={busy || !from || !to}>
          {busy ? <Loader2 size={17} className="tk-spin" /> : <Check size={17} />}حفظ
        </button>
      </>
    );
  } else if (mode.kind === 'apply') {
    const t = mode.template;
    content = (
      <div className={`tk-form calm ${mobile ? 'phone' : ''}`}>
        <div className="pg-tpl-applying">{dot(t.color)}<strong>{t.name}</strong></div>
        <div className="pg-tpl-dates">
          <label className="tk-field"><span className="tk-label"><CalendarDays size={14} />من</span><PickerField type="date" value={from} onChange={setFrom} aria-label="من" /></label>
          <label className="tk-field"><span className="tk-label"><CalendarDays size={14} />إلى</span><PickerField type="date" value={to} onChange={setTo} aria-label="إلى" /></label>
        </div>
        {from && to && to < from && <p className="pg-tpl-warn"><AlertTriangle size={16} />تاريخ النهاية قبل البداية</p>}
        {preview?.clash && <p className="pg-tpl-warn"><AlertTriangle size={16} />{preview.clash}</p>}
      </div>
    );
    footer = (
      <>
        {back}
        <button type="button" className={`tk-btn primary ${mobile ? 'block' : 'tk-dlg-btn'}`} onClick={apply} disabled={busy || !preview || Boolean(preview.clash)}>
          {busy ? <Loader2 size={17} className="tk-spin" /> : <CalendarRange size={17} />}تطبيق
        </button>
      </>
    );
  } else {
    content = templates === null ? (
      <div className="pg-tpl-loading"><Loader2 size={22} className="tk-spin" /></div>
    ) : (
      <div className="pg-tpl">
        <section>
          <div className="pg-tpl-title"><strong>النماذج</strong><button type="button" className="tk-btn primary sm" onClick={() => startNew()}><Plus size={16} />نموذج جديد</button></div>
          {templates.length === 0 && <p className="pg-tpl-empty">لا توجد نماذج بعد.</p>}
          {templates.map(t => (
            <div key={t.id} className="pg-tpl-row">
              {dot(t.color)}
              <span className="pg-tpl-name"><strong>{t.name}</strong></span>
              <span className="pg-tpl-actions">
                <button type="button" className="pg-tpl-apply" onClick={() => startApply(t)}><CalendarRange size={15} />تطبيق</button>
                <button type="button" className="pg-icon-btn" onClick={() => onEdit(t)} title="تعديل الأنشطة والفترات" aria-label="تعديل الأنشطة والفترات"><LayoutTemplate size={16} /></button>
                <button type="button" className="pg-icon-btn" onClick={() => startRename(t)} title="الاسم واللون" aria-label="الاسم واللون"><Pencil size={16} /></button>
                <button type="button" className="pg-icon-btn" onClick={() => startNew(t)} title="نسخ" aria-label="نسخ"><Copy size={16} /></button>
                <button type="button" className="pg-icon-btn danger" onClick={() => removeTemplate(t)} title="حذف" aria-label="حذف"><Trash2 size={16} /></button>
              </span>
            </div>
          ))}
        </section>
        <section>
          <div className="pg-tpl-title"><strong>المواسم</strong></div>
          {seasons.length === 0 && <p className="pg-tpl-empty">لم يُطبَّق أي نموذج بعد.</p>}
          {seasons.map(s => (
            <div key={s.id} className="pg-tpl-row">
              {dot(s.color)}
              <span className="pg-tpl-name"><strong>{s.name}</strong><small>{dmy(s.from)} – {dmy(s.to)}</small></span>
              <span className="pg-tpl-actions">
                <button type="button" className="pg-icon-btn" onClick={() => startSeason(s)} title="تعديل التاريخ" aria-label="تعديل التاريخ"><Pencil size={16} /></button>
                <button type="button" className="pg-icon-btn danger" onClick={() => cancelSeason(s)} title="إلغاء الموسم" aria-label="إلغاء الموسم"><X size={16} /></button>
              </span>
            </div>
          ))}
        </section>
      </div>
    );
  }

  const titles = { list: 'النماذج والمواسم', new: mode.kind === 'new' && mode.copyOf ? 'نسخ النموذج' : 'نموذج جديد', rename: 'الاسم واللون', apply: 'تطبيق النموذج', season: 'تاريخ الموسم' };
  return (
    <SidePanel mobile={mobile} sheet size="sm" className="pg-entry-dlg" layer={2} icon={LayoutTemplate} title={titles[mode.kind]} onClose={onClose} footer={footer}>
      {content}
    </SidePanel>
  );
};
