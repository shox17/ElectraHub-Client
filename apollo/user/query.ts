import { gql } from '@apollo/client';

/**************************
 *         MEMBER         *
 *************************/

export const GET_AGENTS = gql`
	query GetAgents($input: ShopsInquiry!) {
		getAgents(input: $input) {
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
				meLiked {
					likeGroup
					likeRefId
					memberId
					myFavorite
				}
				meFollowed {
					followerId
					followingId
					myFollowing
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_MEMBER = gql`
	query GetMember($input: String!) {
		getMember(memberId: $input) {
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
			meLiked {
				likeGroup
				likeRefId
				memberId
				myFavorite
			}
			meFollowed {
				followerId
				followingId
				myFollowing
			}
		}
	}
`;

/**************************
 *        PRODUCT        *
 *************************/

export const GET_PRODUCT = gql`
	query GetProduct($input: String!) {
		getProduct(productId: $input) {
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
			meLiked {
				likeGroup
				likeRefId
				memberId
				myFavorite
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

export const GET_PRODUCTS = gql`
	query GetProducts($input: ProductsInquiry!) {
		getProducts(input: $input) {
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
				meLiked {
					likeGroup
					likeRefId
					memberId
					myFavorite
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_SHOP_PROPERTIES = gql`
	query GetMyProducts($input: ShopProductsInquiry!) {
		getMyProducts(input: $input) {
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
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_FAVORITES = gql`
	query GetFavorites($input: OrdinaryInquiry!) {
		getFavorites(input: $input) {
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

export const GET_VISITED = gql`
	query GetVisited($input: OrdinaryInquiry!) {
		getVisited(input: $input) {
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
 *         ORDER          *
 *************************/

export const GET_MY_ORDER = gql`
	query GetMyOrder($input: String!) {
		getMyOrder(orderId: $input) {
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

export const GET_MY_ORDERS = gql`
	query GetMyOrders($input: OrdersInquiry!) {
		getMyOrders(input: $input) {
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
			metaCounter {
				total
			}
		}
	}
`;

export const GET_SHOP_ORDER = gql`
	query GetShopOrder($input: String!) {
		getShopOrder(orderId: $input) {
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

export const GET_SHOP_ORDERS = gql`
	query GetShopOrders($input: OrdersInquiry!) {
		getShopOrders(input: $input) {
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
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *      BOARD-ARTICLE     *
 *************************/

export const GET_BOARD_ARTICLE = gql`
	query GetBoardArticle($input: String!) {
		getBoardArticle(articleId: $input) {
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
			meLiked {
				likeGroup
				likeRefId
				memberId
				myFavorite
			}
		}
	}
`;

export const GET_BOARD_ARTICLES = gql`
	query GetBoardArticles($input: BoardArticlesInquiry!) {
		getBoardArticles(input: $input) {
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
				meLiked {
					likeGroup
					likeRefId
					memberId
					myFavorite
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *        NOTICE          *
 *************************/

export const GET_NOTICES = gql`
	query GetNotices($input: NoticesInquiry!) {
		getNotices(input: $input) {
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

export const GET_NOTICE = gql`
	query GetNotice($input: String!) {
		getNotice(noticeId: $input) {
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
 *         FOLLOW        *
 *************************/

export const GET_MEMBER_FOLLOWERS = gql`
	query GetMemberFollowers($input: FollowInquiry!) {
		getMemberFollowers(input: $input) {
			list {
				_id
				createdAt
				followerId
				followingId
				updatedAt
				followerData {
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
				meFollowed {
					followerId
					followingId
					myFollowing
				}
				meLiked {
					likeGroup
					likeRefId
					memberId
					myFavorite
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_MEMBER_FOLLOWINGS = gql`
	query GetMemberFollowings($input: FollowInquiry!) {
		getMemberFollowings(input: $input) {
			list {
				_id
				createdAt
				followerId
				followingId
				updatedAt
				followingData {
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
				meLiked {
					likeGroup
					likeRefId
					memberId
					myFavorite
				}
				meFollowed {
					followerId
					followingId
					myFollowing
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *    NOTIFICATION        *
 *************************/

export const GET_MY_NOTIFICATIONS = gql`
	query GetMyNotifications($input: NotificationsInquiry!) {
		getMyNotifications(input: $input) {
			list {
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
				authorData {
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

export const UNREAD_NOTIFICATION_COUNT = gql`
	query UnreadNotificationCount {
		unreadNotificationCount {
			count
		}
	}
`;
