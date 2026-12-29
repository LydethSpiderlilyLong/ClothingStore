
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { ProductService } from '../../../../core/services/product.service';
import { CategoryService } from '../../../../core/services/category.service';
import { VariantService, ProductVariant } from '../../../../core/services/variant.service';
import { CartService } from '../../../../core/services/cart.service';

import { Product } from '../../../../shared/models/product.model';
import { Category } from '../../../../shared/models/category.model';

@Component({
  selector: 'app-shop-products',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe],
  templateUrl: './shop-products.html',
  styleUrl: './shop-products.css'
})
export class ShopProducts implements OnInit {

  loading = true;
  errorMessage = '';
  successMessage = '';

  products: Product[] = [];
  categories: Category[] = [];

  searchText = '';
  selectedCategory = 'all';
  sortOption = 'newest';

  selectedProduct: Product | null = null;
  productVariants: ProductVariant[] = [];

  selectedSize = '';
  selectedColor = '';
  selectedVariant: ProductVariant | null = null;

  variantLoading = false;
  addingToCart = false;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private variantService: VariantService,
    private cartService: CartService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadShopData();
  }

  loadShopData(): void {
    this.loading = true;
    this.errorMessage = '';

    let completedRequests = 0;

    const finishRequest = (): void => {
      completedRequests++;

      if (completedRequests === 2) {
        this.loading = false;
      }

      this.cdr.detectChanges();
    };

    this.productService.getProducts().subscribe({
      next: (response) => {
        this.products = (response.products || [])
          .filter(product => product.IsActive);

        finishRequest();
      },
      error: (error) => {
        console.error('Products loading error:', error);
        this.errorMessage = 'Unable to load products. Please try again.';
        finishRequest();
      }
    });

    this.categoryService.getCategories().subscribe({
      next: (response) => {
        this.categories = response.categories || [];
        finishRequest();
      },
      error: (error) => {
        console.error('Categories loading error:', error);
        finishRequest();
      }
    });
  }

  get filteredProducts(): Product[] {
    let result = [...this.products];

    if (this.searchText.trim()) {
      const search = this.searchText.toLowerCase().trim();

      result = result.filter(product =>
        product.ProductName.toLowerCase().includes(search) ||
        (product.Description || '').toLowerCase().includes(search) ||
        product.CategoryName.toLowerCase().includes(search)
      );
    }

    if (this.selectedCategory !== 'all') {
      result = result.filter(product =>
        product.CategoryID === Number(this.selectedCategory)
      );
    }

    if (this.sortOption === 'price-low') {
      result.sort((a, b) => a.Price - b.Price);
    } else if (this.sortOption === 'price-high') {
      result.sort((a, b) => b.Price - a.Price);
    } else if (this.sortOption === 'name') {
      result.sort((a, b) =>
        a.ProductName.localeCompare(b.ProductName)
      );
    } else {
      result.sort((a, b) =>
        new Date(b.CreatedAt).getTime() -
        new Date(a.CreatedAt).getTime()
      );
    }

    return result;
  }

  openProductDetails(product: Product): void {
    this.selectedProduct = product;
    this.productVariants = [];
    this.selectedSize = '';
    this.selectedColor = '';
    this.selectedVariant = null;
    this.variantLoading = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.variantService.getVariantsByProduct(product.ProductID).subscribe({
      next: (response) => {
        this.productVariants = (response.data || [])
          .filter(variant =>
            variant.IsActive && variant.StockQuantity > 0
          );

        this.variantLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Product variants error:', error);
        this.variantLoading = false;
        this.errorMessage = 'Unable to load product sizes and colors.';
        this.cdr.detectChanges();
      }
    });
  }

  closeProductDetails(): void {
    this.selectedProduct = null;
    this.productVariants = [];
    this.selectedSize = '';
    this.selectedColor = '';
    this.selectedVariant = null;
  }

  get availableSizes(): string[] {
    return [...new Set(
      this.productVariants.map(variant => variant.Size)
    )];
  }

  get availableColors(): string[] {
    let variants = this.productVariants;

    if (this.selectedSize) {
      variants = variants.filter(
        variant => variant.Size === this.selectedSize
      );
    }

    return [...new Set(
      variants.map(variant => variant.Color)
    )];
  }

  selectSize(size: string): void {
    this.selectedSize = size;
    this.selectedColor = '';
    this.selectedVariant = null;
  }

  selectColor(color: string): void {
    this.selectedColor = color;

    this.selectedVariant =
      this.productVariants.find(variant =>
        variant.Size === this.selectedSize &&
        variant.Color === color
      ) || null;
  }

  addToCart(): void {
    if (!this.selectedVariant) {
      this.errorMessage = 'Please select a size and color first.';
      return;
    }

    if (this.selectedVariant.StockQuantity < 1) {
      this.errorMessage = 'This product is out of stock.';
      return;
    }

    this.addingToCart = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.cartService.addToCart(this.selectedVariant.VariantID, 1).subscribe({
      next: (response) => {
        this.addingToCart = false;
        this.successMessage = response.message || 'Product added to cart!';
        this.closeProductDetails();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Add to cart error:', error);

        this.addingToCart = false;
        this.errorMessage =
          error.error?.message || 'Unable to add this product to your cart.';

        this.cdr.detectChanges();
      }
    });
  }

  goToCart(): void {
    this.router.navigate(['/customer/cart']);
  }

  goToDashboard(): void {
    this.router.navigate(['/customer']);
  }

  logout(): void {
    localStorage.removeItem('clothing_store_token');
    this.router.navigate(['/login']);
  }
}
