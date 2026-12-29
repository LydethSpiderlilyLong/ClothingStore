
export interface InventoryItem {
  VariantID: number;
  ProductID: number;
  ProductName: string;
  CategoryName?: string;
  SKU: string;
  Size: string;
  Color: string;
  StockQuantity: number;
  IsActive: boolean;
}

export interface InventoryListResponse {
  message: string;
  total: number;
  data: InventoryItem[];
}

export interface LowStockResponse {
  message: string;
  threshold: number;
  total: number;
  data: InventoryItem[];
}

export interface StockMovement {
  MovementID: number;
  VariantID: number;
  ProductName: string;
  SKU: string;
  Size: string;
  Color: string;
  UserID: number;
  PerformedBy: string;
  MovementType: string;
  Quantity: number;
  PreviousStock: number;
  NewStock: number;
  Reason: string | null;
  CreatedAt: string;
}

export interface MovementHistoryResponse {
  message: string;
  total: number;
  data: StockMovement[];
}

export interface StockMovementResponse {
  message: string;
  data: {
    movement: StockMovement;
    previousStock: number;
    newStock: number;
  };
}
