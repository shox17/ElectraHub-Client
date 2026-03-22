import Swal, { SweetAlertOptions } from 'sweetalert2';
import 'animate.css';
import { Messages } from './config';

const PREMIUM_BACKDROP = 'rgba(15, 23, 42, 0.48)';

const premiumAnim = {
	showClass: {
		popup: 'animate__animated animate__fadeInDown animate__faster',
		backdrop: 'animate__animated animate__fadeIn animate__faster',
	},
	hideClass: {
		popup: 'animate__animated animate__fadeOutUp animate__faster',
		backdrop: 'animate__animated animate__fadeOut animate__faster',
	},
} as const;

/** Merge user options with shared premium navy modal styling */
function mergePremium(opts: SweetAlertOptions = {}): SweetAlertOptions {
	const { customClass: userClass, ...rest } = opts;
	const uc = userClass && typeof userClass === 'object' ? { ...userClass } : {};
	const popupExtra = typeof uc.popup === 'string' ? uc.popup : '';
	delete uc.popup;

	return {
		buttonsStyling: false,
		backdrop: PREMIUM_BACKDROP,
		...premiumAnim,
		...rest,
		customClass: {
			title: 'swal-premium-title',
			htmlContainer: 'swal-premium-html',
			actions: 'swal-premium-actions',
			confirmButton: 'swal-premium-confirm',
			cancelButton: 'swal-premium-cancel',
			...uc,
			popup: ['swal-premium-popup', popupExtra].filter(Boolean).join(' ').trim(),
		},
	};
}

const LOGOUT_ICON_SVG = `
<svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.59L17 17l5-5-5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" fill="#1e3a5f"/>
</svg>`;

export const sweetErrorHandling = async (err: any) => {
	await Swal.fire(
		mergePremium({
			icon: 'error',
			text: err.message,
			showConfirmButton: false,
		}),
	);
};

export const sweetTopSuccessAlert = async (msg: string, duration: number = 2000) => {
	await Swal.fire(
		mergePremium({
			position: 'center',
			icon: 'success',
			title: msg.replace('Definer: ', ''),
			showConfirmButton: false,
			timer: duration,
		}),
	);
};

export const sweetContactAlert = async (msg: string, duration: number = 10000) => {
	await Swal.fire(
		mergePremium({
			icon: false,
			title: msg,
			showConfirmButton: false,
			timer: duration,
		}),
	);
};

export const sweetConfirmAlert = (msg: string): Promise<boolean> => {
	return Swal.fire(
		mergePremium({
			icon: 'question',
			text: msg,
			showCancelButton: true,
			showConfirmButton: true,
			confirmButtonText: 'OK',
			cancelButtonText: 'Cancel',
			reverseButtons: true,
		}),
	).then((response) => !!response?.isConfirmed);
};

export const sweetLogoutConfirmAlert = (): Promise<boolean> => {
	return Swal.fire(
		mergePremium({
			icon: false,
			title: 'Sign out?',
			text: 'You will be signed out of your account. You can sign in again anytime.',
			showCancelButton: true,
			showConfirmButton: true,
			confirmButtonText: 'Log out',
			cancelButtonText: 'Stay signed in',
			focusCancel: true,
			reverseButtons: true,
			customClass: {
				popup: 'swal-logout-popup',
			},
			didOpen: (popup) => {
				const title = popup.querySelector('.swal2-title');
				if (title && !popup.querySelector('.swal-logout-icon')) {
					const wrap = document.createElement('div');
					wrap.className = 'swal-logout-icon';
					wrap.innerHTML = LOGOUT_ICON_SVG;
					title.parentNode?.insertBefore(wrap, title);
				}
			},
		}),
	).then((response) => !!response?.isConfirmed);
};

const ORDER_CONFIRM_ICON_SVG = `
<svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M7 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.15.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12L8.1 13h7.45c.75 0 1.41-.41 1.75-1.03L21.7 4H5.21l-.94-2H1zm16 16c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" fill="#1e3a5f"/>
</svg>`;

/** After order is created: choose Pay (checkout) or Cancel order — same premium modal style as logout. */
export type PostOrderChoice = 'pay' | 'cancel' | 'dismiss';

export type PostOrderConfirmParams = {
	orderCode: string;
	totalFormatted: string;
};

