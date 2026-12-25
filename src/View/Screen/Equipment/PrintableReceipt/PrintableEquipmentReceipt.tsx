import { forwardRef } from 'react';
import './PrintableEquipmentReceipt.css';
import logo from '../../../../assets/icon-192.png';

interface EquipmentItem {
  name: string;
  quantity: number;
  conditionHandover: string;
  returnDate?: string;
  conditionReturn?: string;
}

interface PrintableEquipmentReceiptProps {
  recordNumber: string;
  memberName: string;
  /** Lent outside: a name, no position, and the outsider's words */
  external?: boolean;
  /** Outside: the day it is to come back */
  dueBack?: string;
  /** The account that handed it */
  giver?: string;
  position: string;
  handoverDate: string;
  items: EquipmentItem[];
  printType?: 'handover' | 'return';
}

const DOTS = '..................';

/**
 * The equipment receipt of one operation (A4, KaidNews's name on top):
 * handover — what the member received; return — what the member gave back.
 */
export const PrintableEquipmentReceipt = forwardRef<HTMLDivElement, PrintableEquipmentReceiptProps>(
  ({ recordNumber, memberName, external = false, dueBack = '', giver = '', position, handoverDate, items, printType = 'handover' }, ref) => {
    const now = new Date();
    const handover = printType === 'handover';
    const who = external ? 'المستعير' : 'العضو';
    const total = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    // The return date of the receipt: the latest of its items
    const returnDate = items.map(i => i.returnDate).filter(Boolean).pop() || '';

    return (
      <div className="receipt-wrapper" ref={ref} dir="rtl">
        <div className="receipt-content er">
          <div className="er-brand">
            <img src={logo} alt="" />
            <strong>القائد NEWS</strong>
          </div>

          <div className="er-meta">
            <span>رقم المحضر: <strong dir="ltr">{recordNumber ? String(recordNumber).padStart(4, '0') : DOTS}</strong></span>
            <span>التاريخ: <strong dir="ltr">{now.toLocaleDateString('en-GB')}</strong></span>
          </div>

          <h1 className="er-title">{handover ? 'محضر تسليم معدات' : 'محضر استرجاع معدات'}</h1>

          <table className="receipt-table er-player">
            <tbody>
              <tr>
                <th>{external ? 'المستلم' : 'الاسم واللقب'}</th>
                <td>{memberName || DOTS}</td>
              </tr>
              <tr>
                <th>{external ? 'نوع الإعارة' : 'الوظيفة'}</th>
                <td>{external ? 'خارجية' : position || DOTS}</td>
              </tr>
              <tr>
                <th>{handover ? 'تاريخ التسليم' : 'تاريخ الإرجاع'}</th>
                <td dir="ltr">{(handover ? handoverDate : returnDate) || DOTS}</td>
              </tr>
              {handover && dueBack && (
                <tr>
                  <th>تاريخ الإرجاع</th>
                  <td dir="ltr">{dueBack}</td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="er-label">{handover ? 'المعدات المسلَّمة' : 'المعدات المسترجَعة'}</div>
          <table className="receipt-table er-items">
            <thead>
              <tr>
                <th className="er-no">#</th>
                <th className="er-name">المعدات</th>
                <th>الكمية</th>
                {handover ? (
                  <th>الحالة عند التسليم</th>
                ) : (
                  <>
                    <th>الحالة عند التسليم</th>
                    <th>تاريخ الإرجاع</th>
                    <th>الحالة عند الإرجاع</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {items.length > 0 ? items.map((item, index) => (
                <tr key={index}>
                  <td className="er-no">{index + 1}</td>
                  <td className="er-name">{item.name}</td>
                  <td>{item.quantity}</td>
                  <td>{item.conditionHandover || '—'}</td>
                  {!handover && (
                    <>
                      <td dir="ltr">{item.returnDate || '—'}</td>
                      <td>{item.conditionReturn || '—'}</td>
                    </>
                  )}
                </tr>
              )) : (
                <tr>
                  <td colSpan={handover ? 4 : 6} className="er-empty">لا توجد معدات</td>
                </tr>
              )}
            </tbody>
            {items.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={2}>المجموع</td>
                  <td>{total}</td>
                  <td colSpan={handover ? 1 : 3} />
                </tr>
              </tfoot>
            )}
          </table>

          <p className="er-declaration">
            {handover
              ? `أقر أنا الموقع أدناه باستلام المعدات المذكورة أعلاه بالحالة المبينة، وأتعهد باستعمالها فيما خُصصت له والمحافظة عليها وإعادتها عند طلب المؤسسة${external ? '.' : ' أو عند انتهاء علاقتي بها، وفقاً للنظام الداخلي.'}`
              : `يشهد مسؤول العتاد باسترجاع المعدات المذكورة أعلاه من ${who} بالحالة المبينة، وتُبرأ ذمة ${who} من المعدات المسترجعة دون غيرها.`}
          </p>

          <table className="signature-table er-signs">
            <thead>
              <tr>
                <th>{handover ? 'مسؤول العتاد (المسلِّم)' : 'مسؤول العتاد (المستلِم)'}{handover && giver && <div>{giver}</div>}</th>
                <th>{handover ? `${who} (المستلِم)` : `${who} (المسلِّم)`}{handover && memberName && <div>{memberName}</div>}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td />
                <td />
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }
);

PrintableEquipmentReceipt.displayName = 'PrintableEquipmentReceipt';
