"""Clean REST JSON API blueprint for the React frontend."""
import datetime as dt
import io
import re
import sqlite3
from datetime import date
from functools import wraps

import joblib
import pandas as pd
from flask import Blueprint, abort, jsonify, request, send_file, session
from werkzeug.security import check_password_hash, generate_password_hash

from config import (
    ALIAS,
    DATA_PATH,
    DISTRICT_NAMES,
    EXPENSE_CATEGORIES,
    MODEL_PATH,
    SEASON_LABELS,
    SEASONS,
    SOIL_LABELS_KN,
    SOILS,
    WATER,
    WATER_LABELS_KN,
)
from crops import DEFAULT, INFO
from db import connect_db
from i18n import UI
from knowledge import compose
from knowledge.crops import CROPS as GUIDANCE_CROPS
from knowledge.karnataka import DISTRICT_KN, TYPE_KN

api_bp = Blueprint("api", __name__, url_prefix="/api")

# Load ML model and Karnataka dataset once at startup.
if not MODEL_PATH.exists():
    raise SystemExit(
        "Model file is missing. Run 'python train_model.py' from the farm_advisor folder first."
    )
model = joblib.load(MODEL_PATH)
crop_data = pd.read_csv(DATA_PATH)

DISTRICTS = sorted(
    [
        {
            "value": d,
            "label": DISTRICT_NAMES.get(d, d.title()),
            "label_kn": DISTRICT_KN.get(DISTRICT_NAMES.get(d, d.title()), DISTRICT_NAMES.get(d, d.title())),
        }
        for d in set(crop_data.District) | set(ALIAS)
    ],
    key=lambda x: x["label"],
)
DISTRICT_SET = {d["value"] for d in DISTRICTS}
DISTRICT_LOOKUP = {d["value"]: d for d in DISTRICTS}
GUIDANCE_INDEX = {c["name"]: c for c in GUIDANCE_CROPS}


