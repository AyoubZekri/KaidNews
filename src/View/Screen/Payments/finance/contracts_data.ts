import type { Crud } from '../../../../core/class/Crud';

/** KaidNews has no contracts (OEO's players' contracts): none, so what hangs on them never shows */
export class ContractsData {
  crud: Crud;

  constructor(crud: Crud) {
    this.crud = crud;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- OEO's callers read it untyped
  async getContracts(): Promise<any> {
    return [];
  }
}
