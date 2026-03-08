import { gql } from '@apollo/client';

/**************************
 *         MEMBER         *
 *************************/

export const ADMIN_UPDATE_MEMBER = gql`
	mutation AdminUpdateMember($input: AdminUpdateMemberInput!) {
		adminUpdateMember(input: $input) {
			_id
			accessToken
			createdAt
			deletedAt
			memberAddress
			memberArticles
			memberAuthType
			memberBlocks
			memberComments
			memberDesc
			memberFollowers
			memberFollowings
			memberFullName
			memberImage
			memberLikes
			memberNick
			memberPhone
			memberPoints
			memberProducts
			memberRank
			memberStatus
			memberType
			memberViews
			memberWarnings
			updatedAt
			shopProfile {
				deliveryAvailable
				isVerified
				pickupAvailable
				ratingAvg
				shopAddress
				shopBusinessNumber
				shopCity
				shopName
				totalReviews
				verifiedAt
			}
		}
	}
`;

/**************************
 *        PRODUCT        *
 *************************/

export const ADMIN_UPDATE_PRODUCT = gql`
	mutation AdminUpdateProduct($input: ProductUpdate!) {
		adminUpdateProduct(input: $input) {
			_id
			approvedAt
			brand
			createdAt
			currency
			deletedAt
			deliveryAvailable
			deliveryFee
			memberId
			model
			pickupAvailable
			productCategory
			productComments
			productDesc
			productImages
			productLikes
			productPrice
			productRank
			productStatus
			productTitle
			productViews
			rejectedAt
			sku
			specs
			stockQty
			storeAddress
			storeCity
			updatedAt
			warrantyMonths
			memberData {
				_id
				accessToken
				createdAt
				deletedAt
				memberAddress
				memberArticles
				memberAuthType
				memberBlocks
				memberComments
				memberDesc
				memberFollowers
				memberFollowings
				memberFullName
				memberImage
				memberLikes
				memberNick
				memberPhone
				memberPoints
				memberProducts
				memberRank
				memberStatus
				memberType
				memberViews
				memberWarnings
				updatedAt
				shopProfile {
					deliveryAvailable
					isVerified
					pickupAvailable
					ratingAvg
					shopAddress
					shopBusinessNumber
					shopCity
					shopName
					totalReviews
					verifiedAt
				}
			}
		}
	}
`;

export const ADMIN_REMOVE_PRODUCT = gql`
	mutation AdminRemoveProduct($input: String!) {
		adminRemoveProduct(productId: $input) {
			_id
			approvedAt
			brand
			createdAt
			currency
			deletedAt
			deliveryAvailable
			deliveryFee
			memberId
			model
			pickupAvailable
			productCategory
			productComments
			productDesc
			productImages
			productLikes
			productPrice
			productRank
			productStatus
			productTitle
			productViews
			rejectedAt
			sku
			specs
			stockQty
			storeAddress
			storeCity
			updatedAt
			warrantyMonths
			memberData {
				_id
				accessToken
				createdAt
				deletedAt
				memberAddress
				memberArticles
				memberAuthType
				memberBlocks
				memberComments
				memberDesc
				memberFollowers
				memberFollowings
				memberFullName
				memberImage
				memberLikes
				memberNick
				memberPhone
				memberPoints
				memberProducts
				memberRank
				memberStatus
				memberType
				memberViews
				memberWarnings
				updatedAt
				shopProfile {
					deliveryAvailable
					isVerified
					pickupAvailable
					ratingAvg
					shopAddress
					shopBusinessNumber
					shopCity
					shopName
					totalReviews
					verifiedAt
				}
			}
		}
	}
`;

/**************************
 *      BOARD-ARTICLE     *
 *************************/

export const UPDATE_BOARD_ARTICLE_BY_ADMIN = gql`
	mutation UpdateBoardArticleByAdmin($input: BoardArticleUpdate!) {
		updateBoardArticleByAdmin(input: $input) {
			_id
			articleCategory
			articleComments
			articleContent
			articleGroup
			articleImage
			articleLikes
			articleRefId
			articleStatus
			articleTags
			articleTitle
			articleViews
			createdAt
			memberId
			updatedAt
		}
	}
`;

export const REMOVE_BOARD_ARTICLE_BY_ADMIN = gql`
	mutation RemoveBoardArticleByAdmin($input: String!) {
		removeBoardArticleByAdmin(articleId: $input) {
			_id
			articleCategory
			articleComments
			articleContent
			articleGroup
			articleImage
			articleLikes
			articleRefId
			articleStatus
			articleTags
			articleTitle
			articleViews
			createdAt
			memberId
			updatedAt
		}
	}
`;

/**************************
 *         ORDER          *
 *************************/

export const ADMIN_UPDATE_ORDER = gql`
	mutation AdminUpdateOrder($input: AdminOrderUpdate!) {
		adminUpdateOrder(input: $input) {
			_id
			createdAt
			deliveryAddress
			memberId
			orderCode
			orderDelivery
			orderStatus
			orderSubtotal
			orderTotal
			paymentStatus
			phone
			updatedAt
			adminNotes {
				adminId
				createdAt
				note
			}
		}
	}
`;

/**************************
 *         NOTICE        *
 *************************/

export const ADMIN_CREATE_NOTICE = gql`
	mutation AdminCreateNotice($input: NoticeInput!) {
		adminCreateNotice(input: $input) {
			_id
			authorId
			createdAt
			displayOrder
			isPinned
			noticeCategory
			noticeContent
			noticeStatus
			noticeTitle
			updatedAt
		}
	}
`;

export const ADMIN_UPDATE_NOTICE = gql`
	mutation AdminUpdateNotice($input: NoticeUpdate!) {
		adminUpdateNotice(input: $input) {
			_id
			authorId
			createdAt
			displayOrder
			isPinned
			noticeCategory
			noticeContent
			noticeStatus
			noticeTitle
			updatedAt
		}
	}
`;

export const ADMIN_REMOVE_NOTICE = gql`
	mutation AdminRemoveNotice($input: String!) {
		adminRemoveNotice(noticeId: $input) {
			_id
			authorId
			createdAt
			displayOrder
			isPinned
			noticeCategory
			noticeContent
			noticeStatus
			noticeTitle
			updatedAt
		}
	}
`;

/**************************
 *         COMMENT        *
 *************************/

export const REMOVE_COMMENT_BY_ADMIN = gql`
	mutation RemoveCommentByAdmin($input: String!) {
		removeCommentByAdmin(commentId: $input) {
			_id
			commentContent
			commentGroup
			commentRefId
			commentStatus
			createdAt
			memberId
			parentId
			updatedAt
			replies {
				_id
				commentContent
				commentGroup
				commentRefId
				commentStatus
				createdAt
				memberId
				parentId
				updatedAt
			}
		}
	}
`;
