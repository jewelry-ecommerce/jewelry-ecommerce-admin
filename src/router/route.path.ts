/**
 * Every route the console can reach, in one place. Parameterised routes keep their `:param` form
 * here and get a matching builder below, so no screen concatenates a URL by hand.
 */
export const ROUTE_PATH = {
  LOGIN: "/login",
  // The console opens directly on its overview, matching trading-admin.
  DASHBOARD: "/",

  // Catalog
  PRODUCT_LIST: "/products",
  PRODUCT_CREATE: "/products/create",
  PRODUCT_DETAIL: "/products/:spuId",
  PRODUCT_EDIT: "/products/:spuId/edit",
  CATEGORY_LIST: "/categories",
  COLLECTION_LIST: "/collections",
  COLLECTION_CREATE: "/collections/create",
  COLLECTION_DETAIL: "/collections/:collectionId",
  COLLECTION_EDIT: "/collections/:collectionId/edit",
  ATTRIBUTE_LIST: "/attributes",
  ATTRIBUTE_CREATE: "/attributes/create",
  ATTRIBUTE_DETAIL: "/attributes/:attributeId",
  ATTRIBUTE_EDIT: "/attributes/:attributeId/edit",
  MATERIAL_LIST: "/materials",
  GEMSTONE_LIST: "/gemstones",
  PRODUCT_IMPORT: "/product-import",
  PRODUCT_EXPORT: "/product-export",

  // Curated sets
  SET_LIST: "/sets",
  SET_CREATE: "/sets/create",
  SET_DETAIL: "/sets/:setId",

  // CMS
  LABEL_CONTENT_LIST: "/cms/labels",
  LABEL_CONTENT_CREATE: "/cms/labels/create",
  LABEL_CONTENT_DETAIL: "/cms/labels/:labelId",
  LABEL_CONTENT_EDIT: "/cms/labels/:labelId/edit",
  CMS_PAGE_LIST: "/cms/pages",
  CMS_PAGE_CREATE: "/cms/pages/create",
  CMS_PAGE_DETAIL: "/cms/pages/:pageId",
  CMS_PAGE_EDIT: "/cms/pages/:pageId/edit",
  CMS_BANNER_LIST: "/cms/banners",
  /** Banner xen kẽ trong block PRODUCT_LIST (giống Seva “Thiết lập banner”). */
  PRODUCT_LIST_BANNER_SETTINGS: "/page/product-list-banners",
  LABEL_DISPLAY_CREATE: "/cms/badge-flow/create",
  LABEL_DISPLAY_DETAIL: "/cms/badge-flow/:displayId",
  LABEL_DISPLAY_UPDATE: "/cms/badge-flow/:displayId/edit",
  LABEL_FLOW_LIST: "/cms/badge-flow",
  CMS_NAVIGATION: "/cms/navigation",

  // Orders
  ORDER_LIST: "/orders",
  ORDER_DETAIL: "/orders/:orderId",

  // Inventory
  INVENTORY_OVERVIEW: "/inventory",
  INVENTORY_WAREHOUSE_LIST: "/inventory/warehouses",
  INVENTORY_STOCK_LIST: "/inventory/stock",
  INVENTORY_ADJUSTMENT_LIST: "/inventory/adjustments",
  INVENTORY_RECEIPT_LIST: "/inventory/receipts",
  INVENTORY_MOVEMENT_LIST: "/inventory/movements",

  // Promotions
  PROMOTION_LIST: "/promotions",
  PROMOTION_CREATE: "/promotions/create",
  PROMOTION_DETAIL: "/promotions/:promotionId",
  VOUCHER_LIST: "/vouchers",
  VOUCHER_CREATE: "/vouchers/create",
  VOUCHER_DETAIL: "/vouchers/:id",

  // Customers & loyalty
  CUSTOMER_LIST: "/customers",
  CUSTOMER_DETAIL: "/customers/:id",
  LOYALTY_OVERVIEW: "/loyalty",
  LOYALTY_TIER_LIST: "/loyalty/tiers",
  STYLIST_CONFIG: "/stylist-config",

  // Customer service
  INQUIRY_LIST: "/inquiries",
  INQUIRY_DETAIL: "/inquiries/:id",

  // Reports
  REPORT_SALES: "/reports/sales",
  REPORT_ORDERS: "/reports/orders",
  REPORT_PRODUCTS: "/reports/products",
  REPORT_INVENTORY: "/reports/inventory",
  REPORT_CUSTOMERS: "/reports/customers",

  // Settings
  SETTING_GENERAL: "/settings/general",
  SETTING_STORE: "/settings/store",
  SETTING_PAYMENT: "/settings/payment",
  SETTING_SHIPPING: "/settings/shipping",
  SETTING_SEO: "/settings/seo",
  SETTING_ANALYTICS: "/settings/analytics",
  SETTING_LIVE_CHAT: "/settings/live-chat",
  /** Phân quyền trang theo user — chỉ ROOT/ADMIN. */
  USER_PAGE_PERMISSIONS: "/settings/user-permissions",
  USER_PERMISSION_CREATE: "/settings/user-permissions/create",
  USER_PERMISSION_EDIT: "/settings/user-permissions/:userId/edit",
  CHANGE_PASSWORD: "/change-password",

  EXCHANGE: "/exchange",
  REFUND_PROPOSAL: "/order/refund-proposals",
  PRE_ORDER_CAMPAIGN: "/order/pre-order-campaigns",
  PRE_ORDER_CAMPAIGN_CREATE: "/order/pre-order-campaigns/create",
  PRE_ORDER_CAMPAIGN_DETAIL: "/order/pre-order-campaigns/:campaignId",
  PRE_ORDER_CAMPAIGN_UPDATE: "/order/pre-order-campaigns/:campaignId/update",
  PRE_ORDER_CAMPAIGN_STATISTICS: "/order/pre-order-campaigns/statistics",
  PRE_ORDER_CAMPAIGN_STATISTICS_DETAIL: "/order/pre-order-campaigns/statistics/:campaignId",
  PRE_ORDER_ORDER: "/order/pre-order-orders",
  PRE_ORDER_ORDER_DETAIL: "/order/pre-order-orders/:preOrderId",
  PRE_ORDER_ORDER_UPDATE: "/order/pre-order-orders/:preOrderId/edit",
  INVOICE: "/invoice",
  INVOICE_DETAIL: "/invoice/:invoiceId",
  REFUND_PROPOSAL_DETAIL: "/order/refund-proposals/:refundProposalId",
  PRODUCT_REVIEW_LIST: "/product/review",
  PROMOTION_SANDBOX: "/promotion/sandbox",
  PROMOTION_DASHBOARD: "/promotion/dashboard",
  CUSTOMER_REQUEST_ORDER_SUPPORT: "/customer-requests/order-support",
  CUSTOMER_REQUEST_NEWSLETTER: "/customer-requests/newsletter",
  DISCOUNT_LABEL_SETTINGS: "/content/discount-label",
  SITE_TOP_BANNER: "/content/site-top-banner",
  SITE_LOGO: "/content/site-logo",
  SITE_NAVIGATION: "/content/site-navigation",
  SITE_FOOTER: "/content/site-footer",
  SEARCH_PINNED_PRODUCTS: "/content/search-pinned-products",
  NO_ACCESS: "/no-access",
  ORDER_CREATE: "/order/create",
  ORDER_EDIT: "/order/:orderId/edit",
  ORDER_CLONE: "/order/:orderId/clone",
  PROMOTION_UPDATE: "/promotions/:promotionId/edit",
  NOT_FOUND: "*",
} as const;

