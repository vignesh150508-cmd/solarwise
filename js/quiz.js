// quiz.js - "Is my shop ready?" One question at a time, then a result.

// points: 2 = good for solar, 1 = needs a check, 0 = a problem to solve first.
// Answers below 2 points have a tip that is shown in the result.
const QUESTIONS = [
  { text: "Who owns the roof?", answers: [
    { text: "My business or I own it", points: 2 },
    { text: "I rent, and the owner is open to solar", points: 1, tip: "Get the owner's written permission before you pay for anything." },
    { text: "I rent, and I have not asked", points: 0, tip: "Ask the building owner first. Without permission, solar cannot go ahead." },
  ]},
  { text: "Does anything shade the roof between 9 am and 3 pm?", answers: [
    { text: "No, it is clear", points: 2 },
    { text: "Part of it, for some time", points: 1, tip: "Ask for a shadow study during the site visit and place panels in the clear part." },
    { text: "Most of it", points: 0, tip: "Heavy shade cuts output a lot. See if trees, tanks or signs can be moved." },
  ]},
  { text: "What condition is the roof in?", answers: [
    { text: "Strong and repaired recently", points: 2 },
    { text: "I am not sure", points: 1, tip: "Have an engineer check that the roof can carry the panels." },
    { text: "It leaks or needs repair", points: 0, tip: "Repair the roof first. Removing panels later costs extra." },
  ]},
  { text: "When does your shop use the most electricity?", answers: [
    { text: "In the daytime", points: 2 },
    { text: "Day and evening equally", points: 1, tip: "Move heavy work such as grinding, washing or charging to the daytime." },
    { text: "Mostly at night", points: 0, tip: "Check your electricity company's net metering rules, because panels make nothing at night." },
  ]},
  { text: "How much is your monthly electricity bill?", answers: [
    { text: "More than ₹8,000", points: 2 },
    { text: "₹3,000 to ₹8,000", points: 2 },
    { text: "Less than ₹3,000", points: 1, tip: "A small system can still help. Compare the cost with LED lights and efficient fans first." },
  ]},
  { text: "How long will you stay at this location?", answers: [
    { text: "More than 7 years", points: 2 },
    { text: "3 to 7 years", points: 1, tip: "Compare the payback time with your lease. Renting a system may suit you better." },
    { text: "Less than 3 years", points: 0, tip: "You may move before the system pays for itself. Wait until your location is settled." },
  ]},
];

const quizBox = document.getElementById("quiz");
let position = 0;       // which question is on screen
let chosen = [];        // the answer number for each question

function showQuestion() {
  const question = QUESTIONS[position];
  const answers = question.answers.map((answer, i) => `
    <label class="answer">
      <input type="radio" name="answer" value="${i}" ${chosen[position] === i ? "checked" : ""} required>
      ${answer.text}
    </label>`).join("");

  quizBox.innerHTML = `
    <p>Question ${position + 1} of ${QUESTIONS.length}</p>
    <progress value="${position}" max="${QUESTIONS.length}" aria-label="Quiz progress"></progress>
    <form>
      <fieldset><legend tabindex="-1">${question.text}</legend>${answers}</fieldset>
      <div class="button-row">
        <button class="button" type="submit">${position === QUESTIONS.length - 1 ? "See my result" : "Next question"}</button>
        ${position > 0 ? '<button class="button button-plain" type="button" id="back">Back</button>' : ""}
      </div>
    </form>`;

  quizBox.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    chosen[position] = Number(new FormData(event.target).get("answer"));
    position++;
    if (position < QUESTIONS.length) showQuestion(); else showResult();
    moveFocus();
  });
  document.getElementById("back")?.addEventListener("click", () => {
    position--;
    showQuestion();
    moveFocus();
  });
}

function showResult() {
  const picked = QUESTIONS.map((question, i) => question.answers[chosen[i]]);
  const score = picked.reduce((total, answer) => total + answer.points, 0);
  const tips = picked.filter((answer) => answer.tip).map((answer) => `<li>${answer.tip}</li>`).join("");
  const hasProblem = picked.some((answer) => answer.points === 0);

  // One serious problem matters more than a high total score.
  let heading = "Your shop looks ready for solar";
  if (hasProblem) heading = "Solve a few things before going solar";
  else if (tips) heading = "Nearly ready: check these points first";

  quizBox.innerHTML = `
    <div class="solar-block">
      <h2 tabindex="-1">${heading}</h2>
      <p class="result-main">${score} out of ${QUESTIONS.length * 2}</p>
      ${tips ? `<ul>${tips}</ul>` : "<p>Next, find out what size you need and what it would save.</p>"}
      <a class="button" href="calculator.html">Calculate my savings</a>
    </div>
    <div class="button-row"><button class="button button-plain" type="button" id="again">Take the quiz again</button></div>`;

  document.getElementById("again").addEventListener("click", () => {
    position = 0;
    chosen = [];
    showQuestion();
    moveFocus();
  });
}

// Helps keyboard and screen reader users notice the new content.
function moveFocus() {
  quizBox.querySelector("[tabindex]").focus();
}

showQuestion();
