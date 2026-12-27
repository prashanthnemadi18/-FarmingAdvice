/**
 * Zero-emoji image resolution helper.
 * Priority:
 *   1. Real local crop photo: /static/images/crops/<slug>.jpg (fetched by backend/setup_assets.py)
 *   2. Real local category photo: /static/images/crop-<type>.jpg (generated assets)
 *   3. Clean emoji-free botanical vector data URI fallback
 */
const CATEGORY_COLORS = {
  Cereal: ["#1b5e3c", "#d8e9dd"],
  Pulse: ["#34623f", "#e1ede3"],
  Oilseed: ["#996c0c", "#f9efd6"],
  "Cash crop": ["#275c48", "#dcebe5"],
  Vegetable: ["#8c3d1d", "#f5e4dc"],
  Flower: ["#b56710", "#faebd4"],
  Plantation: ["#144630", "#d4e6dd"],
  Spice: ["#6b3e1f", "#efe3d8"],
  Fruit: ["#9e3528", "#f7e1de"],
};

export function slugify(text = "") {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function botanicalFallbackDataUri(label = "Crop", type = "Cereal") {
  const [fg, bg] = CATEGORY_COLORS[type] || CATEGORY_COLORS.Cereal;
  const safeLabel = String(label).replace(/[<>&"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="#f7faf6"/>
      </linearGradient>
    </defs>
    <rect width="640" height="480" fill="url(#g)"/>
    <circle cx="520" cy="95" r="120" fill="${fg}" fill-opacity="0.06"/>
    <circle cx="110" cy="390" r="145" fill="${fg}" fill-opacity="0.06"/>
    <g transform="translate(320 215)" fill="none" stroke="${fg}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.72">
      <path d="M0 64V-36"/>
      <path d="M0 24c-28-4-46-26-46-54 28 2 48 22 46 54Z"/>
      <path d="M0 2c28-4 46-26 46-54-28 2-48 22-46 54Z"/>
      <path d="M-36 64h72"/>
    </g>
    <text x="320" y="340" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="24" font-weight="700" fill="${fg}" opacity="0.86">${safeLabel}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function handleCropImgError(event, { name = "Crop", type = "Cereal", categoryUrl = "" } = {}) {
  const img = event.currentTarget;
  const stage = img.dataset.fallbackStage || "0";
  const cat = categoryUrl || `/static/images/crop-${slugify(type)}.jpg`;

  if (stage === "0" && cat && img.src !== window.location.origin + cat) {
    img.dataset.fallbackStage = "1";
    img.src = cat;
    return;
  }
  img.dataset.fallbackStage = "2";
  img.onerror = null;
  img.src = botanicalFallbackDataUri(name, type);
}

export function bannerFallbackDataUri() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0b2d1c"/>
        <stop offset="55%" stop-color="#154d33"/>
        <stop offset="100%" stop-color="#296e47"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="600" fill="url(#bg)"/>
    <path d="M0 440 Q320 350 640 430 T1200 390 L1200 600 L0 600 Z" fill="#0f3b27" opacity="0.65"/>
    <path d="M0 490 Q360 420 720 490 T1200 460 L1200 600 L0 600 Z" fill="#082015" opacity="0.75"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