def crop_slug(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def current_lang() -> str:
    return "kn" if session.get("lang") == "kn" else "en"


def t_ui(key: str, lang: str | None = None, **kw) -> str:
    lg = lang or current_lang()
    pair = UI.get(key, (key, key))
    val = pair[1 if lg == "kn" else 0]
    return val.format(**kw) if kw else val


def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not session.get("farmer_id"):
            return jsonify({"error": "Authentication required", "code": "UNAUTHORIZED"}), 401
        return fn(*args, **kwargs)

    return wrapper


def serialize_crop_summary(crop: dict, lang: str) -> dict:
    slug = crop_slug(crop["name"])
    return {
        "name": crop["name"],
        "kn": crop["kn"],
        "slug": slug,
        "display_name": crop["kn"] if lang == "kn" else crop["name"],
        "secondary_name": crop["name"] if lang == "kn" else crop["kn"],
        "type": crop["type"],
        "type_label": TYPE_KN.get(crop["type"], crop["type"]) if lang == "kn" else crop["type"],
        "seasons": crop["seasons"] if isinstance(crop["seasons"], list) else ["Kharif", "Rabi", "Summer"],
        "duration_days": crop["duration"],
        "duration_text": compose.duration_text(crop, lang),
        "sow_text": compose.sowtime(crop, lang),
        "beginner_score": crop.get("beginner", 0.7),
        "water_min": crop.get("w_min", 1),
        "soil_main": crop.get("soil_main", []),
        "image_photo": f"/static/images/crops/{slug}.jpg",
        "image_category": f"/static/images/crop-{crop_slug(crop['type'])}.jpg",
    }


def run_recommendation(district: str, season: str, soil: str, water: str) -> list[dict]:
    d = ALIAS.get(district, district)
    probs = model.predict_proba(pd.DataFrame([[d, season]], columns=["District", "Season"]))[0]
    grown = set(crop_data[(crop_data.District == d) & (crop_data.Season == season)].Crop)
    ranked = []
    for crop, prob in zip(model.classes_, probs):
        if crop not in grown:
            continue
        need, soils, days = INFO.get(crop, DEFAULT)
        soil_ok = soil in soils
        water_ok = need <= WATER[water]
        score = prob * (1.0 if soil_ok else 0.35) * (1.0 if water_ok else 0.15)
        notes = [
            f"{'Suits' if soil_ok else 'Less suited to'} {soil.lower()} soil",
            "Water availability is suitable" if water_ok else "This crop may need more water",
        ]
        matched = GUIDANCE_INDEX.get(crop) or next(
            (g for g in GUIDANCE_CROPS if crop.lower().split("(")[0].strip() in g["name"].lower()),
            None,
        )
        slug = crop_slug(matched["name"] if matched else crop)
        ranked.append(
            {
                "score_raw": score,
                "crop": crop,
                "crop_kn": matched["kn"] if matched else crop,
                "guidance_name": matched["name"] if matched else None,
                "crop_type": matched["type"] if matched else "Cereal",
                "slug": slug,
                "duration_days": days,
                "soil_ok": soil_ok,
                "water_ok": water_ok,
                "notes": notes,
            }
        )
    ranked.sort(key=lambda x: x["score_raw"], reverse=True)
    total = sum(x["score_raw"] for x in ranked) or 1.0
    return [
        {
            "crop": item["crop"],
            "crop_kn": item["crop_kn"],
            "guidance_name": item["guidance_name"],
            "crop_type": item["crop_type"],
            "slug": item["slug"],
            "duration_days": item["duration_days"],
            "soil_ok": item["soil_ok"],
            "water_ok": item["water_ok"],
            "score": round(item["score_raw"] / total * 100, 1),
            "notes": item["notes"],
            "image_photo": f"/static/images/crops/{item['slug']}.jpg",
            "image_category": f"/static/images/crop-{crop_slug(item['crop_type'])}.jpg",
        }
        for item in ranked[:5]
    ]


@api_bp.route("/meta")
def meta():
    lang = current_lang()
    return jsonify(
        {
            "lang": lang,
            "user": session.get("farmer") if session.get("farmer_id") else None,
            "stats": {
                "districts": len(DISTRICTS),
                "crops": len(GUIDANCE_CROPS),
                "languages": 2,
                "categories": len({c["type"] for c in GUIDANCE_CROPS}),
            },
            "districts": DISTRICTS,
            "soils": [
                {"value": s, "label": SOIL_LABELS_KN.get(s, s) if lang == "kn" else s, "en": s}
                for s in SOILS
            ],
            "seasons": [
                {
                    "value": s,
                    "label": SEASON_LABELS[s][1 if lang == "kn" else 0],
                    "en": SEASON_LABELS[s][0],
                    "kn": SEASON_LABELS[s][1],
                }
                for s in SEASONS
            ],
            "waters": [
                {"value": w, "label": WATER_LABELS_KN.get(w, w) if lang == "kn" else w, "en": w}
                for w in WATER
            ],
            "crop_types": [
                {"value": ty, "label": TYPE_KN.get(ty, ty) if lang == "kn" else ty}
                for ty in sorted({c["type"] for c in GUIDANCE_CROPS})
            ],
            "expense_categories": EXPENSE_CATEGORIES,
            "featured_crops": [
                serialize_crop_summary(GUIDANCE_INDEX[n], lang)
                for n in [
                    "Rice (Paddy)",
                    "Ragi (Finger millet)",
                    "Coffee",
                    "Tomato",
                    "Sugarcane",
                    "Banana",
                    "Sunflower",
                    "Cardamom",
                ]
                if n in GUIDANCE_INDEX
            ],
        }
    )


@api_bp.route("/language", methods=["POST"])
def set_language():
    body = request.get_json(silent=True) or {}
    lang = body.get("lang", "en")
    if lang in ("en", "kn"):
        session["lang"] = lang
    return jsonify({"lang": current_lang()})


@api_bp.route("/auth/me")
def auth_me():
    if not session.get("farmer_id"):
        return jsonify({"user": None, "lang": current_lang()})
    return jsonify({"user": session.get("farmer"), "lang": current_lang()})


@api_bp.route("/auth/register/email", methods=["POST"])
def register_email():
    body = request.get_json(silent=True) or {}
    email = str(body.get("email", "")).strip().lower()
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        return jsonify({"error": "Enter a valid email address."}), 400
    con = connect_db()
    exists = con.execute("SELECT id FROM farmer WHERE email=?", (email,)).fetchone()
    con.close()
    if exists:
        return jsonify({"error": "An account with this email already exists. Please log in."}), 409
    session["pending_email"] = email
    return jsonify({"ok": True, "email": email})


@api_bp.route("/auth/register/complete", methods=["POST"])
def register_complete():
    body = request.get_json(silent=True) or {}
    email = str(body.get("email") or session.get("pending_email") or "").strip().lower()
    name = str(body.get("name", "")).strip()
    phone = "".join(ch for ch in str(body.get("phone", "")) if ch.isdigit())
    password = str(body.get("password", ""))
    confirm = str(body.get("confirm_password", ""))

    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        return jsonify({"error": "Please start registration with a valid email address."}), 400
    if len(name) < 2 or len(name) > 70:
        return jsonify({"error": "Enter a name containing at least 2 characters."}), 400
    if len(phone) != 10:
        return jsonify({"error": "Enter a valid 10-digit mobile number."}), 400
    if len(password) < 8:
        return jsonify({"error": "Use a password with at least 8 characters."}), 400
    if password != confirm:
        return jsonify({"error": "Passwords do not match."}), 400

    con = connect_db()
    try:
        cur = con.execute(
            "INSERT INTO farmer(email, name, phone, password_hash) VALUES(?, ?, ?, ?)",
            (email, name, phone, generate_password_hash(password)),
        )
        con.commit()
        farmer_id = cur.lastrowid
    except sqlite3.IntegrityError:
        con.close()
        return jsonify({"error": "An account with this email already exists. Please log in."}), 409
    con.close()

    lang = current_lang()
    session.clear()
    session["lang"] = lang
    session["farmer_id"] = farmer_id
    session["farmer"] = {"name": name, "phone": phone, "email": email}
    return jsonify({"ok": True, "user": session["farmer"]}), 201


@api_bp.route("/auth/login", methods=["POST"])
def login():
    body = request.get_json(silent=True) or {}
    email = str(body.get("email", "")).strip().lower()
    password = str(body.get("password", ""))
    con = connect_db()
    farmer = con.execute("SELECT * FROM farmer WHERE email=?", (email,)).fetchone()
    con.close()
    if farmer and check_password_hash(farmer["password_hash"], password):
        lang = current_lang()
        session.clear()
        session["lang"] = lang
        session["farmer_id"] = farmer["id"]
        session["farmer"] = {
            "name": farmer["name"],
            "phone": farmer["phone"],
            "email": farmer["email"],
        }
        return jsonify({"ok": True, "user": session["farmer"]})
    return jsonify({"error": "Email or password is incorrect."}), 401


@api_bp.route("/auth/logout", methods=["POST"])
def logout():
    lang = current_lang()
    session.clear()
    session["lang"] = lang
    return jsonify({"ok": True})


@api_bp.route("/dashboard")
@require_auth
def dashboard_summary():
    fid = session["farmer_id"]
    con = connect_db()
    rec_count = con.execute(
        "SELECT COUNT(*) FROM recommendation WHERE farmer_id=?", (fid,)
    ).fetchone()[0]
    latest_rec = con.execute(
        "SELECT * FROM recommendation WHERE farmer_id=? ORDER BY id DESC LIMIT 1", (fid,)
    ).fetchone()
    totals = con.execute(
        """SELECT
            COALESCE(SUM(CASE WHEN kind='Expense' THEN amount ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN kind='Income' THEN amount ELSE 0 END), 0),
            COUNT(*)
           FROM entry WHERE farmer_id=?""",
        (fid,),
    ).fetchone()
    con.close()

    spent, earned, entry_count = float(totals[0]), float(totals[1]), int(totals[2])
    return jsonify(
        {
            "recommendations_count": rec_count,
            "latest_recommendation": dict(latest_rec) if latest_rec else None,
            "entries_count": entry_count,
            "spent": round(spent, 2),
            "earned": round(earned, 2),
            "net": round(earned - spent, 2),
            "crops_count": len(GUIDANCE_CROPS),
        }
    )


@api_bp.route("/recommendations", methods=["GET"])
@require_auth
def list_recommendations():
    lang = current_lang()
    con = connect_db()
    rows = con.execute(
        "SELECT * FROM recommendation WHERE farmer_id=? ORDER BY id DESC",
        (session["farmer_id"],),
    ).fetchall()
    con.close()
    items = []
    for r in rows:
        d = dict(r)
        d["district_label"] = DISTRICT_LOOKUP.get(d["district"], {}).get("label", d["district"].title())
        d["season_label"] = SEASON_LABELS.get(d["season"], (d["season"], d["season"]))[
            1 if lang == "kn" else 0
        ]
        matched = GUIDANCE_INDEX.get(d["crop"]) or next(
            (g for g in GUIDANCE_CROPS if d["crop"].lower().split("(")[0].strip() in g["name"].lower()),
            None,
        )
        d["crop_kn"] = matched["kn"] if matched else d["crop"]
        d["slug"] = crop_slug(matched["name"] if matched else d["crop"])
        d["crop_type"] = matched["type"] if matched else "Cereal"
        d["image_photo"] = f"/static/images/crops/{d['slug']}.jpg"
        d["image_category"] = f"/static/images/crop-{crop_slug(d['crop_type'])}.jpg"
        items.append(d)
    return jsonify({"items": items})


@api_bp.route("/recommendations", methods=["POST"])
@require_auth
def create_recommendation():
    body = request.get_json(silent=True) or {}
    district = body.get("district", "")
    season = body.get("season", "")
    soil = body.get("soil", "")
    water = body.get("water", "")

    if district not in DISTRICT_SET or season not in SEASONS or soil not in SOILS or water not in WATER:
        return jsonify({"error": "Please select all recommendation inputs."}), 400

    results = run_recommendation(district, season, soil, water)
    saved_id = None
    if results:
        top = results[0]
        con = connect_db()
        cur = con.execute(
            """INSERT INTO recommendation(
                farmer_id, created_at, district, soil, season, water, crop, score, reasons
            ) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                session["farmer_id"],
                dt.datetime.now().isoformat(timespec="seconds"),
                district,
                soil,
                season,
                water,
                top["crop"],
                top["score"],
                "; ".join(top["notes"]),
            ),
        )
        con.commit()
        saved_id = cur.lastrowid
        con.close()

    return jsonify({"results": results, "saved_id": saved_id})


@api_bp.route("/recommendations/<int:rec_id>/pdf")
@require_auth
def recommendation_pdf(rec_id: int):
    con = connect_db()
    row = con.execute(
        """SELECT r.*, f.name AS farmer_name
           FROM recommendation r
           JOIN farmer f ON f.id = r.farmer_id
           WHERE r.id=? AND r.farmer_id=?""",
        (rec_id, session["farmer_id"]),
    ).fetchone()
    con.close()
    if not row:
        abort(404)

    try:
        from reportlab.lib import colors
        from reportlab.lib.enums import TA_CENTER
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
        from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
    except ImportError:
        return jsonify({"error": "PDF library is missing. Run: pip install reportlab"}), 500

    buff = io.BytesIO()
    doc = SimpleDocTemplate(
        buff, pagesize=A4, rightMargin=48, leftMargin=48, topMargin=48, bottomMargin=48
    )
    styles = getSampleStyleSheet()
    styles.add(
        ParagraphStyle(
            name="FarmTitle",
            parent=styles["Title"],
            textColor=colors.HexColor("#134229"),
            alignment=TA_CENTER,
        )
    )
    story = [
        Paragraph("Krishi Salahe — Farming Advice Using AI", styles["FarmTitle"]),
        Spacer(1, 10),
        Paragraph("Crop Recommendation Report", styles["Heading2"]),
        Spacer(1, 12),
    ]
    rows = [
        ["Farmer name", row["farmer_name"]],
        ["Date and time", row["created_at"]],
        ["District", DISTRICT_LOOKUP.get(row["district"], {}).get("label", row["district"])],
        ["Soil type", row["soil"]],
        ["Season", SEASON_LABELS.get(row["season"], (row["season"],))[0]],
        ["Water availability", row["water"]],
        ["Recommended crop", row["crop"]],
        ["Model match score", f"{row['score']:.1f}%"],
    ]
    table = Table(rows, colWidths=[150, 320])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#e9f3eb")),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#c5d8c9")),
                ("PADDING", (0, 0), (-1, -1), 8),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]
        )
    )
    story += [
        table,
        Spacer(1, 16),
        Paragraph("Why this crop was suggested", styles["Heading3"]),
        Paragraph(row["reasons"], styles["BodyText"]),
        Spacer(1, 14),
        Paragraph(
            "The match score is a relative score among the options considered by the model. "
            "It is not a probability of crop success, yield or harvest. Actual results depend on "
            "weather, seed variety, soil condition, field management and local conditions.",
            styles["Italic"],
        ),
        Spacer(1, 8),
        Paragraph(
            "Use this report as a planning aid and confirm crop-specific decisions with your local "
            "Raitha Samparka Kendra or agriculture officer.",
            styles["BodyText"],
        ),
    ]
    doc.build(story)
    buff.seek(0)
    return send_file(
        buff,
        as_attachment=True,
        download_name=f"crop_recommendation_{rec_id}.pdf",
        mimetype="application/pdf",
    )


@api_bp.route("/crops")
def list_crops():
    lang = current_lang()
    crop_type = request.args.get("type", "").strip()
    search = request.args.get("q", "").strip().lower()
    items = []
    for c in GUIDANCE_CROPS:
        if crop_type and c["type"] != crop_type:
            continue
        if search and search not in c["name"].lower() and search not in c["kn"].lower():
            continue
        items.append(serialize_crop_summary(c, lang))
    return jsonify(
        {
            "items": items,
            "types": [
                {"value": ty, "label": TYPE_KN.get(ty, ty) if lang == "kn" else ty}
                for ty in sorted({c["type"] for c in GUIDANCE_CROPS})
            ],
        }
    )


@api_bp.route("/crops/<path:name>")
def crop_detail(name: str):
    lang = current_lang()
    crop = GUIDANCE_INDEX.get(name)
    if not crop:
        return jsonify({"error": "Crop not found"}), 404
    summary = serialize_crop_summary(crop, lang)
    sections = [
        {"key": key, "title": t_ui(key, lang), "paragraphs": paras}
        for key, paras in compose.guidance(crop, lang)
    ]
    return jsonify(
        {
            **summary,
            "spacing": compose.loc(crop["sp"], lang),
            "seed_rate": compose.loc(crop["sd"], lang),
            "rainfall": crop.get("rain"),
            "temperature": crop.get("temp"),
            "why": crop["why"][1 if lang == "kn" else 0],
            "sections": sections,
            "disclaimer": t_ui("gd_disclaimer", lang),
        }
    )


@api_bp.route("/calendar/<path:name>")
def crop_calendar(name: str):
    lang = current_lang()
    crop = GUIDANCE_INDEX.get(name)
    if not crop:
        return jsonify({"error": "Crop not found"}), 404
    season = request.args.get("season", "Kharif")
    if season not in SEASONS:
        season = "Kharif"
    try:
        start = date.fromisoformat(request.args.get("start", ""))
    except (ValueError, TypeError):
        start = compose.default_start(crop, season)

    today = date.today()
    months = UI["MONTHS"][1 if lang == "kn" else 0]
    fmt_date = lambda d: f"{d.day} {months[d.month - 1]} {d.year}"
    stages_raw = compose.calendar_stages(crop, start, lang)
    stages = []
    for st in stages_raw:
        if st["from"] <= today <= st["to"]:
            status = "current"
        elif st["to"] < today:
            status = "completed"
        else:
            status = "upcoming"
        stages.append(
            {
                "stage": st["stage"],
                "from": st["from"].isoformat(),
                "to": st["to"].isoformat(),
                "from_text": fmt_date(st["from"]),
                "to_text": fmt_date(st["to"]),
                "task": st["task"],
                "status": status,
            }
        )

    return jsonify(
        {
            **serialize_crop_summary(crop, lang),
            "season": season,
            "season_ok": compose.season_ok(crop, season) or season == "Whole Year",
            "start": start.isoformat(),
            "start_text": fmt_date(start),
            "today": today.isoformat(),
            "stages": stages,
            "note": t_ui("cal_note", lang),
            "warning": t_ui("cal_warn", lang),
        }
    )


@api_bp.route("/expenses", methods=["GET"])
@require_auth
def list_expenses():
    fid = session["farmer_id"]
    con = connect_db()
    rows = con.execute(
        "SELECT id, day, kind, category, amount, note FROM entry WHERE farmer_id=? ORDER BY day DESC, id DESC",
        (fid,),
    ).fetchall()
    months = con.execute(
        """SELECT substr(day, 1, 7) AS month,
                  SUM(CASE WHEN kind='Expense' THEN amount ELSE 0 END) AS expense,
                  SUM(CASE WHEN kind='Income' THEN amount ELSE 0 END) AS income
           FROM entry
           WHERE farmer_id=?
           GROUP BY 1
           ORDER BY 1 DESC""",
        (fid,),
    ).fetchall()
    con.close()

    monthly = [
        {
            "month": m["month"],
            "expense": round(float(m["expense"] or 0), 2),
            "income": round(float(m["income"] or 0), 2),
            "net": round(float((m["income"] or 0) - (m["expense"] or 0)), 2),
        }
        for m in months
    ]
    spent = round(sum(m["expense"] for m in monthly), 2)
    earned = round(sum(m["income"] for m in monthly), 2)

    return jsonify(
        {
            "entries": [dict(r) for r in rows],
            "months": monthly,
            "spent": spent,
            "earned": earned,
            "net": round(earned - spent, 2),
            "today": date.today().isoformat(),
        }
    )


@api_bp.route("/expenses", methods=["POST"])
@require_auth
def add_expense():
    body = request.get_json(silent=True) or {}
    try:
        amount = float(body.get("amount", 0))
        kind = str(body.get("kind", ""))
        day = date.fromisoformat(str(body.get("day", ""))).isoformat()
        category = str(body.get("category", "Other")).strip() or "Other"
        note = str(body.get("note", "")).strip()
        if not (0 < amount < 1e10) or kind not in ("Expense", "Income"):
            raise ValueError
    except (ValueError, TypeError):
        return jsonify({"error": "Enter a valid date, type, and amount above zero."}), 400

    con = connect_db()
    cur = con.execute(
        "INSERT INTO entry(day, kind, category, amount, note, farmer_id) VALUES(?, ?, ?, ?, ?, ?)",
        (day, kind, category, amount, note, session["farmer_id"]),
    )
    con.commit()
    new_id = cur.lastrowid
    con.close()
    return jsonify({"ok": True, "id": new_id}), 201


@api_bp.route("/expenses/<int:entry_id>", methods=["DELETE"])
@require_auth
def delete_expense(entry_id: int):
    con = connect_db()
    con.execute(
        "DELETE FROM entry WHERE id=? AND farmer_id=?",
        (entry_id, session["farmer_id"]),
    )
    con.commit()
    con.close()
    return jsonify({"ok": True})