export type RoutePathKey = keyof typeof ROUTE_PATH;

/* ------------------------------------------------------------------------------------------------
 * Path builders
 * ---------------------------------------------------------------------------------------------- */

export const getProductDetailPath = (productId: string): string => `/products/${encodeURIComponent(productId)}`;
export const getProductEditPath = (productId: string): string => `/products/${encodeURIComponent(productId)}/edit`;

export const getSetDetailPath = (setId: string): string => `/sets/${encodeURIComponent(setId)}`;

export const getCmsPageDetailPath = (pageId: string): string => `/cms/pages/${encodeURIComponent(pageId)}`;
export const getCmsPageEditPath = (pageId: string): string => `/cms/pages/${encodeURIComponent(pageId)}/edit`;

export const getOrderDetailPath = (orderCode: string): string => `/orders/${encodeURIComponent(orderCode)}`;

export const getPromotionDetailPath = (promotionId: string): string => `/promotions/${encodeURIComponent(promotionId)}`;
export const getVoucherDetailPath = (voucherId: string): string => `/vouchers/${encodeURIComponent(voucherId)}`;

export const getCustomerDetailPath = (customerId: string): string => `/customers/${encodeURIComponent(customerId)}`;

export const getInquiryDetailPath = (inquiryCode: string): string => `/inquiries/${encodeURIComponent(inquiryCode)}`;

/** No-access redirect carrying the reason so the page can explain what was blocked. */
export const getNoAccessPath = (reason: "permission" | "route" = "permission"): string => `${ROUTE_PATH.NO_ACCESS}?reason=${reason}`;

export const getUserPermissionEditPath = (userId: string | number): string =>
  `/settings/user-permissions/${encodeURIComponent(String(userId))}/edit`;
export const getProductAttributeDetailPath = (id: string): string => "/attributes/" + encodeURIComponent(id);
export const getLabelContentDetailPath = (id: string): string => "/cms/labels/" + encodeURIComponent(id);
export const getLabelContentUpdatePath = (id: string): string => getLabelContentDetailPath(id) + "/edit";
export const getProductAttributeUpdatePath = (id: string): string => getProductAttributeDetailPath(id) + "/edit";
export const getProductCollectionCreatePath = (): string => ROUTE_PATH.COLLECTION_CREATE;
export const getProductCollectionDetailPath = (id: string): string => ROUTE_PATH.COLLECTION_LIST + "/" + encodeURIComponent(id);
export const getProductCollectionEditPath = (id: string): string => getProductCollectionDetailPath(id) + "/edit";
