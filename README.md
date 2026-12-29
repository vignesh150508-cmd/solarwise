# SolarWise

Simplifying solar adoption for small businesses. Term project for 26AIE115 User Interface Design.

- **Goal:** UN SDG 7, affordable and clean energy
- **Audience:** owners of small businesses in India
- **Purpose:** show what rooftop solar costs, what it saves and what to do next

## Run it with the backend

You need Python 3. Open a terminal in this folder.

Install Flask (only once):

```powershell
python -m pip install -r backend/requirements.txt
```

Start the server:

```powershell
python backend/app.py
```

Open http://localhost:5000. Press Ctrl+C in the terminal to stop.

See what is in the database:

```powershell
python backend/view_data.py
```

Run the backend tests:

```powershell
python backend/test_app.py
```

## Put it on GitHub Pages

1. Edit `js/site-info.js` with your names, email and links.
2. Create a new public repository on GitHub.
3. Choose **Add file > Upload files** and upload `index.html`, `README.md`, `.gitignore` and the folders `html`, `css`, `js`, `images`, `assets` and `backend`.
   Do **not** upload `backend/solarwise.db` or `backend/__pycache__`. The database can contain personal details.
4. Open **Settings > Pages**. Under **Branch**, choose `main` and `/ (root)`, then **Save**.
5. After a short wait, the page shows your website address.

GitHub Pages cannot run Python. There, the website still works, but saved records stay in the visitor's browser. Run the backend on your computer to demonstrate the database.

## Folders

| Folder | Contents |
|---|---|
| `index.html` | Home page. GitHub Pages needs it in the main folder. |
| `html/` | The other 12 pages |
| `css/` | One stylesheet |
| `js/` | JavaScript, one file for each job |
| `images/` | Logo and shop drawings |
| `assets/` | Checklist that visitors can download |
| `backend/` | Flask server, database code, validation and tests |

See [GUIDE.md](GUIDE.md) for an explanation of the code.
