"""Karnataka reference data: all 31 districts, soils, seasons, water levels.

Rainfall (mm/yr) and mean temperature (deg C) are APPROXIMATE long-period normals
compiled for planning purposes. Replace with KSNDMC / IMD values for exact work.
Dominant soils are listed first.
"""

SOILS = ["Red", "Black", "Laterite", "Alluvial", "Sandy"]

SOIL_HELP = {
    "Red": "Reddish, loose, drains quickly (south & central Karnataka)",
    "Black": "Dark, sticky when wet, cracks when dry (north Karnataka)",
    "Laterite": "Reddish-brown, gravelly, acidic (coast and hills)",
    "Alluvial": "Fertile river-bank or coastal silt/loam",
    "Sandy": "Light, gritty, holds little water",
}

SEASONS = {
    "Kharif": "Kharif (Jun - Oct, monsoon)",
    "Rabi": "Rabi (Nov - Feb, winter)",
    "Summer": "Summer (Mar - May, irrigated)",
}

WATER = {
    1: "Rainfed only (no irrigation)",
    2: "Limited irrigation (borewell / tank / few waterings)",
    3: "Assured irrigation (canal / good borewell)",
}

def _d(zone, rain, temp, soils):
    return {"zone": zone, "rain": rain, "temp": temp, "soils": soils}

DISTRICTS = {
    "Bagalkot": _d("Northern Dry", 570, 27.5, ["Black", "Red"]),
    "Ballari": _d("Central Dry", 580, 28.0, ["Black", "Red"]),
    "Belagavi": _d("Northern Transition", 810, 25.5, ["Black", "Red", "Laterite"]),
    "Bengaluru Rural": _d("Eastern Dry", 830, 24.0, ["Red"]),
    "Bengaluru Urban": _d("Eastern Dry", 900, 24.0, ["Red"]),
    "Bidar": _d("North Eastern Transition", 850, 26.5, ["Black", "Laterite"]),
    "Chamarajanagar": _d("Southern Dry", 750, 25.0, ["Red", "Black"]),
    "Chikkaballapura": _d("Eastern Dry", 750, 24.0, ["Red"]),
    "Chikkamagaluru": _d("Hilly (Malnad)", 1900, 22.0, ["Laterite", "Red"]),
    "Chitradurga": _d("Central Dry", 580, 26.0, ["Red", "Black"]),
    "Dakshina Kannada": _d("Coastal", 3900, 27.0, ["Laterite", "Alluvial"]),
    "Davanagere": _d("Central Dry", 650, 26.0, ["Black", "Red"]),
    "Dharwad": _d("Northern Transition", 780, 25.5, ["Black", "Red"]),
    "Gadag": _d("Northern Dry", 620, 26.5, ["Black"]),
    "Hassan": _d("Southern Transition", 1000, 23.5, ["Red", "Laterite"]),
    "Haveri": _d("Northern Transition", 830, 25.5, ["Black", "Red"]),
    "Kalaburagi": _d("North Eastern Dry", 750, 27.5, ["Black"]),
    "Kodagu": _d("Hilly (Malnad)", 2700, 21.5, ["Laterite", "Red"]),
    "Kolar": _d("Eastern Dry", 740, 24.5, ["Red"]),
    "Koppal": _d("Northern Dry", 600, 27.5, ["Black", "Red"]),
    "Mandya": _d("Southern Dry", 700, 25.5, ["Red", "Black"]),
    "Mysuru": _d("Southern Dry", 800, 25.0, ["Red", "Black"]),
    "Raichur": _d("North Eastern Dry", 620, 28.0, ["Black", "Red"]),
    "Ramanagara": _d("Eastern Dry", 850, 25.0, ["Red"]),
    "Shivamogga": _d("Hilly (Malnad)", 1800, 24.0, ["Laterite", "Red"]),
    "Tumakuru": _d("Eastern Dry", 690, 25.0, ["Red"]),
    "Udupi": _d("Coastal", 4000, 27.0, ["Laterite", "Alluvial"]),
    "Uttara Kannada": _d("Coastal / Hilly", 2800, 26.5, ["Laterite", "Alluvial"]),
    "Vijayanagara": _d("Central Dry", 600, 27.5, ["Black", "Red"]),
    "Vijayapura": _d("Northern Dry", 580, 27.0, ["Black"]),
    "Yadgir": _d("North Eastern Dry", 700, 27.5, ["Black"]),
}
assert len(DISTRICTS) == 31

