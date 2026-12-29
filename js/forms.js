// forms.js - checks and sends every form that has data-table on it.
// data-table says which table the form is saved in, for example "quotes".
// The rules (required, min, pattern...) are written in the HTML of each input,
// and data-error holds the message to show.

// Show or clear the message under one input.
function showFieldError(input, message) {
  const errorBox = document.getElementById(`${input.id}-error`);
  errorBox.textContent = message;
  errorBox.hidden = message === "";
  input.setAttribute("aria-invalid", message !== "");
}

// Returns true if the input is filled in correctly.
function checkField(input) {
  const tooShort = input.minLength > 0 && input.value.trim().length < input.minLength;
  const isGood = input.validity.valid && !tooShort;
  showFieldError(input, isGood ? "" : input.dataset.error);
  return isGood;
}

function showFormMessage(form, text, isError) {
  const box = form.querySelector(".form-message");
  box.textContent = text;
  box.classList.toggle("is-error", isError);
  box.hidden = false;
}

function setUpForm(form) {
  const inputs = [...form.querySelectorAll("[data-error]")];

  // Check a field when the visitor leaves it, and again while fixing it.
  inputs.forEach((input) => {
    input.addEventListener("blur", () => { if (input.value) checkField(input); });
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") checkField(input);
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault(); // stop the browser from reloading the page

    const wrongInputs = inputs.filter((input) => !checkField(input));
    if (wrongInputs.length > 0) {
      wrongInputs[0].focus();
      return;
    }

    const button = form.querySelector("button[type=submit]");
    button.disabled = true; // prevents sending twice
    try {
      const data = Object.fromEntries(new FormData(form));
      const result = await saveRecord(form.dataset.table, data);

      if (result.errors) {
        // The server found a problem: show it next to the right field.
        inputs.forEach((input) => showFieldError(input, result.errors[input.name] || ""));
        showFormMessage(form, "Please check the marked fields and try again.", true);
      } else {
        const place = result.place === "database"
          ? "It is stored in the SolarWise database."
          : "This is the online demo without a backend, so it is stored only in this browser.";
        showFormMessage(form, `${form.dataset.success} ${place}`, false);
        if (!form.hasAttribute("data-keep")) form.reset(); // the calculator keeps its numbers
      }
    } catch (error) {
      showFormMessage(form, "It could not be saved. Check that the backend is running, then try again.", true);
    } finally {
      button.disabled = false;
    }
  });
}

document.querySelectorAll("form[data-table]").forEach(setUpForm);

// The calculator links here with the size: quote.html?size=8
const sizeFromLink = new URLSearchParams(location.search).get("size");
const sizeInput = document.getElementById("size_kw");
if (sizeInput && sizeFromLink) sizeInput.value = sizeFromLink;
