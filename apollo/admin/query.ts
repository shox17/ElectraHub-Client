import { gql } from '@apollo/client';

/**************************
 *         MEMBER         *
 *************************/

export const GET_ALL_MEMBERS_BY_ADMIN = gql`
	query GetAllMembersByAdmin($input: MembersInquiry!) {
		getAllMembersByAdmin(input: $input) {
			list {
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
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *        PRODUCT        *
 *************************/

export const GET_ALL_PRODUCTS_BY_ADMIN = gql`
	query GetAllProductsByAdmin($input: AllProductsInquiry!) {
		getAllProductsByAdmin(input: $input) {
			list {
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
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *        ORDER           *
 *************************/

export const GET_ALL_ORDERS_BY_ADMIN = gql`
	query GetAllOrdersByAdmin($input: OrdersInquiry!) {
		getAllOrdersByAdmin(input: $input) {
			list {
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
				}
				orderItems {
					_id
					approvedAt
					createdAt
					deliveredAt
					deliveryStatus
					itemPrice
					itemQuantity
					itemTotal
					orderId
					productId
					productNameSnapshot
					refundedAt
					rejectedAt
					returnReason
					returnRequestedAt
					returnStatus
					returnedAt
					shippedAt
					shopId
					updatedAt
				}
				productData {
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
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_ORDER_BY_ID_BY_ADMIN = gql`
	query GetOrderByIdByAdmin($input: String!) {
		getOrderByIdByAdmin(orderId: $input) {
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
			}
			orderItems {
				_id
				approvedAt
				createdAt
				deliveredAt
				deliveryStatus
				itemPrice
				itemQuantity
				itemTotal
				orderId
				productId
				productNameSnapshot
				refundedAt
				rejectedAt
				returnReason
				returnRequestedAt
				returnStatus
				returnedAt
				shippedAt
				shopId
				updatedAt
			}
			productData {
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
			}
		}
	}
`;

export const GET_ORDER_BY_CODE_BY_ADMIN = gql`
	query GetOrderByCodeByAdmin($input: String!) {
		getOrderByCodeByAdmin(orderCode: $input) {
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
			}
			orderItems {
				_id
				approvedAt
				createdAt
				deliveredAt
				deliveryStatus
				itemPrice
				itemQuantity
				itemTotal
				orderId
				productId
				productNameSnapshot
				refundedAt
				rejectedAt
				returnReason
				returnRequestedAt
				returnStatus
				returnedAt
				shippedAt
				shopId
				updatedAt
			}
			productData {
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
			}
		}
	}
`;

/**************************
 *      BOARD-ARTICLE     *
 *************************/

export const GET_ALL_BOARD_ARTICLES_BY_ADMIN = gql`
	query GetAllBoardArticlesByAdmin($input: AllBoardArticlesInquiry!) {
		getAllBoardArticlesByAdmin(input: $input) {
			list {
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
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *         NOTICE        *
 *************************/

export const ADMIN_GET_NOTICES = gql`
	query AdminGetNotices($input: AllNoticesInquiry!) {
		adminGetNotices(input: $input) {
			list {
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
			metaCounter {
				total
			}
		}
	}
`;

export const ADMIN_GET_NOTICE = gql`
	query AdminGetNotice($input: String!) {
		adminGetNotice(noticeId: $input) {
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

export const GET_COMMENTS = gql`
	query GetComments($input: CommentsInquiry!) {
		getComments(input: $input) {
			list {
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
				}
			}
			metaCounter {
				total
			}
		}
	}
`;
