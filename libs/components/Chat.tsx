// @ts-nocheck — TS2590: MUI <Box> + deep nested tree exceeds TypeScript union depth in `next build` / Docker.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
	Avatar,
	Box,
	Fade,
	IconButton,
	InputBase,
	Paper,
	Stack,
	Typography,
} from '@mui/material';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import ChatRoundedIcon from '@mui/icons-material/ChatRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { socketVar, userVar } from '../../apollo/store';
import { Member } from '../types/member/member';
import { Messages, getMemberImageUrl } from '../config';
import { sweetErrorAlert } from '../sweetAlert';

const CHAT_STORAGE_KEY = 'electrahub_livechat_messages_v1';

interface MessagePayload {
	event: string;
	text: string;
	/** May be missing on malformed payloads; normalized when possible */
	memberData?: Member;
}

const NAVY = '#1e3a5f';
const NAVY_LIGHT = 'rgba(30, 58, 95, 0.08)';
const TEXT_MUTED = '#64748b';

/** If server puts full JSON in `text`, show only the user-visible body (e.g. `data`). */
function normalizeMessageText(raw: unknown): string {
	if (raw == null) return '';
	const s = String(raw).trim();
	if (!s) return '';
	if (s.startsWith('{') && (s.includes('"event"') || s.includes('"data"'))) {
		try {
			const o = JSON.parse(s) as { event?: string; data?: unknown; text?: unknown };
			if (typeof o.data === 'string') return o.data.trim();
			if (o.data != null && typeof o.data !== 'object') return String(o.data).trim();
			if (typeof o.text === 'string') return o.text.trim();
		} catch {
			/* fall through */
		}
	}
	return s;
}

/** Socket may send sender id on the envelope, not under memberData._id */
function resolveTopLevelMemberId(raw: Record<string, unknown>): string | undefined {
	const v =
		(typeof raw.memberId === 'string' && raw.memberId.trim()) ||
		(typeof raw.member_id === 'string' && raw.member_id.trim()) ||
		(typeof raw.senderId === 'string' && raw.senderId.trim()) ||
		'';
	return v || undefined;
}

function normalizeMessagePayload(m: MessagePayload): MessagePayload {
	const raw = m as unknown as Record<string, unknown>;
	const topId = resolveTopLevelMemberId(raw);

	let memberData = m.memberData ? normalizeMemberDataFields(m.memberData) : undefined;
	if (memberData) {
		const id = memberData._id ?? topId;
		if (id) {
			memberData = { ...memberData, _id: String(id) } as Member;
		}
	} else if (topId) {
		memberData = normalizeMemberDataFields({
			_id: String(topId),
			memberNick: typeof raw.memberNick === 'string' ? raw.memberNick : '',
			memberFullName: typeof raw.memberFullName === 'string' ? raw.memberFullName : '',
			memberImage: typeof raw.memberImage === 'string' ? raw.memberImage : '',
		} as Member);
	}

	return {
		...m,
		text: normalizeMessageText(m.text),
		memberData,
	};
}

function idsMatch(a?: string | null, b?: string | null): boolean {
	if (a == null || b == null) return false;
	return String(a).trim() === String(b).trim();
}

/** Only for detecting immediate socket echo (same sender + text as previous message). */
function messageDedupeKey(m: MessagePayload): string {
	const raw = m as unknown as Record<string, unknown>;
	const id = m.memberData?._id ?? resolveTopLevelMemberId(raw) ?? 'unknown';
	const t = normalizeMessageText(m.text);
	return `${String(id)}|${t}`;
}

const RECENT_DEDUPE_WINDOW = 12;

/** UI shows "Member" when nick/fullName missing — server often sends a second echo with no name. */
function hasResolvedDisplayName(m: MessagePayload): boolean {
	return senderLabel(m.memberData) !== 'Member';
}

