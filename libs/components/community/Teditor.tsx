import React, { useEffect, useRef, useState } from 'react';
import { Box, Button, Chip, FormControl, MenuItem, Stack, Typography, Select, TextField, SelectChangeEvent } from '@mui/material';
import { BoardArticleCategory, ArticleGroup } from '../../enums/board-article.enum';
import { getJwtToken } from '../../auth';
import { NEXT_PUBLIC_API_URL } from '../../config';
import { useRouter } from 'next/router';
import axios from 'axios';
import '@toast-ui/editor/dist/toastui-editor.css';
import { useMutation, useQuery } from '@apollo/client';
import { CREATE_BOARD_ARTICLE, UPDATE_BOARD_ARTICLE } from '../../../apollo/user/mutation';
import { sweetErrorHandling, sweetTopSuccessAlert } from '../../sweetAlert';
import { Message } from '../../enums/common.enum';
import dynamic from 'next/dynamic';
import { GET_BOARD_ARTICLE } from '../../../apollo/user/query';
import { BoardArticleUpdate } from '../../types/board-article/board-article.update';

// Next.js가 ref를 삼키는 것을 방지하기 위해 커스텀 래퍼를 만듭니다.
// We create a custom wrapper to prevent Next.js from swallowing the ref.
const Editor = dynamic(
    () =>
        import('@toast-ui/react-editor').then((m) => {
            const EditorComp = m.Editor as any;
            // 'ref' 대신 'forwardedRef'로 받아서 에디터의 진짜 ref에 연결해 줍니다.
            // We receive it as 'forwardedRef' instead of 'ref' and connect it to the editor's real ref.
            return function WrappedEditor({ forwardedRef, ...props }: any) {
                return <EditorComp {...props} ref={forwardedRef} />;
            };
        }),
    { ssr: false }
) as any;

interface TuiEditorProps {
	articleId?: string;
}

