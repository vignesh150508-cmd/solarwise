# How SolarWise works: guide for the viva

## 1. The requirements and where they are met

| Requirement | Where |
|---|---|
| Target audience and purpose | `html/about.html` |
| Homepage | `index.html`, `html/how-it-works.html` |
| About | `html/about.html`, `html/team.html` |
| Showcase with media | `html/solutions.html`, `html/examples.html` |
| Interactive section | `html/calculator.html`, `html/quiz.html`, `html/saved.html` |
| Additional section | `html/financing.html`, `html/faq.html` |
| Contact | `html/contact.html`, `html/quote.html` |
| Phase I link, social links, location | `js/site-info.js`, shown on the contact page |
| Reusable components | `js/layout.js` (header, menu, footer) |
| Interactive buttons | Filters, steps, quiz, shop examples, sun slider |
| Form validation | `js/forms.js` and `backend/validation.py` |
| Separate folders | `html`, `css`, `js`, `images`, `assets` |

## 2. What happens when a form is saved

1. The visitor presses the button on `quote.html`.
2. `forms.js` checks each field. If one is wrong, it shows a message and stops.
3. `forms.js` calls `saveRecord("quotes", data)` in `api.js`.
4. `api.js` sends the data as JSON: `POST /api/quotes`.
5. `app.py` receives it and asks `validation.py` to check it again.
6. `database.py` inserts it into the `quotes` table in SQLite.
7. The server answers `201 Created`, and the page shows a success message.

If the server finds a mistake, it answers `400` with a message for each wrong field.

## 3. JavaScript files

| File | Job |
|---|---|
| `site-info.js` | Team names, email and links. Edit this one. |
| `layout.js` | Builds the header, menu and footer on each page |
| `solar-math.js` | All the formulas |
| `home.js` | The sun slider |
| `calculator.js` | Reads the calculator inputs, shows results, draws the chart |
| `quiz.js` | Questions, score and tips |
| `financing.js` | Cash, loan and rental comparison |
| `forms.js` | Validates and sends forms |
| `api.js` | Talks to the backend, or uses browser storage if there is none |
| `saved.js` | Lists and deletes saved records |
| `pages.js` | Steps, filters, examples, FAQ search, team and contact details |

## 4. The formulas, with an example

Bill ₹12,000, ₹9 a unit, 900 sq ft of roof, ₹55,000 for each kW:

| Step | Calculation | Result |
|---|---|---|
| Units used in a year | 12,000 ÷ 9 × 12 | 16,000 |
| Size needed | 16,000 ÷ (4 × 365) | 10.96 kW |
| Size that fits | 900 ÷ 110 | 8.18 kW |
| Size chosen | The smaller one, rounded down to 0.5 | **8 kW** |
| Cost | 8 × 55,000 | **₹4,40,000** |
| Units made in a year | 8 × 4 × 365 | 11,680 |
| Saving each month | 11,680 × 9 ÷ 12 | **₹8,760** |
| Upkeep each year | 1% of 4,40,000 | ₹4,400 |
| CO₂ avoided each year | 11,680 × 0.727 ÷ 1000 | 8.5 tonnes |

**Payback:** the balance starts at −₹4,40,000. A loop adds each year's saving minus upkeep, and panels make 0.7% less each year. Payback is when the balance reaches zero: 4.4 years.

**Loan instalment:** EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), where P is the loan, r is the monthly interest rate and n is the number of months.

**Sun slider:** the sun's height is `sin(π × (hour − 6) ÷ 12)`. It is 0 at 6 am, 1 at noon and 0 at 6 pm.

## 5. The API

| Request | What it does |
|---|---|
| `GET /api/health` | Says that the backend is running |
| `POST /api/plans` | Saves a plan (also `quotes`, `messages`) |
| `GET /api/plans` | Lists this visitor's plans |
| `DELETE /api/plans/5` | Deletes plan 5, if it belongs to this visitor |

## 6. Design principles used

- **Consistency:** each page has the same header, colours and button styles.
- **Visual hierarchy:** the result you want most, the monthly saving, is the largest text in the calculator.
- **Feedback:** results change as you type, and each form says what happened.
- **Error prevention and recovery:** fields have hints, limits and messages that say how to fix a mistake. Deleting asks first.
- **Recognition over recall:** the current section and page are always marked in the menu.
- **Plain language:** we use words from an electricity bill, such as “units”.
- **Accessibility:** labels on each field, keyboard focus outlines, text descriptions for drawings, and less movement for people who ask for it.
- **Responsive design:** the layout becomes one column below 860 pixels.

## 7. Likely questions

**Why does GitHub Pages not save to the database?**
It only hosts files and cannot run Python. `api.js` checks `/api/health`. With no answer, it uses the browser's `localStorage`.

**Why validate twice?**
The browser check is quick and helpful. But anyone can switch it off or call the API directly, so the server must check too.

**How do you prevent SQL injection?**
Values go in through `?` placeholders, so SQLite treats them as data and never as commands. Table names come from a fixed list.

**How do you prevent someone from injecting a script?**
`saved.js` shows visitors' text with `textContent`, which never runs it as code.

**There is no login. How are records kept separate?**
Each browser makes a random ID and sends it with each request. This is enough for a student demo. A real product should have accounts with passwords.

**Why store only the inputs of a plan, not the results?**
The formulas stay in one place, `solar-math.js`. If we improve a formula, old plans show the new result.

**Why Flask and SQLite?**
Flask needs very little code, and SQLite is one file with no server to install.

**Why no framework like React?**
The project asks for HTML, CSS and JavaScript, and this size does not need one.

**Are the shops on the examples page real?**
No. They are worked examples, and the page says so.

**What are the limits of the calculator?**
It uses one average for all of India, keeps the unit price fixed, and leaves out fixed charges, tax benefits, loan interest and inverter replacement. It is for planning, not a final quote.

**What would you add next?**
Sunlight figures for each city, user accounts, and hosting for the backend.

## 8. Suggested split for three people

| Person | Sections | Files to explain |
|---|---|---|
| 1 | Home, About | `layout.js`, `home.js`, `style.css` |
| 2 | Solutions, Tools | `solar-math.js`, `calculator.js`, `quiz.js`, `saved.js` |
| 3 | Resources, Contact | `forms.js`, `api.js`, `financing.js`, `backend/` |

Everyone should be able to explain section 2 above. Change this table and `js/site-info.js` to match the work each person really did.
