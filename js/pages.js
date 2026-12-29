// pages.js - small features for the content pages.
// Each part first checks that its element exists on the current page.

// Makes one button in a group look pressed.
function pressButton(group, pressed) {
  group.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", button === pressed);
  });
}

// ----- How solar works: show one step at a time -----
const stepList = document.querySelector(".step-list");
if (stepList) {
  stepList.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    pressButton(stepList, button);
    document.querySelectorAll(".step-detail").forEach((detail) => {
      detail.hidden = detail.id !== button.dataset.step;
    });
  });
}

// ----- Solar packages: filter by shop size -----
const packageFilter = document.getElementById("package-filter");
if (packageFilter) {
  // Cost and output come from the same formulas as the calculator.
  document.querySelectorAll(".package").forEach((item) => {
    const size = Number(item.dataset.size);
    item.querySelector(".cost").textContent = rupees(size * 55000);
    item.querySelector(".roof").textContent = `${size * SOLAR.sqftPerKw} sq ft`;
    item.querySelector(".units").textContent = `${Math.round(unitsInYear(size, 1) / 12)} units a month`;
  });

  packageFilter.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    pressButton(packageFilter, button);
    document.querySelectorAll(".package").forEach((item) => {
      item.hidden = button.dataset.type !== "all" && item.dataset.type !== button.dataset.type;
    });
  });
}

// ----- Example shops: numbers for the chosen shop -----
const EXAMPLES = {
  bakery: { title: "A bakery with a clear roof",
    story: "Ovens, mixers and a cold display run from early morning. The roof has plenty of space, so the system can match what the bakery uses.",
    input: { monthly_bill: 14000, tariff: 9, roof_area: 1200, cost_per_kw: 55000 } },
  tailor: { title: "A tailoring unit with a small roof",
    story: "Six machines, fans and an iron run in the daytime. A water tank takes up space, so the roof decides the size.",
    input: { monthly_bill: 7000, tariff: 8.5, roof_area: 400, cost_per_kw: 60000 } },
  workshop: { title: "A repair workshop with heavy machines",
    story: "A compressor and a welding set push the bill up. The wide sheet roof suits a larger system once its strength is checked.",
    input: { monthly_bill: 32000, tariff: 8, roof_area: 3000, cost_per_kw: 50000 } },
};

const exampleButtons = document.getElementById("example-buttons");
if (exampleButtons) {
  const showExample = (name) => {
    const example = EXAMPLES[name];
    const result = calculateSolar(example.input);
    const covered = Math.round(result.billCovered * 100);
    const newBill = example.input.monthly_bill - result.monthlySaving;
    const put = (id, text) => { document.getElementById(id).textContent = text; };

    document.getElementById("example-image").src = `../images/${name}.svg`;
    put("example-title", example.title);
    put("example-story", example.story);
    put("example-before", rupees(example.input.monthly_bill));
    put("example-after", rupees(newBill));
    put("example-size", `${result.sizeKw} kW`);
    put("example-cost", rupees(result.cost));
    put("example-payback", paybackText(result.paybackYears));
    put("example-covered", `${covered}%`);
  };

  exampleButtons.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    pressButton(exampleButtons, button);
    showExample(button.dataset.example);
  });
  showExample("bakery");
}

// ----- FAQ: search as you type -----
const faqSearch = document.getElementById("faq-search");
if (faqSearch) {
  faqSearch.addEventListener("input", () => {
    const words = faqSearch.value.trim().toLowerCase();
    let found = 0;
    document.querySelectorAll(".faq details").forEach((item) => {
      const matches = item.textContent.toLowerCase().includes(words);
      item.hidden = !matches;
      if (matches) found++;
    });
    document.getElementById("faq-count").textContent = found === 0
      ? "No questions match. Try a shorter word, such as “loan” or “rain”."
      : `Showing ${found} question${found === 1 ? "" : "s"}`;
  });
}

// ----- Team page -----
const teamList = document.getElementById("team-list");
if (teamList) {
  teamList.innerHTML = SITE_INFO.team.map((member) => {
    const initials = member.name.split(" ").map((word) => word[0]).join("").slice(0, 3).toUpperCase();
    return `<article class="member">
      <div class="member-initials" aria-hidden="true">${initials}</div>
      <h2>${member.name}</h2>
      <p><strong>${member.role}</strong></p>
      <p>${member.work}</p>
    </article>`;
  }).join("");
}

// ----- Contact page: details and links from site-info.js -----
const contactDetails = document.getElementById("contact-details");
if (contactDetails) {
  const links = [
    ["Project Phase I", SITE_INFO.phaseOneLink],
    ["GitHub", SITE_INFO.githubLink],
    ["LinkedIn", SITE_INFO.linkedinLink],
    ["Instagram", SITE_INFO.instagramLink],
  ].filter(([, address]) => address !== "")
    .map(([name, address]) => `<li><a href="${address}">${name}</a></li>`).join("");

  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE_INFO.mapSearch)}`;
  contactDetails.innerHTML = `
    <h2>Find us</h2>
    <p>${SITE_INFO.college}<br><a href="${map}">Open in Google Maps</a></p>
    <p>Email: <a href="mailto:${SITE_INFO.email}">${SITE_INFO.email}</a></p>
    ${links ? `<h3>Project links</h3><ul>${links}</ul>` : ""}`;
}
