
export interface ReportDateFilters {
  dateFrom?: string;
  dateTo?: string;
}

export interface SalesSummary {
  totalOrders: number;
  nonCancelledOrders: number;
  cancelledOrders: number;
  totalSales: number;
  completedSales: number;
  pendingOrders: number;
  confirmedOrders: number;
  processingOrders: number;
  completedOrders: number;
}

export interface SalesSummaryResponse {
  message: string;
  filters: {
    dateFrom: string | null;
    dateTo: string | null;
  };
  summary: SalesSummary;
}

export interface DailySales {
  SalesDate: string;
  TotalOrders: number;
  NonCancelledOrders: number;
  CancelledOrders: number;
  TotalSales: number;
  CompletedSales: number;
}

export interface DailySalesResponse {
  message: string;
  totalDays: number;
  dailySales: DailySales[];
}

export interface MonthlySales {
  SalesYear: number;
  SalesMonth: number;
  TotalOrders: number;
  NonCancelledOrders: number;
  CancelledOrders: number;
  TotalSales: number;
  CompletedSales: number;
}

export interface MonthlySalesResponse {
  message: string;
  totalMonths: number;
  monthlySales: MonthlySales[];
}

export interface YearlySales {
  SalesYear: number;
  TotalOrders: number;
  NonCancelledOrders: number;
  CancelledOrders: number;
  TotalSales: number;
  CompletedSales: number;
}

export interface YearlySalesResponse {
  message: string;
  totalYears: number;
  yearlySales: YearlySales[];
}

export interface BestSellingProduct {
  ProductID: number;
  ProductName: string;
  ImageURL: string | null;
  TotalQuantitySold: number;
  TotalOrders: number;
  TotalSales: number;
}

export interface BestSellingProductsResponse {
  message: string;
  totalProducts: number;
  bestSellingProducts: BestSellingProduct[];
}

export interface PaymentMethodSales {
  PaymentMethod: string;
  TotalOrders: number;
  TotalSales: number;
  CompletedSales: number;
  PendingOrders: number;
  ConfirmedOrders: number;
  ProcessingOrders: number;
  CompletedOrders: number;
}

export interface PaymentMethodSalesResponse {
  message: string;
  totalPaymentMethods: number;
  paymentMethodSales: PaymentMethodSales[];
}
