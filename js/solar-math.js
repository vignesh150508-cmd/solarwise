// solar-math.js - every formula on the website is in this file.
// Sources for these numbers are listed on the "Our purpose" page.

const SOLAR = {
  unitsPerKwPerDay: 4,        // 1 kW makes about 4 units (kWh) on an average day
  sqftPerKw: 110,             // 1 kW needs about 10 square metres of roof
  co2PerUnit: 0.727,          // kg of CO2 for each unit from the Indian grid
  yearlyLoss: 0.007,          // our assumption: panels weaken 0.7% each year
  maintenanceRate: 0.01,      // our assumption: upkeep is 1% of the cost each year
  lifeInYears: 25,
};

// Units made in a given year (1 = first year). Older panels make a little less.
function unitsInYear(sizeKw, year) {
  const firstYear = sizeKw * SOLAR.unitsPerKwPerDay * 365;
  return firstYear * (1 - SOLAR.yearlyLoss) ** (year - 1);
}

// The main calculation. The input uses the same names as the database columns.
function calculateSolar({ monthly_bill, tariff, roof_area, cost_per_kw }) {
  // 1. How much electricity does the shop use?
  const unitsUsedPerYear = (monthly_bill / tariff) * 12;

  // 2. What size covers that, and what size fits on the roof? Take the smaller.
  const sizeNeeded = unitsUsedPerYear / (SOLAR.unitsPerKwPerDay * 365);
  const sizeThatFits = roof_area / SOLAR.sqftPerKw;
  const smaller = Math.min(sizeNeeded, sizeThatFits);
  const sizeKw = Math.max(1, Math.floor(smaller * 2) / 2); // round down to 0.5 kW

  // 3. Cost
  const cost = sizeKw * cost_per_kw;
  const maintenance = cost * SOLAR.maintenanceRate;

  // 4. Go through 25 years. The balance starts below zero (the money spent).
  let balance = -cost;
  let paybackYears = null;
  const years = [];
  for (let year = 1; year <= SOLAR.lifeInYears; year++) {
    // Only count units the shop really uses, so savings are not exaggerated.
    const usefulUnits = Math.min(unitsInYear(sizeKw, year), unitsUsedPerYear);
    const saving = usefulUnits * tariff - maintenance;
    const balanceBefore = balance;
    balance += saving;
    if (paybackYears === null && balance >= 0) {
      paybackYears = year - 1 + -balanceBefore / saving; // part of a year
    }
    years.push({ year, balance });
  }

  const unitsMade = unitsInYear(sizeKw, 1);
  const usefulFirstYear = Math.min(unitsMade, unitsUsedPerYear);
  return {
    sizeKw,
    cost,
    unitsMade,
    paybackYears,                                    // null = not within 25 years
    years,
    monthlySaving: (usefulFirstYear * tariff) / 12,
    billCovered: usefulFirstYear / unitsUsedPerYear, // 0.8 means 80%
    co2Tonnes: (unitsMade * SOLAR.co2PerUnit) / 1000,
    limitedByRoof: sizeThatFits < sizeNeeded,
  };
}

// Monthly instalment (EMI) for a loan.
function calculateEmi(loan, yearlyRatePercent, years) {
  const monthlyRate = yearlyRatePercent / 12 / 100;
  const months = years * 12;
  if (monthlyRate === 0) return loan / months;
  const growth = (1 + monthlyRate) ** months;
  return (loan * monthlyRate * growth) / (growth - 1);
}

// ----- Showing numbers the Indian way: 1,50,000 -----
function rupees(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0,
  }).format(amount);
}

function paybackText(years) {
  return years === null ? "Over 25 years" : `${years.toFixed(1)} years`;
}
