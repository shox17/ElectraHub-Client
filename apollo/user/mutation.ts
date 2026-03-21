import { gql } from '@apollo/client';

/**************************
 *         MEMBER         *
 *************************/

export const SIGN_UP = gql`
	mutation Signup($input: MemberInput!) {
		signup(input: $input) {
			_id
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
			deletedAt
			createdAt
			accessToken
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

export const LOGIN = gql`
	mutation Login($input: LoginInput!) {
		login(input: $input) {
			_id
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
			accessToken
			createdAt
			deletedAt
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

export const REFRESH_TOKEN = gql`
	mutation RefreshToken {
		refreshToken
	}
`;

export const LOGOUT = gql`
	mutation Logout {
		logout
	}
`;

export const UPDATE_MY_PROFILE = gql`
	mutation UpdateMyProfile($input: UpdateMyProfileInput!) {
		updateMyProfile(input: $input) {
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

export const UPDATE_MY_SHOP_PROFILE = gql`
	mutation UpdateMyShopProfile($input: UpdateMyShopProfileInput!) {
		updateMyShopProfile(input: $input) {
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

export const LIKE_TARGET_MEMBER = gql`
	mutation LikeTargetMember($input: String!) {
		likeTargetMember(memberId: $input) {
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
 *        PRODUCT       *
 *************************/

export const CREATE_PRODUCT = gql`
	mutation CreateProduct($input: ProductInput!) {
		createProduct(input: $input) {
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
`;

export const UPDATE_MY_PRODUCT = gql`
	mutation UpdateMyProduct($input: ProductUpdate!) {
		updateMyProduct(input: $input) {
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
`;

export const LIKE_TARGET_PRODUCT = gql`
	mutation LikeTargetProduct($input: String!) {
		likeTargetProduct(productId: $input) {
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
`;

/**************************
 *      ORDER     *
 *************************/

export const CREATE_ORDER = gql`
	mutation CreateOrder($input: CreateOrderInput!) {
		createOrder(input: $input) {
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
		}
	}
`;

export const CANCEL_ORDER = gql`
	mutation CancelOrder($input: CancelOrderInput!) {
		cancelOrder(input: $input) {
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
			orderItems {
				_id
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

export const CHECKOUT_ORDER = gql`
	mutation CheckoutOrder($input: String!) {
		checkoutOrder(orderId: $input) {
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
			orderItems {
				_id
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

export const REQUEST_RETURN_ITEM = gql`
	mutation RequestReturnItem($input: RequestReturnItemInput!) {
		requestReturnItem(input: $input) {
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
			orderItems {
				_id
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

export const UPDATE_ORDERITEM_DELIVERY = gql`
	mutation UpdateOrderItemDelivery($input: UpdateOrderItemDeliveryInput!) {
		updateOrderItemDelivery(input: $input) {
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
			orderItems {
				_id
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
	}
`;

export const UPDATE_ORDERITEM_RETURN_STATUS = gql`
	mutation UpdateOrderItemReturnStatus($input: ShopUpdateOrderItemReturnInput!) {
		updateOrderItemReturnStatus(input: $input) {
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
				createdAt
				deliveredAt
				deliveryStatus
				itemPrice
				itemQuantity
				itemTotal
				orderId
				productId
				productNameSnapshot
				approvedAt
				rejectedAt
				refundedAt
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

export const CREATE_BOARD_ARTICLE = gql`
	mutation CreateBoardArticle($input: BoardArticleInput!) {
		createBoardArticle(input: $input) {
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

export const UPDATE_BOARD_ARTICLE = gql`
	mutation UpdateBoardArticle($input: BoardArticleUpdate!) {
		updateBoardArticle(input: $input) {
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

export const LIKE_TARGET_BOARD_ARTICLE = gql`
	mutation LikeTargetBoardArticle($input: String!) {
		likeTargetBoardArticle(articleId: $input) {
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
 *         COMMENT        *
 *************************/

export const CREATE_COMMENT = gql`
	mutation CreateComment($input: CommentInput!) {
		createComment(input: $input) {
			_id
			commentContent
			commentGroup
			commentRefId
			commentStatus
			createdAt
			memberId
			updatedAt
			parentId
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

export const UPDATE_COMMENT = gql`
	mutation UpdateComment($input: CommentUpdate!) {
		updateComment(input: $input) {
			_id
			commentContent
			commentGroup
			commentRefId
			commentStatus
			createdAt
			memberId
			updatedAt
			parentId
		}
	}
`;

/**************************
 *         FOLLOW        *
 *************************/

export const SUBSCRIBE = gql`
	mutation Subscribe($input: FollowInput!) {
		subscribe(input: $input) {
			_id
			createdAt
			followerId
			followingId
			updatedAt
		}
	}
`;

export const UNSUBSCRIBE = gql`
	mutation Unsubscribe($input: FollowInput!) {
		unsubscribe(input: $input) {
			_id
			createdAt
			followerId
			followingId
			updatedAt
		}
	}
`;

/**************************
 *     NOTIFICATION       *
 *************************/

export const MARK_NOTIFICATION_READ = gql`
	mutation MarkNotificationRead($input: MarkNotificationReadInput!) {
		markNotificationRead(input: $input) {
			_id
			articleId
			authorId
			createdAt
			deletedAt
			isArchived
			notificationDesc
			notificationGroup
			notificationStatus
			notificationTitle
			notificationType
			orderId
			productId
			readAt
			receiverId
			updatedAt
		}
	}
`;

export const MARK_ALL_NOTIFICATIONS_READ = gql`
	mutation MarkAllNotificationsRead {
		markAllNotificationsRead
	}
`;

export const ARCHIVE_NOTIFICATION = gql`
	mutation ArchiveNotification($input: ArchiveNotificationInput!) {
		archiveNotification(input: $input) {
			_id
			articleId
			authorId
			createdAt
			deletedAt
			isArchived
			notificationDesc
			notificationGroup
			notificationStatus
			notificationTitle
			notificationType
			orderId
			productId
			readAt
			receiverId
			updatedAt
		}
	}
`;

export const DELETE_NOTIFICATION = gql`
	mutation DeleteNotification($input: DeleteNotificationInput!) {
		deleteNotification(input: $input)
	}
`;

export const UNARCHIVE_NOTIFICATION = gql`
	mutation UnarchiveNotification($input: UnarchiveNotificationInput!) {
		unarchiveNotification(input: $input) {
			_id
			articleId
			authorId
			createdAt
			deletedAt
			isArchived
			notificationDesc
			notificationGroup
			notificationStatus
			notificationTitle
			notificationType
			orderId
			productId
			readAt
			receiverId
			updatedAt
		}
	}
`;
