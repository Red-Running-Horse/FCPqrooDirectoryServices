// ============================================================================
// app/events.mjs — curated events AND promoted offers for the Zona Maya. Same
// honesty rules as app/attractions.mjs: every record keeps a sourceUrl
// (usually the Facebook post) and a status. Payment buys placement, never
// verification.
//
// Schema (per record):
//   id          unique slug.
//   kind        "event" | "offer" — what the record IS, independent of the
//               promotion tier. Events happen on a date and belong on event
//               surfaces (/eventos, the map events layer, the community
//               strip, schema.org/Event JSON-LD). Offers are paid placements
//               that are not events (a B&B rental, a placeholder partner):
//               they may still be promoted, but never appear on event
//               surfaces. Records without kind validate as "event".
//   title / description / cost   bilingual { es, en } objects (cost optional).
//   startAt     ISO 8601 datetime, required. For events: when it starts. For
//               offers: the campaign window start (same parsing rules).
//               Offset-less values read as America/Cancun wall time (UTC-5,
//               no DST).
//   endAt       ISO 8601 datetime, optional (defaults to the start instant).
//               A date-only value ("2026-12-19") runs through that whole day:
//               the event ends at the last moment of the day in Cancun, so
//               day-long events stay listed until the day actually ends.
//   venue       { placeId? } links a directory place; otherwise a free-text
//               bilingual { name } with optional latitude/longitude for the
//               map marker (no coordinates → no marker).
//   category    one of the directory categories (app/place-index.mjs, not "all").
//   image       optional flyer for kind "event": { url, alt: { es, en } }.
//               Same-origin only, served from /img/eventos/<slug>.webp
//               (WebP, long edge <= 1600 px, <= 150 KB; guarded by
//               test/performance-guardrails.test.mjs). Rendered on /eventos
//               only — the community strip stays text-only, and offers ignore
//               the field (their surface is the promotion/landing media).
//   contactNote INTERNAL ONLY — operational note for the editors; must never
//               be rendered anywhere user-facing.
//
// PROMOTED TIER (`promoted: true`) — orthogonal to kind; both events and
// offers can be promoted:
//   A promoted record carries a `promotion` media block (mediaUrl) and
//   rotates through the homepage banner ad space via FeaturedPartners, with
//   a landing page at /promo/<id>. The banner is the only paid surface and
//   an upsell, never automatic.
//   At most 3 records may be promoted at any time. The build FAILS if a
//   fourth is promoted — that guard is intentional.
// ============================================================================

export const MAX_PROMOTED = 3;