const TuiEditor = ({ articleId }: TuiEditorProps) => {
    const editorRef = useRef<any>(null);
    const token = getJwtToken();
    const router = useRouter();
	const isEdit = Boolean(articleId);
	const NAVY = '#1e3a5f';
	const NAVY_HOVER = '#16324d';
	const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';
	const NAVY_BORDER = 'rgba(30, 58, 95, 0.18)';

    const [articleCategory, setArticleCategory] = useState<BoardArticleCategory>(BoardArticleCategory.FREE);
    const [articleGroup, setArticleGroup] = useState<ArticleGroup>(ArticleGroup.GENERAL);
    const [articleTitle, setArticleTitle] = useState<string>('');
    const [articleImage, setArticleImage] = useState<string>('');
	const [articleTags, setArticleTags] = useState<string[]>([]);
	const [tagsDraft, setTagsDraft] = useState<string>('');

    /** APOLLO REQUESTS **/
    const [createboardArticle] = useMutation(CREATE_BOARD_ARTICLE);
	const [updateBoardArticle] = useMutation(UPDATE_BOARD_ARTICLE);

	const { data: getBoardArticleData } = useQuery(GET_BOARD_ARTICLE, {
		fetchPolicy: 'cache-and-network',
		variables: { input: articleId as string },
		skip: !articleId,
	});

	useEffect(() => {
		if (!articleId) return;
		const a = getBoardArticleData?.getBoardArticle;
		if (!a) return;

		setArticleTitle(a.articleTitle ?? '');
		setArticleCategory((a.articleCategory as BoardArticleCategory) ?? BoardArticleCategory.FREE);
		setArticleGroup((a.articleGroup as ArticleGroup) ?? ArticleGroup.GENERAL);
		setArticleImage(a.articleImage ?? '');
		setArticleTags(Array.isArray(a.articleTags) ? (a.articleTags.filter(Boolean) as string[]) : []);

		const html = (a.articleContent ?? '') as string;
		const instance = editorRef.current?.getInstance?.();
		if (instance && html) {
			instance.setHTML(html);
		}
	}, [articleId, getBoardArticleData]);

    /** HANDLERS **/
    const uploadImage = async (image: any) => {
        try {
            const formData = new FormData();
            formData.append(
                'operations',
                JSON.stringify({
                    query: `mutation ImageUploader($file: Upload!, $target: String!) {
                        imageUploader(file: $file, target: $target) 
                  }`,
                    variables: {
                        file: null,
                        target: 'articles',
                    },
                }),
            );
            formData.append('map', JSON.stringify({ '0': ['variables.file'] }));
            formData.append('0', image);

            const graphqlEndpoint = `${process.env.REACT_APP_API_GRAPHQL_URL}`;

            const response = await axios.post(graphqlEndpoint, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'apollo-require-preflight': true,
                    Authorization: `Bearer ${token}`,
                },
            });

            if (response.data.errors) {
                throw new Error(response.data.errors[0].message);
            }

            const responseImage = response.data.data.imageUploader;
            console.log('=responseImage: ', responseImage);
            
            setArticleImage(responseImage);

            return `${NEXT_PUBLIC_API_URL}/${responseImage}`;
        } catch (err: any) {
            console.error('Error, uploadImage:', err);
            alert(`Image upload failed: ${err.message}`);
            return null;
        }
    };

    const changeCategoryHandler = (e: SelectChangeEvent<BoardArticleCategory>) => {
        setArticleCategory(e.target.value as BoardArticleCategory);
    };

    const changeArticleGroupHandler = (e: SelectChangeEvent<ArticleGroup>) => {
        setArticleGroup(e.target.value as ArticleGroup);
    };

    const articleTitleHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
        setArticleTitle(e.target.value);
    };

	const addTagsFromDraft = () => {
		const raw = tagsDraft.trim();
		if (!raw) return;
		// Add ONE tag per Enter press (user can type next tag after it clears).
		setArticleTags((prev) => Array.from(new Set([...prev, raw])).slice(0, 12));
		setTagsDraft('');
	};

    const handleRegisterButton = async () => {
        try {
            const editor = editorRef.current;
            // 이제 에디터 인스턴스를 정상적으로 가져올 수 있습니다!
            // Now we can fetch the editor instance normally!
            const articleContent = editor?.getInstance().getHTML() as string;

            console.log("=== CHECK INPUTS ===");
            console.log("Title:", articleTitle);
            console.log("Content:", articleContent);
            console.log("Category:", articleCategory);
            console.log("Group:", articleGroup);
            console.log("====================");

            if (!articleContent || !articleTitle) {
                throw new Error(Message.INSERT_ALL_INPUTS);
            }

			const createPayload = {
				articleTitle,
				articleContent,
				articleImage,
				articleCategory,
				articleGroup,
				articleTags,
			};

			if (isEdit && articleId) {
				/* BoardArticleUpdate (server) allows only _id, title, content, image, tags, status — not category/group */
				const updateInput: BoardArticleUpdate = {
					_id: articleId,
					articleTitle: articleTitle.trim(),
					articleContent,
					articleTags: articleTags ?? [],
				};
				if (articleImage) {
					updateInput.articleImage = articleImage;
				}
				await updateBoardArticle({
					variables: {
						input: updateInput,
					},
				});
				await sweetTopSuccessAlert('Article is updated successfully', 700);
			} else {
				await createboardArticle({
					variables: {
						input: createPayload,
					},
				});
				await sweetTopSuccessAlert('Article is created successfully', 700);
			}
            await router.push({
                pathname: '/mypage',
                query: {
                    category: 'myArticles',
                },
            });
        } catch (err: any) {
            console.error('Mutation Error:', err);
            sweetErrorHandling(err).then();
        }
    };

    const isButtonDisabled = articleTitle === '';

    return (
		<Box
			sx={{
				width: '100%',
				borderRadius: 2,
				border: '1px solid rgba(30, 58, 95, 0.12)',
				bgcolor: '#fff',
				boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)',
				p: 3,
			}}
		>
			<Stack direction={{ xs: 'column', md: 'row' }} flexWrap="wrap" gap={2} sx={{ mb: 2.5 }}>
				<Box sx={{ width: { xs: '100%', md: 280 } }}>
					<Typography variant="body2" sx={{ color: NAVY, fontWeight: 700, mb: 0.75 }}>
						Category
					</Typography>
					<FormControl fullWidth>
						<Select
							value={articleCategory}
							onChange={changeCategoryHandler}
							size="small"
							MenuProps={{
								PaperProps: {
									sx: {
										bgcolor: '#fff',
										border: `1px solid ${NAVY_BORDER}`,
										boxShadow: '0 10px 30px rgba(15, 23, 42, 0.12)',
										'& .MuiMenuItem-root': {
											fontSize: '14px',
											'&.Mui-selected': { bgcolor: NAVY_LIGHT, color: NAVY, fontWeight: 700 },
											'&:hover': { bgcolor: NAVY_LIGHT },
										},
									},
								},
							}}
							sx={{
								bgcolor: '#fff',
								color: '#0f172a',
								'& .MuiOutlinedInput-notchedOutline': { borderColor: NAVY_BORDER },
								'&:hover .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
								'&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
								'&.Mui-focused': { boxShadow: `0 0 0 3px ${NAVY_LIGHT}` },
								'& .MuiSelect-icon': { color: NAVY },
							}}
						>
							<MenuItem value={BoardArticleCategory.FREE}>Free</MenuItem>
							<MenuItem value={BoardArticleCategory.NEWS}>News</MenuItem>
							<MenuItem value={BoardArticleCategory.DEALS}>Deals</MenuItem>
							<MenuItem value={BoardArticleCategory.REVIEW}>Review</MenuItem>
							<MenuItem value={BoardArticleCategory.QNA}>Q&A</MenuItem>
							<MenuItem value={BoardArticleCategory.GUIDE}>Guide</MenuItem>
						</Select>
					</FormControl>
				</Box>

				<Box sx={{ width: { xs: '100%', md: 280 } }}>
					<Typography variant="body2" sx={{ color: NAVY, fontWeight: 700, mb: 0.75 }}>
						Article Group
					</Typography>
					<FormControl fullWidth>
						<Select
							value={articleGroup}
							onChange={changeArticleGroupHandler}
							size="small"
							MenuProps={{
								PaperProps: {
									sx: {
										bgcolor: '#fff',
										border: `1px solid ${NAVY_BORDER}`,
										boxShadow: '0 10px 30px rgba(15, 23, 42, 0.12)',
										'& .MuiMenuItem-root': {
											fontSize: '14px',
											'&.Mui-selected': { bgcolor: NAVY_LIGHT, color: NAVY, fontWeight: 700 },
											'&:hover': { bgcolor: NAVY_LIGHT },
										},
									},
								},
							}}
							sx={{
								bgcolor: '#fff',
								color: '#0f172a',
								'& .MuiOutlinedInput-notchedOutline': { borderColor: NAVY_BORDER },
								'&:hover .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
								'&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
								'&.Mui-focused': { boxShadow: `0 0 0 3px ${NAVY_LIGHT}` },
								'& .MuiSelect-icon': { color: NAVY },
							}}
						>
							<MenuItem value={ArticleGroup.GENERAL}>General</MenuItem>
							<MenuItem value={ArticleGroup.PRODUCT}>Product</MenuItem>
							<MenuItem value={ArticleGroup.SHOP}>Shop</MenuItem>
						</Select>
					</FormControl>
				</Box>

				<Box sx={{ flex: 1, minWidth: 280 }}>
					<Typography variant="body2" sx={{ color: NAVY, fontWeight: 700, mb: 0.75 }}>
						Title
					</Typography>
					<TextField
						value={articleTitle}
						onChange={articleTitleHandler}
						placeholder="Type title"
						size="small"
						fullWidth
						sx={{
							bgcolor: '#fff',
							'& .MuiInputBase-input': { color: '#0f172a' },
							'& .MuiOutlinedInput-notchedOutline': { borderColor: NAVY_BORDER },
							'&:hover .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
							'& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
							'& .MuiOutlinedInput-root.Mui-focused': { boxShadow: `0 0 0 3px ${NAVY_LIGHT}` },
						}}
					/>
				</Box>

				<Box sx={{ flex: 1, minWidth: 280 }}>
					<Typography variant="body2" sx={{ color: NAVY, fontWeight: 700, mb: 0.75 }}>
						Tags
					</Typography>
					<Stack direction="row" spacing={1} alignItems="center">
						<TextField
							value={tagsDraft}
							onChange={(e) => setTagsDraft(e.target.value)}
							placeholder="Type tags"
							size="small"
							fullWidth
							sx={{
								bgcolor: '#fff',
								'& .MuiInputBase-input': { color: '#0f172a' },
								'& .MuiOutlinedInput-notchedOutline': { borderColor: NAVY_BORDER },
								'&:hover .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
								'& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: NAVY },
								'& .MuiOutlinedInput-root.Mui-focused': { boxShadow: `0 0 0 3px ${NAVY_LIGHT}` },
							}}
						/>
						<Button
							variant="contained"
							onClick={addTagsFromDraft}
							disabled={!tagsDraft.trim()}
							sx={{
								bgcolor: NAVY,
								color: '#fff',
								minWidth: 72,
								height: 34,
								borderRadius: 2,
								fontWeight: 700,
								textTransform: 'none',
								'&:hover': { bgcolor: NAVY_HOVER },
							}}
						>
							Add
						</Button>
					</Stack>
					{articleTags.length > 0 && (
						<Box mt={1} display="flex" flexWrap="wrap" gap={1}>
							{articleTags.map((t) => (
								<Chip
									key={t}
									label={t}
									onDelete={() => setArticleTags((prev) => prev.filter((x) => x !== t))}
									size="small"
									sx={{
										bgcolor: NAVY_LIGHT,
										color: NAVY,
										fontWeight: 600,
									}}
								/>
							))}
						</Box>
					)}
				</Box>
			</Stack>

			<Box
				sx={{
					borderRadius: 2,
					overflow: 'hidden',
					border: '1px solid rgba(30, 58, 95, 0.12)',
					'& .toastui-editor-defaultUI': {
						border: 'none',
					},
					'& .toastui-editor-tabs, & .toastui-editor-mode-switch': { display: 'none !important' },
					'& .toastui-editor-md-tab-container, & .toastui-editor-ww-tab-container': { display: 'none !important' },
					'& .toastui-editor-main .toastui-editor-md-tab-container, & .toastui-editor-main .toastui-editor-ww-tab-container': {
						display: 'none !important',
					},
					'& .toastui-editor-toolbar': {
						background: 'rgba(30, 58, 95, 0.06)',
						borderBottom: '1px solid rgba(30, 58, 95, 0.12)',
					},
				}}
			>
				<Editor
					initialValue={''}
					placeholder={''}
					previewStyle={'vertical'}
					height={'640px'}
					initialEditType={'wysiwyg'}
					hideModeSwitch={true}
					toolbarItems={[
						['heading', 'bold', 'italic', 'strike'],
						['hr', 'quote'],
						['ul', 'ol', 'task', 'indent', 'outdent'],
						['table', 'image', 'link'],
						['code', 'codeblock'],
					]}
					forwardedRef={editorRef}
					hooks={{
						addImageBlobHook: async (image: any, callback: any) => {
							const uploadedImageURL = await uploadImage(image);
							if (uploadedImageURL) callback(uploadedImageURL);
							return false;
						},
					}}
				/>
			</Box>

			<Box mt={3} display="flex" justifyContent="center">
				<Button
					variant="contained"
					onClick={handleRegisterButton}
					disabled={isButtonDisabled}
					sx={{
						bgcolor: NAVY,
						color: '#fff',
						width: 260,
						height: 44,
						borderRadius: 2,
						fontWeight: 700,
						textTransform: 'none',
						boxShadow: '0 2px 8px rgba(30, 58, 95, 0.18)',
						'&:hover': { bgcolor: NAVY_HOVER },
					}}
				>
					{isEdit ? 'Update' : 'Publish'}
				</Button>
			</Box>
		</Box>
    );
};

export default TuiEditor;