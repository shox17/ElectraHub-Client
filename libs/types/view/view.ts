import { ViewGroup } from '../../enums/view.enum';

/* =========================================================
   VIEW
========================================================= */

export interface View {
	_id: string;
	memberId: string;
	viewRefId: string;
	viewGroup: ViewGroup;
	createdAt: Date;
	updatedAt: Date;
}