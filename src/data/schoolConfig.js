/**
 * School Classroom Calculation Table
 * Single source of truth for the Nido de Águilas 2050 energy challenge.
 * All Calculator, Budget, Generation, and Report views must use these values.
 *
 * DO NOT substitute real-world prices, local wind adjustments, or other
 * generation estimates into these numbers. This is the classroom authority.
 */

export const CLASSROOM_BUDGET = 5000000; // USD
export const ENERGY_GOAL = 100; // kWh/month (classroom unit)
export const SCHOOL_MONTHLY_BILL = 33000; // USD/month — background info only, NOT subtracted from budget

export const SCHOOL_EQUIPMENT = {
  solar: { unitCost: 500000, monthlyOutput: 10, label: 'Solar Farm' },
  wind: { unitCost: 1500000, monthlyOutput: 25, label: 'Wind Farm' },
  hydro: { unitCost: 1000000, monthlyOutput: 30, label: 'Hydro System' },
  geothermal: { unitCost: 2000000, monthlyOutput: 35, label: 'Geothermal' },
};

/**
 * Calculate total generation equipment cost from a counts map.
 * counts = { solar: n, wind: n, hydro: n, geothermal: n }
 */
export function calcGenerationEquipmentCost(counts) {
  return Object.entries(SCHOOL_EQUIPMENT).reduce(
    (sum, [key, eq]) => sum + (counts[key] || 0) * eq.unitCost,
    0
  );
}

/**
 * Calculate total monthly generation (kWh/month) from a counts map.
 */
export function calcMonthlyGeneration(counts) {
  return Object.entries(SCHOOL_EQUIPMENT).reduce(
    (sum, [key, eq]) => sum + (counts[key] || 0) * eq.monthlyOutput,
    0
  );
}

/**
 * Calculate remaining budget or amount over budget.
 * Returns a signed number: positive = remaining, negative = over budget.
 */
export function calcRemainingBudget(totalModeledCost) {
  return CLASSROOM_BUDGET - totalModeledCost;
}

/**
 * Calculate the surplus/shortfall vs the classroom energy goal.
 * Returns a signed number: positive = surplus, negative = shortfall.
 */
export function calcGenerationBalance(monthlyGeneration) {
  return monthlyGeneration - ENERGY_GOAL;
}

/**
 * Model limitation note to display alongside all school-table calculations.
 */
export const MODEL_NOTE =
  "Calculations use the school's classroom table. The demand page uses a different unit label; this model treats the target as 100 kWh per month.";

/**
 * Verification cases (NOT recommended student plans — for testing only):
 * - 10 Solar Farms: $5,000,000; 100 kWh/month
 * - 1 Wind Farm: $1,500,000; 25 kWh/month
 * - 4 Solar + 1 Hydro + 1 Geothermal: $5,000,000 (generation equipment); 105 kWh/month
 * - 2 Geothermal + 3 Solar: $5,500,000 (generation equipment); 100 kWh/month
 */
