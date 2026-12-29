// saved.js - lists the visitor's saved plans and quote requests.

const PAYMENT_NAMES = {
  cash: "buy with cash", loan: "take a loan", rent: "rent the system", unsure: "not sure how to pay",
};

// Builds one row. textContent is used instead of innerHTML for anything a
// visitor typed, so text such as <script> can never run as code.
function makeRow(table, record, title, description) {
  const row = document.createElement("div");
  row.className = "saved-item";

  const textBox = document.createElement("div");
  const heading = document.createElement("h3");
  heading.textContent = title;
  const details = document.createElement("p");
  details.textContent = description;
  textBox.append(heading, details);

  const button = document.createElement("button");
  button.className = "button button-plain";
  button.type = "button";
  button.textContent = "Delete";
  button.setAttribute("aria-label", `Delete ${title}`);
  button.addEventListener("click", async () => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await deleteRecord(table, record.id);
      await showSaved();
    } catch (error) {
      showProblem();
    }
  });

  row.append(textBox, button);
  return row;
}

function fillList(listId, rows, emptyText) {
  const list = document.getElementById(listId);
  if (rows.length > 0) list.replaceChildren(...rows);
  else list.textContent = emptyText;
}

function showProblem() {
  const place = document.getElementById("storage-place");
  place.textContent = "Your records could not be loaded or changed. Check that the backend is running, then reload the page.";
}

async function showSaved() {
  const plans = await getRecords("plans");
  const quotes = await getRecords("quotes");

  fillList("plan-list", plans.map((plan) => {
    // Only inputs are stored, so work out the results again.
    // Browser storage keeps form values as text, so turn them into numbers.
    const result = calculateSolar({
      monthly_bill: Number(plan.monthly_bill),
      tariff: Number(plan.tariff),
      roof_area: Number(plan.roof_area),
      cost_per_kw: Number(plan.cost_per_kw),
    });
    return makeRow("plans", plan, plan.name,
      `${result.sizeKw} kW system, cost ${rupees(result.cost)}, saves ${rupees(result.monthlySaving)} a month, pays back in ${paybackText(result.paybackYears).toLowerCase()}`);
  }), "No saved plans yet. Use the savings calculator and choose “Save this plan”.");

  fillList("quote-list", quotes.map((quote) =>
    makeRow("quotes", quote, quote.business,
      `${Number(quote.size_kw)} kW in ${quote.city}, ${PAYMENT_NAMES[quote.payment]}`)
  ), "No quote requests yet.");

  document.getElementById("storage-place").textContent = (await backendIsRunning())
    ? "These records come from the SolarWise database."
    : "This is the online demo without a backend, so these records are stored only in this browser.";
}

showSaved().catch(showProblem);
