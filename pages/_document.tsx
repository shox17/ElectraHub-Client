import Document, { DocumentContext, Head, Html, Main, NextScript } from 'next/document';
import React from 'react';

const OG_TITLE = 'ElectraHub';
/** Short line for social cards (Telegram, Facebook, etc.) */
const OG_DESCRIPTION =
	'Buy and sell electronics in South Korea — trusted shops, secure checkout, and best prices on ElectraHub.';
const SEO_DESCRIPTION =
	'Buy and sell electronics anywhere anytime in South Korea. Best gadgets at best prices on ElectraHub | ' +
	'Покупайте и продавайте электронику в любой точке Южной Кореи в любое время. Лучшие гаджеты по лучшим ценам на ElectraHub | ' +
	'대한민국 언제 어디서나 전자기기를 사고팔 수 있습니다. ElectraHub에서 최적의 가격으로 최고의 전자기기를 만나보세요';

/** Resolve absolute site origin for OG/Twitter (requires absolute og:image URLs). */
function resolveSiteUrl(ctx: DocumentContext): string {
	const fromEnv = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/$/, '');
	if (fromEnv) return fromEnv;

	const vercel = process.env.VERCEL_URL?.trim();
	if (vercel) return `https://${vercel.replace(/^https?:\/\//, '')}`;

	const req = ctx.req;
	if (req) {
		const xfProto = req.headers['x-forwarded-proto'];
		const proto = (Array.isArray(xfProto) ? xfProto[0] : xfProto) || 'http';
		const hostRaw = req.headers['x-forwarded-host'] || req.headers.host;
		const host = Array.isArray(hostRaw) ? hostRaw[0] : hostRaw;
		if (host && typeof host === 'string') {
			const p = String(proto).split(',')[0].trim();
			const h = host.split(',')[0].trim();
			return `${p}://${h}`;
		}
	}

	return '';
}

type DocumentProps = { siteUrl: string };

export default class MyDocument extends Document<DocumentProps> {
	static async getInitialProps(ctx: DocumentContext) {
		const initialProps = await Document.getInitialProps(ctx);
		const siteUrl = resolveSiteUrl(ctx);
		return { ...initialProps, siteUrl };
	}

	render() {
		const siteUrl = this.props.siteUrl || '';
		const ogImage = siteUrl ? `${siteUrl}/img/logo/logoWhite.png` : '';
		const ogUrl = siteUrl || undefined;

		return (
			<Html lang="en">
				<Head>
					<meta name="robots" content="index,follow" />
					<link rel="icon" type="image/png" href="/img/logo/favicon.png" />

					<meta
						name="keyword"
						content="ElectraHub, buy electronics, sell electronics, gadgets, laptops, smartphones, South Korea"
					/>
					<meta name="description" content={SEO_DESCRIPTION} />

					{/* Open Graph — link previews (Telegram, Facebook, Slack, etc.) */}
					<meta property="og:site_name" content={OG_TITLE} />
					<meta property="og:type" content="website" />
					<meta property="og:title" content={OG_TITLE} />
					<meta property="og:description" content={OG_DESCRIPTION} />
					<meta property="og:locale" content="en_US" />
					{ogUrl ?
						<meta property="og:url" content={ogUrl} />
					:	null}
					{ogImage ?
						<>
							<meta property="og:image" content={ogImage} />
							<meta property="og:image:alt" content={`${OG_TITLE} logo — electronics marketplace`} />
						</>
					:	null}

					{/* Twitter / X */}
					<meta name="twitter:card" content="summary_large_image" />
					<meta name="twitter:title" content={OG_TITLE} />
					<meta name="twitter:description" content={OG_DESCRIPTION} />
					{ogImage ? <meta name="twitter:image" content={ogImage} /> : null}
				</Head>
				<body>
					<Main />
					<NextScript />
				</body>
			</Html>
		);
	}
}
