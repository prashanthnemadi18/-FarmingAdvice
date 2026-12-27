"""
Setup local photographic assets inside frontend/static/images/ for Krishi Salahe.

1. Copies the 12 generated photorealistic editorial banners and category images
   into frontend/static/images/ (when present locally).
2. Downloads real, open-license crop photographs for all 40 Karnataka crops
   directly from Wikimedia Commons into frontend/static/images/crops/<slug>.jpg.
3. Saves source attribution in frontend/static/images/credits.json.

Run once from either farm_advisor/ or backend/:
    python backend/setup_assets.py
"""
import json
import re
import shutil
import urllib.parse
import urllib.request
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent
IMAGES_DIR = PROJECT_ROOT / "frontend" / "static" / "images"
CROPS_DIR = IMAGES_DIR / "crops"
ARTIFACT_DIR = Path(r"C:\Users\prash\.gemini\antigravity\brain\4f928560-5083-4c23-a08d-9550d2575500")

GENERATED_ASSETS = {
    "hero_farm_1798399891370.jpg": "hero-farm.jpg",
    "dashboard_banner_1798399891996.jpg": "dashboard-banner.jpg",
    "auth_field_1798399896757.jpg": "auth-field.jpg",
    "crop_cereal_1798399918837.jpg": "crop-cereal.jpg",
    "crop_pulse_1798399919838.jpg": "crop-pulse.jpg",
    "crop_oilseed_1798399920846.jpg": "crop-oilseed.jpg",
    "crop_cash_1798399920375.jpg": "crop-cash-crop.jpg",
    "fresh_farm_harvest_basket_1798400083810.jpg": "crop-vegetable.jpg",
    "crop_plantation_1798399961932.jpg": "crop-plantation.jpg",
    "crop_spice_1798399967099.jpg": "crop-spice.jpg",
    "crop_fruit_1798399968543.jpg": "crop-fruit.jpg",
    "crop_flower_1798399964326.jpg": "crop-flower.jpg",
}

CROP_QUERIES = {
    "Rice (Paddy)": "Oryza sativa paddy field rice",
    "Ragi (Finger millet)": "Eleusine coracana finger millet",
    "Jowar (Sorghum)": "Sorghum bicolor grain head",
    "Maize": "Zea mays corn cob plant",
    "Bajra (Pearl millet)": "Pennisetum glaucum pearl millet",
    "Wheat": "Triticum aestivum wheat field golden",
    "Tur (Red gram)": "Cajanus cajan pigeon pea",
    "Bengal gram (Chickpea)": "Cicer arietinum chickpea plant",
    "Green gram (Moong)": "Vigna radiata mung bean pods",
    "Black gram (Urad)": "Vigna mungo black gram",
    "Horse gram": "Macrotyloma uniflorum horse gram",
    "Groundnut": "Arachis hypogaea peanut harvest",
    "Sunflower": "Helianthus annuus sunflower field",
    "Soybean": "Glycine max soybean pods",
    "Cotton": "Gossypium hirsutum cotton boll",
    "Sugarcane": "Saccharum officinarum sugarcane field",
    "Tomato": "Solanum lycopersicum ripe tomatoes vine",
    "Onion": "Allium cepa red onion harvest",
    "Chilli": "Capsicum annuum red chili pepper",
    "Potato": "Solanum tuberosum potato harvest",
    "Cabbage": "Brassica oleracea cabbage head field",
    "Brinjal (Eggplant)": "Solanum melongena eggplant purple",
    "French beans": "Phaseolus vulgaris green beans pods",
    "Marigold": "Tagetes erecta marigold flower",
    "Coconut": "Cocos nucifera coconut palm tree",
    "Arecanut": "Areca catechu areca nut palm",
    "Coffee": "Coffea arabica coffee cherries",
    "Black pepper": "Piper nigrum black pepper vine",
    "Cardamom": "Elettaria cardamomum cardamom pods",
    "Banana": "Musa acuminata banana bunch tree",
    "Mango": "Mangifera indica mango fruit tree",
    "Grapes": "Vitis vinifera grapes vineyard",
    "Pomegranate": "Punica granatum pomegranate fruit",
    "Turmeric": "Curcuma longa turmeric rhizome",
    "Ginger": "Zingiber officinale ginger root",
    "Cashew": "Anacardium occidentale cashew apple nut",
    "Sesame (Til)": "Sesamum indicum sesame plant",
    "Safflower": "Carthamus tinctorius safflower",
    "Mulberry (Sericulture)": "Morus alba mulberry leaves",
    "Rubber": "Hevea brasiliensis rubber tree tapping",
}

HEADERS = {"User-Agent": "KrishiSalaheAssetFetcher/1.0 (educational Karnataka farming app)"}


def slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def copy_generated_banners() -> int:
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    copied = 0
    for src_name, dst_name in GENERATED_ASSETS.items():
        src = ARTIFACT_DIR / src_name
        dst = IMAGES_DIR / dst_name
        if src.exists():
            shutil.copy2(src, dst)
            print(f"[COPY] {dst_name}")
            copied += 1
        elif dst.exists():
            print(f"[OK]   {dst_name} (already present)")
        else:
            print(f"[MISS] {src_name} not found locally")
    return copied


def fetch_wikimedia_image(query: str) -> tuple[str | None, str | None]:
    params = urllib.parse.urlencode(
        {
            "action": "query",
            "generator": "search",
            "gsrnamespace": "6",
            "gsrsearch": f"{query} filetype:bitmap",
            "gsrlimit": "6",
            "prop": "imageinfo",
            "iiprop": "url|mime|extmetadata",
            "iiurlwidth": "800",
            "format": "json",
        }
    )
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=15) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    pages = data.get("query", {}).get("pages", {})
    for page in pages.values():
        infos = page.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        mime = info.get("mime", "")
        if mime not in ("image/jpeg", "image/png", "image/webp"):
            continue
        img_url = info.get("thumburl") or info.get("url")
        if img_url:
            title = page.get("title", "")
            return img_url, title
    return None, None


def download_crop_photos() -> None:
    CROPS_DIR.mkdir(parents=True, exist_ok=True)
    credits = {}
    ok = 0
    for crop_name, query in CROP_QUERIES.items():
        slug = slugify(crop_name)
        dest = CROPS_DIR / f"{slug}.jpg"
        if dest.exists() and dest.stat().st_size > 4096:
            print(f"[SKIP] {slug}.jpg (already downloaded)")
            ok += 1
            continue
        try:
            img_url, title = fetch_wikimedia_image(query)
            if not img_url:
                print(f"[WARN] No photo found for {crop_name}")
                continue
            req = urllib.request.Request(img_url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=20) as resp:
                content = resp.read()
            if len(content) > 4096:
                dest.write_bytes(content)
                credits[crop_name] = {
                    "file": f"frontend/static/images/crops/{slug}.jpg",
                    "source": "Wikimedia Commons",
                    "title": title,
                    "url": img_url,
                }
                print(f"[DOWN] {slug}.jpg  ({len(content) // 1024} KB)")
                ok += 1
        except Exception as exc:
            print(f"[ERR]  {crop_name}: {exc}")

    credits_path = IMAGES_DIR / "credits.json"
    credits_path.write_text(json.dumps(credits, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nDone: {ok}/{len(CROP_QUERIES)} crop photographs ready in {CROPS_DIR}")


if __name__ == "__main__":
    print("=== Copying generated editorial banners & category photos ===")
    copy_generated_banners()
    print("\n=== Fetching real crop photos from Wikimedia Commons ===")
    download_crop_photos()
