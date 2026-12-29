export interface Order {
  OrderID: number;
  OrderNumber: string;
  CustomerID: number | null;
  CustomerName: string | null;
  CustomerEmail: string | null;
  CreatedByUserID: number | null;
  CreatedByName: string | null;
  OrderStatus: string;
  PaymentMethod: string;
  PaymentStatus: string | null;
  Subtotal: number;
  Discount: number;
  ShippingFee: number;
  TotalAmount: number;
  CreatedAt: string;
  UpdatedAt: string;
  TotalItems: number;
}

export interface OrderListResponse {
  message: string;
  totalOrders: number;
  orders: Order[];
}

export interface OrderItem {
  OrderItemID: number;
  VariantID: number;
  Quantity: number;
  UnitPrice: number;
  Subtotal: number;
  ProductID: number;
  ProductName: string;
  ImageURL: string | null;
  SKU: string;
  Size: string;
  Color: string;
}

export interface OrderDetail extends Order {
  CustomerPhone: string | null;
  TransactionReference: string | null;
  PaymentAmount: number | null;
  PaidAt: string | null;
  ShippingAddress: string;
  Notes: string | null;
  items: OrderItem[];
}

export interface OrderDetailResponse {
  message: string;
  order: OrderDetail;
}

export interface UpdateOrderStatusResponse {
  message: string;
  order: {
    orderId: number;
    orderNumber: string;
    previousStatus: string;
    newStatus: string;
    stockRestored?: boolean;
  };
}