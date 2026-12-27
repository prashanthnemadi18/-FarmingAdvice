import { html } from "../html.js";
import { Icons } from "../icons.js";
import { handleCropImgError } from "../cropImages.js";

export function CropCard({ crop, onClick }) {
  return html`
    <article
      className="crop-card"
      role="button"
      tabIndex=${0}
      onClick=${onClick}
      onKeyDown=${(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <div className="crop-card-media">
        <img
          className="crop-card-img"
          src=${crop.image_photo}
          alt=${crop.name}
          loading="lazy"
          onError=${(e) =>
            handleCropImgError(e, {
              name: crop.display_name || crop.name,
              type: crop.type,
              categoryUrl: crop.image_category,
            })}
        />
        <span className="crop-card-badge">${crop.type_label || crop.type}</span>
      </div>
      <div className="crop-card-body">
        <h3 className="crop-card-title">${crop.display_name || crop.name}</h3>
        <div className="crop-card-sub">${crop.secondary_name || crop.kn}</div>
        <div className="crop-card-meta">
          <span>
            <${Icons.Clock} size=${13} />
            ${crop.duration_text || `${crop.duration_days} days`}
          </span>
          <span><${Icons.ArrowRight} size=${14} /></span>
        </div>
      </div>
    </article>
  `;
}
