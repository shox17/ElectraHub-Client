import React, { useRef, useState } from 'react';
import { Box, Button, FormControl, MenuItem, Stack, Typography, Select, TextField, SelectChangeEvent } from '@mui/material';
import { BoardArticleCategory, ArticleGroup } from '../../enums/board-article.enum';
import { getJwtToken } from '../../auth';
import { REACT_APP_API_URL } from '../../config';
import { useRouter } from 'next/router';
import axios from 'axios';
import '@toast-ui/editor/dist/toastui-editor.css';
import { useMutation } from '@apollo/client';
import { CREATE_BOARD_ARTICLE } from '../../../apollo/user/mutation';
import { sweetErrorHandling, sweetTopSuccessAlert } from '../../sweetAlert';
import { Message } from '../../enums/common.enum';
import dynamic from 'next/dynamic';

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

const TuiEditor = () => {
    const editorRef = useRef<any>(null);
    const token = getJwtToken();
    const router = useRouter();

    const [articleCategory, setArticleCategory] = useState<BoardArticleCategory>(BoardArticleCategory.FREE);
    const [articleGroup, setArticleGroup] = useState<ArticleGroup>(ArticleGroup.GENERAL);
    const [articleTitle, setArticleTitle] = useState<string>('');
    const [articleImage, setArticleImage] = useState<string>('');

    /** APOLLO REQUESTS **/
    const [createboardArticle] = useMutation(CREATE_BOARD_ARTICLE);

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

            return `${REACT_APP_API_URL}/${responseImage}`;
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

            await createboardArticle({
                variables: {
                    input: { 
                        articleTitle, 
                        articleContent, 
                        articleImage, 
                        articleCategory, 
                        articleGroup 
                    },
                },
            });

            await sweetTopSuccessAlert('Article is created successfully', 700);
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
        <Stack>
            <Stack direction="row" style={{ margin: '40px' }} justifyContent="space-evenly" flexWrap="wrap" gap={2}>
                <Box component={'div'} className={'form_row'} style={{ width: '300px' }}>
                    <Typography style={{ color: '#7f838d', margin: '10px' }} variant="h3">
                        Category
                    </Typography>
                    <FormControl sx={{ width: '100%', background: 'white' }}>
                        <Select
                            value={articleCategory}
                            onChange={changeCategoryHandler}
                            displayEmpty
                            inputProps={{ 'aria-label': 'Without label' }}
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
                <Box component={'div'} style={{ width: '300px' }}>
                    <Typography style={{ color: '#7f838d', margin: '10px' }} variant="h3">
                        Article Group
                    </Typography>
                    <FormControl sx={{ width: '100%', background: 'white' }}>
                        <Select
                            value={articleGroup}
                            onChange={changeArticleGroupHandler}
                            displayEmpty
                            inputProps={{ 'aria-label': 'Article group' }}
                        >
                            <MenuItem value={ArticleGroup.GENERAL}>General</MenuItem>
                            <MenuItem value={ArticleGroup.PRODUCT}>Product</MenuItem>
                            <MenuItem value={ArticleGroup.SHOP}>Shop</MenuItem>
                        </Select>
                    </FormControl>
                </Box>
                <Box component={'div'} style={{ width: '300px', flexDirection: 'column' }}>
                    <Typography style={{ color: '#7f838d', margin: '10px' }} variant="h3">
                        Title
                    </Typography>
                    <TextField
                        value={articleTitle}
                        onChange={articleTitleHandler}
                        id="filled-basic"
                        label="Type Title"
                        style={{ width: '300px', background: 'white' }}
                    />
                </Box>
            </Stack>

            <Editor
                initialValue={'Type here'}
                placeholder={'Type here'}
                previewStyle={'vertical'}
                height={'640px'}
                initialEditType={'wysiwyg'}
                toolbarItems={[
                    ['heading', 'bold', 'italic', 'strike'],
                    ['image', 'table', 'link'],
                    ['ul', 'ol', 'task'],
                ]}
                // ref 대신 forwardedRef 속성을 사용하여 인스턴스를 전달합니다.
                // We pass the instance using the forwardedRef prop instead of ref.
                forwardedRef={editorRef}
                hooks={{
                    addImageBlobHook: async (image: any, callback: any) => {
                        const uploadedImageURL = await uploadImage(image);
                        if (uploadedImageURL) {
                            callback(uploadedImageURL);
                        }
                        return false;
                    },
                }}
            />

            <Stack direction="row" justifyContent="center">
                <Button
                    variant="contained"
                    color="primary"
                    style={{ margin: '30px', width: '250px', height: '45px' }}
                    onClick={handleRegisterButton}
                    disabled={isButtonDisabled}
                >
                    Register
                </Button>
            </Stack>
        </Stack>
    );
};

export default TuiEditor;