"""
test_app.py - automatic checks for the backend.
Run it with:  python backend/test_app.py
"""

import os
import tempfile
import unittest

# Use a temporary database. This must happen before app is imported.
test_folder = tempfile.TemporaryDirectory()
os.environ["SOLARWISE_DB"] = os.path.join(test_folder.name, "test.db")

from app import app  # noqa: E402

VISITOR_A = {"X-Visitor-Id": "visitor-aaaa"}
VISITOR_B = {"X-Visitor-Id": "visitor-bbbb"}
GOOD_PLAN = {"name": "My bakery", "monthly_bill": 12000, "tariff": 9,
             "roof_area": 900, "cost_per_kw": 55000}
GOOD_QUOTE = {"business": "My bakery", "contact_name": "Test Person",
              "email": "test@example.com", "phone": "9876543210",
              "city": "Kollam", "size_kw": 8, "payment": "loan"}
GOOD_MESSAGE = {"name": "Test Person", "email": "test@example.com",
                "topic": "question", "message": "How long does it take?"}


class BackendTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_website_files_are_served(self):
        for page in ["/", "/html/calculator.html", "/css/style.css"]:
            with self.client.get(page) as response:
                self.assertEqual(response.status_code, 200, page)

    def test_backend_files_are_private(self):
        for path in ["/backend/app.py", "/backend/solarwise.db",
                     "/html/../backend/app.py", "/html/%2e%2e/backend/app.py"]:
            with self.client.get(path) as response:
                self.assertEqual(response.status_code, 404, path)

    def test_each_form_can_be_saved(self):
        forms = {"plans": GOOD_PLAN, "quotes": GOOD_QUOTE, "messages": GOOD_MESSAGE}
        for table, data in forms.items():
            response = self.client.post(f"/api/{table}", json=data, headers=VISITOR_A)
            self.assertEqual(response.status_code, 201, table)

    def test_bad_values_are_refused(self):
        bad_quote = {**GOOD_QUOTE, "email": "wrong", "phone": "12", "size_kw": "NaN"}
        response = self.client.post("/api/quotes", json=bad_quote, headers=VISITOR_A)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(set(response.json["errors"]), {"email", "phone", "size_kw"})

    def test_visitors_cannot_see_or_delete_each_others_plans(self):
        plan_id = self.client.post("/api/plans", json=GOOD_PLAN,
                                   headers=VISITOR_A).json["id"]
        self.assertEqual(self.client.get("/api/plans", headers=VISITOR_B).json, [])
        address = f"/api/plans/{plan_id}"
        self.assertEqual(self.client.delete(address, headers=VISITOR_B).status_code, 404)
        self.assertEqual(self.client.delete(address, headers=VISITOR_A).status_code, 200)

    def test_sql_injection_is_stored_as_plain_text(self):
        attack = "x'); DROP TABLE plans; --"
        self.client.post("/api/plans", json={**GOOD_PLAN, "name": attack},
                         headers=VISITOR_A)
        plans = self.client.get("/api/plans", headers=VISITOR_A).json
        self.assertEqual(plans[0]["name"], attack)

    def test_unknown_table_and_missing_visitor(self):
        self.assertEqual(self.client.get("/api/secrets").status_code, 404)
        self.assertEqual(self.client.post("/api/plans", json=GOOD_PLAN).status_code, 400)


if __name__ == "__main__":
    unittest.main()
