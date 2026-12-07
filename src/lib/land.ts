// Bangladesh land-area units. Fixed definitions: 1 acre = 43,560 sq ft = 100 decimal (শতাংশ/শতক)
// = 100,000 sq links; 1 ft = 0.3048 m (exact); 1 hectare = 10,000 m²; 1 অযুতাংশ = 1/100 decimal.
// Katha and bigha vary by region: 1 bigha = 20 katha, and a bigha is 33 decimal in the "standard"
// measure (≈14,400 sq ft, katha = 720 sq ft), 30 or 35 decimal in some areas. The user picks.

export type LandUnit = "sqft" | "sqm" | "sqyd" | "sqhat" | "decimal" | "ajutangsho" | "katha" | "bigha" | "acre" | "hectare" | "sqlink";

export const SQFT_PER_ACRE = 43560;
export const SQM_PER_SQFT = 0.3048 * 0.3048;

/** sq ft in one unit. bighaDecimals = decimals per bigha (33 standard = 14,400 sq ft). */
export function sqftPer(unit: LandUnit, bighaDecimals = 33): number {
  const decimal = SQFT_PER_ACRE / 100; // 435.6
  // standard bigha is defined as 14,400 sq ft (≈33.06 decimal); 30/35 use decimals directly
  const bigha = bighaDecimals === 33 ? 14400 : bighaDecimals * decimal;
  switch (unit) {
    case "sqft":
      return 1;
    case "sqm":
      return 1 / SQM_PER_SQFT;
    case "sqyd":
      return 9;
    case "sqhat": // 1 হাত = 18 inch → 2.25 sq ft
      return 2.25;
    case "decimal":
      return decimal;
    case "ajutangsho":
      return decimal / 100;
    case "katha":
      return bigha / 20;
    case "bigha":
      return bigha;
    case "acre":
      return SQFT_PER_ACRE;
    case "hectare":
      return 10000 / SQM_PER_SQFT;
    case "sqlink":
      return SQFT_PER_ACRE / 100000;
  }
}

export function convertLand(value: number, from: LandUnit, bighaDecimals = 33): Record<LandUnit, number> {
  const sqft = value * sqftPer(from, bighaDecimals);
  const units: LandUnit[] = ["sqft", "sqm", "sqyd", "sqhat", "decimal", "ajutangsho", "katha", "bigha", "acre", "hectare", "sqlink"];
  return Object.fromEntries(units.map((u) => [u, sqft / sqftPer(u, bighaDecimals)])) as Record<LandUnit, number>;
}
