import { Menu, MenuItem, Stack, Typography } from '@mui/material';
import React, { useState } from 'react';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import IconButton from '@mui/material/IconButton';
import ModeIcon from '@mui/icons-material/Mode';
import DeleteIcon from '@mui/icons-material/Delete';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { Product } from '../../types/product/product';
import { formatterStr } from '../../utils';
import Moment from 'react-moment';
import { useRouter } from 'next/router';
import { ProductStatus } from '../../enums/product.enum';
import { NEXT_PUBLIC_API_URL } from '../../config';

interface ProductCardProps {
	product: Product;
	deleteProductHandler?: any;
	memberPage?: boolean;
	likeProductHandler?: (user: any, productId: string) => void;
	updateProductHandler?: any;
	myFavorites?: boolean;
	user?: any;
}

export const ProductCard = (props: ProductCardProps) => {
	const { product, deleteProductHandler, memberPage, updateProductHandler, myFavorites, likeProductHandler, user } = props;
	const device = useDeviceDetect();
	const router = useRouter();
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const open = Boolean(anchorEl);

	/** HANDLERS **/
	const pushEditProduct = async (id: string) => {
		await router.push({
			pathname: '/mypage',
			query: { category: 'addProduct', productId: id },
		});
	};

	const pushProductDetail = async (id: string) => {
		if (memberPage || myFavorites)
			await router.push({
				pathname: '/product/detail',
				query: { id },
			});
		else return;
	};

	const handleClick = (event: any) => {
		setAnchorEl(event.currentTarget);
	};

	const handleClose = () => {
		setAnchorEl(null);
	};

	if (device === 'mobile') {
		return <div>MOBILE PRODUCT CARD</div>;
	} else
		return (
			<Stack className="property-card-box">
				<Stack className="image-box" onClick={() => pushProductDetail(product?._id)}>
					<img src={product?.productImages?.[0] ? `${NEXT_PUBLIC_API_URL}/${product.productImages[0]}` : ''} alt="" />
				</Stack>
				<Stack className="information-box" onClick={() => pushProductDetail(product?._id)}>
					<Typography className="name">{product.productTitle}</Typography>
					<Typography className="address">{product.storeAddress}</Typography>
					<Typography className="price">
						<strong>${formatterStr(product?.productPrice)}</strong>
					</Typography>
				</Stack>
				<Stack className="date-box">
					<Typography className="date">
						<Moment format="DD MMMM, YYYY">{product.createdAt}</Moment>
					</Typography>
				</Stack>
				<Stack className="status-box">
					{myFavorites && likeProductHandler && user ? (
						<IconButton
							size="small"
							onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
								e.stopPropagation();
								likeProductHandler(user, product._id);
							}}
							sx={{ color: '#e11d48', '&:hover': { color: '#be123c' } }}
							title="Remove from favorites"
						>
							<FavoriteIcon sx={{ fontSize: 22 }} />
						</IconButton>
					) : (
						<Stack className="coloured-box" sx={{ background: '#E5F0FD' }} onClick={handleClick}>
							<Typography className="status" sx={{ color: '#3554d1' }}>
								{product.productStatus}
							</Typography>
						</Stack>
					)}
				</Stack>
				{!memberPage && !myFavorites && product.productStatus !== ProductStatus.OUT_OF_STOCK && (
					<Menu
						anchorEl={anchorEl}
						open={open}
						onClose={handleClose}
						PaperProps={{
							elevation: 0,
							sx: {
								width: '70px',
								mt: 1,
								ml: '10px',
								overflow: 'visible',
								filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
							},
							style: {
								padding: 0,
								display: 'flex',
								justifyContent: 'center',
							},
						}}
					>
						{product.productStatus === ProductStatus.ACTIVE && updateProductHandler && (
							<>
								<MenuItem
									disableRipple
									onClick={() => {
										handleClose();
										updateProductHandler(ProductStatus.OUT_OF_STOCK, product?._id);
									}}
								>
									Out of Stock
								</MenuItem>
							</>
						)}
					</Menu>
				)}

				<Stack className="views-box">
					<Typography className="views">{product.productViews?.toLocaleString() ?? '0'}</Typography>
				</Stack>
				{!memberPage && !myFavorites && product.productStatus === ProductStatus.ACTIVE && deleteProductHandler && (
					<Stack className="action-box">
						<IconButton className="icon-button" onClick={() => pushEditProduct(product._id)}>
							<ModeIcon className="buttons" />
						</IconButton>
						<IconButton className="icon-button" onClick={() => deleteProductHandler(product._id)}>
							<DeleteIcon className="buttons" />
						</IconButton>
					</Stack>
				)}
			</Stack>
		);
};
