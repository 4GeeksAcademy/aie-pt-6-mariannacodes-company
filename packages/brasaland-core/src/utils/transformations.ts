import type {
  Country,
  CountryMetrics,
  Currency,
  Location,
  MenuItem,
  PaymentMethod,
  SaleTransaction,
  WasteReason,
  WasteRecord,
} from "../types/models";

// ===== Constantes =====
const USD_TO_COP_RATE = 4000;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

const REVENUE_MAX_POINTS = 40;
const EFFICIENCY_MAX_POINTS = 30;
const WASTE_MAX_POINTS = 20;
const MARGIN_MAX_POINTS = 10;
const DAILY_REVENUE_TARGET_USD = 1000;

// ===== Helpers internos =====
const roundToTwo = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const sumSalesRevenue = (sales: SaleTransaction[], currency: Currency): number =>
  sales.reduce((total, sale) => total + sale.totalPrice[currency], 0);

// ===== 1. Cálculos financieros =====
export function calculateDailyRevenue(
  sales: SaleTransaction[],
  date: Date,
  currency: Currency
): number {
  const salesOfDay = sales.filter((sale) => isSameDay(sale.timestamp, date));
  return roundToTwo(sumSalesRevenue(salesOfDay, currency));
}

export function calculateLocationMargin(
  sales: SaleTransaction[],
  menuItems: MenuItem[],
  locationId: string,
  currency: Currency
): number {
  const locationSales = sales.filter((sale) => sale.locationId === locationId);
  const totalRevenue = sumSalesRevenue(locationSales, currency);

  if (totalRevenue === 0) {
    return 0;
  }

  const totalIngredientCost = locationSales.reduce((total, sale) => {
    const item = menuItems.find((menuItem) => menuItem.id === sale.itemId);
    return item ? total + item.ingredientCost[currency] * sale.quantity : total;
  }, 0);

  return roundToTwo(((totalRevenue - totalIngredientCost) / totalRevenue) * 100);
}

export function calculateWasteCost(
  wasteRecords: WasteRecord[],
  locationId: string,
  currency: Currency
): number {
  const total = wasteRecords
    .filter((record) => record.locationId === locationId)
    .reduce((sum, record) => sum + record.cost[currency], 0);

  return roundToTwo(total);
}

export function convertCurrency(
  amount: number,
  fromCurrency: Currency,
  toCurrency: Currency
): number {
  if (fromCurrency === toCurrency) {
    return amount;
  }

  const converted =
    fromCurrency === "USD" ? amount * USD_TO_COP_RATE : amount / USD_TO_COP_RATE;

  return roundToTwo(converted);
}


// ===== 2. Agregaciones y reportes =====
export function countSalesByPaymentMethod(
  sales: SaleTransaction[]
): Record<PaymentMethod, number> {
  const initialCounts: Record<PaymentMethod, number> = {
    Cash: 0,
    "Credit card": 0,
    "Debit card": 0,
    "Digital wallet": 0,
  };

  return sales.reduce(
    (counts, sale) => ({
      ...counts,
      [sale.paymentMethod]: counts[sale.paymentMethod] + 1,
    }),
    initialCounts
  );
}

export function calculateAverageTicket(
  sales: SaleTransaction[],
  currency: Currency
): number {
  if (sales.length === 0) {
    return 0;
  }

  return roundToTwo(sumSalesRevenue(sales, currency) / sales.length);
}

export function findTopSellingItems(
  sales: SaleTransaction[],
  menuItems: MenuItem[],
  topN: number
): Array<{ item: MenuItem; totalSold: number }> {
  if (topN <= 0) {
    return [];
  }

  return menuItems
    .map((item) => ({
      item,
      totalSold: sales
        .filter((sale) => sale.itemId === item.id)
        .reduce((total, sale) => total + sale.quantity, 0),
    }))
    .filter((entry) => entry.totalSold > 0)
    .sort((a, b) => b.totalSold - a.totalSold)
    .slice(0, topN);
}

