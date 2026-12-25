import React, { useCallback, useEffect, useState } from 'react';
import { KeyRound, Plus, Pencil, Save, Loader2, Eye, EyeOff, Copy, Check, Search, X } from 'lucide-react';

import client from '../../../core/api/client';
import { useCan } from '../../../core/functions/useCan';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import { showAlert } from '../../shared/appDialog';
import { SidePanel } from '../../shared/SidePanel';
import { StateIcon } from '../../widget/StateIcon';
import { Pagination } from '../../widget/Pagination';
import { TopbarSearch } from '../../widget/TopbarSearch';
import { useBackCloses } from '../../Mobile/widgets/useBackCloses';
import { useTaskSelection } from '../Tasks/parts/useTaskSelection';
import { TaskSelectionBar } from '../Tasks/parts/TaskSelection';
import '../../shared/kit.css';
import '../Tasks/Tasks.css';
import '../UsersManagement/Users/Users.css';
import '../Reception/Reception.css';
import './Passwords.css';

/** One shared password and what it is for (the password itself is asked for alone, when shown or copied) */
interface Account {
  id: number;
  title: string;
}

/** Cards a page (the computer), or shown before «عرض المزيد» (the phone) */
const PAGE = 12;
const HIDDEN = '••••••••';

/**
 * «كلمات المرور»: the team's shared passwords — what each is for, and the password. The passwords are kept
 * encrypted on the server and never come with the list: one is asked for when it is shown (the eye) or copied.
 * A tap opens an account (its card grows: the password, its eye and copy), another closes it, as in «الانشغالات».
 * A long press selects: the bar under edits or deletes.
 */
