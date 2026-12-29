
import { Routes } from '@angular/router';

import { Login } from './features/auth/pages/login/login';
import { Register } from './features/auth/pages/register/register';

import { AdminLayout } from './features/admin/layout/admin-layout/admin-layout';
import { AdminDashboard } from './features/admin/pages/admin-dashboard/admin-dashboard';
import { AdminProducts } from './features/admin/pages/admin-products/admin-products';
import { AdminCategories } from './features/admin/pages/admin-categories/admin-categories';
import { AdminInventory } from './features/admin/pages/admin-inventory/admin-inventory';
import { AdminOrders } from './features/admin/pages/admin-orders/admin-orders';
import { AdminStaff } from './features/admin/pages/admin-staff/admin-staff';
import { AdminReports } from './features/admin/pages/admin-reports/admin-reports';

import { StaffLayout } from './features/staff/layout/staff-layout/staff-layout';
import { StaffDashboard } from './features/staff/pages/staff-dashboard/staff-dashboard';

import { CustomerDashboard } from './features/customer/pages/customer-dashboard/customer-dashboard';
import { ShopProducts } from './features/customer/pages/shop-products/shop-products';
import { CustomerCart } from './features/customer/pages/customer-cart/customer-cart';
import { CustomerOrders } from './features/customer/pages/customer-orders/customer-orders';
import { CustomerCheckout } from './features/customer/pages/customer-checkout/customer-checkout';

import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';
import { dashboardRedirectGuard } from './core/guards/dashboard-redirect-guard';

export const routes: Routes = [

  { path: 'login', component: Login },

  { path: 'register', component: Register },

  {
    path: 'dashboard',
    canActivate: [dashboardRedirectGuard],
    component: Login
  },

  // Admin Layout and Child Pages
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin'] },
    children: [
      { path: '', component: AdminDashboard },
      { path: 'products', component: AdminProducts },
      { path: 'categories', component: AdminCategories },
      { path: 'inventory', component: AdminInventory },
      { path: 'orders', component: AdminOrders },
      { path: 'staff', component: AdminStaff },
      { path: 'reports', component: AdminReports }
    ]
  },

  // Staff Layout and Child Pages
  {
    path: 'staff',
    component: StaffLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Staff'] },
    children: [
      { path: '', component: StaffDashboard },
      { path: 'orders', component: AdminOrders },
      { path: 'inventory', component: AdminInventory },
      { path: 'reports', component: AdminReports }
    ]
  },
  // Customer Pages
  {
    path: 'customer',
    component: CustomerDashboard,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Customer'] }
  },
  {
    path: 'customer/shop',
    component: ShopProducts,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Customer'] }
  },
  {
    path: 'customer/cart',
    component: CustomerCart,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Customer'] }
  },
  {
    path: 'customer/orders',
    component: CustomerOrders,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Customer'] }
  },
  {
    path: 'customer/checkout',
    component: CustomerCheckout,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Customer'] }
  },

  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: '**', redirectTo: 'login' }

];
