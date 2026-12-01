import { Applink } from '../../../../LinkApi';
import client from '../../../../core/api/client';

/** The roles' requests (as OEO's RolesData): the answer, or { error: true } */
const run = async (p: Promise<{ data: unknown }>) => {
  try {
    return (await p).data as any; // eslint-disable-line @typescript-eslint/no-explicit-any -- the API's answer
  } catch {
    return { error: true };
  }
};

export class RolesData {
  getRoles() { return run(client.get(Applink.roles)); }
  addRole(data: Record<string, unknown>) { return run(client.post(Applink.createRole, data)); }
  editRole(data: Record<string, unknown>) { return run(client.post(Applink.updateRole, data)); }
  deleteRole(id: string) { return run(client.post(Applink.deleteRole, { id })); }
}
