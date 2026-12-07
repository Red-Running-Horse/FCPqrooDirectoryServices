import services, { TRADES } from "../services.mjs";

export const metadata = {
  title: "Servicios — Directorio local | FCPqroo",
  description:
    "Gente de la Zona Maya a quien puedes contratar: transporte, plomería, electricistas, salud y más. Contacto directo, sin intermediarios. / Local people you can hire in the Zona Maya: transport, plumbing, electricians, health and more.",
  alternates: { canonical: "/servicios" },
};

const tradeLabel = (id, language) =>
  TRADES.find((trade) => trade.id === id)?.label?.[language] ?? id;

const digits = (value) => (value ?? "").replace(/[^0-9]/g, "");

// Services directory (user directive): contact-first listings that may not
// have a location at all — the opposite of the map. Each card leads with
// direct contact actions; schema.org Service JSON-LD helps people find them.
export default function Servicios() {
  const language = "es"; // card labels stay bilingual via the CSS gate
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: services.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Service",
        name: service.title.es,
        description: service.description.es,
        provider: { "@type": "Person", name: "Ananías Balam May", telephone: service.phone },
        areaServed: service.serviceArea?.es,
        email: service.email,
        ...(service.image ? { image: `https://fcpqroo.mx${service.image.url}` } : {}),
      },
    })),
  };

  return (
    <main style={{ maxWidth: "46rem", margin: "0 auto", padding: "1.25rem 1rem 3rem", lineHeight: 1.65 }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <p style={{ margin: "0 0 0.25rem" }}>
        <a href="/" style={{ color: "var(--link)" }}>
          <span className="l10n-es">← Volver al mapa</span>
          <span className="l10n-en">← Back to the map</span>
        </a>
      </p>
      <h1>
        <span className="l10n-es">Servicios de la Zona Maya</span>
        <span className="l10n-en">Zona Maya services</span>
      </h1>
      <p style={{ margin: "0.5rem 0 1.25rem" }}>
        <span className="l10n-es">
          Gente local a quien puedes contratar directamente — sin intermediarios. Los listados se
          agregan por verificación, no por pago.
        </span>
        <span className="l10n-en">
          Local people you can hire directly — no middlemen. Listings are added by verification,
          not by payment.
        </span>
      </p>

      <ul className="services-list">
        {services.map((service) => {
          const wa = digits(service.whatsapp ?? service.phone);
          return (
            <li key={service.id} className="service-card" id={service.id}>
              {service.image && (
                <img
                  className="service-card__media"
                  src={service.image.url}
                  alt={service.image.alt[language]}
                  loading="lazy"
                  decoding="async"
                />
              )}
              <div className="service-card__body">
                <p className="service-card__trade">{tradeLabel(service.trade, language)}</p>
                <h2 style={{ margin: "0.2rem 0 0.4rem", fontSize: "1.2rem" }}>
                  <span className="l10n-es">{service.title.es}</span>
                  <span className="l10n-en">{service.title.en}</span>
                </h2>
                <p style={{ margin: "0 0 0.6rem" }}>
                  <span className="l10n-es">{service.description.es}</span>
                  <span className="l10n-en">{service.description.en}</span>
                </p>
                {(service.availability || service.serviceArea) && (
                  <p style={{ margin: "0 0 0.6rem", fontSize: "0.9rem", color: "var(--charcoal-soft)" }}>
                    {service.availability && (
                      <>
                        <span className="l10n-es">{service.availability.es}</span>
                        <span className="l10n-en">{service.availability.en}</span>
                        {service.serviceArea ? " · " : null}
                      </>
                    )}
                    {service.serviceArea && (
                      <>
                        <span className="l10n-es">{service.serviceArea.es}</span>
                        <span className="l10n-en">{service.serviceArea.en}</span>
                      </>
                    )}
                  </p>
                )}
                <div className="service-actions">
                  <a href={`tel:${digits(service.phone)}`}>
                    <span className="l10n-es">Llamar</span>
                    <span className="l10n-en">Call</span>
                  </a>
                  {wa && (
                    <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
                      WhatsApp
                    </a>
                  )}
                  {service.email && <a href={`mailto:${service.email}`}>Email</a>}
                  {service.sourceUrl && (
                    <a href={service.sourceUrl} target="_blank" rel="noopener noreferrer">
                      <span className="l10n-es">Fuente</span>
                      <span className="l10n-en">Source</span>
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
