
export interface Product {
  ProductID: number;
  CategoryID: number;
  CategoryName: string;
  ProductName: string;
  Description: string | null;
  Price: number;
  ImageURL: string | null;
  IsActive: boolean;
  CreatedAt: string;
  UpdatedAt: string;
}

export interface ProductListResponse {
  success: boolean;
  products: Product[];
}
