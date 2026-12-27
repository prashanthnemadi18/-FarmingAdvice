# Krishi Salahe — Farming Advice for Beginners Using AI

A modern, bilingual (English / Kannada) Karnataka farming application cleanly separated into **`frontend/`** (React 18 + JavaScript + HTML + CSS) and **`backend/`** (Python Flask REST API + SQLite + Random Forest ML).

## Folder Structure

```text
farm_advisor/
├── backend/
│   ├── app.py                # Flask entry point (serves /api/* and frontend/)
│   ├── config.py             # Paths, constants, districts, soils, seasons, water
│   ├── db.py                 # SQLite helpers and schema init
│   ├── setup_assets.py       # Copies editorial banners & downloads 40 crop photos
│   ├── requirements.txt      # Python dependencies
│   ├── api/
│   │   ├── __init__.py
│   │   └── routes.py         # REST JSON API blueprint (/api/*)
│   └── (model.joblib, farm.db, data/, crops.py, knowledge/, i18n.py, train_model.py)
├── frontend/
│   ├── index.html            # React 18 SPA HTML shell
│   └── static/
│       ├── css/app.css       # Modern responsive design system
│       ├── images/           # Banners, category photos & crops/*.jpg
│       └── js/
│           ├── main.js       # Root React App, routing & state
│           ├── api.js        # REST API client
│           ├── html.js       # React 18 + HTM binding
│           ├── icons.js      # Vector SVG icons (no emojis)
│           ├── i18n.js       # English / Kannada translations
│           ├── cropImages.js # Real image loader + graceful fallbacks
│           ├── components/   # Navbar, Footer, Toast, CropCard
│           └── pages/        # Home, Auth, Dashboard, Recommendation, History, CropGrid, CropDetail, Calendar, Expenses
└── README.md
```

## Quick Start (PowerShell)

```powershell
cd D:\Farming_Advice_AI_Improved\farm_advisor
D:\Farming_Advice_AI_Improved\venv\Scripts\activate
pip install -r backend\requirements.txt
python backend\setup_assets.py
python backend\app.py
```

Open **`http://127.0.0.1:5000`** in your browser.

## Optional: Move Legacy Root Files Into `backend/` and Clean Duplicates

`backend/config.py` automatically finds `model.joblib`, `farm.db`, `data/`, `crops.py`, `knowledge/`, and `i18n.py` inside `backend/` first (or at root as a fallback). To finalize a spotless `frontend/` + `backend/` split, run this once from `D:\Farming_Advice_AI_Improved\farm_advisor`:

```powershell
# Move remaining backend data/model/modules into backend/
Move-Item -Force model.joblib, farm.db, data, crops.py, knowledge, i18n.py, train_model.py backend\ -ErrorAction SilentlyContinue

# Remove old duplicate frontend/backend files from root
Remove-Item -Recurse -Force api, static, templates -ErrorAction SilentlyContinue
Remove-Item -Force app.py, config.py, db.py, setup_assets.py, requirements.txt -ErrorAction SilentlyContinue
```

## Notes

- Match scores compare returned crop options relative to one another; they are not probabilities of harvest success or yield.
- Set a private secret key before deploying beyond a local demo:
  ```powershell
  $env:FARM_ADVISOR_SECRET="replace-with-a-long-random-secret"
  ```
- Confirm fertilizer quantities, pest diagnosis, and sprays with your local Raitha Samparka Kendra (RSK) or Krishi Vigyan Kendra (KVK).