const events = [
  {
    id: "promo-balam-nah",
    kind: "offer",   // B&B rental offer, not an event — promoted placement only
    promoted: true,
    promotion: {
      mediaType: "image",
      // Band scenes, one file per breakpoint — swap files, not code. The wide
      // scene fits the desktop 69:11 crop; the 69:20 scene is native to the
      // mobile band (promotions without a mobile asset reuse mediaUrl).
      mediaUrl: "/promo/balamnah_1920_306.webp",        // desktop band scene (1911x300 ~6.37:1)
      mobileMediaUrl: "/promo/promotion0_1680_487.webp", // mobile band scene (1680x487 = 69:20)
      cardUrl: "/promo/promotion0_1280_720.webp",
      siteUrl: "https://balamnah.fcpqroo.mx",
      tagline: {
        es: "Bed & Breakfast MXN850, a 10 minutos en la naturaleza.",
        en: "Bed & Breakfast MXN850, 10 min away in nature",
      },
    },
    title: { es: "Balam-Nah", en: "Balam-Nah" },
    description: {
      es: "Talleres, exposiciones y eventos culturales dedicados a la preservación de la cultura maya.",
      en: "Workshops, exhibitions and cultural events dedicated to preserving Maya culture.",
    },
    landing: {
      details: {
        es: "Balam-Nah («Casa del Jaguar») es un centro cultural y museo dedicado a preservar la lengua, el arte y las tradiciones del pueblo maya de la Zona Maya.",
        en: "Balam-Nah ('Jaguar House') is a cultural center and museum dedicated to preserving the language, art and traditions of the Zona Maya people.",
      },
      highlights: [
        { es: "Exposiciones de arte y cultura maya", en: "Maya art and culture exhibitions" },
        { es: "Talleres de lengua y tradiciones", en: "Language and tradition workshops" },
        { es: "Eventos y presentaciones culturales", en: "Cultural events and performances" },
      ],
    },
    startAt: "2026-10-06T09:00:00-05:00",
    endAt: "2026-12-31T18:00:00-05:00",
    venue: {
      placeId: "balam-nah-felipe-carrillo-puerto",
      name: { es: "Felipe Carrillo Puerto", en: "Felipe Carrillo Puerto" },
    },
    category: "culture",
    cost: { es: "Consultar", en: "See site" },
    contactNote: "Operado por el equipo de Balam-Nah; confirmar horarios de talleres por teléfono antes de publicar cambios.",
    sourceUrl: "https://balamnah.fcpqroo.mx",
    status: "unverified",
    lastUpdated: "2026-10-06",
  },
  {
    id: "congreso-avivamiento-llamas-de-fuego-2026",
    title: {
      es: "Congreso de Avivamiento 'Llamas de Fuego'",
      en: "'Flames of Fire' Revival Congress",
    },
    description: {
      es: "Congreso de avivamiento cristiano de dos días con el tema Llamas de Fuego. Evento público organizado por Congreso de Avivamiento en Felipe Carrillo Puerto; sede específica por confirmar.",
      en: "Two-day Christian revival congress themed 'Flames of Fire.' Public event organized by Congreso de Avivamiento in Felipe Carrillo Puerto; specific venue to be confirmed.",
    },
    startAt: "2026-12-18",
    endAt: "2026-12-19",
    venue: {
      name: {
        es: "Felipe Carrillo Puerto (sede por confirmar)",
        en: "Felipe Carrillo Puerto (venue to be confirmed)",
      },
    },
    category: "culture",
    image: {
      url: "/img/eventos/congreso-avivamiento-llamas-de-fuego-2026.webp",
      alt: {
        es: "Cartel del Congreso de Avivamiento Llamas de Fuego",
        en: "Poster for the 'Flames of Fire' Revival Congress",
      },
    },
    contactNote: "Verified from Facebook event listing, 2026-10-15. No venue, schedule, or contact published yet — update when announced.",
    sourceUrl: "https://www.facebook.com/events/930745553313771/",
    status: "published",
    lastUpdated: "2026-10-15",
  },
  {
    id: "selva-morena",
    promoted: true,
    kind: "offer",
    title: {
      es: "Selva Morena — Bienestar en la selva",
      en: "Selva Morena — Wellness in the Jungle",
    },
    description: {
      es: "Cabañas de estilo maya contemporáneo en la selva (Junior y Master con jacuzzi), restaurante orgánico y un centro de bienestar con temazcal, ceremonia de cacao, ritual de luna llena, yoga y terapias de sanación. Senderos, avistamiento de aves, jardín botánico y meliponario. Tours a sitios sagrados mayas, zonas arqueológicas, cenotes y lagunas. LGBTQ+ friendly.",
      en: "Contemporary Maya-style jungle cabins (Junior and Master with jacuzzi), an organic restaurant, and a wellness center offering temazcal, cacao ceremony, full-moon ritual, yoga and healing therapies. Trails, birdwatching, botanical garden and a native stingless-bee apiary (meliponario). Tours to sacred Maya sites, ruins, cenotes and lagoons. LGBTQ+ friendly.",
    },
    startAt: "2026-10-15",
    endAt: "2026-12-31",
    venue: { placeId: "selva-morena" },
    category: "lodging",
    cost: {
      es: "Experiencias de bienestar desde $500 MXN; cabañas desde $1,000 MXN",
      en: "Wellness experiences from MX$500; cabins from MX$1,000",
    },
    promotion: {
      mediaType: "image",
      mediaUrl: "/promo/selvamorena_1920_306.webp",
      mobileMediaUrl: "/promo/selvamorena_1680_487.webp",
      cardUrl: "/promo/selvamorena_1280_720.webp",
      siteUrl: "https://linktr.ee/selvamorena.oficial",
      tagline: {
        es: "Temazcal, cacao y cabañas en la selva — a 20 min del centro",
        en: "Temazcal, cacao and jungle cabins — 20 min from downtown",
      },
    },
    landing: {
      media: "/promo/selvamorena_1280_720.webp",
      highlights: [
        { es: "Temazcal, ceremonia de cacao y ritual de luna llena", en: "Temazcal, cacao ceremony and full-moon ritual" },
        { es: "Tours a sitios sagrados mayas, cenotes y lagunas (desde $800 MXN)", en: "Tours to sacred Maya sites, cenotes and lagoons (from MX$800)" },
        { es: "Cabañas Junior y Master con jacuzzi (desde $1,000 MXN)", en: "Junior and Master cabins with jacuzzi (from MX$1,000)" },
        { es: "Meliponario, jardín botánico y senderos con avistamiento de aves", en: "Meliponario, botanical garden and birdwatching trails" },
      ],
      links: [
        { label: "Booking.com", url: "https://www.booking.com/hotel/mx/selva-morena-felipe-carrillo-puerto.html" },
        { label: "Airbnb", url: "https://www.airbnb.mx/users/profile/1613248725142954351" },
        { label: "Linktree oficial", url: "https://linktr.ee/selvamorena.oficial" },
        { label: "Sitio web", url: "https://selvamorenareserva.wixsite.com/selva-morena" },
        { label: "YouTube", url: "https://www.youtube.com/@selva-morena" },
      ],
    },
    contactNote: "Verified with the operator, 2026-10-15. Prices indicative per their site (wellness $500, tours $800, cabins $1,000–1,200 MXN). Links: Linktree (official hub), Booking, Airbnb, Wix site, YouTube. Images provided by client.",
    sourceUrl: "https://selvamorenareserva.wixsite.com/selva-morena",
    status: "published",
    lastUpdated: "2026-10-15",
  },
  {
    id: "caravana-navidena-2026",
    title: { es: "Caravana Navideña 2026", en: "Christmas Caravan 2026" },
    description: {
      es: "Recorrido lleno de alegría, luces y espíritu navideño por las calles de Felipe Carrillo Puerto, con toda la familia. Punto de inicio: Av. Santiago Pacheco Cruz, a la altura de la tienda Ex ISSSTE.",
      en: "A route full of joy, lights and Christmas spirit through the streets of Felipe Carrillo Puerto, for the whole family. Starting point: Av. Santiago Pacheco Cruz, at the former ISSSTE store.",
    },
    startAt: "2026-12-04T18:00:00-05:00",
    endAt: "2026-12-04T23:59:59-05:00",
    venue: {
      name: { es: "Av. Santiago Pacheco Cruz (Ex ISSSTE), Felipe Carrillo Puerto", en: "Av. Santiago Pacheco Cruz (Ex ISSSTE), Felipe Carrillo Puerto" },
      latitude: 19.576685,
      longitude: -88.059622,
    },
    category: "culture",
    image: {
      url: "/img/eventos/caravana-navidena-2026.webp",
      alt: { es: "Cartel de la Caravana Navideña 2026", en: "Poster for the 2026 Christmas Caravan" },
    },
    contactNote: "Verified from the organizer's Facebook post, Dec 4 2026 (same-day). End time not published; listed through the evening.",
    sourceUrl: "https://www.facebook.com/share/p/1ZiH2s5qFD/",
    status: "published",
    lastUpdated: "2026-12-04",
  },
  {
    id: "festival-navideno-2026",
    title: { es: "Festival Navideño 2026", en: "Christmas Festival 2026" },
    description: {
      es: "Noche de alegría, música y tradición en el Parque Principal Ignacio Zaragoza: caravana navideña, posada, concursos y un gran show para compartir en familia. ¡Ven con toda tu familia!",
      en: "A night of joy, music and tradition at Parque Principal Ignacio Zaragoza: Christmas caravan, posada, contests and a big show to share with the family. Bring the whole family!",
    },
    startAt: "2026-12-04",
    endAt: "2026-12-04",
    venue: { placeId: "plaza-civica-parque-de-las-palapas-monumento-felipe-carrillo-puerto" },
    category: "culture",
    image: {
      url: "/img/eventos/festival-navideno-2026.webp",
      alt: { es: "Cartel del Festival Navideño 2026", en: "Poster for the 2026 Christmas Festival" },
    },
    contactNote: "Verified from the organizer's Facebook post, Dec 4 2026 (same-day). No start time published; the festival runs today at the main plaza.",
    sourceUrl: "https://www.facebook.com/share/p/19zd4Ao1UX/",
    status: "published",
    lastUpdated: "2026-12-04",
  },
  {
    id: "juntas-florecemos-2026",
    title: {
      es: "Juntas Florecemos — Encuentro de Mujeres",
      en: "Juntas Florecemos — Women's Gathering",
    },
    description: {
      es: "Encuentro entre mujeres para reconectar con la naturaleza, compartir experiencias y sanar en comunidad, desde el sagrado femenino y la sabiduría de la Tierra, en Balam-Nah, a partir de las 10:00 AM. Aportación amorosa. Trae tu tapete o yoga mat. Reservaciones al 984 184 1313.",
      en: "A gathering of women to reconnect with nature, share experiences and heal in community, drawing on the sacred feminine and the wisdom of the Earth, at Balam-Nah, starting at 10:00 AM. Love offering. Bring a mat or yoga mat. Reservations at 984 184 1313.",
    },
    startAt: "2026-12-05T10:00:00-05:00",
    venue: { placeId: "balam-nah-felipe-carrillo-puerto" },
    category: "culture",
    image: {
      url: "/img/eventos/juntas-florecemos-2026.webp",
      alt: { es: "Cartel del encuentro Juntas Florecemos", en: "Poster for the Juntas Florecemos gathering" },
    },
    cost: { es: "Aportación amorosa", en: "Love offering" },
    contactNote: "Verified from the organizer's Instagram reel, Nov 2026. Reservations: 984 184 1313. Host update 2026-11-29: starts 10:00 AM; aportación amorosa (no fixed price); bring a mat or yoga mat.",
    sourceUrl: "https://www.instagram.com/reel/DfhPR5WBXxA/",
    status: "published",
    lastUpdated: "2026-11-29",
  },
  {
    id: "festival-academico-demuestra-tu-talento-2026",
    title: {
      es: "Demuestra tu Talento — Festival Académico",
      en: "Show Your Talent — Academic Festival",
    },
    description: {
      es: "Convocatoria a la comunidad estudiantil del CBTis 72: un festival académico para poner a prueba los conocimientos, desarrollar habilidades y demostrar el talento en las diferentes áreas del saber. Acércate a tus docentes y academias para conocer las disciplinas participantes, los requisitos y el proceso de preparación (convocatoria del Festival Académico 2027).",
      en: "Open call to the CBTis 72 student community: an academic festival to test knowledge, build skills and showcase talent across the different fields of learning. Ask your teachers and academies for the participating disciplines, requirements and preparation process (call for the 2027 Academic Festival).",
    },
    startAt: "2026-12-08",
    venue: {
      name: { es: "CBTis 72, Felipe Carrillo Puerto", en: "CBTis 72, Felipe Carrillo Puerto" },
      latitude: 19.57631580721072,
      longitude: -88.0510277824606,
    },
    category: "culture",
    image: {
      url: "/img/eventos/festival-academico-demuestra-tu-talento-2026.webp",
      alt: {
        es: "Cartel de Demuestra tu Talento — Festival Académico en el CBTis 72",
        en: "Poster for Show Your Talent — Academic Festival at CBTis 72",
      },
    },
    contactNote: "Verified from the school's Facebook post and bit.ly/XXVIFA (Nov 2026). The poster brands it 'Festival Académico 2027' while the cited date is Dec 8, 2026 — Dec 8 may be the kickoff or tryouts; confirm the festival date with the school.",
    sourceUrl: "https://www.facebook.com/share/p/1Knw99fTcP/",
    status: "published",
    lastUpdated: "2026-11-29",
  },
  {
    id: "taller-derechos-agrarios-mujeres-2026",
    title: {
      es: "Taller: Derechos Agrarios de las Mujeres",
      en: "Workshop: Women's Agrarian Rights",
    },
    description: {
      es: "El Ayuntamiento de Felipe Carrillo Puerto invita al taller impulsado por la SEDATU: un espacio para conocer los derechos agrarios de las mujeres, resolver dudas y recibir orientación gratuita sobre trámites relacionados con la propiedad de la tierra. Acércate, infórmate y conoce tus derechos.",
      en: "The Felipe Carrillo Puerto city council invites you to this workshop backed by SEDATU: a space to learn about women's agrarian rights, get questions answered and receive free guidance on land-ownership procedures. Come, learn and know your rights.",
    },
    startAt: "2026-12-19T10:00:00-05:00",
    endAt: "2026-12-19T12:30:00-05:00",
    venue: {
      name: { es: "Casa Ejidal de Felipe Carrillo Puerto", en: "Casa Ejidal de Felipe Carrillo Puerto" },
      latitude: 19.58247797882816,
      longitude: -88.05112744106908,
    },
    category: "culture",
    cost: { es: "Orientación gratuita", en: "Free guidance" },
    image: {
      url: "/img/eventos/taller-derechos-agrarios-mujeres-2026.webp",
      alt: { es: "Cartel del taller Derechos Agrarios de las Mujeres", en: "Poster for the Women's Agrarian Rights workshop" },
    },
    contactNote: "Verified from the city council's Facebook post, Dec 2026. Organized with SEDATU (Secretaría de Desarrollo Agrario, Territorial y Urbano).",
    sourceUrl: "https://www.facebook.com/share/p/1E9Qth6Sja/",
    status: "published",
    lastUpdated: "2026-12-04",
  },
];

// ---- Build-time guard: never more than MAX_PROMOTED sponsored events ----
const promotedCount = events.filter((e) => e.promoted).length;
if (promotedCount > MAX_PROMOTED) {
  throw new Error(
    `[events] ${promotedCount} events are promoted but MAX_PROMOTED is ${MAX_PROMOTED}. ` +
      `Demote one before building — the sponsored slots are capped at 3 by design.`
  );
}


export default events;
