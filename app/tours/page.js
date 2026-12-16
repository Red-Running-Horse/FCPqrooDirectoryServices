import { attractions } from "../attractions.mjs";
import services from "../services.mjs";

export const metadata = {
  title: "Tours y experiencias | FCPqroo",
  description:
    "Tours y experiencias de la Zona Maya: caminatas comunitarias, flotadores en laguna, cuevas y más. / Tours and experiences in the Zona Maya: community walks, lagoon floats, caves and more.",
  alternates: { canonical: "/tours" },
};

// Tours index (user directive): every tour experience in the directory —
// records whose primary or secondary category is "tours". Cards link to the
// tour page when one exists, otherwise to the place on the map.
export default function Tours() {
  const tours = attractions.filter(
    (place) => place.category === "tours" || (place.secondaryCategories ?? []).includes("tours"),
  );
  // Experiences (user directive): service records flagged as tours — bookable
  // programs without published coordinates yet; they graduate to places (with
  // map pins) once the venue pin is known.
  const experiences = services.filter((service) => service.tour === true);
  return (
    <main style={{ maxWidth: "46rem", margin: "0 auto", padding: "1.25rem 1rem 3rem", lineHeight: 1.65 }}>
      <p style={{ margin: "0 0 0.25rem" }}>
        <a href="/" style={{ color: "var(--link)" }}>
          <span className="l10n-es">← Volver al mapa</span>
          <span className="l10n-en">← Back to the map</span>
        </a>
      </p>
      <h1>
        <span className="l10n-es">Tours y experiencias</span>
        <span className="l10n-en">Tours & experiences</span>
      </h1>
      <p style={{ margin: "0.5rem 0 1.25rem" }}>
        <span className="l10n-es">
          Recorridos comunitarios, naturaleza y rituales — con guías locales.
        </span>
        <span className="l10n-en">
          Community walks, nature and ceremonies — with local guides.
        </span>
      </p>
      <ul className="services-list">
        {tours.map((tour) => {
          const href = tour.tourPage?.url ?? `/?lugar=${tour.id}`;
          const photo = tour.photos?.[0];
          return (
            <li key={tour.id} className="service-card" id={tour.id}>
              {photo && (
                <img
                  className="service-card__media"
                  src={photo.url}
                  alt={`${photo.alt.es} / ${photo.alt.en}`}
                  loading="lazy"
                  decoding="async"
                />
              )}
              <div className="service-card__body">
                <h2 style={{ margin: "0.2rem 0 0.4rem", fontSize: "1.2rem" }}>
                  <span className="l10n-es">{tour.name.es}</span>
                  <span className="l10n-en">{tour.name.en}</span>
                </h2>
                <p style={{ margin: "0 0 0.6rem" }}>
                  <span className="l10n-es">{tour.description.es}</span>
                  <span className="l10n-en">{tour.description.en}</span>
                </p>
                <div className="service-actions">
                  <a href={href}>
                    <span className="l10n-es">Ver tour →</span>
                    <span className="l10n-en">View tour →</span>
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {experiences.length > 0 && (
        <>
          <h2 style={{ margin: "1.75rem 0 0.5rem", fontSize: "1.1rem" }}>
            <span className="l10n-es">Experiencias con reservación</span>
            <span className="l10n-en">Bookable experiences</span>
          </h2>
          <ul className="services-list">
            {experiences.map((service) => {
              const wa = (service.whatsapp ?? service.phone ?? "").replace(/[^0-9]/g, "");
              return (
                <li key={service.id} className="service-card" id={service.id}>
                  {service.image && (
                    <img
                      className="service-card__media"
                      src={service.image.url}
                      alt={service.image.alt.es}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <div className="service-card__body">
                    <h3 style={{ margin: "0.2rem 0 0.4rem", fontSize: "1.15rem" }}>
                      <span className="l10n-es">{service.title.es}</span>
                      <span className="l10n-en">{service.title.en}</span>
                    </h3>
                    <p style={{ margin: "0 0 0.6rem" }}>
                      <span className="l10n-es">{service.description.es}</span>
                      <span className="l10n-en">{service.description.en}</span>
                    </p>
                    <div className="service-actions">
                      {service.phone && (
                        <a href={`tel:${(service.phone ?? "").replace(/[^0-9]/g, "")}`}>
                          <span className="l10n-es">Llamar</span>
                          <span className="l10n-en">Call</span>
                        </a>
                      )}
                      {wa && (
                        <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
                          WhatsApp
                        </a>
                      )}
                      {service.email && <a href={`mailto:${service.email}`}>Email</a>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </main>
  );
}
