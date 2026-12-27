"""Agronomic suitability rules (crop x district x soil x season x water).

Used (a) to generate the training dataset and (b) to explain recommendations.
"""
WATER_BONUS = {1: 0, 2: 250, 3: 500}
# crops that can be grown on residual soil moisture in Rabi without irrigation
RABI_RAINFED = {"Jowar (Sorghum)", "Bengal gram (Chickpea)", "Safflower", "Horse gram",
                "Ragi (Finger millet)", "Black gram (Urad)", "Sunflower"}   # extra effective rainfall from irrigation (mm)

def _band(x, lo, hi, below_k, above_floor):
    if x < lo:
        return max(0.0, 1 - (lo - x) / lo * below_k)
    if x > hi:
        return max(above_floor, 1 - (x - hi) / hi)
    return 1.0

def parts(crop, district, soil, season, water, rain, temp):
    """Return dict of factors (0-1) or None if crop is not grown in the district."""
    if crop["districts"] and district not in crop["districts"]:
        return None
    soil_f = 1.0 if soil in crop["soil_main"] else 0.55 if soil in crop["soil_ok"] else 0.12
    season_f = 0.85 if crop["seasons"] == "ALL" else (1.0 if season in crop["seasons"] else 0.0)
    if crop["seasons"] != "ALL" and water == 1 and (
            season == "Summer" or (season == "Rabi" and crop["name"] not in RABI_RAINFED)):
        season_f = 0.0                      # no rain to grow it: needs irrigation
    if water < crop["w_min"]:
        water_f = 0.0 if crop["w_min"] - water >= 2 else 0.1
    elif water == crop["w_ideal"]:
        water_f = 1.0
    else:
        water_f = 0.85
    eff = rain + WATER_BONUS[water]
    rain_f = _band(eff, crop["rain"][0], crop["rain"][1], 2.0, 0.02)
    lo, hi = crop["temp"]
    temp_f = max(0.0, 1 - (lo - temp) / 5) if temp < lo else max(0.0, 1 - (temp - hi) / 5) if temp > hi else 1.0
    beginner_f = 0.6 + 0.4 * crop["beginner"]
    total = soil_f * season_f * water_f * rain_f * temp_f * beginner_f
    return {"soil": soil_f, "season": season_f, "water": water_f, "rain": rain_f,
            "temp": temp_f, "total": total}

def score(crop, district, soil, season, water, rain, temp):
    p = parts(crop, district, soil, season, water, rain, temp)
    return 0.0 if p is None else p["total"]
