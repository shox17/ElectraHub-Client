import React from 'react';
import Link from 'next/link';
import {
	TableCell,
	TableHead,
	TableBody,
	TableRow,
	Table,
	TableContainer,
	Button,
	Menu,
	Fade,
	MenuItem,
	Paper,
} from '@mui/material';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import { Stack } from '@mui/material';
import { Member } from '../../../types/member/member';
import { getMemberImageUrl } from '../../../config';
import { MemberStatus, MemberType } from '../../../enums/member.enum';

const NAVY = '#1e3a5f';

interface Data {
	id: string;
	nickname: string;
	fullname: string;
	phone: string;
	type: string;
	state: string;
	warning: string;
	block: string;
}

interface HeadCell {
	disablePadding: boolean;
	id: keyof Data;
	label: string;
	numeric: boolean;
}

const headCells: readonly HeadCell[] = [
	{ id: 'id', numeric: true, disablePadding: false, label: 'MB ID' },
	{ id: 'nickname', numeric: true, disablePadding: false, label: 'NICK NAME' },
	{ id: 'fullname', numeric: false, disablePadding: false, label: 'FULL NAME' },
	{ id: 'phone', numeric: true, disablePadding: false, label: 'PHONE' },
	{ id: 'type', numeric: false, disablePadding: false, label: 'MEMBER TYPE' },
	{ id: 'warning', numeric: false, disablePadding: false, label: 'WARNINGS' },
	{ id: 'block', numeric: false, disablePadding: false, label: 'BLOCKS' },
	{ id: 'state', numeric: false, disablePadding: false, label: 'STATUS' },
];

function EnhancedTableHead() {
	return (
		<TableHead>
			<TableRow
				sx={{
					bgcolor: '#f1f5f9',
					'& th': {
						borderBottom: '1px solid #e2e8f0',
						py: 1.5,
						fontSize: 11,
						fontWeight: 700,
						letterSpacing: '0.06em',
						color: '#64748b',
						textTransform: 'uppercase',
					},
				}}
			>
				{headCells.map((headCell) => (
					<TableCell key={headCell.id} align={headCell.numeric ? 'left' : 'center'} padding={headCell.disablePadding ? 'none' : 'normal'}>
						{headCell.label}
					</TableCell>
				))}
				<TableCell align="center" sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', textTransform: 'uppercase' }}>
					Actions
				</TableCell>
			</TableRow>
		</TableHead>
	);
}

interface MemberPanelListType {
	members: Member[];
	anchorEl: Record<string, HTMLElement | null>;
	menuIconClickHandler: (e: React.MouseEvent<HTMLElement>, key: string) => void;
	menuIconCloseHandler: () => void;
	updateMemberHandler: (input: { _id: string; memberType?: string; memberStatus?: string }) => void;
}