function escapeHtmlForSwal(s: string): string {
	return s
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

/** Shows order code + total; auto-closes after timer (counts as dismiss). Caller should redirect to My Orders in all cases. */
export const sweetPostOrderConfirmAlert = (params: PostOrderConfirmParams): Promise<PostOrderChoice> => {
	const code = escapeHtmlForSwal(params.orderCode);
	const total = escapeHtmlForSwal(params.totalFormatted);
	const html = `
		<div style="text-align:left;margin-top:4px;line-height:1.55;color:#334155;font-size:15px;">
			<div style="margin-bottom:14px;">
				<div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;text-transform:uppercase;margin-bottom:6px;">Order code</div>
				<div style="font-family:ui-monospace,Menlo,monospace;font-size:13px;word-break:break-all;user-select:all;color:#1e3a5f;font-weight:600;">${code}</div>
			</div>
			<div>
				<div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;text-transform:uppercase;margin-bottom:6px;">Total</div>
				<div style="font-size:18px;font-weight:800;color:#1e3a5f;">${total}</div>
			</div>
		</div>
		<p style="margin:16px 0 0;color:#64748b;font-size:14px;line-height:1.5;">Cancel this order or complete payment. You’ll be taken to My orders shortly.</p>
	`;

	return Swal.fire(
		mergePremium({
			icon: false,
			title: 'Order created',
			html,
			showCancelButton: true,
			showConfirmButton: true,
			confirmButtonText: 'Pay',
			cancelButtonText: 'Cancel order',
			focusCancel: true,
			reverseButtons: true,
			allowOutsideClick: true,
			timer: 20000,
			timerProgressBar: true,
			customClass: {
				popup: 'swal-logout-popup',
			},
			didOpen: (popup) => {
				const title = popup.querySelector('.swal2-title');
				if (title && !popup.querySelector('.swal-order-confirm-icon')) {
					const wrap = document.createElement('div');
					wrap.className = 'swal-order-confirm-icon swal-logout-icon';
					wrap.innerHTML = ORDER_CONFIRM_ICON_SVG;
					title.parentNode?.insertBefore(wrap, title);
				}
			},
		}),
	).then((result) => {
		if (result.isConfirmed) return 'pay';
		if (result.dismiss === Swal.DismissReason.cancel) return 'cancel';
		return 'dismiss';
	});
};

export const sweetLoginConfirmAlert = (msg: string): Promise<boolean> => {
	return Swal.fire(
		mergePremium({
			icon: 'question',
			text: msg,
			showCancelButton: true,
			showConfirmButton: true,
			confirmButtonText: 'Login',
			cancelButtonText: 'Cancel',
			reverseButtons: true,
		}),
	).then((response) => !!response?.isConfirmed);
};

export const sweetErrorAlert = async (msg: string, duration: number = 3000) => {
	await Swal.fire(
		mergePremium({
			icon: 'error',
			title: msg,
			showConfirmButton: false,
			timer: duration,
		}),
	);
};

export const sweetMixinErrorAlert = (msg: string, duration: number = 3000) => {
	return sweetErrorAlert(msg, duration);
};

export const sweetMixinSuccessAlert = async (msg: string, duration: number = 2000) => {
	await Swal.fire(
		mergePremium({
			icon: 'success',
			title: msg,
			showConfirmButton: false,
			timer: duration,
		}),
	);
};

export const sweetBasicAlert = async (text: string) => {
	await Swal.fire(
		mergePremium({
			text,
			showConfirmButton: true,
			confirmButtonText: 'OK',
			customClass: {
				actions: 'swal-premium-actions swal-premium-actions--single',
			},
		}),
	);
};

export const sweetErrorHandlingForAdmin = async (err: any) => {
	const errorMessage = err.message ?? Messages.error1;
	await Swal.fire(
		mergePremium({
			icon: 'error',
			text: errorMessage,
			showConfirmButton: false,
		}),
	);
};

export const sweetTopSmallSuccessAlert = async (
	msg: string,
	duration: number = 2000,
	enable_forward: boolean = false,
) => {
	const Toast = Swal.mixin({
		toast: true,
		position: 'top-end',
		showConfirmButton: false,
		timer: duration,
		timerProgressBar: true,
		background: '#fff',
		customClass: {
			popup: 'swal-premium-toast',
		},
	});

	await Toast.fire({
		icon: 'success',
		title: msg,
	});

	if (enable_forward) {
		window.location.reload();
	}
};
