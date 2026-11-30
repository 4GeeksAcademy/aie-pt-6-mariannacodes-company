// ===== Tipos compartidos =====
export type Currency = "USD" | "COP";
export type SortOrder = "asc" | "desc";

export interface Price {
  USD: number;
  COP: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

// ===== Menú =====
export type MenuCategory = "Meat" | "Side" | "Beverage" | "Dessert" | "Combo";
export type MenuItemStatus = "Active" | "Seasonal" | "Discontinued";

export interface MenuItem {
  id: string; // ej: "ITEM-PICANHA-250"
  name: string;
  category: MenuCategory;
  basePrice: Price;
  ingredientCost: Price;
  prepTimeMinutes: number;
  isAvailableInColombia: boolean;
  isAvailableInUSA: boolean;
  allergens: string[];
  status: MenuItemStatus;
}

// ===== Ventas =====
export type PaymentMethod = "Cash" | "Credit card" | "Debit card" | "Digital wallet";

export interface SaleTransaction {
  id: string; // ej: "TXN-2024-15482"
  locationId: string;
  itemId: string;
  quantity: number;
  totalPrice: Price;
  paymentMethod: PaymentMethod;
  timestamp: Date;
  waiterName: string;
}

// ===== Locaciones =====
export type Country = "Colombia" | "USA";
export type LocationStatus = "Active" | "Temporarily closed" | "Under renovation";

export interface Location {
  id: string; // ej: "LOC-MEDELLIN-01"
  name: string;
  city: string;
  country: Country;
  openingYear: number;
  seatingCapacity: number;
  staffCount: number;
  monthlyRentCost: Price;
  averageMonthlyUtilities: Price;
  manager: string;
  status: LocationStatus;
}

// ===== Desperdicio =====
export type WasteReason =
  | "Expired"
  | "Cooking error"
  | "Customer return"
  | "Damage"
  | "Other";

export interface WasteRecord {
  id: string;
  locationId: string;
  itemId: string;
  quantity: number;
  reason: WasteReason;
  cost: Price;
  timestamp: Date;
  reportedBy: string;
}

// ===== Reportes =====
export interface CountryMetrics {
  totalLocations: number;
  totalRevenue: Price;
  averageRevenuePerLocation: Price;
  totalSales: number;
}