import {
  sampleLocations,
  sampleMenuItems,
  sampleSales,
  sampleWasteRecords,
} from "./data/sampleData";
import {
  filterActiveLocations,
  filterMenuItemsByCategory,
  filterSalesByDateRange,
  filterSalesByLocation,
  sortLocationsByCapacity,
  sortMenuItemsByPrice,
} from "./utils/collections";
import {
  binarySearchLocationByCapacity,
  findLocationById,
  findMenuItemByName,
} from "./utils/search";
import {
  calculateAverageTicket,
  calculateCountryComparison,
  calculateDailyRevenue,
  calculateLocationMargin,
  calculateWasteCost,
  convertCurrency,
  countSalesByPaymentMethod,
  findTopSellingItems,
  groupWasteByReason,
  rankLocationsByPerformance,
} from "./utils/transformations";
import {
  validateLocation,
  validateMenuItem,
  validateSaleTransaction,
} from "./utils/validations";

const title = (text: string): void => console.log(`\n===== ${text} =====`);

// ----- 1. Colecciones -----
title("1. Colecciones");
console.log("Ventas de Medellín:", filterSalesByLocation(sampleSales, "LOC-MEDELLIN-01").map((s) => s.id));
console.log(
  "Ventas del 15/03/2024:",
  filterSalesByDateRange(sampleSales, new Date("2024-03-15T00:00:00"), new Date("2024-03-15T23:59:59")).map((s) => s.id)
);
console.log("Ítems de la categoría Meat:", filterMenuItemsByCategory(sampleMenuItems, "Meat").map((i) => i.name));
console.log("Locaciones activas:", filterActiveLocations(sampleLocations).map((l) => l.name));
console.log("Capacidad (asc):", sortLocationsByCapacity(sampleLocations, "asc").map((l) => `${l.city}: ${l.seatingCapacity}`));
console.log("Precio COP (desc):", sortMenuItemsByPrice(sampleMenuItems, "COP", "desc").map((i) => `${i.name}: ${i.basePrice.COP}`));
console.log("¿El array original sigue igual?:", sampleLocations.map((l) => l.city));

// ----- 2. Búsquedas -----
title("2. Búsquedas");
console.log("findLocationById('LOC-MIAMI-01'):", findLocationById(sampleLocations, "LOC-MIAMI-01")?.name);
console.log("findLocationById('NO-EXISTE'):", findLocationById(sampleLocations, "NO-EXISTE"));
console.log("findMenuItemByName('papas fritas'):", findMenuItemByName(sampleMenuItems, "papas fritas")?.id);
const sortedByCapacity = sortLocationsByCapacity(sampleLocations, "asc");
console.log("Búsqueda binaria capacidad 100 → índice:", binarySearchLocationByCapacity(sortedByCapacity, 100));
console.log("Búsqueda binaria capacidad 75 → índice:", binarySearchLocationByCapacity(sortedByCapacity, 75));

// ----- 3. Finanzas -----
title("3. Cálculos financieros");
const march15 = new Date("2024-03-15T12:00:00");
console.log("Ingreso del 15/03 (USD):", calculateDailyRevenue(sampleSales, march15, "USD"));
console.log("Ingreso del 15/03 (COP):", calculateDailyRevenue(sampleSales, march15, "COP"));
console.log("Margen Medellín (%):", calculateLocationMargin(sampleSales, sampleMenuItems, "LOC-MEDELLIN-01", "USD"));
console.log("Desperdicio Medellín (COP):", calculateWasteCost(sampleWasteRecords, "LOC-MEDELLIN-01", "COP"));
console.log("10 USD → COP:", convertCurrency(10, "USD", "COP"));
console.log("74000 COP → USD:", convertCurrency(74000, "COP", "USD"));

// ----- 4. Reportes -----
title("4. Reportes");
console.log("Ventas por método de pago:", countSalesByPaymentMethod(sampleSales));
console.log("Ticket medio (USD):", calculateAverageTicket(sampleSales, "USD"));
console.log("Ticket medio sin ventas:", calculateAverageTicket([], "USD"));
console.log(
  "Top 2 más vendidos:",
  findTopSellingItems(sampleSales, sampleMenuItems, 2).map((e) => `${e.item.name}: ${e.totalSold}`)
);
const wasteByReason = groupWasteByReason(sampleWasteRecords);
console.log(
  "Desperdicio por razón:",
  Object.fromEntries(Object.entries(wasteByReason).map(([reason, records]) => [reason, records.length]))
);
console.log("Comparación por país:", calculateCountryComparison(sampleSales, sampleLocations, sampleMenuItems));

// ----- 5. Scoring -----
title("5. Ranking de locaciones");
console.table(
  rankLocationsByPerformance(sampleLocations, sampleSales, sampleWasteRecords, sampleMenuItems).map((r) => ({
    locacion: r.location.name,
    puntaje: r.score,
  }))
);

// ----- 6. Validaciones -----
title("6. Validaciones");
console.log("Ítem válido:", validateMenuItem(sampleMenuItems[0]));
console.log(
  "Ítem inválido:",
  validateMenuItem({
    ...sampleMenuItems[0],
    name: "   ",
    basePrice: { USD: 0, COP: 74000 },
    prepTimeMinutes: 90,
    isAvailableInColombia: false,
    isAvailableInUSA: false,
  })
);
console.log("Venta inválida:", validateSaleTransaction({ ...sampleSales[0], quantity: 0, waiterName: "" }));
console.log("Locación inválida:", validateLocation({ ...sampleLocations[0], openingYear: 2005, seatingCapacity: 0 }));
