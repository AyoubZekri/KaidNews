/** Who has the equipment of an operation: one of our members («إعارة داخلية») or someone outside («إعارة خارجية») */
export type LoanKind = 'internal' | 'external';

interface Person { first_name?: string | null; last_name?: string | null }
interface Handed { external_name?: string | null; member?: Person | null; individual?: Person | null }

export const isExternal = (op?: Handed | null) => !!op?.external_name;

/** The operations page's filter: every loan, the internal ones or the external ones */
export type LoanFilter = 'all' | LoanKind;
export const ofLoan = (op: Handed, f: LoanFilter) => f === 'all' || isExternal(op) === (f === 'external');
export const loanFilters = (ops: Handed[]): { value: LoanFilter; label: string }[] =>
  ([['all', 'الكل'], ['internal', 'داخلية'], ['external', 'خارجية']] as [LoanFilter, string][])
    .map(([value, label]) => ({ value, label: `${label} (${ops.filter(op => ofLoan(op, value)).length})` }));

export const receiverName = (op?: Handed | null) => {
  if (op?.external_name) return op.external_name;
  const p = op?.individual || op?.member;
  return p ? `${p.first_name ?? ''} ${p.last_name ?? ''}`.trim() : 'غير معروف';
};

/** The account that handed it (kept by the server on its own); '' when that account is gone */
export const giverName = (op?: { added_by?: unknown } | null) => {
  const by = op?.added_by;
  return by && typeof by === 'object' ? loanMemberName(by as LoanMember) : '';
};

export interface LoanMember { id: number | string; first_name?: string | null; last_name?: string | null; photo?: string | null; position?: string | null }

export const loanMemberName = (m?: LoanMember | null) => (m ? `${m.first_name ?? ''} ${m.last_name ?? ''}`.trim() : '');