# ------------------------------------------------------------------ Kannada names
DISTRICT_KN = {
 "Bagalkot":"ಬಾಗಲಕೋಟೆ","Ballari":"ಬಳ್ಳಾರಿ","Belagavi":"ಬೆಳಗಾವಿ","Bengaluru Rural":"ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ",
 "Bengaluru Urban":"ಬೆಂಗಳೂರು ನಗರ","Bidar":"ಬೀದರ್","Chamarajanagar":"ಚಾಮರಾಜನಗರ","Chikkaballapura":"ಚಿಕ್ಕಬಳ್ಳಾಪುರ",
 "Chikkamagaluru":"ಚಿಕ್ಕಮಗಳೂರು","Chitradurga":"ಚಿತ್ರದುರ್ಗ","Dakshina Kannada":"ದಕ್ಷಿಣ ಕನ್ನಡ","Davanagere":"ದಾವಣಗೆರೆ",
 "Dharwad":"ಧಾರವಾಡ","Gadag":"ಗದಗ","Hassan":"ಹಾಸನ","Haveri":"ಹಾವೇರಿ","Kalaburagi":"ಕಲಬುರಗಿ","Kodagu":"ಕೊಡಗು",
 "Kolar":"ಕೋಲಾರ","Koppal":"ಕೊಪ್ಪಳ","Mandya":"ಮಂಡ್ಯ","Mysuru":"ಮೈಸೂರು","Raichur":"ರಾಯಚೂರು","Ramanagara":"ರಾಮನಗರ",
 "Shivamogga":"ಶಿವಮೊಗ್ಗ","Tumakuru":"ತುಮಕೂರು","Udupi":"ಉಡುಪಿ","Uttara Kannada":"ಉತ್ತರ ಕನ್ನಡ",
 "Vijayanagara":"ವಿಜಯನಗರ","Vijayapura":"ವಿಜಯಪುರ","Yadgir":"ಯಾದಗಿರಿ",
}
ZONE_KN = {
 "Northern Dry":"ಉತ್ತರ ಒಣ ವಲಯ","Central Dry":"ಮಧ್ಯ ಒಣ ವಲಯ","Northern Transition":"ಉತ್ತರ ಪರಿವರ್ತನಾ ವಲಯ",
 "Eastern Dry":"ಪೂರ್ವ ಒಣ ವಲಯ","North Eastern Transition":"ಈಶಾನ್ಯ ಪರಿವರ್ತನಾ ವಲಯ","Southern Dry":"ದಕ್ಷಿಣ ಒಣ ವಲಯ",
 "Hilly (Malnad)":"ಮಲೆನಾಡು (ಗುಡ್ಡಗಾಡು) ವಲಯ","Coastal":"ಕರಾವಳಿ ವಲಯ","Southern Transition":"ದಕ್ಷಿಣ ಪರಿವರ್ತನಾ ವಲಯ",
 "North Eastern Dry":"ಈಶಾನ್ಯ ಒಣ ವಲಯ","Coastal / Hilly":"ಕರಾವಳಿ / ಮಲೆನಾಡು ವಲಯ",
}
SOIL_KN = {"Red":"ಕೆಂಪು ಮಣ್ಣು","Black":"ಕಪ್ಪು ಮಣ್ಣು","Laterite":"ಜಂಬಿಟ್ಟಿಗೆ ಮಣ್ಣು","Alluvial":"ಮೆಕ್ಕಲು ಮಣ್ಣು","Sandy":"ಮರಳು ಮಣ್ಣು"}
SOIL_EN = {k: k + " soil" for k in SOILS}
SOIL_HELP_KN = {
 "Red":"ಕೆಂಪು ಬಣ್ಣ, ಸಡಿಲ, ನೀರು ಬೇಗ ಇಳಿಯುತ್ತದೆ (ದಕ್ಷಿಣ ಮತ್ತು ಮಧ್ಯ ಕರ್ನಾಟಕ)",
 "Black":"ಕಪ್ಪು, ಒದ್ದೆಯಾದಾಗ ಅಂಟು, ಒಣಗಿದಾಗ ಬಿರುಕು (ಉತ್ತರ ಕರ್ನಾಟಕ)",
 "Laterite":"ಕೆಂಪು-ಕಂದು, ಕಲ್ಲು ಮಿಶ್ರಿತ, ಆಮ್ಲೀಯ (ಕರಾವಳಿ ಮತ್ತು ಮಲೆನಾಡು)",
 "Alluvial":"ನದಿ ದಂಡೆ ಅಥವಾ ಕರಾವಳಿಯ ಫಲವತ್ತಾದ ಮೆಕ್ಕಲು ಮಣ್ಣು",
 "Sandy":"ಹಗುರ, ಮರಳು ಕಣಗಳು, ನೀರು ಕಡಿಮೆ ಹಿಡಿಯುತ್ತದೆ",
}
SEASON_KN = {"Kharif":"ಮಳೆಗಾಲ (Rainy Season)","Rabi":"ಚಳಿಗಾಲ (Winter Season)","Summer":"ಬೇಸಿಗೆ (Summer Season)","Whole Year":"ವರ್ಷಪೂರ್ತಿ (Whole Year)"}
SEASON_LONG = {"Kharif": ("Kharif (Jun - Oct, monsoon)", "ಮುಂಗಾರು (ಜೂನ್ - ಅಕ್ಟೋಬರ್)"),
               "Rabi": ("Rabi (Nov - Feb, winter)", "ಹಿಂಗಾರು (ನವೆಂಬರ್ - ಫೆಬ್ರವರಿ)"),
               "Summer": ("Summer (Mar - May, irrigated)", "ಬೇಸಿಗೆ (ಮಾರ್ಚ್ - ಮೇ, ನೀರಾವರಿ)")}