/** Skip ghost echo: same text already shown with a real author name in recent messages. */
function shouldSkipMemberGhostDuplicate(prev: MessagePayload[], incoming: MessagePayload): boolean {
	const t = normalizeMessageText(incoming.text);
	if (!t) return false;
	if (hasResolvedDisplayName(incoming)) return false;

	for (let i = prev.length - 1; i >= 0 && i >= prev.length - RECENT_DEDUPE_WINDOW; i--) {
		if (normalizeMessageText(prev[i].text) !== t) continue;
		if (hasResolvedDisplayName(prev[i])) return true;
	}
	return false;
}

/** Remove trailing "Member"-only stubs with same text before appending a properly attributed message. */
function stripWeakSameTextBeforeStrong(prev: MessagePayload[], incoming: MessagePayload): MessagePayload[] {
	const t = normalizeMessageText(incoming.text);
	if (!t || !hasResolvedDisplayName(incoming)) return prev;

	const start = Math.max(0, prev.length - RECENT_DEDUPE_WINDOW);
	const head = prev.slice(0, start);
	const tail = prev.slice(start).filter((p) => {
		if (normalizeMessageText(p.text) !== t) return true;
		return hasResolvedDisplayName(p);
	});
	return [...head, ...tail];
}

function loadMessagesFromStorage(): MessagePayload[] {
	if (typeof window === 'undefined') return [];
	try {
		const raw = localStorage.getItem(CHAT_STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw) as unknown;
		if (!Array.isArray(parsed)) return [];
		return parsed
			.filter((x): x is MessagePayload => x != null && typeof x === 'object' && 'text' in x)
			.map((x) => normalizeMessagePayload(x as MessagePayload));
	} catch {
		return [];
	}
}

function saveMessagesToStorage(list: MessagePayload[]) {
	if (typeof window === 'undefined') return;
	try {
		localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(list.map(normalizeMessagePayload)));
	} catch {
		/* quota / private mode */
	}
}

function senderLabel(m?: Member | null): string {
	if (!m) return 'Member';
	const nick = m.memberNick?.trim();
	const full = m.memberFullName?.trim();
	if (nick) return nick;
	if (full) return full;
	return 'Member';
}

/** WebSocket payloads may use snake_case or alternate keys. */
function normalizeMemberDataFields(m: Member): Member {
	const r = m as unknown as Record<string, unknown>;
	const imgRaw = m.memberImage ?? r.member_image ?? r.member_avatar ?? r.memberAvatar ?? r.avatar;
	const memberImage = typeof imgRaw === 'string' && imgRaw.trim() ? imgRaw.trim() : m.memberImage;
	return { ...m, memberImage };
}

/**
 * Resolves avatar URL for chat bubbles — same rules as header profile image.
 * Fills missing image for current user from Apollo `userVar` when IDs match.
 */
function resolveChatAvatarSrc(
	memberData: Member | undefined,
	currentUser: { _id?: string; memberImage?: string } | null | undefined,
): string {
	const r = memberData as unknown as Record<string, unknown> | undefined;
	const fromPayload =
		memberData?.memberImage?.trim() ||
		(typeof r?.member_image === 'string' ? r.member_image.trim() : '') ||
		(typeof r?.member_avatar === 'string' ? r.member_avatar.trim() : '') ||
		(typeof r?.avatar === 'string' ? r.avatar.trim() : '');

	let raw = fromPayload;
	if (
		!raw &&
		currentUser?._id &&
		memberData?._id &&
		String(memberData._id) === String(currentUser._id) &&
		currentUser.memberImage
	) {
		raw = currentUser.memberImage;
	}

	return getMemberImageUrl(raw || undefined);
}

