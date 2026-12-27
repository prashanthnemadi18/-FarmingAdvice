"""Compose bilingual guidance and calendars for a crop."""
import datetime as dt, re
from knowledge.content import PH, PITS, CRIT, PESTS, ST, PLANS
from knowledge.karnataka import SOIL_KN, SOIL_EN, SEASON_KN, TYPE_KN
from i18n import UI

def i(lang): return 1 if lang == "kn" else 0

_UNITS = [("tonnes seed cane", "ಟನ್ ಬೀಜ ಕಬ್ಬು"), ("seed tubers", "ಬೀಜ ಗಡ್ಡೆ"), ("seed rhizomes", "ಬೀಜ ಗಡ್ಡೆ"),
          ("budded stumps", "ಕಸಿ ಕಾಂಡ"), ("seedlings", "ಸಸಿಗಳು"), ("plants", "ಸಸಿಗಳು"), ("rooted cuttings", "ಬೇರು ಬಂದ ಕಡ್ಡಿಗಳು"),
          ("cuttings", "ಕಡ್ಡಿಗಳು"), ("vines", "ಬಳ್ಳಿಗಳು"), ("suckers", "ಕಂದುಗಳು"), ("grafts", "ಕಸಿ ಗಿಡಗಳು"),
          ("hybrid seed", "ಹೈಬ್ರಿಡ್ ಬೀಜ"), ("packet", "ಪ್ಯಾಕೆಟ್"), ("(nursery)", "(ಸಸಿ ಮಡಿಗೆ)"), ("(kernels)", "(ಕಾಳು)"),
          ("per acre", "ಪ್ರತಿ ಎಕರೆಗೆ"), ("about", "ಸುಮಾರು"), ("kg", "ಕೆ.ಜಿ."), (" g)", " ಗ್ರಾಂ)"), (" g ", " ಗ್ರಾಂ "),
          ("cm", "ಸೆಂ.ಮೀ.")]
def loc(s, lang):
    """Localize unit words in spacing / seed-rate strings."""
    if lang != "kn":
        return s
    for a, b in _UNITS:
        s = s.replace(a, b)
    s = re.sub(r"(\d) m\b", r"\1 ಮೀ.", s)
    s = re.sub(r"(\d) g\b", r"\1 ಗ್ರಾಂ", s).replace(" x ", " × ")
    return s

def month_range(m1, m2, lang):
    M = UI["MONTHS"][i(lang)]
    return M[m1 - 1] if m1 == m2 else f"{M[m1-1]}\u2013{M[m2-1]}"

def sowtime(crop, lang):
    parts = []
    for season, m1, m2 in crop["sow"]:
        name = SEASON_KN[season] if lang == "kn" else season
        parts.append(f"{name}: {month_range(m1, m2, lang)}")
    return "; ".join(parts)

def crit_text(crop, lang, joiner=None):
    j = joiner or (" \u0cae\u0ca4\u0ccd\u0ca4\u0cc1 " if lang == "kn" else " and ")
    return j.join(CRIT[k][i(lang)] for k in crop["crit"])

def pest_text(crop, lang, n=3):
    names = [PESTS[k][i(lang)] for k in crop["pests"][:n]]
    sep = " \u0cae\u0ca4\u0ccd\u0ca4\u0cc1 " if lang == "kn" else " and "
    return ", ".join(names[:-1]) + sep + names[-1] if len(names) > 1 else names[0]

def _params(crop, lang):
    td = crop["td"]
    days = (" \u0cae\u0ca4\u0ccd\u0ca4\u0cc1 " if lang == "kn" else " and ").join(str(d) for d in td)
    return dict(sp=loc(crop["sp"], lang), sd=loc(crop["sd"], lang), nur=crop["nur"] or 25, pit=PITS[crop["pit"]][i(lang)],
                crit=crit_text(crop, lang), pests=pest_text(crop, lang), harv=crop["harv"][i(lang)],
                td=PH["TD"][i(lang)].format(days=days))

