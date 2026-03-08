
export enum ProductCategory {
	PHONE = 'PHONE',
	LAPTOP = 'LAPTOP',
	TABLET = 'TABLET',
	WEARABLE = 'WEARABLE',
	MONITOR = 'MONITOR',
	ACCESSORY = 'ACCESSORY',
}

export enum ProductStatus {
	DRAFT = 'DRAFT', // shop saved but not submitted
	PENDING = 'PENDING', // waiting admin approval
	ACTIVE = 'ACTIVE', // visible in marketplace
	OUT_OF_STOCK = 'OUT_OF_STOCK',
	REJECTED = 'REJECTED', // admin rejected
	DELETE = 'DELETE', // soft delete
}

export enum StoreCity {
	SEOUL = 'SEOUL',
	BUSAN = 'BUSAN',
	INCHEON = 'INCHEON',
	DAEGU = 'DAEGU',
	GYEONGJU = 'GYEONGJU',
	GWANGJU = 'GWANGJU',
	JEONJU = 'JEONJU',
	DAEJEON = 'DAEJEON',
	JEJU = 'JEJU',
}
