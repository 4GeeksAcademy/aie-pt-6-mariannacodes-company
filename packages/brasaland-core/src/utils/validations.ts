import type {
  MenuItem,
  SaleTransaction,
  Location,
  ValidationResult,
} from "../types/models";

const MIN_OPENING_YEAR = 2008;
const MAX_PREP_TIME_MINUTES = 60;

export function validateMenuItem(item: MenuItem): ValidationResult {
  const errors: string[] = [];

  if (item.name.trim() === "") {
    errors.push("El nombre no debe estar vacío.");
  }

  if (item.basePrice.USD <= 0 || item.basePrice.COP <= 0) {
    errors.push("El precio en USD y COP debe ser mayor que 0.");
  }

  if (item.prepTimeMinutes <= 0 || item.prepTimeMinutes > MAX_PREP_TIME_MINUTES) {
    errors.push("El tiempo de preparación debe ser mayor que 0 y como máximo 60 minutos.");
  }

  if (!item.isAvailableInColombia && !item.isAvailableInUSA) {
    errors.push("El ítem debe estar disponible en al menos un país.");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateSaleTransaction(sale: SaleTransaction): ValidationResult {
  const errors: string[] = [];

  if (sale.quantity <= 0) {
    errors.push("La cantidad debe ser mayor que 0.");
  }

  if (sale.totalPrice.USD <= 0 || sale.totalPrice.COP <= 0) {
    errors.push("El precio total en USD y COP debe ser mayor que 0.");
  }

  if (sale.waiterName.trim() === "") {
    errors.push("El nombre del mesero no debe estar vacío.");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateLocation(location: Location): ValidationResult {
  const errors: string[] = [];
  const currentYear = new Date().getFullYear();

  if (location.openingYear < MIN_OPENING_YEAR || location.openingYear > currentYear) {
    errors.push(`El año de apertura debe estar entre ${MIN_OPENING_YEAR} y ${currentYear}.`);
  }

  if (location.seatingCapacity <= 0) {
    errors.push("La capacidad de asientos debe ser mayor que 0.");
  }

  if (location.staffCount <= 0) {
    errors.push("El número de empleados debe ser mayor que 0.");
  }

  if (location.monthlyRentCost.USD <= 0 || location.monthlyRentCost.COP <= 0) {
    errors.push("La renta mensual en USD y COP debe ser mayor que 0.");
  }

  if (
    location.averageMonthlyUtilities.USD <= 0 ||
    location.averageMonthlyUtilities.COP <= 0
  ) {
    errors.push("Los servicios mensuales en USD y COP deben ser mayores que 0.");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}