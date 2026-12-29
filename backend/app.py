"""
app.py - the web server.

It does two jobs:
  1. sends the website files (HTML, CSS, JS, images) to the browser
  2. offers an API: web addresses starting with /api that save and read data

Run it with:  python backend/app.py
Then open:    http://localhost:5000
"""

from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory

import database
import validation

# The project folder is one level above this "backend" folder.
PROJECT_FOLDER = Path(__file__).resolve().parent.parent

# Only these folders can be opened from the browser.
# "backend" is left out on purpose, so nobody can download the database.
PUBLIC_FOLDERS = ["html", "css", "js", "images", "assets"]

app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = 50 * 1024  # refuse requests above 50 KB

database.create_tables()


# ---------- Job 1: send the website files ----------

@app.get("/")
@app.get("/index.html")
def home_page():
    return send_from_directory(PROJECT_FOLDER, "index.html")


@app.get("/<folder>/<path:filename>")
def website_file(folder, filename):
    if folder not in PUBLIC_FOLDERS:
        return jsonify(errors={"page": "Page not found."}), 404
    # send_from_directory also blocks tricks such as "../backend/app.py"
    return send_from_directory(PROJECT_FOLDER / folder, filename)


# ---------- Job 2: the API ----------

def get_visitor_id():
    """Each browser sends a random ID, so people only see their own records."""
    return request.headers.get("X-Visitor-Id", "")


@app.get("/api/health")
def health():
    """The website calls this to find out if the backend is running."""
    return jsonify(status="ok")


@app.post("/api/<table>")
def add_record(table):
    """Check the data that was sent, then save it."""
    if table not in database.TABLES:
        return jsonify(errors={"page": "Unknown address."}), 404

    if not validation.is_valid_visitor_id(get_visitor_id()):
        return jsonify(errors={"visitor": "Visitor ID is missing."}), 400

    data = request.get_json(silent=True)
    clean_data, errors = validation.check(table, data)
    if errors:
        return jsonify(errors=errors), 400          # 400 = bad request

    new_id = database.insert(table, get_visitor_id(), clean_data)
    return jsonify(id=new_id), 201                  # 201 = created


@app.get("/api/<table>")
def list_records(table):
    """Send back this visitor's own records, newest first."""
    if table not in database.TABLES:
        return jsonify(errors={"page": "Unknown address."}), 404
    return jsonify(database.find_all(table, get_visitor_id()))


@app.delete("/api/<table>/<int:record_id>")
def delete_record(table, record_id):
    """Delete one record, but only if it belongs to this visitor."""
    if table not in database.TABLES:
        return jsonify(errors={"page": "Unknown address."}), 404
    if database.delete(table, record_id, get_visitor_id()):
        return jsonify(deleted=record_id)
    return jsonify(errors={"record": "Record not found."}), 404


if __name__ == "__main__":
    # 127.0.0.1 means only this computer can open the site.
    app.run(host="127.0.0.1", port=5000)