export const MemberPanelList = (props: MemberPanelListType) => {
	const { members, anchorEl, menuIconClickHandler, menuIconCloseHandler, updateMemberHandler } = props;

	const statusColor = (s: string) => {
		switch (s) {
			case MemberStatus.ACTIVE:
				return '#16a34a';
			case MemberStatus.BLOCK:
				return '#ca8a04';
			case MemberStatus.DELETE:
				return '#64748b';
			default:
				return '#2563eb';
		}
	};

	return (
		<Stack>
			<TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
				<Table sx={{ minWidth: 960 }} aria-labelledby="tableTitle" size="medium">
					<EnhancedTableHead />
					<TableBody>
						{members.length === 0 && (
							<TableRow>
								<TableCell align="center" colSpan={9}>
									<Typography color="text.secondary" py={4}>
										No members found.
									</Typography>
								</TableCell>
							</TableRow>
						)}

						{members.length !== 0 &&
							members.map((member: Member, index: number) => {
								const member_image = getMemberImageUrl(member.memberImage);
								const typeKey = `type-${member._id}`;
								const statusKey = `status-${member._id}`;
								const stripe = index % 2 === 1 ? 'rgba(241, 245, 249, 0.6)' : '#fff';

								return (
									<TableRow
										key={member?._id}
										sx={{
											bgcolor: stripe,
											'&:hover': { bgcolor: 'rgba(30, 58, 95, 0.04)' },
											'&:last-child td': { borderBottom: 0 },
										}}
									>
										<TableCell align="left" sx={{ color: '#334155', fontSize: 13 }}>
											{member._id}
										</TableCell>

										<TableCell align="left" className="name" sx={{ fontSize: 13 }}>
											<Stack direction="row" alignItems="center">
												<Link href={`/member?memberId=${member._id}`}>
													<Avatar alt="" src={member_image} sx={{ width: 36, height: 36, mr: 1.5 }} />
												</Link>
												<Link href={`/member?memberId=${member._id}`} style={{ color: NAVY, fontWeight: 500, textDecoration: 'none' }}>
													{member.memberNick}
												</Link>
											</Stack>
										</TableCell>

										<TableCell align="center" sx={{ color: '#475569', fontSize: 13 }}>
											{member.memberFullName ?? '—'}
										</TableCell>
										<TableCell align="left" sx={{ color: '#475569', fontSize: 13 }}>
											{member.memberPhone}
										</TableCell>

										<TableCell align="center">
											<Button
												size="small"
												onClick={(e: React.MouseEvent<HTMLElement>) => menuIconClickHandler(e, typeKey)}
												sx={{
													textTransform: 'none',
													fontWeight: 600,
													fontSize: 12,
													color: NAVY,
													bgcolor: 'rgba(30, 58, 95, 0.08)',
													borderRadius: 2,
													minWidth: 88,
													'&:hover': { bgcolor: 'rgba(30, 58, 95, 0.14)' },
												}}
											>
												{member.memberType}
											</Button>

											<Menu
												className="menu-modal"
												MenuListProps={{ 'aria-labelledby': 'fade-button' }}
												anchorEl={anchorEl[typeKey]}
												open={Boolean(anchorEl[typeKey])}
												onClose={menuIconCloseHandler}
												TransitionComponent={Fade}
												sx={{ p: 1 }}
											>
												{Object.values(MemberType)
													.filter((ele) => ele !== member?.memberType)
													.map((type: string) => (
														<MenuItem onClick={() => updateMemberHandler({ _id: member._id, memberType: type })} key={type}>
															<Typography variant="subtitle1" component="span">
																{type}
															</Typography>
														</MenuItem>
													))}
											</Menu>
										</TableCell>

										<TableCell align="center" sx={{ color: '#475569' }}>
											{member.memberWarnings}
										</TableCell>
										<TableCell align="center" sx={{ color: '#475569' }}>
											{member.memberBlocks}
										</TableCell>
										<TableCell align="center">
											<Button
												size="small"
												onClick={(e: React.MouseEvent<HTMLElement>) => menuIconClickHandler(e, statusKey)}
												sx={{
													textTransform: 'none',
													fontWeight: 600,
													fontSize: 12,
													color: statusColor(member.memberStatus),
													bgcolor: 'transparent',
													'&:hover': { bgcolor: 'rgba(15, 23, 42, 0.06)' },
												}}
											>
												{member.memberStatus}
											</Button>

											<Menu
												className="menu-modal"
												MenuListProps={{ 'aria-labelledby': 'fade-button' }}
												anchorEl={anchorEl[statusKey]}
												open={Boolean(anchorEl[statusKey])}
												onClose={menuIconCloseHandler}
												TransitionComponent={Fade}
												sx={{ p: 1 }}
											>
												{Object.values(MemberStatus)
													.filter((ele: string) => ele !== member?.memberStatus)
													.map((status: string) => (
														<MenuItem onClick={() => updateMemberHandler({ _id: member._id, memberStatus: status })} key={status}>
															<Typography variant="subtitle1" component="span">
																{status}
															</Typography>
														</MenuItem>
													))}
											</Menu>
										</TableCell>

										<TableCell align="center">
											<Button
												component={Link}
												href={`/member?memberId=${member._id}`}
												variant="contained"
												size="small"
												sx={{
													bgcolor: NAVY,
													textTransform: 'none',
													fontWeight: 600,
													borderRadius: 2,
													px: 2,
													boxShadow: 'none',
													fontSize: 13,
													'&:hover': { bgcolor: '#152a45', boxShadow: 'none' },
												}}
											>
												Manage
											</Button>
										</TableCell>
									</TableRow>
								);
							})}
					</TableBody>
				</Table>
			</TableContainer>
		</Stack>
	);
};
