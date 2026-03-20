/* =========================================================
   API URL
========================================================= */

export const REACT_APP_API_URL = `${process.env.REACT_APP_API_URL}`;

const DEFAULT_AVATAR = '/img/profile/defaultUser.svg';

export function getMemberImageUrl(memberImage: string | undefined | null): string {
    // 1. 기본 이미지 처리 (Handling default images)
    if (!memberImage || memberImage === 'default' || memberImage === DEFAULT_AVATAR) {
        return DEFAULT_AVATAR;
    }

    // 2. 외부 링크인 경우 (If it's an external link)
    if (memberImage.startsWith('http')) {
        return memberImage;
    }

    // 3. Next.js 환경 변수 사용 (Using Next.js Environment Variable)
    // 중요: .env 파일에 NEXT_PUBLIC_API_URL이 정의되어 있어야 합니다.
    // Important: NEXT_PUBLIC_API_URL must be defined in your .env file.
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3007';

    // 4. 경로 결합 (Path Combination)
    // DB의 "uploads/members/..."와 baseUrl을 안전하게 합칩니다.
    // Safely combine "uploads/members/..." from DB with baseUrl.
    const cleanBase = baseUrl.replace(/\/$/, ''); // 끝 슬래시 제거 (Remove trailing slash)
    const cleanPath = memberImage.replace(/^\//, ''); // 앞 슬래시 제거 (Remove leading slash)

    const finalUrl = `${cleanBase}/${cleanPath}`;
    
    // 디버깅을 위해 콘솔에 출력해 보세요 (Check the console for debugging)
    // console.log("Final Avatar URL:", finalUrl); 
    
    return finalUrl;
}

/* =========================================================
   PRODUCT OPTIONS
========================================================= */

/**
 * Used for UI toggles / filters
 */
export const availableProductOptions = [
	'pickupAvailable',
	'deliveryAvailable',
	'inStockOnly',
];

/* =========================================================
   WARRANTY YEARS
========================================================= */

export const warrantyYearOptions: string[] = [];

for (let i = 0; i <= 5; i++) {
	warrantyYearOptions.push(String(i));
}

/* =========================================================
   UI MESSAGES
========================================================= */

export const Messages = {
	error1: 'Something went wrong!',
	error2: 'Please login first!',
	error3: 'Please fulfill all inputs!',
	error4: 'Message is empty!',
	error5: 'Only images with jpeg, jpg, png format allowed!',
	orderSuccess: 'Order created successfully!',
};

/* =========================================================
   RANKING CONFIG
========================================================= */

export const topSellerRank = 2;

export const topProductRank = 2;