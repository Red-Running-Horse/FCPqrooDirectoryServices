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
  {
    id: "santuario-muuchimbal-solsticio-invierno-2026",
    title: {
      es: "Muuchxiimbal 2026 — Solsticio de Invierno («Juntos caminemos»)",
      en: "Muuchxiimbal 2026 — Winter Solstice ('Let's Walk Together')",
    },
    description: {
      es: "«Juntos caminemos» — cierre de ciclo del Año 52 de 52 en el Centro Ceremonial Muuchimbal (Jacinto Pat, entrada Dos Ojos, Tulum). Domingo 20: recepción 2:00 pm, velas y antorchas en la pirámide, cena abierta, cuencos terapéuticos y Encendido del Fuego Nuevo a las 11:11 pm. Lunes 21: bautizo maya con la abuela Mari Coba, solsticio desde el templo, temazcal del Abuelo Gabriel Mazón, danza mexica y maya, reconocimiento a quienes cumplen 52 años; cierre 6:00 pm. Entrada libre; confirma en pixansunqu.com (el botón abre WhatsApp con tu confirmación ya escrita).",
      en: "'Let's walk together' — closing of the 52-of-52 year cycle at the Muuchimbal Ceremonial Center (Jacinto Pat, Dos Ojos entrance, Tulum). Sunday 20: 2:00 pm reception, candles and torches at the pyramid, open dinner, therapeutic bowls, and the New Fire lighting at 11:11 pm. Monday 21: Maya baptism with grandmother Mari Coba, the solstice from the temple, Grandfather Gabriel Mazón's temazcal, Mexica and Maya dance, recognition of those turning 52; 6:00 pm close. Free entry; RSVP at pixansunqu.com (the button opens WhatsApp with your confirmation pre-written).",
    },
    startAt: "2026-12-20",
    endAt: "2026-12-21",
    venue: {
      name: { es: "Centro Ceremonial Muuchimbal, Jacinto Pat (Entrada Dos Ojos, Tulum)", en: "Muuchimbal Ceremonial Center, Jacinto Pat (Dos Ojos entrance, Tulum)" },
      latitude: 20.329810088929246,
      longitude: -87.37675800758716,
    },
    category: "culture",
    image: {
      url: "/img/eventos/santuario-muuchimbal-solsticio-invierno-2026.webp",
      alt: { es: "Cartel del Santuario Muuchimbal — Solsticio de Invierno 2026", en: "Poster for Muuchimbal Sanctuary — Winter Solstice 2026" },
    },
    cost: { es: "Entrada libre", en: "Free admission" },
    contactNote: "Full program confirmed from the organizer, Dec 2026. Marker placed at the organizer's GPS pin; venue is near Tulum, outside the FCP map area. RSVP via pixansunqu.com (WhatsApp confirmation with headcount, incl. children's ages, for the kitchen). Poster phones: +52 998 114 7593.",
    sourceUrl: "https://pixansunqu.com",
    status: "published",
    lastUpdated: "2026-12-06",
  },
  {
    id: "ruta-del-jaguar-fin-de-ano-2026",
    title: {
      es: "Ruta del Jaguar — Carrera Recreativa Fin de Año 12K",
      en: "Jaguar Route — New Year's Eve 12K Fun Run",
    },
    description: {
      es: "Despide 2026 y recibe 2027 con la tradicional carrera recreativa Ruta del Jaguar: El Reto 12K. Un kilómetro por cada mes del año, con salida a las 07:00 frente al Tecnológico de Felipe Carrillo Puerto. Corre, disfruta y recibe el año nuevo con energía. La convocatoria no publica costo ni registro; confirma los detalles con los organizadores.",
      en: "Say goodbye to 2026 and welcome 2027 at the traditional Jaguar Route New Year's Eve 12K. One kilometre for each month of the year, starting at 07:00 in front of the Felipe Carrillo Puerto Institute of Technology. Run, enjoy and start the new year with energy. The announcement does not publish a fee or registration details; confirm with the organizers.",
    },
    startAt: "2026-12-31T07:00:00-05:00",
    // No finish time was published. The date-only end keeps the listing visible
    // through the event day; it is not a claim about when the race ends.
    endAt: "2026-12-31",
    venue: {
      name: {
        es: "Frente al Instituto Tecnológico de Felipe Carrillo Puerto",
        en: "In front of the Felipe Carrillo Puerto Institute of Technology",
      },
      latitude: 19.58386111111111,
      longitude: -88.03030555555556,
    },
    category: "culture",
    image: {
      url: "/img/eventos/ruta-del-jaguar-fin-de-ano-2026.webp",
      aspectRatio: "526 / 934",
      alt: {
        es: "Cartel de la carrera recreativa Ruta del Jaguar Fin de Año 12K del 31 de diciembre",
        en: "Poster for the Jaguar Route New Year's Eve 12K Fun Run on December 31",
      },
    },
    contactNote: "Organizer-supplied event brief and flyer received December 2026. Source: Noj Kaaj Santa Cruz X-Balam Nai / Running Carrillo Puerto Facebook announcement. The supplied DMS coordinates 19°35'01.9\"N 88°01'49.1\"W convert to 19.58386111111111, -88.03030555555556 and match the Tecnológico area. No fee, registration link, route map or finish time was supplied.",
    sourceUrl: "https://www.facebook.com/share/p/1E92YFJYHG/",
    status: "published",
    lastUpdated: "2026-12-18",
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
