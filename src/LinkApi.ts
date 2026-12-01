/**
 * The Laravel backend (KaidNewsBackend), always the server at https://api.kaidnews.com — the local backend is not
 * used any more. VITE_API_HOST (in a .env.local) overrides it.
 */
const host: string = (import.meta.env.VITE_API_HOST as string | undefined)
  ?? 'https://api.kaidnews.com';

export class Applink {
  static readonly server: string = `${host}/api`;
  /** Uploaded files (photos, documents): `php artisan storage:link` */
  static readonly image: string = `${host}/storage`;

  // Auth
  static readonly login: string = `${Applink.server}/login`;
  static readonly logout: string = `${Applink.server}/logout`;
  static readonly getUser: string = `${Applink.server}/user`;

  // Roles
  static readonly roles: string = `${Applink.server}/roles`;
  static readonly createRole: string = `${Applink.server}/roles/create`;
  static readonly updateRole: string = `${Applink.server}/roles/update`;
  static readonly deleteRole: string = `${Applink.server}/roles/delete`;

  // Users: the members and their accounts (one table)
  static readonly users: string = `${Applink.server}/users`;
  static readonly createUser: string = `${Applink.server}/users/create`;
  static readonly showUser: string = `${Applink.server}/users/show`;
  static readonly updateUser: string = `${Applink.server}/users/update`;
  static readonly deleteUser: string = `${Applink.server}/users/delete`;
  static readonly userPassword: string = `${Applink.server}/users/password`;
  static readonly generatePassword: string = `${Applink.server}/users/password/generate`;
}

/** A stored file's address (a photo or a document) */
export const fileUrl = (path: string) => (path.startsWith('http') ? path : `${Applink.image}/${path}`);
