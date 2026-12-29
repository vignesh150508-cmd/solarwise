// layout.js - builds the header, menu and footer on every page.
// They are written once here, so one change updates the whole website.

// The six sections. The first page is the one the main menu opens.
const SECTIONS = [
  { name: "Home", pages: [
    { id: "home", title: "Welcome", file: "index.html" },
    { id: "how", title: "How solar works", file: "html/how-it-works.html" },
  ]},
  { name: "About", pages: [
    { id: "about", title: "Our purpose", file: "html/about.html" },
    { id: "team", title: "Our team", file: "html/team.html" },
  ]},
  { name: "Solutions", pages: [
    { id: "solutions", title: "Solar packages", file: "html/solutions.html" },
    { id: "examples", title: "Example shops", file: "html/examples.html" },
  ]},
  { name: "Tools", pages: [
    { id: "calculator", title: "Savings calculator", file: "html/calculator.html" },
    { id: "quiz", title: "Is my shop ready?", file: "html/quiz.html" },
    { id: "saved", title: "Saved plans", file: "html/saved.html" },
  ]},
  { name: "Resources", pages: [
    { id: "financing", title: "Ways to pay", file: "html/financing.html" },
    { id: "faq", title: "Common questions", file: "html/faq.html" },
  ]},
  { name: "Contact", pages: [
    { id: "contact", title: "Contact us", file: "html/contact.html" },
    { id: "quote", title: "Request a quote", file: "html/quote.html" },
  ]},
];

// Every page says who it is:  <body data-page="faq" data-root="../">
// data-root is the path back to the main folder.
const root = document.body.dataset.root;
const currentPage = document.body.dataset.page;
const currentSection = SECTIONS.find((section) =>
  section.pages.some((page) => page.id === currentPage)
);

// ----- Header -----
const menuLinks = SECTIONS.map((section) => {
  const active = section === currentSection ? 'class="active"' : "";
  return `<a ${active} href="${root}${section.pages[0].file}">${section.name}</a>`;
}).join("");

const tabLinks = currentSection.pages.map((page) => {
  const current = page.id === currentPage ? 'aria-current="page"' : "";
  return `<a ${current} href="${root}${page.file}">${page.title}</a>`;
}).join("");

document.getElementById("site-header").innerHTML = `
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="top-bar">
    <div class="wrap">
      <a class="logo" href="${root}index.html">
        <img src="${root}images/logo.svg" alt="" width="40" height="40">SolarWise
      </a>
      <button class="menu-button" type="button" aria-expanded="false" aria-controls="main-menu">Menu</button>
      <nav class="main-menu" id="main-menu" aria-label="Main menu">${menuLinks}</nav>
    </div>
  </div>
  <nav class="section-tabs" aria-label="${currentSection.name} pages">
    <div class="wrap">${tabLinks}</div>
  </nav>`;

// ----- Menu button on phones -----
const menuButton = document.querySelector(".menu-button");
menuButton.addEventListener("click", () => {
  const isOpen = document.getElementById("main-menu").classList.toggle("open");
  menuButton.setAttribute("aria-expanded", isOpen);
});

// ----- Footer -----
document.getElementById("site-footer").className = "site-footer";
document.getElementById("site-footer").innerHTML = `
  <div class="wrap">
    <div>
      <h2>SolarWise</h2>
      <p>Simplifying solar adoption for small businesses. A student project for
      ${SITE_INFO.course}, ${SITE_INFO.college}, supporting UN Goal 7.</p>
    </div>
    <div>
      <h2>Start here</h2>
      <ul>
        <li><a href="${root}html/calculator.html">Savings calculator</a></li>
        <li><a href="${root}html/quiz.html">Is my shop ready?</a></li>
        <li><a href="${root}html/financing.html">Ways to pay</a></li>
      </ul>
    </div>
    <div>
      <h2>Learn more</h2>
      <ul>
        <li><a href="${root}html/faq.html">Common questions</a></li>
        <li><a href="${root}html/about.html#sources">Our sources</a></li>
        <li><a href="${root}html/contact.html">Contact us</a></li>
      </ul>
    </div>
  </div>`;
