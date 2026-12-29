// api.js - saves, reads and deletes records.
//
// GitHub Pages can only host files; it cannot run Python. So this file works
// in two ways:
//   Backend running  -> records go to the SQLite database through Flask
//   No backend       -> records stay in this browser (localStorage)
// The other files only call the three functions at the bottom.

// Ask the backend "are you there?" once, and remember the answer.
let backendAnswer = null;
function backendIsRunning() {
  if (backendAnswer === null) {
    backendAnswer = fetch("/api/health")
      .then((response) => response.json())
      .then((data) => data.status === "ok")
      .catch(() => false);
  }
  return backendAnswer;
}

// A random ID for this browser, so visitors only see their own records.
function getVisitorId() {
  let id = localStorage.getItem("solarwise-visitor");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("solarwise-visitor", id);
  }
  return id;
}

function callBackend(method, address, data) {
  return fetch(`/api/${address}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      "X-Visitor-Id": getVisitorId(),
    },
    body: data ? JSON.stringify(data) : undefined,
  });
}

// ----- Browser storage, used when there is no backend -----
function readBrowser(table) {
  return JSON.parse(localStorage.getItem(`solarwise-${table}`)) || [];
}
function writeBrowser(table, records) {
  localStorage.setItem(`solarwise-${table}`, JSON.stringify(records));
}

// ----- The three functions used by the pages -----

// Returns { place: "database" or "browser", errors: {...} or null }
async function saveRecord(table, data) {
  if (await backendIsRunning()) {
    const response = await callBackend("POST", table, data);
    const answer = await response.json();
    return { place: "database", errors: response.ok ? null : answer.errors };
  }
  const record = { ...data, id: Date.now() };
  writeBrowser(table, [record, ...readBrowser(table)]);
  return { place: "browser", errors: null };
}

async function getRecords(table) {
  if (await backendIsRunning()) {
    const response = await callBackend("GET", table);
    if (!response.ok) throw new Error("Could not read records");
    return response.json();
  }
  return readBrowser(table);
}

async function deleteRecord(table, id) {
  if (await backendIsRunning()) {
    const response = await callBackend("DELETE", `${table}/${id}`);
    if (!response.ok) throw new Error("Could not delete record");
    return;
  }
  writeBrowser(table, readBrowser(table).filter((record) => record.id !== id));
}
