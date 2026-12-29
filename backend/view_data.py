"""
view_data.py - prints everything stored in the database.
Useful in a demo, to prove that a form really reached the backend.

Run it with:  python backend/view_data.py
"""

from contextlib import closing

import database

database.create_tables()

with closing(database.connect()) as connection:
    for table in database.TABLES:
        rows = connection.execute(f"SELECT * FROM {table}").fetchall()
        print(f"\n=== {table}: {len(rows)} record(s) ===")
        for row in rows:
            record = dict(row)
            record.pop("visitor_id")
            print(record)
