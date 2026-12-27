"""Krishi Salahe — Python Flask backend serving REST API and React frontend."""
import sys
from pathlib import Path

# Ensure backend directory is on sys.path whether invoked from root or inside backend/.
_BACKEND_DIR = str(Path(__file__).resolve().parent)
if _BACKEND_DIR not in sys.path:
    sys.path.insert(0, _BACKEND_DIR)

from flask import Flask, render_template, send_from_directory, session

from api.routes import api_bp
from config import FRONTEND_DIR, FRONTEND_STATIC_DIR, MAX_CONTENT_LENGTH, SECRET_KEY
from db import init_db

app = Flask(
    __name__,
    template_folder=str(FRONTEND_DIR),
    static_folder=str(FRONTEND_STATIC_DIR),
    static_url_path="/static",
)
app.secret_key = SECRET_KEY
app.config["MAX_CONTENT_LENGTH"] = MAX_CONTENT_LENGTH

init_db()
app.register_blueprint(api_bp)


@app.route("/language/<lang>")
def legacy_language(lang: str):
    """Preserve direct language switch URL for compatibility."""
    if lang in ("en", "kn"):
        session["lang"] = lang
    return render_template("index.html")


@app.route("/static/images/<path:filename>")
def serve_images(filename: str):
    return send_from_directory(FRONTEND_STATIC_DIR / "images", filename)


@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def spa(path: str):
    """Serve the React single-page application from frontend/index.html."""
    return render_template("index.html")


if __name__ == "__main__":
    app.run(debug=False)
