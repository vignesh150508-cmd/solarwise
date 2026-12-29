// calculator.js - reads the inputs, calls solar-math.js and shows the result.

const INPUT_NAMES = ["monthly_bill", "tariff", "roof_area", "cost_per_kw"];

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

// Draw one bar per year: below the line = still paying back, above = gained.
function drawChart(years) {
  const width = 720, height = 300, left = 80, top = 15, bottom = 30;
  const highest = Math.max(0, ...years.map((item) => item.balance));
  const lowest = Math.min(0, ...years.map((item) => item.balance));
  const plotHeight = height - top - bottom;
  // Turns an amount of money into a height on the drawing.
  const toY = (money) => top + ((highest - money) / (highest - lowest)) * plotHeight;

  const step = (width - left) / years.length;
  const bars = years.map(({ year, balance }) => {
    const x = left + (year - 1) * step;
    const y = Math.min(toY(balance), toY(0));
    const barHeight = Math.max(1, Math.abs(toY(balance) - toY(0)));
    const colour = balance >= 0 ? "var(--blue)" : "var(--orange)";
    const label = year === 1 || year % 5 === 0
      ? `<text x="${x + step / 2}" y="${height - 6}" text-anchor="middle">${year}</text>` : "";
    // The clear rectangle makes the whole column react to the mouse.
    return `<g class="bar" data-year="${year}">
      <rect x="${x}" y="${top}" width="${step}" height="${plotHeight}" fill="transparent"/>
      <rect x="${x + 2}" y="${y}" width="${step - 4}" height="${barHeight}" rx="3" fill="${colour}"/>
      ${label}</g>`;
  }).join("");

  const lines = [highest, 0, lowest].filter((money, i) => i === 1 || money !== 0).map((money) => `
    <line x1="${left}" x2="${width}" y1="${toY(money)}" y2="${toY(money)}" stroke="var(--line)"/>
    <text x="${left - 8}" y="${toY(money) + 5}" text-anchor="end">${shortMoney(money)}</text>`).join("");

  document.getElementById("chart").innerHTML =
    `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Money balance for each of 25 years. The same numbers are in the table below.">${lines}${bars}</svg>`;
}

// 1 lakh = 1,00,000
function shortMoney(money) {
  return money === 0 ? "₹0" : `${money < 0 ? "-" : ""}₹${(Math.abs(money) / 100000).toFixed(1)}L`;
}

let latestYears = [];

function updateCalculator() {
  const inputs = INPUT_NAMES.map((name) => document.getElementById(name));
  if (!inputs.map(checkField).every(Boolean)) return; // wait for valid numbers

  const values = {};
  inputs.forEach((input) => { values[input.name] = Number(input.value); });
  const result = calculateSolar(values);
  latestYears = result.years;

  setText("result-saving", `${rupees(result.monthlySaving)} a month`);
  setText("result-size", `${result.sizeKw} kW`);
  setText("result-cost", rupees(result.cost));
  setText("result-payback", paybackText(result.paybackYears));
  setText("result-covered", `${Math.round(result.billCovered * 100)}%`);
  setText("result-total", rupees(result.years.at(-1).balance));
  setText("result-co2", `${result.co2Tonnes.toFixed(1)} tonnes`);
  setText("result-tip", result.limitedByRoof
    ? "Your roof sets the limit here. More clear space would allow a larger system."
    : "Your roof has enough space to cover most of what you use.");

  drawChart(result.years);
  setText("chart-reading", "Point at a bar to see that year.");
  document.getElementById("chart-table").innerHTML = result.years
    .map((item) => `<tr><td>${item.year}</td><td>${rupees(item.balance)}</td></tr>`).join("");

  // Send the size to the quote page.
  document.getElementById("quote-link").href = `quote.html?size=${result.sizeKw}`;
}

// Each number box has a slider. Changing one changes the other.
document.querySelectorAll("[data-slider-for]").forEach((slider) => {
  const box = document.getElementById(slider.dataset.sliderFor);
  slider.addEventListener("input", () => { box.value = slider.value; updateCalculator(); });
  box.addEventListener("input", () => { slider.value = box.value; });
});
INPUT_NAMES.forEach((name) => {
  document.getElementById(name).addEventListener("input", updateCalculator);
});

// Show the amount for the bar under the mouse or finger.
document.getElementById("chart").addEventListener("pointerover", (event) => {
  const bar = event.target.closest(".bar");
  if (!bar) return;
  const { year, balance } = latestYears[bar.dataset.year - 1];
  setText("chart-reading", `Year ${year}: ${rupees(Math.abs(balance))} ${balance >= 0 ? "gained" : "still to recover"}`);
});

updateCalculator();
