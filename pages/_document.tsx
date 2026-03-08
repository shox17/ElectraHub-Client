import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
	return (
		<Html lang="en">
			<Head>
				<meta name="robots" content="index,follow" />
				<link rel="icon" type="image/png" href="/img/logo/favicon.png" />

				{/* SEO */}
				<meta
					name="keyword"
					content={'ElectraHub, buy electronics, sell electronics, gadgets, laptops, smartphones, South Korea'}
				/>
				<meta
					name={'description'}
					content={
						'Buy and sell electronics anywhere anytime in South Korea. Best gadgets at best prices on ElectraHub | ' +
						'Покупайте и продавайте электронику в любой точке Южной Кореи в любое время. Лучшие гаджеты по лучшим ценам на ElectraHub | ' +
						'대한민국 언제 어디서나 전자기기를 사고팔 수 있습니다. ElectraHub에서 최적의 가격으로 최고의 전자기기를 만나보세요'
					}
				/>
			</Head>
			<body>
				<Main />
				<NextScript />
			</body>
		</Html>
	);
}