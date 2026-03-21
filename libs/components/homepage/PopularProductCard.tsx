import React, { useMemo } from 'react';
import { Stack, Box, Typography } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Product } from '../../types/product/product';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import { NEXT_PUBLIC_API_URL, topProductRank } from '../../config';
import { useRouter } from 'next/router';
import { formatterStr } from '../../utils';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import VerifiedIcon from '@mui/icons-material/Verified';

interface PopularProductCardProps {
	product: Product;
}

const PopularProductCard = (props: PopularProductCardProps) => {
	const { product } = props;
	const device = useDeviceDetect();
	const router = useRouter();
	const isTop = product && (product?.productRank ?? 0) >= topProductRank;
	const imageUrl = useMemo(() => {
		const img = product?.productImages?.[0];
		if (!img) return '/img/banner/header1.png';
		return `${NEXT_PUBLIC_API_URL}/${img}`;
	}, [product?.productImages]);

	const NAVY = '#1e3a5f';
	const NAVY_HOVER = '#16324d';

	/** HANDLERS **/
	const pushDetailHandler = async (productId: string) => {
		await router.push({ pathname: '/product/detail', query: { id: productId } });
	};

	// Keep className for existing layout hooks, but move styling to sx for a more premium look.
	return (
		<Stack
			className="popular-card-box"
			sx={{
				width: device === 'mobile' ? '100%' : 340,
				borderRadius: 3,
				overflow: 'hidden',
				bgcolor: '#fff',
				border: '1px solid rgba(30,58,95,0.14)',
				boxShadow: '0 12px 26px rgba(15,23,42,0.08)',
				transition: 'transform 160ms ease, box-shadow 160ms ease',
				'&:hover': {
					transform: 'translateY(-2px)',
					boxShadow: '0 18px 36px rgba(15,23,42,0.12)',
				},
			}}
		>
			<Box
				role="button"
				tabIndex={0}
				onClick={() => pushDetailHandler(product._id)}
				className="card-img"
				sx={{
					position: 'relative',
					height: 188,
					cursor: 'pointer',
					backgroundImage: `url(${imageUrl})`,
					backgroundSize: 'cover',
					backgroundPosition: 'center',
					'&::after': {
						content: '\"\"',
						position: 'absolute',
						inset: 0,
						background:
							'linear-gradient(180deg, rgba(15,23,42,0.05) 0%, rgba(15,23,42,0.65) 100%)',
					},
				}}
			>
				{isTop && (
					<Box
						sx={{
							position: 'absolute',
							top: 12,
							left: 12,
							zIndex: 1,
							display: 'inline-flex',
							alignItems: 'center',
							gap: 0.75,
							px: 1.1,
							py: 0.5,
							borderRadius: 2,
							bgcolor: NAVY,
							color: '#fff',
							boxShadow: '0 10px 20px rgba(15,23,42,0.18)',
							fontSize: 12,
							fontWeight: 700,
							letterSpacing: '0.08em',
							textTransform: 'uppercase',
						}}
					>
						<VerifiedIcon sx={{ fontSize: 16 }} />
						Top
					</Box>
				)}

				<Box
					sx={{
						position: 'absolute',
						bottom: 12,
						left: 12,
						zIndex: 1,
						px: 1.25,
						py: 0.6,
						borderRadius: 2,
						bgcolor: 'rgba(255,255,255,0.94)',
						backdropFilter: 'blur(6px)',
						border: '1px solid rgba(148,163,184,0.35)',
						fontWeight: 800,
						color: NAVY,
						fontSize: 14,
					}}
				>
					₩ {formatterStr(product?.productPrice ?? 0)}
				</Box>
			</Box>

			<Box className="info" sx={{ p: 2 }}>
				<Typography
					variant="subtitle1"
					fontWeight={800}
					sx={{
						color: '#0f172a',
						lineHeight: 1.25,
						display: '-webkit-box',
						WebkitLineClamp: 2,
						WebkitBoxOrient: 'vertical',
						overflow: 'hidden',
						cursor: 'pointer',
						'&:hover': { color: NAVY_HOVER },
					}}
					onClick={() => pushDetailHandler(product._id)}
				>
					{product?.productTitle ?? '—'}
				</Typography>

				<Stack direction="row" spacing={1.25} alignItems="center" sx={{ mt: 1, color: '#64748b' }}>
					<Stack direction="row" spacing={0.5} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
						<LocationOnOutlinedIcon sx={{ fontSize: 16, color: NAVY }} />
						<Typography
							variant="caption"
							sx={{
								overflow: 'hidden',
								textOverflow: 'ellipsis',
								whiteSpace: 'nowrap',
								color: '#64748b',
							}}
						>
							{product?.storeCity ?? '—'}
						</Typography>
					</Stack>
					<Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexShrink: 0 }}>
						<CategoryOutlinedIcon sx={{ fontSize: 16, color: NAVY }} />
						<Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600 }}>
							{product?.productCategory ?? '—'}
						</Typography>
					</Stack>
				</Stack>

				<Stack
					direction="row"
					justifyContent="space-between"
					alignItems="center"
					sx={{ mt: 1.25, pt: 1.25, borderTop: '1px solid rgba(148,163,184,0.35)' }}
				>
					<Stack direction="row" spacing={0.75} alignItems="center">
						<RemoveRedEyeIcon sx={{ fontSize: 18, color: NAVY }} />
						<Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600 }}>
							{(product?.productViews ?? 0).toLocaleString()}
						</Typography>
					</Stack>
					<Typography variant="caption" sx={{ color: '#64748b' }}>
						Warranty: <b style={{ color: NAVY }}>{product?.warrantyMonths ?? 0}m</b>
					</Typography>
				</Stack>
			</Box>
		</Stack>
	);
};

export default PopularProductCard;
