"""
database.py - everything that talks to the SQLite database.

SQLite keeps the whole database in one file (solarwise.db), so there is no
separate database server to install.
"""

import os
import sqlite3
from contextlib import closing
from pathlib import Path

# The tests set SOLARWISE_DB so that they never touch the real data.
DATABASE_FILE = os.environ.get(
    "SOLARWISE_DB", str(Path(__file__).resolve().parent / "solarwise.db")
)

# Each table and the columns that a visitor fills in.
TABLES = {
    "plans": ["name", "monthly_bill", "tariff", "roof_area", "cost_per_kw"],
    "quotes": ["business", "contact_name", "email", "phone", "city",
               "size_kw", "payment"],
    "messages": ["name", "email", "topic", "message"],
}


def connect():
    connection = sqlite3.connect(DATABASE_FILE)
    connection.row_factory = sqlite3.Row  # lets us read columns by name
    return connection


def create_tables():
    """Run schema.sql. It only creates tables that do not exist yet."""
    schema = (Path(__file__).resolve().parent / "schema.sql").read_text("utf-8")
    with closing(connect()) as connection:
        connection.executescript(schema)


def insert(table, visitor_id, data):
    """Save one record and return its new ID."""
    columns = ["visitor_id"] + TABLES[table]
    values = [visitor_id] + [data[column] for column in TABLES[table]]
    question_marks = ", ".join("?" for _ in columns)

    # The table and column names come from TABLES above, never from the user.
    # The user's values go in through "?", which prevents SQL injection.
    sql = f"INSERT INTO {table} ({', '.join(columns)}) VALUES ({question_marks})"
    with closing(connect()) as connection, connection:
        return connection.execute(sql, values).lastrowid


def find_all(table, visitor_id):
    """Return this visitor's records as a list of dictionaries."""
    columns = ", ".join(["id", "created_at"] + TABLES[table])
    sql = f"SELECT {columns} FROM {table} WHERE visitor_id = ? ORDER BY id DESC"
    with closing(connect()) as connection:
        return [dict(row) for row in connection.execute(sql, [visitor_id])]


def delete(table, record_id, visitor_id):
    """Delete one record. Returns True if something was deleted."""
    sql = f"DELETE FROM {table} WHERE id = ? AND visitor_id = ?"
    with closing(connect()) as connection, connection:
        return connection.execute(sql, [record_id, visitor_id]).rowcount > 0