def ph(code, crop, lang):
    return PH[code][i(lang)].format(**_params(crop, lang))

_PREP = {"direct": "PREP_DIRECT", "rice": "PREP_RICE", "veg": "PREP_BED", "tree": "PREP_PIT"}
_SOW = {"direct": "SOW_DIRECT", "rice": "SOW_TRANSPLANT", "veg": "SOW_TRANSPLANT", "tree": "SOW_TREE"}

def duration_text(crop, lang):
    d = crop["duration"]
    if d >= 1000:
        return UI["dur_years"][i(lang)].format(n=round(d / 365))
    return UI["dur_days"][i(lang)].format(n=d)

def seasons_text(crop, lang):
    if crop["seasons"] == "ALL":
        return UI["all_seasons"][i(lang)]
    return ", ".join(SEASON_KN[s] if lang == "kn" else s for s in crop["seasons"])

def soils_text(crop, lang):
    d = SOIL_KN if lang == "kn" else SOIL_EN
    return ", ".join(d[s] for s in crop["soil_main"])

def guidance(crop, lang):
    """-> list of (title_key, [paragraphs])"""
    P = lambda code: ph(code, crop, lang)
    overview = PH["OVERVIEW"][i(lang)].format(why=crop["why"][i(lang)], seasons=seasons_text(crop, lang),
                 soils=soils_text(crop, lang), dur=duration_text(crop, lang), wneed=UI[f"wneed_{crop['w_min']}"][i(lang)])
    soil = [P(crop["prep"] or _PREP[crop["cls"]])]
    sow = [P(crop["sowc"] or _SOW[crop["cls"]]), PH["SOWTIME"][i(lang)].format(t=sowtime(crop, lang))]
    water = [P(crop["irr"])]
    fert = [P(crop["fert"]) if crop["fert"] != "FERT_BASIC" or crop["cls"] != "tree" else P("FERT_TREE"), P("FERT_TEST")]
    pest = [P("PEST_LIST"), P("IPM_GEN")] + [P("IPM_" + t.upper()) for t in crop["trap"]]
    harvest = [P("HARV_WHEN"), P("STORE_" + crop["store"])]
    return [("sec_overview", [overview]), ("sec_soil", soil), ("sec_sow", sow), ("sec_water", water),
            ("sec_fert", fert), ("sec_pest", pest), ("sec_harvest", harvest), ("sec_tip", [crop["tip"][i(lang)]])]

def calendar_stages(crop, start, lang):
    D = crop["duration"]
    plan = PLANS[crop["cls"]]
    pr = _params(crop, lang)
    nur = crop["nur"] or 25
    def num(v):
        if isinstance(v, str):
            if v == "-N": return -nur
            if v == "D": return D
            if v.startswith("D+"): return D + int(v[2:])
        if isinstance(v, float) and abs(v) <= 1.0: return v * D
        return v
    out = []
    for key, a, b in plan:
        title_en, title_kn, ex_en, ex_kn = ST[key]
        title = (title_kn if lang == "kn" else title_en).format(**pr)
        expl = (ex_kn if lang == "kn" else ex_en).format(**pr)
        da, db = num(a), num(b)
        if key == "harv" and crop["cls"] in ("direct", "rice"):
            db = D + 7
        out.append({"stage": title, "from": start + dt.timedelta(days=int(da)),
                    "to": start + dt.timedelta(days=max(int(db), int(da))), "task": expl})
    return out

def default_start(crop, season, today=None):
    today = today or dt.date.today()
    m = next((x for x in crop["sow"] if x[0] == season), crop["sow"][0])
    d = dt.date(today.year, m[1], 15)
    return d if d >= today else dt.date(today.year + 1, m[1], 15)

def season_ok(crop, season):
    return crop["seasons"] == "ALL" or season in crop["seasons"]
