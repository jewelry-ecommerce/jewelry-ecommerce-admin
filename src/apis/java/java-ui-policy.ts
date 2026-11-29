/** Primary actions trên chi tiết đơn Java — DELIVERED chỉ từ GHN webhook/sync, không nút tay. */
export const JAVA_ORDER_ACTIONS = {
  Pending: { target: 'CONFIRMED', label: 'Xác nhận đơn hàng' },
  Confirmed: { target: 'SHIPPING', label: 'Gửi lệnh giao hàng' },
} as const;
