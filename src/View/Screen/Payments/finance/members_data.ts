import { Crud } from '../../../../core/class/Crud';
import { Applink } from '../../../../LinkApi';

/**
 * The members money is paid to (OEO's «الأفراد»): KaidNews's members, from the finance pages' own list (any finance
 * right sees it). Each with its name, post and photo.
 */
export class MembersData {
  crud: Crud;

  constructor(crud: Crud) {
    this.crud = crud;
  }

  async getMembers() {
    const response = await this.crud.getData(Applink.financeMembers);
    return response._tag === 'Left' ? response.left : response.right;
  }

  /** OEO marked a member «printed in the internal system» (its players' file): KaidNews keeps no such mark */
  async printMember(id: string) {
    void id;
    return null;
  }
}
