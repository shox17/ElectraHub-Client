import { ViewGroup } from '../../enums/view.enum';

/* =========================================================
   VIEW INPUT
========================================================= */

export interface ViewInput {
	memberId: string;
	viewRefId: string;
	viewGroup: ViewGroup;
}