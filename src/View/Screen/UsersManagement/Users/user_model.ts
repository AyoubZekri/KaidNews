import { fileUrl } from '../../../../LinkApi';

/** One of a member's other documents: its name and its file (in storage) */
export interface MemberDocument { id: number; name: string; file: string }

/** A user: the member and its account, in one table (like OEO's members) */
export class UserModel {
  id: string;
  email: string;
  role_id: string;
  role_name: string;
  photo: string;
  first_name: string;
  last_name: string;
  national_id: string;
  phone: string;
  birth_date: string;
  place_of_birth: string;
  bank_account_number: string;
  position: string;
  national_id_document: string | null;
  medical_certificate: string | null;
  insurance_document: string | null;
  /** Its other documents (beside the three fixed ones) */
  documents: MemberDocument[];
  status: string;
  created_at: string;

  constructor(data: any) {
    this.id = data.id?.toString() || '';
    this.email = data.email || '';
    this.role_id = data.role_id?.toString() || '';
    this.role_name = data.role?.name || '';
    this.photo = data.photo ? fileUrl(data.photo) : '';
    this.first_name = data.first_name || '';
    this.last_name = data.last_name || '';
    this.national_id = data.national_id || '';
    this.phone = data.phone || '';
    this.birth_date = (data.birth_date || '').slice(0, 10);
    this.place_of_birth = data.place_of_birth || '';
    this.bank_account_number = data.bank_account_number || '';
    this.position = data.position || '';
    this.national_id_document = data.national_id_document || null;
    this.medical_certificate = data.medical_certificate || null;
    this.insurance_document = data.insurance_document || null;
    this.documents = Array.isArray(data.documents)
      ? data.documents.map((d: any) => ({ id: Number(d.id), name: String(d.name || ''), file: String(d.file || '') }))
      : [];
    this.status = data.status || 'active';
    this.created_at = data.created_at || '';
  }

  get fullName() {
    return `${this.first_name} ${this.last_name}`.trim();
  }

  get initials() {
    return `${this.first_name.charAt(0)}${this.last_name.charAt(0)}`;
  }

  static fromJson(json: any): UserModel {
    return new UserModel(json);
  }
}

export const STATUS_LABELS: Record<string, string> = { active: 'نشط', inactive: 'غير نشط', suspended: 'موقوف' };
