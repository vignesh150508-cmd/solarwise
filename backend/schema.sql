-- schema.sql - the three tables used by SolarWise.
-- visitor_id is the random ID of the browser that created the record.

-- Calculator results that a visitor saved.
-- Only the inputs are stored. The dashboard works out the results again.
CREATE TABLE IF NOT EXISTS plans (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    visitor_id   TEXT NOT NULL,
    name         TEXT NOT NULL,
    monthly_bill REAL NOT NULL,
    tariff       REAL NOT NULL,
    roof_area    REAL NOT NULL,
    cost_per_kw  REAL NOT NULL,
    created_at   TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Requests from the "Request a quote" form.
CREATE TABLE IF NOT EXISTS quotes (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    visitor_id   TEXT NOT NULL,
    business     TEXT NOT NULL,
    contact_name TEXT NOT NULL,
    email        TEXT NOT NULL,
    phone        TEXT NOT NULL,
    city         TEXT NOT NULL,
    size_kw      REAL NOT NULL,
    payment      TEXT NOT NULL,
    created_at   TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Messages from the contact form.
CREATE TABLE IF NOT EXISTS messages (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    visitor_id   TEXT NOT NULL,
    name         TEXT NOT NULL,
    email        TEXT NOT NULL,
    topic        TEXT NOT NULL,
    message      TEXT NOT NULL,
    created_at   TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
