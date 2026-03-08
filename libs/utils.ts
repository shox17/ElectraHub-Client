import numeral from 'numeral';
import { sweetMixinErrorAlert } from './sweetAlert';

export const formatterStr = (value: number | undefined): string => {
	if (value === undefined) return '';
	const formatted = numeral(value).format('0,0');
	return formatted !== '0' ? formatted : '';
};

export const likeTargetHandler = async (
	mutationFunc: (options: { variables: { input: string } }) => Promise<any>,
	id: string,
	targetName: string
) => {
	try {
		await mutationFunc({
			variables: {
				input: id,
			},
		});
	} catch (err: any) {
		console.log(`ERROR, ${targetName}:`, err.message);
		sweetMixinErrorAlert(err.message);
	}
};

export const likeTargetProductHandler = (mutationFunc: any, id: string) =>
	likeTargetHandler(mutationFunc, id, 'likeTargetProductHandler');

export const likeTargetBoardArticleHandler = (mutationFunc: any, id: string) =>
	likeTargetHandler(mutationFunc, id, 'likeTargetBoardArticleHandler');

export const likeTargetMemberHandler = (mutationFunc: any, id: string) =>
	likeTargetHandler(mutationFunc, id, 'likeTargetMemberHandler');