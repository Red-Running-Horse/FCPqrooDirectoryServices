import { useEffect, useRef, useState } from "react";
import { categoryIconSvg } from "./category-icons.mjs";
import { placeCategoryStyle } from "./category-colors.mjs";
import { placePortal } from "./place-portal.mjs";

export default function PlacePortal({
  attraction,
  language,
  onClear,
  isSaved = false,
  onToggleSave = null,
  detailUnavailable = false,
}) {
  const view = placePortal(attraction, language);
  const [linkCopied, setLinkCopied] = useState(false);
  const copyTimer = useRef(null);
  const galleryRef = useRef(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [thumb, setThumb] = useState({ left: "0%", width: "100%" });
  const syncScrollbar = () => {
    const el = galleryRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const width = (el.clientWidth / el.scrollWidth) * 100;
    const max = el.scrollWidth - el.clientWidth;
    const left = max > 0 ? (el.scrollLeft / max) * (100 - width) : 0;
    setThumb({ left: `${left}%`, width: `${width}%` });
  };
  useEffect(() => syncScrollbar(), []);
  const onGalleryScroll = () => {
    const el = galleryRef.current;
    if (!el || !el.clientWidth) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== slideIndex) setSlideIndex(Math.min(next, view.photos.length - 1));
    syncScrollbar();
  };
  const scrollGallery = (direction) => {
    galleryRef.current?.scrollBy({ left: direction * galleryRef.current.clientWidth, behavior: "smooth" });
  };
  useEffect(() => () => clearTimeout(copyTimer.current), []);
  // Share affordance: copy the canonical /?lugar=<id> deep link. Opening it
  // selects and focuses the place (the map reads ?lugar= on load).
  const copyPlaceLink = async () => {
    const url = `${window.location.origin}/?lugar=${attraction.id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setLinkCopied(true);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setLinkCopied(false), 2000);
  };

  return (
    <section
      id="place-portal"
      className="place-portal"
      tabIndex={-1}
      aria-labelledby="place-portal-heading"
      aria-live="polite"
      lang={language}
    >
      <h2 id="place-portal-heading" className="place-portal__heading">
        {view.heading}
      </h2>
      {!view.selected ? (
        <p className="place-portal__prompt">{view.prompt}</p>
      ) : (
        <article className="place-portal__place">
          <div className="place-portal__title">
            <div>
              <h3>{view.name}</h3>
              {view.otherName && (
                <p className="place-portal__alt-name" lang={view.otherLanguage}>
                  {view.otherName}
                </p>
              )}
              {attraction.promotion?.cardUrl && (
                <a className="place-portal__promo" href={`/promo/${attraction.promotion.eventId}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={attraction.promotion.cardUrl} alt="" loading="lazy" />
                  <span>Promoción / Promotion ↗</span>
                </a>
              )}
              {attraction.tourPage && (
                <a className="place-portal__tour-link" href={attraction.tourPage.url}>
                  {language === "en" ? "View tour details ↗" : "Ver detalles del tour ↗"}
                </a>
              )}
            </div>
            <button type="button" className="place-portal__clear" onClick={onClear}>
              {view.clearLabel}
            </button>
          </div>
          <p className="place-portal__meta">
            <span className="visually-hidden">{view.categoryLabel}: </span>
            {view.category && (
              <span className="category-chip" style={placeCategoryStyle(attraction)}>
                <span
                  className="category-chip__icon"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{
                    __html: categoryIconSvg(attraction?.category, { size: 14 }),
                  }}
                />
                <span className="category-chip__label">{view.category}</span>
              </span>
            )}
            <span className={`status-badge status-badge--${view.status}`}>{view.statusLabel}</span>
          </p>
          {view.photos && (
            <div className="place-portal__gallery">
              <div className="place-portal__photos" ref={galleryRef} onScroll={onGalleryScroll}>
              {view.photos.map((photo) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={photo.url}
                  className="place-portal__photo"
                  src={photo.url}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                />
              ))}
              </div>
              {view.photos.length > 1 && (
                <div className="place-portal__scrollbar" aria-hidden="true">
                  <div className="place-portal__scrollbar-thumb" style={{ left: thumb.left, width: thumb.width }} />
                </div>
              )}
              {view.photos.length > 1 && (
                <div className="place-portal__gallery-nav">
                  <button type="button" onClick={() => scrollGallery(-1)} aria-label="Previous photo">
                    <span className="l10n-es">‹ Anterior</span>
                    <span className="l10n-en">‹ Previous</span>
                  </button>
                  <span className="place-portal__gallery-count">
                    {slideIndex + 1} / {view.photos.length}
                  </span>
                  <button type="button" onClick={() => scrollGallery(1)} aria-label="Next photo">
                    <span className="l10n-es">Siguiente ›</span>
                    <span className="l10n-en">Next ›</span>
                  </button>
                </div>
              )}
            </div>
          )}
          <div className="place-portal__share">
            <button type="button" className="place-portal__offline-btn" onClick={copyPlaceLink}>
              {linkCopied ? (
                <>
                  <span className="l10n-es">enlace copiado ✓</span>
                  <span className="l10n-en">link copied ✓</span>
                </>
              ) : (
                <>
                  <span className="l10n-es">copiar enlace</span>
                  <span className="l10n-en">copy link</span>
                </>
              )}
            </button>
          </div>
          {onToggleSave && (
            <div className="place-portal__offline-bar">
              {isSaved ? (
                <div className="place-portal__offline-saved">
                  <span className="place-portal__offline-badge" role="status">
                    ✓ {view.savedOfflineBadge}
                  </span>
                  <button
                    type="button"
                    className="place-portal__offline-btn place-portal__offline-btn--remove"
                    onClick={() => onToggleSave(attraction.id)}
                    aria-label={`${view.removeOfflineLabel}: ${view.name}`}
                  >
                    {view.removeOfflineLabel}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="place-portal__offline-btn"
                  onClick={() => onToggleSave(attraction.id)}
                  aria-label={`${view.saveOfflineLabel}: ${view.name}`}
                >
                  {view.saveOfflineLabel}
                </button>
              )}
            </div>
          )}
          {detailUnavailable && (
            <p className="place-portal__note place-portal__note--offline" role="alert">
              {view.offlineDetailUnavailable}
            </p>
          )}
          {view.description && <p>{view.description}</p>}
          {view.actions.length > 0 && (
            <>
              <div className="place-portal__actions">
                {view.actions.map(({ id, label, href, external }) => (
                  <a
                    key={id}
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {label}
                  </a>
                ))}
              </div>
              <p className="place-portal__network-note">{view.networkRequiredNote}</p>
            </>
          )}
          {view.directionsNote && <p className="place-portal__note">{view.directionsNote}</p>}
          {view.details.length > 0 && (
            <dl className="place-portal__details">
              {view.details.map(({ id, label, value }) => (
                <div key={id}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {view.emailAction && (
            <div className="place-portal__actions">
              <a href={view.emailAction.href}>{view.emailAction.label}</a>
            </div>
          )}
          {view.socialLinks.length > 0 && (
            <ul className="place-portal__links">
              {view.socialLinks.map(({ id, label, href }) => (
                <li key={id}>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          {view.officialSources && (
            <div className="place-portal__sources">
              <h4 className="place-portal__subheading">{view.officialSources.label}</h4>
              <ul className="place-portal__links">
                {view.officialSources.links.map(({ href, text }) => (
                  <li key={href}>
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      {text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {view.accessibility && (
            <div className="place-portal__accessibility">
              <h4 className="place-portal__subheading">{view.accessibility.label}</h4>
              <ul className="place-portal__facts">
                {view.accessibility.lines.map((line, index) => (
                  <li key={index}>{line}</li>
                ))}
              </ul>
            </div>
          )}
          {view.verificationNote && (
            <p className="place-portal__verification">
              <strong>{view.verificationLabel}:</strong> {view.verificationNote}
            </p>
          )}
          {view.lastUpdated && (
            <p className="place-portal__updated">
              <strong>{view.lastUpdatedLabel}:</strong> <time dateTime={view.lastUpdated}>{view.lastUpdated}</time>
            </p>
          )}
        </article>
      )}
    </section>
  );
}
