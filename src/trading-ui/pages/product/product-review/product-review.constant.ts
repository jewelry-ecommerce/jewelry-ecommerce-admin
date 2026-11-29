import { type ProductReview, ProductReviewStatus } from './product-review.interface';

/** Thesis: review gắn đơn đã giao → auto APPROVED; admin chỉ xem + reply. */
export const PRODUCT_REVIEW_STATUS_TABS = [
  { value: ProductReviewStatus.APPROVED, label: 'Đánh giá', count: 38 },
];

export const MOCK_PRODUCT_REVIEWS: ProductReview[] = [
  {
    id: '1',
    authorName: 'Phan Văn Đức',
    orderCode: 'ORD-20251231-1001',
    productName: 'Nhẫn cặp bạc Love Forever',
    productSku: 'RG-LOVE-PAIR-925',
    productImage: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=200&auto=format&fit=crop',
    rating: 5,
    reviewTitle: 'Sang trọng, quý phái, đẳng cấp',
    reviewContent: 'Sản phẩm sang trọng, đeo lên nhìn rất đẹp, người yêu tôi rất thích.',
    reviewImages: [
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=200&auto=format&fit=crop',
    ],
    createdAt: '2024-03-20T10:00:00Z',
    status: ProductReviewStatus.PENDING,
  },
  {
    id: '2',
    authorName: 'Nguyễn Thị A',
    orderCode: 'ORD-20251231-1002',
    productName: 'Bông tai kim cương',
    productSku: 'BT-DIAMOND-001',
    productImage: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=200&auto=format&fit=crop',
    rating: 4,
    reviewTitle: 'Đẹp nhưng hơi nhỏ',
    reviewContent: 'Sản phẩm rất tinh xảo, nhưng kích thước hơi nhỏ so với tưởng tượng.',
    reviewImages: [],
    createdAt: '2024-03-21T11:00:00Z',
    status: ProductReviewStatus.PENDING,
  },
  {
    id: '3',
    authorName: 'Trần Văn B',
    orderCode: 'ORD-20251231-1003',
    productName: 'Dây chuyền vàng 18K',
    productSku: 'NL-GOLD-18K-002',
    productImage: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=200&auto=format&fit=crop',
    rating: 5,
    reviewTitle: 'Chất lượng tuyệt vời',
    reviewContent: 'Dây chuyền rất sáng, đóng gói cẩn thận. Giao hàng nhanh.',
    reviewImages: [],
    createdAt: '2024-03-22T09:30:00Z',
    status: ProductReviewStatus.APPROVED,
  },
  {
    id: '4',
    authorName: 'Lê Thị C',
    orderCode: 'ORD-20251231-1004',
    productName: 'Vòng tay đá phong thủy',
    productSku: 'BR-STONE-005',
    productImage: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=200&auto=format&fit=crop',
    rating: 2,
    reviewTitle: 'Hơi thất vọng',
    reviewContent: 'Màu sắc không giống như trong ảnh. Đá nhìn hơi đục.',
    reviewImages: [],
    createdAt: '2024-03-23T15:45:00Z',
    status: ProductReviewStatus.REJECTED,
  },
];