export function groupWasteByReason(
  wasteRecords: WasteRecord[]
): Record<WasteReason, WasteRecord[]> {
  return {
    Expired: wasteRecords.filter((record) => record.reason === "Expired"),
    "Cooking error": wasteRecords.filter((record) => record.reason === "Cooking error"),
    "Customer return": wasteRecords.filter((record) => record.reason === "Customer return"),
    Damage: wasteRecords.filter((record) => record.reason === "Damage"),
    Other: wasteRecords.filter((record) => record.reason === "Other"),
  };
}

function buildCountryMetrics(
  country: Country,
  sales: SaleTransaction[],
  locations: Location[]
): CountryMetrics {
  const countryLocationIds = locations
    .filter((location) => location.country === country)
    .map((location) => location.id);

  const countrySales = sales.filter((sale) => countryLocationIds.includes(sale.locationId));
  const totalLocations = countryLocationIds.length;

  const totalRevenue = {
    USD: roundToTwo(sumSalesRevenue(countrySales, "USD")),
    COP: roundToTwo(sumSalesRevenue(countrySales, "COP")),
  };

  const averageRevenuePerLocation = {
    USD: totalLocations > 0 ? roundToTwo(totalRevenue.USD / totalLocations) : 0,
    COP: totalLocations > 0 ? roundToTwo(totalRevenue.COP / totalLocations) : 0,
  };

  return {
    totalLocations,
    totalRevenue,
    averageRevenuePerLocation,
    totalSales: countrySales.length,
  };
}

export function calculateCountryComparison(
  sales: SaleTransaction[],
  locations: Location[],
  _menuItems: MenuItem[]
): { Colombia: CountryMetrics; USA: CountryMetrics } {
  return {
    Colombia: buildCountryMetrics("Colombia", sales, locations),
    USA: buildCountryMetrics("USA", sales, locations),
  };
}


// ===== 3. Scoring de performance =====
function calculateOperatingDays(openingYear: number, referenceDate: Date): number {
  const openingDate = new Date(openingYear, 0, 1);
  const days = Math.floor((referenceDate.getTime() - openingDate.getTime()) / MS_PER_DAY);
  return Math.max(days, 1);
}

export function scoreLocationPerformance(
  location: Location,
  sales: SaleTransaction[],
  wasteRecords: WasteRecord[],
  menuItems: MenuItem[],
  referenceDate: Date = new Date()
): number {
  const locationSales = sales.filter((sale) => sale.locationId === location.id);
  const totalRevenueUSD = sumSalesRevenue(locationSales, "USD");

  // Ingresos (40 pts): ingreso diario promedio en USD / 1000 * 40
  const operatingDays = calculateOperatingDays(location.openingYear, referenceDate);
  const averageDailyRevenue = totalRevenueUSD / operatingDays;
  const revenueScore = Math.min(
    (averageDailyRevenue / DAILY_REVENUE_TARGET_USD) * REVENUE_MAX_POINTS,
    REVENUE_MAX_POINTS
  );

  // Eficiencia (30 pts): ventas / capacidad * 30
  const efficiencyScore =
    location.seatingCapacity > 0
      ? Math.min(
          (locationSales.length / location.seatingCapacity) * EFFICIENCY_MAX_POINTS,
          EFFICIENCY_MAX_POINTS
        )
      : 0;

  // Desperdicio (20 pts): 20 - (% desperdicio * 2). Sin ingresos no se puede medir → 0
  const wasteCostUSD = calculateWasteCost(wasteRecords, location.id, "USD");
  const wasteScore =
    totalRevenueUSD > 0
      ? Math.max(WASTE_MAX_POINTS - (wasteCostUSD / totalRevenueUSD) * 100 * 2, 0)
      : 0;

  // Margen (10 pts): margen / 10
  const margin = calculateLocationMargin(sales, menuItems, location.id, "USD");
  const marginScore = Math.min(Math.max(margin, 0) / 10, MARGIN_MAX_POINTS);

  return roundToTwo(revenueScore + efficiencyScore + wasteScore + marginScore);
}

export function rankLocationsByPerformance(
  locations: Location[],
  sales: SaleTransaction[],
  wasteRecords: WasteRecord[],
  menuItems: MenuItem[]
): Array<{ location: Location; score: number }> {
  return locations
    .map((location) => ({
      location,
      score: scoreLocationPerformance(location, sales, wasteRecords, menuItems),
    }))
    .sort((a, b) => b.score - a.score);
}