
export enum MemberType {
	USER = 'USER', // buyer
	AGENT = 'AGENT', // verified electronics shop (seller role)
	ADMIN = 'ADMIN', // moderator
}

export enum MemberStatus {
	ACTIVE = 'ACTIVE',
	BLOCK = 'BLOCK',
	DELETE = 'DELETE',
}

export enum MemberAuthType {
	PHONE = 'PHONE',
	EMAIL = 'EMAIL',
	TELEGRAM = 'TELEGRAM',
}

