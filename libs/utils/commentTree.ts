import { Comment } from '../types/comment/comment';

/** Find a comment by id in a tree (top-level list with nested `replies`). */
export function findCommentById(list: Comment[] | undefined, id: string): Comment | undefined {
	if (!list?.length) return undefined;
	for (const c of list) {
		if (c._id === id) return c;
		const nested = findCommentById(c.replies, id);
		if (nested) return nested;
	}
	return undefined;
}
