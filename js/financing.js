// financing.js - compares buying with cash, taking a loan and renting.

const COMPARE_YEARS = 10;
const financeInputs = [...document.querySelectorAll("#finance-form input")];

function updateFinancing() {
  if (!financeInputs.map(checkField).every(Boolean)) return;

  const value = (id) => Number(document.getElementById(id).value);
  const size = value("size");
  const tariff = value("grid_price");
  const cost = size * value("price_per_kw");
  const upkeep = cost * SOLAR.maintenanceRate; // each year

  // Electricity made in the first year and over ten years
  const unitsFirstYear = unitsInYear(size, 1);
  let unitsTenYears = 0;
  for (let year = 1; year <= COMPARE_YEARS; year++) unitsTenYears += unitsInYear(size, year);

  const emi = calculateEmi(cost, value("loan_rate"), value("loan_years"));
  const monthlyBillCut = (unitsFirstYear * tariff) / 12;
  const monthlyRent = (unitsFirstYear * value("rent_price")) / 12;
  const ownerSavings = unitsTenYears * tariff - upkeep * COMPARE_YEARS;

  const options = [
    { name: "Buy with cash", today: cost, monthly: upkeep / 12,
      gain: ownerSavings - cost },
    { name: "Take a loan", today: 0, monthly: emi + upkeep / 12,
      gain: ownerSavings - emi * 12 * value("loan_years") },
    { name: "Rent the system", today: 0, monthly: monthlyRent,
      gain: unitsTenYears * (tariff - value("rent_price")) },
  ];

  document.getElementById("finance-table").innerHTML = options.map((option) => `
    <tr>
      <th scope="row">${option.name}</th>
      <td>${rupees(option.today)}</td>
      <td>${rupees(option.monthly)}</td>
      <td>${rupees(monthlyBillCut - option.monthly)}</td>
      <td>${rupees(option.gain)}</td>
    </tr>`).join("");

  const best = options.reduce((a, b) => (b.gain > a.gain ? b : a));
  const easiest = options.slice(1).reduce((a, b) => (b.monthly < a.monthly ? b : a));
  document.getElementById("finance-summary").textContent = best.gain <= 0
    ? "With these numbers, no option gains money within 10 years."
    : `"${best.name}" gains the most over 10 years. Of the two options that need no money today, "${easiest.name}" has the lower monthly payment while the loan is running.`;
}

financeInputs.forEach((input) => input.addEventListener("input", updateFinancing));
updateFinancing();