WATER_KN = {1:"ಮಳೆಯಾಶ್ರಿತ ಮಾತ್ರ (ನೀರಾವರಿ ಇಲ್ಲ)",
            2:"ಸೀಮಿತ ನೀರಾವರಿ (ಕೊಳವೆಬಾವಿ / ಕೆರೆ / ಕೆಲವು ಬಾರಿ ನೀರು)",
            3:"ಖಚಿತ ನೀರಾವರಿ (ಕಾಲುವೆ / ಉತ್ತಮ ಕೊಳವೆಬಾವಿ)"}
TYPE_KN = {"Cereal":"ಧಾನ್ಯ","Pulse":"ದ್ವಿದಳ ಧಾನ್ಯ","Oilseed":"ಎಣ್ಣೆಕಾಳು","Cash crop":"ವಾಣಿಜ್ಯ ಬೆಳೆ","Vegetable":"ತರಕಾರಿ",
           "Flower":"ಹೂವು","Plantation":"ತೋಟದ ಬೆಳೆ","Spice":"ಸಂಬಾರ ಬೆಳೆ","Fruit":"ಹಣ್ಣಿನ ಬೆಳೆ"}
CATEGORY_KN = {"Seeds":"ಬೀಜ","Fertilizer":"ಗೊಬ್ಬರ","Pesticide":"ಕೀಟನಾಶಕ","Labour":"ಕೂಲಿ","Irrigation":"ನೀರಾವರಿ",
               "Machinery":"ಯಂತ್ರೋಪಕರಣ","Transport":"ಸಾಗಣೆ","Other":"ಇತರೆ"}

