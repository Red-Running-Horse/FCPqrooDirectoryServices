import { attractions } from "../attractions.mjs";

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
          return (
            <li key={tour.id} className="service-card" id={tour.id}>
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
    </main>
  );
}