export const Passwords: React.FC = () => {
  const can = useCan();
  const canAdd = can('passwords', 'add');
  const canEdit = can('passwords', 'edit');
  const canDelete = can('passwords', 'delete');
  const isMobile = useIsMobile();
  const [items, setItems] = useState<Account[] | null>(null);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(PAGE);
  // The passwords shown (by id), and the one just copied
  const [shownPw, setShownPw] = useState<Record<number, string>>({});
  const [copied, setCopied] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  // The card opened by a tap (one at a time)
  const [openId, setOpenId] = useState<number | null>(null);
  // The form: a new account, or the one edited
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const [title, setTitle] = useState('');
  const [password, setPassword] = useState('');
  const [seePw, setSeePw] = useState(false);
  const [saving, setSaving] = useState(false);
  const select = useTaskSelection(canEdit || canDelete);

  const load = useCallback(() => client.get('/passwords')
    .then(r => setItems((r.data?.data || []) as Account[]))
    .catch(() => setItems([])), []);
  useEffect(() => { load(); }, [load]);

  const closeForm = useCallback(() => {
    setFormOpen(false); setEditing(null); setTitle(''); setPassword(''); setSeePw(false);
  }, []);
  useBackCloses(closeForm, !(isMobile && formOpen));

  const reveal = async (a: Account) => {
    if (shownPw[a.id] !== undefined) return shownPw[a.id];
    setBusy(a.id);
    try {
      const pw = String((await client.post('/passwords/reveal', { id: a.id })).data?.password ?? '');
      return pw;
    } finally {
      setBusy(null);
    }
  };
  const toggle = async (a: Account) => {
    if (shownPw[a.id] !== undefined) {
      setShownPw(s => { const n = { ...s }; delete n[a.id]; return n; });
      return;
    }
    try {
      const pw = await reveal(a);
      setShownPw(s => ({ ...s, [a.id]: pw }));
    } catch {
      showAlert('تعذر عرض كلمة المرور');
    }
  };
  const copy = async (key: string, text: string | (() => Promise<string>)) => {
    try {
      await navigator.clipboard.writeText(typeof text === 'string' ? text : await text());
      setCopied(key);
      window.setTimeout(() => setCopied(c => (c === key ? null : c)), 1500);
    } catch {
      showAlert('تعذر النسخ');
    }
  };

  const edit = (id: number) => {
    const a = items?.find(x => x.id === id);
    if (!a) return;
    setEditing(a); setTitle(a.title); setPassword('');
    setFormOpen(true);
  };
  const save = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim() || (!editing && !password) || saving) return;
    setSaving(true);
    try {
      const body = { title: title.trim(), password };
      if (editing) {
        await client.post('/passwords/update', { id: editing.id, ...body });
        // A new password: the one shown is no longer right
        if (password) setShownPw(s => { const n = { ...s }; delete n[editing.id]; return n; });
      } else {
        await client.post('/passwords/create', body);
      }
      closeForm();
      await load();
    } catch {
      showAlert('تعذر الحفظ');
    } finally {
      setSaving(false);
    }
  };
  const removeMany = async (ids: number[]) => {
    try {
      await Promise.all(ids.map(id => client.post('/passwords/delete', { id })));
    } catch {
      showAlert('تعذر حذف بعض الحسابات');
    }
    await load();
  };

  // The search: what it is for
  const q = query.trim().toLowerCase();
  const found = (items || []).filter(a => !q || a.title.toLowerCase().includes(q));
  const shown = isMobile ? found.slice(0, count) : found.slice((Math.min(page, Math.max(1, Math.ceil(found.length / PAGE))) - 1) * PAGE, page * PAGE);

  // A tap opens or closes the card (the passwords shown are hidden again); a long press selects
  const rowProps = (a: Account) => select.rowProps(a, () => {
    setShownPw({});
    setOpenId(id => (id === a.id ? null : a.id));
  });
  const stop = { onClick: (e: React.MouseEvent) => e.stopPropagation(), onPointerDown: (e: React.PointerEvent) => e.stopPropagation() };

  /** The password: hidden, the eye shows it, the copy copies it */
  const pwCell = (a: Account) => (
    <span className="pw-secret" {...stop}>
      <code dir="ltr">{shownPw[a.id] ?? HIDDEN}</code>
      <button type="button" className="pw-icon" onClick={() => toggle(a)} disabled={busy === a.id} aria-label={shownPw[a.id] !== undefined ? 'إخفاء' : 'إظهار'} title={shownPw[a.id] !== undefined ? 'إخفاء' : 'إظهار'}>
        {busy === a.id ? <Loader2 size={15} className="rc-spin" /> : shownPw[a.id] !== undefined ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
      <button type="button" className="pw-icon" onClick={() => copy(`p${a.id}`, () => reveal(a))} aria-label="نسخ كلمة المرور" title="نسخ">
        {copied === `p${a.id}` ? <Check size={15} className="pw-ok" /> : <Copy size={15} />}
      </button>
    </span>
  );
  const card = (a: Account) => (
    <article key={a.id} className={`pw-card ${select.picked(a) ? 'tsk-picked' : ''} ${openId === a.id ? 'open' : ''}`} aria-expanded={openId === a.id} {...rowProps(a)}>
      <div className="pw-card-head">
        <span className="pw-card-icon"><KeyRound size={17} /></span>
        <span className="pw-card-title"><b>{a.title}</b></span>
      </div>
      <div className="pw-more"><div>
        <div className="pw-row"><span className="pw-row-label"><KeyRound size={13} />كلمة المرور</span>{pwCell(a)}</div>
      </div></div>
    </article>
  );

  const search = isMobile ? (
    <label className="tk-search">
      <Search size={17} />
      <input type="search" value={query} onChange={e => { setQuery(e.target.value); setCount(PAGE); }} placeholder="بحث بالحساب..." />
      {query && <button type="button" onClick={() => setQuery('')} aria-label="مسح البحث"><X size={15} /></button>}
    </label>
  ) : <TopbarSearch value={query} onChange={v => { setQuery(v); setPage(1); }} placeholder="بحث بالحساب..." />;

  return (
    <div className="tk-scope rc-page pw-page" dir="rtl">
      <div className="tk-actions-row pw-top">
        {search}
        {canAdd && !isMobile && <button type="button" className="btn-primary" onClick={() => setFormOpen(true)}><Plus size={18} />حساب جديد</button>}
      </div>

      {items === null ? (
        <p className="rc-empty"><Loader2 size={18} className="rc-spin" /></p>
      ) : (
        <div className="tsk-sections"><section className="tsk-sec">
          {found.length ? (
            <div className="table-pagination-wrapper">
              <div className="pw-cards">{shown.map(card)}</div>
              {!isMobile && found.length > PAGE && (
                <Pagination totalItems={found.length} itemsPerPage={PAGE} currentPage={page} onPageChange={setPage} onItemsPerPageChange={() => undefined} />
              )}
              {isMobile && found.length > shown.length && (
                <button type="button" className="tk-more" onClick={() => setCount(n => n + PAGE)}>عرض المزيد ({found.length - shown.length})</button>
              )}
            </div>
          ) : <StateIcon />}
        </section></div>
      )}

      {formOpen && (
        <SidePanel
          mobile={false}
          icon={editing ? Pencil : KeyRound}
          title={editing ? 'تعديل الحساب' : 'حساب جديد'}
          className="rc-dialog"
          size="sm"
          onClose={closeForm}
          footer={(
            <>
              <button type="button" className="btn-cancel tk-dlg-btn" onClick={closeForm}>إلغاء</button>
              <button type="button" className="tk-btn primary tk-dlg-btn" onClick={() => save()} disabled={!title.trim() || (!editing && !password) || saving}>
                {saving ? <Loader2 size={17} className="rc-spin" /> : <Save size={17} />}حفظ
              </button>
            </>
          )}
        >
          <form className="rc-form" onSubmit={save} autoComplete="off">
            <input className="rc-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="الحساب" maxLength={120} autoFocus={!isMobile} />
            <div className="pw-field">
              <input className="rc-input" dir="ltr" type={seePw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                placeholder={editing ? 'كلمة مرور جديدة (اتركها فارغة للإبقاء عليها)' : 'كلمة المرور'} maxLength={500} autoComplete="new-password" />
              <button type="button" className="pw-icon pw-eye" onClick={() => setSeePw(v => !v)} aria-label={seePw ? 'إخفاء' : 'إظهار'} title={seePw ? 'إخفاء' : 'إظهار'}>{seePw ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </div>
          </form>
        </SidePanel>
      )}

      {canAdd && isMobile && (
        <button type="button" className={`tk-fab ${select.active ? 'rc-fab-hidden' : ''}`} onClick={() => setFormOpen(true)} aria-label="حساب جديد"><Plus size={22} strokeWidth={2.5} /></button>
      )}

      <TaskSelectionBar s={select} tasks={shown} mobile={isMobile} of="passwords"
        onDelete={canDelete ? removeMany : undefined} onEdit={canEdit ? edit : undefined} />
    </div>
  );
};
