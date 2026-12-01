/**
 * The requests to the backend: the token is added, and a failed request throws an ApiError carrying the
 * server's message (a validation error's first message, in Arabic when the server wrote it so).
 */
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const headers = (): Record<string, string> => {
  const h: Record<string, string> = { Accept: 'application/json' };
  const token = localStorage.getItem('token');
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
};

/** Laravel's validation messages, in Arabic */
const ARABIC: Record<string, string> = {
  'The email has already been taken.': 'هذا البريد الإلكتروني مستعمل في حساب آخر',
  'The email field must be a valid email address.': 'البريد الإلكتروني غير صحيح',
  'The email field is required.': 'البريد الإلكتروني مطلوب',
  'The password field must be at least 6 characters.': 'كلمة المرور: ستة أحرف على الأقل',
  'The first name field is required.': 'الاسم مطلوب',
  'The last name field is required.': 'اللقب مطلوب',
};

async function send<T>(url: string, init: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new ApiError('تعذّر الاتصال بالخادم', 0);
  }
  const body = await response.json().catch(() => null);
  if (response.ok) return body as T;

  // A token no longer valid: back to the sign-in page
  if (response.status === 401 && localStorage.getItem('token') && !url.endsWith('/login')) {
    window.dispatchEvent(new Event('auth:expired'));
  }
  const first = body?.errors ? (Object.values(body.errors)[0] as string[])[0] : undefined;
  const message = first || body?.message || 'حدث خطأ غير متوقع';
  throw new ApiError(ARABIC[message] ?? (/[a-z]/i.test(message) && /file|mimes|max/i.test(message) ? 'ملف غير مقبول (PDF أو صورة، 5 ميغا كحد أقصى)' : message), response.status);
}

export const getData = <T = any>(url: string) => send<T>(url, { method: 'GET', headers: headers() });

export const postData = <T = any>(url: string, data: Record<string, unknown>) =>
  send<T>(url, { method: 'POST', headers: { ...headers(), 'Content-Type': 'application/json' }, body: JSON.stringify(data) });

/** With files (FormData): the browser sets the content type */
export const postForm = <T = any>(url: string, data: FormData) => send<T>(url, { method: 'POST', headers: headers(), body: data });
