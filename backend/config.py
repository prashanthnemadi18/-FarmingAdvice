"""Application configuration and shared domain constants for Krishi Salahe backend."""
import os
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent
FRONTEND_DIR = PROJECT_ROOT / "frontend"
FRONTEND_STATIC_DIR = FRONTEND_DIR / "static"


def _resolve_backend_asset(rel_path: str) -> Path:
    """Look inside backend/ first, then fall back to project root for compatibility."""
    in_backend = BACKEND_DIR / rel_path
    if in_backend.exists():
        return in_backend
    return PROJECT_ROOT / rel_path


# Allow importing crops.py, knowledge/, and i18n.py from either backend/ or project root.
for _candidate in (str(BACKEND_DIR), str(PROJECT_ROOT)):
    if _candidate not in sys.path:
        sys.path.insert(0, _candidate)

BASE_DIR = BACKEND_DIR
DB_PATH = _resolve_backend_asset("farm.db")
MODEL_PATH = _resolve_backend_asset("model.joblib")
DATA_PATH = _resolve_backend_asset("data/karnataka_crops.csv")

SECRET_KEY = os.environ.get("FARM_ADVISOR_SECRET", "replace-this-secret-before-deployment")
MAX_CONTENT_LENGTH = 2 * 1024 * 1024

ALIAS = {"VIJAYANAGARA": "BALLARI"}
DISTRICT_NAMES = {
    "BANGALORE RURAL": "Bengaluru Rural",
    "RAMANAGARA": "Bengaluru South (Ramanagara)",
}

SOILS = ["Red", "Black", "Laterite", "Alluvial", "Sandy loam"]
SEASONS = ["Kharif", "Rabi", "Summer", "Whole Year"]

SEASON_LABELS = {
    "Kharif": ("Rainy Season (Kharif)", "ಮಳೆಗಾಲ (Rainy Season)"),
    "Rabi": ("Winter Season (Rabi)", "ಚಳಿಗಾಲ (Winter Season)"),
    "Summer": ("Summer Season", "ಬೇಸಿಗೆ (Summer Season)"),
    "Whole Year": ("Whole Year", "ವರ್ಷಪೂರ್ತಿ (Whole Year)"),
}

SOIL_LABELS_KN = {
    "Red": "ಕೆಂಪು ಮಣ್ಣು",
    "Black": "ಕಪ್ಪು ಮಣ್ಣು",
    "Laterite": "ಜಂಬಿಟ್ಟಿಗೆ ಮಣ್ಣು",
    "Alluvial": "ಮೆಕ್ಕಲು ಮಣ್ಣು",
    "Sandy loam": "ಮರಳು ಮಿಶ್ರಿತ ಗೋಡು ಮಣ್ಣು",
}

WATER = {
    "Low (rain-fed)": 1,
    "Medium (some irrigation)": 2,
    "High (assured irrigation)": 3,
}

WATER_LABELS_KN = {
    "Low (rain-fed)": "ಕಡಿಮೆ (ಮಳೆಯಾಶ್ರಿತ)",
    "Medium (some irrigation)": "ಮಧ್ಯಮ (ಸ್ವಲ್ಪ ನೀರಾವರಿ)",
    "High (assured irrigation)": "ಹೆಚ್ಚು (ಖಚಿತ ನೀರಾವರಿ)",
}

EXPENSE_CATEGORIES = [
    {"value": "Seeds", "en": "Seeds", "kn": "ಬೀಜ"},
    {"value": "Fertiliser", "en": "Fertiliser", "kn": "ಗೊಬ್ಬರ"},
    {"value": "Pesticide", "en": "Pesticide", "kn": "ಕೀಟನಾಶಕ"},
    {"value": "Labour", "en": "Labour", "kn": "ಕಾರ್ಮಿಕರು"},
    {"value": "Irrigation", "en": "Irrigation", "kn": "ನೀರಾವರಿ"},
    {"value": "Machinery", "en": "Machinery", "kn": "ಯಂತ್ರೋಪಕರಣ"},
    {"value": "Transport", "en": "Transport", "kn": "ಸಾಗಣೆ"},
    {"value": "Crop sale", "en": "Crop sale", "kn": "ಬೆಳೆ ಮಾರಾಟ"},
    {"value": "Other", "en": "Other", "kn": "ಇತರೆ"},
]
