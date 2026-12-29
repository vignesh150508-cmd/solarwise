// home.js - the sun slider on the home page.

const EXAMPLE_SIZE_KW = 5;
const EXAMPLE_TARIFF = 9; // rupees per unit
const unitsPerDay = EXAMPLE_SIZE_KW * SOLAR.unitsPerKwPerDay;

const slider = document.getElementById("time");
const hero = document.querySelector(".hero");
const sun = document.getElementById("sun");
const panelShine = document.getElementById("panel-shine");

// Mix two colours. amount 0 gives the first colour, 1 gives the second.
function mix(first, second, amount) {
  const parts = first.map((value, i) => Math.round(value + (second[i] - value) * amount));
  return `rgb(${parts.join(",")})`;
}

function clockText(hour) {
  const minutes = String(Math.round((hour % 1) * 60)).padStart(2, "0");
  const wholeHour = Math.floor(hour);
  return `${wholeHour % 12 || 12}:${minutes} ${wholeHour < 12 ? "am" : "pm"}`;
}

function showTime(hour) {
  // The sun's height follows a sine curve: 0 at 6 am, 1 at noon, 0 at 6 pm.
  const angle = (Math.PI * (hour - 6)) / 12;
  const height = Math.sin(angle);

  // Move the sun and change the colour of the sky.
  const x = 60 + ((hour - 6) / 12) * 1080;
  const y = 330 - height * 270;
  sun.setAttribute("transform", `translate(${x} ${y})`);
  hero.style.setProperty("--sky-now", mix([255, 217, 184], [207, 232, 255], height));
  panelShine.setAttribute("opacity", height * 0.2);

  // Power now, and units made since 6 am. Over the full day the
  // units add up to unitsPerDay (the area under the sine curve).
  const powerNow = ((unitsPerDay * Math.PI) / 24) * height;
  const unitsSoFar = (unitsPerDay * (1 - Math.cos(angle))) / 2;

  document.getElementById("time-text").textContent = clockText(hour);
  document.getElementById("power-now").textContent = `${powerNow.toFixed(1)} kW`;
  document.getElementById("units-so-far").textContent = `${unitsSoFar.toFixed(1)} units`;
  document.getElementById("saved-so-far").textContent = rupees(unitsSoFar * EXAMPLE_TARIFF);
  slider.setAttribute("aria-valuetext", clockText(hour));
}

let visitorTookOver = false;
slider.addEventListener("input", () => {
  visitorTookOver = true;
  showTime(Number(slider.value));
});

// When the page opens, let the sun rise once from 6 am to 1 pm.
const wantsLessMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (wantsLessMotion) {
  showTime(13);
} else {
  const start = performance.now();
  const rise = (now) => {
    if (visitorTookOver) return;
    const progress = Math.min(Math.max((now - start) / 2500, 0), 1);
    const hour = 6 + 7 * (1 - (1 - progress) ** 3); // fast, then slower
    slider.value = hour;
    showTime(hour);
    if (progress < 1) requestAnimationFrame(rise);
  };
  showTime(13);
  requestAnimationFrame(rise);
}
