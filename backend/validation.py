"""
validation.py - checks every value before it is saved.

The browser checks forms too, but a person can switch JavaScript off or call
the API directly. So the server must never trust what it receives.
"""

import math
import re

EMAIL_PATTERN = re.compile(r"[^\s@]+@[^\s@]+\.[^\s@]+")
PHONE_PATTERN = re.compile(r"[6-9][0-9]{9}")          # Indian mobile number
VISITOR_PATTERN = re.compile(r"[A-Za-z0-9-]{8,64}")

# The rules for each table.
#   text    -> (shortest length, longest length)
#   number  -> (smallest value, largest value)
#   choice  -> the list of allowed answers
RULES = {
    "plans": {
        "name": ("text", 2, 60),
        "monthly_bill": ("number", 500, 1000000),
        "tariff": ("number", 1, 30),
        "roof_area": ("number", 110, 100000),
        "cost_per_kw": ("number", 20000, 150000),
    },
    "quotes": {
        "business": ("text", 2, 80),
        "contact_name": ("text", 2, 60),
        "email": ("email",),
        "phone": ("phone",),
        "city": ("text", 2, 60),
        "size_kw": ("number", 1, 500),
        "payment": ("choice", ["cash", "loan", "rent", "unsure"]),
    },
    "messages": {
        "name": ("text", 2, 60),
        "email": ("email",),
        "topic": ("choice", ["question", "feedback", "partnership"]),
        "message": ("text", 10, 1000),
    },
}


def is_valid_visitor_id(visitor_id):
    return bool(VISITOR_PATTERN.fullmatch(visitor_id))


def check_one(value, rule):
    """Check one value. Returns (clean value, error message or None)."""
    kind = rule[0]

    if kind == "number":
        smallest, largest = rule[1], rule[2]
        try:
            number = float(value)
        except (TypeError, ValueError):
            return None, "Enter a number."
        if not math.isfinite(number) or not smallest <= number <= largest:
            return None, f"Enter a number from {smallest} to {largest}."
        return number, None

    # Everything else is text.
    text = value.strip() if isinstance(value, str) else ""

    if kind == "text":
        shortest, longest = rule[1], rule[2]
        if not shortest <= len(text) <= longest:
            return None, f"Use {shortest} to {longest} characters."
    elif kind == "email":
        if len(text) > 120 or not EMAIL_PATTERN.fullmatch(text):
            return None, "Enter an email like name@example.com."
    elif kind == "phone":
        if not PHONE_PATTERN.fullmatch(text):
            return None, "Enter a 10-digit mobile number."
    elif kind == "choice":
        if text not in rule[1]:
            return None, "Choose one of the options."

    return text, None


def check(table, data):
    """Check a whole form. Returns (clean data, errors)."""
    if not isinstance(data, dict):
        return {}, {"form": "Send the form as JSON."}

    clean_data, errors = {}, {}
    for field, rule in RULES[table].items():
        value, error = check_one(data.get(field), rule)
        if error:
            errors[field] = error
        else:
            clean_data[field] = value
    return clean_data, errors
