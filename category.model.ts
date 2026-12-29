export interface Category {
  CategoryID: number;
  CategoryName: string;
  Description: string | null;
  IsActive: boolean;
  CreatedAt: string;
}

export interface CategoryListResponse {
  success: boolean;
  count: number;
  categories: Category[];
}