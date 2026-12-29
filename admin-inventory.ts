
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { InventoryService } from '../../../../core/services/inventory.service';

import {
  InventoryItem,
  StockMovement
} from '../../../../shared/models/inventory.model';

@Component({
  selector: 'app-admin-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-inventory.html',
  styleUrl: './admin-inventory.css'
})
export class AdminInventory implements OnInit {

  inventory: InventoryItem[] = [];
  movements: StockMovement[] = [];

  searchTerm = '';
  currentPage = 1;
  itemsPerPage = 5;

  lowStockThreshold = 10;
  showLowStockOnly = false;

  isLoading = false;
  isSaving = false;
  isLoadingHistory = false;

  showStockModal = false;
  showHistoryModal = false;

  selectedItem: InventoryItem | null = null;
  selectedMovementType: 'Stock In' | 'Stock Out' = 'Stock In';

  stockForm = {
    quantity: 1,
    reason: ''
  };

  errorMessage = '';
  formError = '';
  successMessage = '';

  constructor(
    private inventoryService: InventoryService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadInventory();
  }

  // Load Inventory
  loadInventory(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.inventoryService.getInventory().subscribe({
      next: (response) => {
        this.inventory = response.data || [];

        this.isLoading = false;

        if (this.currentPage > this.totalPages) {
          this.currentPage = Math.max(1, this.totalPages);
        }

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Inventory API Error:', error);

        this.errorMessage =
          error.error?.message || 'Failed to load inventory.';

        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Search
  get filteredInventory(): InventoryItem[] {
    const search = this.searchTerm.trim().toLowerCase();

    return this.inventory.filter(item => {
      const matchesSearch =
        !search ||
        item.ProductName.toLowerCase().includes(search) ||
        item.SKU.toLowerCase().includes(search) ||
        item.CategoryName?.toLowerCase().includes(search) ||
        item.Size.toLowerCase().includes(search) ||
        item.Color.toLowerCase().includes(search);

      const matchesLowStock =
        !this.showLowStockOnly ||
        item.StockQuantity <= this.lowStockThreshold;

      return matchesSearch && matchesLowStock;
    });
  }

  onSearchChange(): void {
    this.currentPage = 1;
  }

  // Pagination
  get totalPages(): number {
    return Math.ceil(
      this.filteredInventory.length / this.itemsPerPage
    );
  }

  get paginatedInventory(): InventoryItem[] {
    const startIndex =
      (this.currentPage - 1) * this.itemsPerPage;

    return this.filteredInventory.slice(
      startIndex,
      startIndex + this.itemsPerPage
    );
  }

  get pageNumbers(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
  }

  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  // Summary
  get totalVariants(): number {
    return this.inventory.length;
  }

  get totalStock(): number {
    return this.inventory.reduce(
      (total, item) => total + item.StockQuantity,
      0
    );
  }

  get lowStockCount(): number {
    return this.inventory.filter(
      item => item.StockQuantity <= this.lowStockThreshold
    ).length;
  }

  // Low Stock Filter
  toggleLowStockFilter(): void {
    this.showLowStockOnly = !this.showLowStockOnly;
    this.currentPage = 1;
  }

  updateLowStockThreshold(): void {
    if (
      !Number.isInteger(this.lowStockThreshold) ||
      this.lowStockThreshold < 0
    ) {
      this.lowStockThreshold = 10;
    }

    this.currentPage = 1;
  }

  // Open Stock In / Stock Out Modal
  openStockModal(
    item: InventoryItem,
    movementType: 'Stock In' | 'Stock Out'
  ): void {
    this.selectedItem = item;
    this.selectedMovementType = movementType;

    this.stockForm = {
      quantity: 1,
      reason: ''
    };

    this.formError = '';
    this.successMessage = '';
    this.showStockModal = true;
  }

  // Close Stock Modal
  closeStockModal(): void {
    if (this.isSaving) {
      return;
    }

    this.showStockModal = false;
    this.selectedItem = null;
    this.formError = '';
  }

  // Submit Stock Movement
  submitStockMovement(): void {
    this.formError = '';

    if (!this.selectedItem) {
      this.formError = 'No inventory item selected.';
      return;
    }

    const quantity = Number(this.stockForm.quantity);
    const reason = this.stockForm.reason.trim();

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      this.formError = 'Quantity must be a positive whole number.';
      return;
    }

    if (reason.length > 255) {
      this.formError = 'Reason cannot exceed 255 characters.';
      return;
    }

    if (
      this.selectedMovementType === 'Stock Out' &&
      quantity > this.selectedItem.StockQuantity
    ) {
      this.formError =
        `Only ${this.selectedItem.StockQuantity} units are available.`;
      return;
    }

    this.isSaving = true;

    const request =
      this.selectedMovementType === 'Stock In'
        ? this.inventoryService.stockIn(
            this.selectedItem.VariantID,
            quantity,
            reason
          )
        : this.inventoryService.stockOut(
            this.selectedItem.VariantID,
            quantity,
            reason
          );

    request.subscribe({
      next: (response) => {
        this.successMessage =
          response.message || 'Stock updated successfully.';

        this.isSaving = false;
        this.showStockModal = false;
        this.selectedItem = null;

        this.loadInventory();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Stock Movement Error:', error);

        this.formError =
          error.error?.message || 'Failed to update stock.';

        this.isSaving = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Open Movement History
  openHistory(item?: InventoryItem): void {
    this.isLoadingHistory = true;
    this.showHistoryModal = true;
    this.movements = [];

    this.inventoryService.getMovementHistory(
      item?.VariantID
    ).subscribe({
      next: (response) => {
        this.movements = response.data || [];
        this.isLoadingHistory = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Movement History Error:', error);

        this.errorMessage =
          error.error?.message || 'Failed to load movement history.';

        this.isLoadingHistory = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Close Movement History
  closeHistory(): void {
    this.showHistoryModal = false;
    this.movements = [];
  }
}