# ------------------------------------------------------------------ major crops of each district
_A = {"rice":"Rice (Paddy)","ragi":"Ragi (Finger millet)","jowar":"Jowar (Sorghum)","maize":"Maize","bajra":"Bajra (Pearl millet)",
 "wheat":"Wheat","tur":"Tur (Red gram)","gram":"Bengal gram (Chickpea)","moong":"Green gram (Moong)","urad":"Black gram (Urad)",
 "horsegram":"Horse gram","groundnut":"Groundnut","sunflower":"Sunflower","soybean":"Soybean","cotton":"Cotton",
 "sugarcane":"Sugarcane","tomato":"Tomato","onion":"Onion","chilli":"Chilli","potato":"Potato","cabbage":"Cabbage",
 "brinjal":"Brinjal (Eggplant)","beans":"French beans","marigold":"Marigold","coconut":"Coconut","arecanut":"Arecanut",
 "coffee":"Coffee","pepper":"Black pepper","cardamom":"Cardamom","banana":"Banana","mango":"Mango","grapes":"Grapes",
 "pomegranate":"Pomegranate","turmeric":"Turmeric","ginger":"Ginger","cashew":"Cashew","sesame":"Sesame (Til)",
 "safflower":"Safflower","mulberry":"Mulberry (Sericulture)","rubber":"Rubber"}
_M = {
 "Bagalkot":"jowar sugarcane groundnut gram sunflower pomegranate maize",
 "Ballari":"cotton jowar maize sunflower groundnut chilli rice",
 "Belagavi":"sugarcane soybean maize jowar groundnut potato rice turmeric",
 "Bengaluru Rural":"ragi tomato grapes marigold mulberry maize beans",
 "Bengaluru Urban":"ragi maize tomato marigold beans mulberry",
 "Bidar":"tur soybean jowar gram moong urad sugarcane",
 "Chamarajanagar":"ragi turmeric sugarcane maize banana tomato sunflower",
 "Chikkaballapura":"ragi tomato grapes mulberry potato cabbage beans",
 "Chikkamagaluru":"coffee pepper arecanut rice cardamom potato",
 "Chitradurga":"maize groundnut sunflower ragi onion pomegranate tur",
 "Dakshina Kannada":"rice arecanut coconut rubber cashew pepper",
 "Davanagere":"maize rice cotton jowar sunflower arecanut onion",
 "Dharwad":"cotton soybean chilli jowar groundnut wheat moong maize",
 "Gadag":"jowar gram sunflower maize cotton onion chilli safflower",
 "Hassan":"ragi potato coconut coffee pepper maize ginger rice",
 "Haveri":"maize cotton chilli rice jowar groundnut sugarcane soybean",
 "Kalaburagi":"tur jowar gram cotton moong sunflower urad",
 "Kodagu":"coffee pepper rice cardamom ginger",
 "Kolar":"tomato ragi mulberry mango potato beans marigold cabbage",
 "Koppal":"jowar rice maize groundnut tur gram sunflower pomegranate banana",
 "Mandya":"sugarcane rice ragi banana coconut mulberry maize",
 "Mysuru":"ragi rice cotton maize sugarcane banana turmeric tomato",
 "Raichur":"rice cotton tur sunflower groundnut jowar gram",
 "Ramanagara":"mulberry ragi coconut mango groundnut tomato",
 "Shivamogga":"rice arecanut maize sugarcane ginger pepper banana cashew coconut",
 "Tumakuru":"coconut ragi groundnut arecanut mulberry tur horsegram maize sunflower",
 "Udupi":"rice coconut arecanut cashew banana",
 "Uttara Kannada":"rice arecanut coconut cashew pepper banana cardamom",
 "Vijayanagara":"rice cotton maize sunflower jowar banana chilli groundnut",
 "Vijayapura":"jowar grapes gram tur sunflower safflower maize pomegranate sugarcane",
 "Yadgir":"cotton tur rice jowar gram sunflower",
}
MAJOR = {d: [_A[k] for k in v.split()] for d, v in _M.items()}
assert set(MAJOR) == set(DISTRICTS) and set(DISTRICT_KN) == set(DISTRICTS)