const Chat = () => {
	const chatContentRef = useRef<HTMLDivElement>(null);
	const [messagesList, setMessagesList] = useState<MessagePayload[]>([]);
	const [hydrated, setHydrated] = useState(false);
	const [messageInput, setMessageInput] = useState<string>('');
	const [open, setOpen] = useState(false);
	const [openButton, setOpenButton] = useState(false);

	const router = useRouter();
	const user = useReactiveVar(userVar);
	const socket = useReactiveVar(socketVar);

	/** Hydrate from localStorage once on client */
	useEffect(() => {
		const stored = loadMessagesFromStorage();
		if (stored.length > 0) setMessagesList(stored);
		setHydrated(true);
	}, []);

	/** Backfill avatar for your own messages loaded from storage when JWT user image is available */
	useEffect(() => {
		if (!user?._id || !user.memberImage?.trim()) return;
		setMessagesList((prev) =>
			prev.map((m) => {
				if (!m.memberData?._id || String(m.memberData._id) !== String(user._id)) return m;
				if (m.memberData.memberImage?.trim()) return m;
				return normalizeMessagePayload({
					...m,
					memberData: normalizeMemberDataFields({
						...m.memberData,
						memberImage: user.memberImage ?? '',
					}),
				});
			}),
		);
	}, [user?._id, user?.memberImage]);

	/** Persist whenever list changes (after hydration) */
	useEffect(() => {
		if (!hydrated) return;
		saveMessagesToStorage(messagesList);
	}, [messagesList, hydrated]);

	/** Single scroll container — keep view pinned to latest message */
	useEffect(() => {
		const el = chatContentRef.current;
		if (!el) return;
		el.scrollTop = el.scrollHeight;
	}, [messagesList, open]);

	useEffect(() => {
		if (!socket) return;
		socket.onmessage = (msg) => {
			const data = JSON.parse(msg.data);

			switch (data.event) {
				case 'getMessages': {
					const list: MessagePayload[] = (data.list ?? []).map(normalizeMessagePayload);
					setMessagesList((prev) => {
						if (list.length > 0) return list;
						return prev;
					});
					break;
				}
				case 'message': {
					const newMessage = normalizeMessagePayload(data as MessagePayload);
					setMessagesList((prev) => {
						const last = prev[prev.length - 1];
						if (last && messageDedupeKey(last) === messageDedupeKey(newMessage)) return prev;
						if (shouldSkipMemberGhostDuplicate(prev, newMessage)) return prev;
						const base = stripWeakSameTextBeforeStrong(prev, newMessage);
						return [...base, newMessage];
					});
					break;
				}
				default:
					break;
			}
		};
	}, [socket]);

	useEffect(() => {
		const timeoutId = setTimeout(() => setOpenButton(true), 100);
		return () => clearTimeout(timeoutId);
	}, []);

	useEffect(() => {
		setOpenButton(false);
	}, [router.pathname]);

	const handleToggleChat = () => setOpen((v) => !v);

	const getInputMessageHandler = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
		setMessageInput(e.target.value);
	}, []);

	const getKeyHandler = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			onClickHandler();
		}
	};

	const onClickHandler = () => {
		const trimmed = messageInput.trim();
		if (!trimmed) {
			sweetErrorAlert(Messages.error4);
			return;
		}
		/** Show on the right immediately; server echo is deduped */
		if (user?._id) {
			const optimistic = normalizeMessagePayload({
				event: 'message',
				text: trimmed,
				memberData: {
					_id: String(user._id),
					memberNick: user.memberNick ?? '',
					memberFullName: user.memberFullName ?? '',
					memberImage: user.memberImage ?? '',
				} as Member,
			});
			setMessagesList((prev) => {
				const last = prev[prev.length - 1];
				if (last && messageDedupeKey(last) === messageDedupeKey(optimistic)) return prev;
				if (shouldSkipMemberGhostDuplicate(prev, optimistic)) return prev;
				const base = stripWeakSameTextBeforeStrong(prev, optimistic);
				return [...base, optimistic];
			});
		}
		socket?.send(JSON.stringify({ event: 'message', data: trimmed }));
		setMessageInput('');
	};

	return (
		<Box
			sx={{
				position: 'fixed',
				zIndex: 1300,
				left: { xs: 16, sm: 24 },
				bottom: { xs: 16, sm: 24 },
				right: 'auto',
				top: 'auto',
				pointerEvents: 'none',
				'& > *': { pointerEvents: 'auto' },
			}}
		>
			<Fade in={openButton} timeout={400}>
				<Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1.5 }}>
					<Fade in={open} timeout={200} unmountOnExit>
						<Paper
							elevation={0}
							sx={{
								flexDirection: 'column',
								width: { xs: 'min(100vw - 32px, 380px)', sm: 380 },
								maxHeight: 'min(560px, calc(100vh - 100px))',
								borderRadius: '16px',
								overflow: 'hidden',
								border: '1px solid rgba(30, 58, 95, 0.12)',
								boxShadow: '0 16px 48px rgba(15, 23, 42, 0.14), 0 0 1px rgba(15, 23, 42, 0.08)',
								bgcolor: '#f8fafc',
								display: 'flex',
							}}
						>
							<Box
								sx={{
									px: 2,
									py: 1.75,
									background: `linear-gradient(135deg, ${NAVY} 0%, #152a45 100%)`,
									color: '#fff',
									display: 'flex',
									alignItems: 'center',
									gap: 1,
								}}
							>
								<Box
									sx={{
										width: 40,
										height: 40,
										borderRadius: '12px',
										bgcolor: 'rgba(255,255,255,0.12)',
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
										flexShrink: 0,
									}}
								>
									<ChatRoundedIcon sx={{ fontSize: 22 }} />
								</Box>
								<Typography sx={{ fontWeight: 700, fontSize: '1rem', lineHeight: 1.3, letterSpacing: '-0.02em' }}>
									Welcome to Live chat
								</Typography>
							</Box>

							<Box
								ref={chatContentRef}
								id="chat-content"
								sx={{
									flex: 1,
									minHeight: 260,
									maxHeight: 360,
									overflowY: 'auto',
									overflowX: 'hidden',
									px: 1.5,
									py: 1.5,
									bgcolor: '#f1f5f9',
									WebkitOverflowScrolling: 'touch',
								}}
							>
								<Stack spacing={2}>
										<Box sx={{ display: 'flex', justifyContent: 'center', py: 0.5 }}>
											<Typography
												sx={{
													px: 2,
													py: 1,
													borderRadius: '12px',
													bgcolor: NAVY_LIGHT,
													color: NAVY,
													fontSize: '0.8125rem',
													fontWeight: 500,
													textAlign: 'center',
													maxWidth: '90%',
												}}
											>
												Welcome to Live chat
											</Typography>
										</Box>

										{messagesList.map((ele: MessagePayload, index: number) => {
											const memberData = ele.memberData;
											const isMe = Boolean(user?._id && memberData?._id && memberData._id === user._id);
											const displayText = normalizeMessageText(ele.text);
											const avatarSrc = resolveChatAvatarSrc(memberData, user);
											const name = senderLabel(memberData);

											if (isMe) {
												return (
													<Box
														key={`${memberData?._id ?? 'me'}-${index}-${displayText.slice(0, 24)}`}
														sx={{
															display: 'flex',
															justifyContent: 'flex-end',
															width: '100%',
														}}
													>
														<Box
															sx={{
																maxWidth: 'min(85%, 300px)',
																px: 1.5,
																py: 1,
																borderRadius: '14px 14px 4px 14px',
																bgcolor: NAVY,
																color: '#fff',
																fontSize: '0.875rem',
																lineHeight: 1.45,
																wordBreak: 'break-word',
																overflowWrap: 'anywhere',
																boxShadow: '0 4px 14px rgba(30, 58, 95, 0.35)',
																border: '1px solid rgba(255, 255, 255, 0.12)',
															}}
														>
															{displayText}
														</Box>
													</Box>
												);
											}

											return (
												<Stack
													key={`${memberData?._id ?? 'u'}-${index}-${displayText.slice(0, 24)}`}
													direction="row"
													spacing={1.25}
													justifyContent="flex-start"
													alignItems="flex-end"
													sx={{ width: '100%' }}
												>
													<Avatar
														src={avatarSrc}
														alt={name}
														imgProps={{
															onError: (e: React.SyntheticEvent<HTMLImageElement>) => {
																const el = e.currentTarget;
																if (!el.src.endsWith('/img/profile/defaultUser.svg')) {
																	el.src = '/img/profile/defaultUser.svg';
																}
															},
														}}
														sx={{
															width: 36,
															height: 36,
															border: '2px solid #fff',
															boxShadow: '0 2px 8px rgba(15,23,42,0.08)',
														}}
													/>
													<Stack alignItems="flex-start" spacing={0.35} sx={{ maxWidth: 'min(78%, 280px)' }}>
														<Typography
															variant="caption"
															sx={{
																color: TEXT_MUTED,
																fontWeight: 600,
																fontSize: '0.7rem',
																textTransform: 'none',
																px: 0.25,
															}}
														>
															{name}
														</Typography>
														<Box
															sx={{
																px: 1.5,
																py: 1,
																borderRadius: '14px 14px 14px 4px',
																bgcolor: '#fff',
																color: NAVY,
																fontSize: '0.875rem',
																lineHeight: 1.45,
																wordBreak: 'break-word',
																overflowWrap: 'anywhere',
																boxShadow: '0 2px 12px rgba(15, 23, 42, 0.06)',
																border: '1px solid rgba(15, 23, 42, 0.06)',
															}}
														>
															{displayText}
														</Box>
													</Stack>
												</Stack>
											);
										})}
								</Stack>
							</Box>

							<Box
								sx={{
									px: 1.5,
									py: 1.5,
									borderTop: '1px solid rgba(15, 23, 42, 0.06)',
									bgcolor: '#fff',
									display: 'flex',
									alignItems: 'center',
									gap: 1,
									flexShrink: 0,
								}}
							>
								<InputBase
									fullWidth
									placeholder="Type a message…"
									value={messageInput}
									onChange={getInputMessageHandler}
									onKeyDown={getKeyHandler}
									sx={{
										flex: 1,
										minWidth: 0,
										px: 2,
										py: 1.25,
										borderRadius: '12px',
										bgcolor: '#f1f5f9',
										fontSize: '0.875rem',
										color: NAVY,
										'& .MuiInputBase-input': {
											color: `${NAVY} !important`,
											WebkitTextFillColor: `${NAVY}`,
											caretColor: NAVY,
										},
										'& .MuiInputBase-input::placeholder': {
											color: TEXT_MUTED,
											opacity: 1,
										},
									}}
								/>
								<IconButton
									onClick={onClickHandler}
									sx={{
										bgcolor: NAVY,
										color: '#fff',
										width: 44,
										height: 44,
										'&:hover': { bgcolor: '#16324d' },
									}}
									aria-label="Send message"
								>
									<SendRoundedIcon fontSize="small" />
								</IconButton>
							</Box>
						</Paper>
					</Fade>

					<IconButton
						onClick={handleToggleChat}
						sx={{
							width: 56,
							height: 56,
							bgcolor: '#fff',
							color: NAVY,
							boxShadow: '0 8px 28px rgba(15, 23, 42, 0.18)',
							border: '1px solid rgba(30, 58, 95, 0.1)',
							'&:hover': {
								bgcolor: '#fff',
								transform: 'scale(1.04)',
								boxShadow: '0 12px 32px rgba(15, 23, 42, 0.22)',
							},
							transition: 'transform 0.2s ease, box-shadow 0.2s ease',
						}}
						aria-label={open ? 'Close chat' : 'Open chat'}
					>
						{open ? <CloseRoundedIcon /> : <ChatRoundedIcon />}
					</IconButton>
				</Box>
			</Fade>
		</Box>
	);
};

export default Chat;
