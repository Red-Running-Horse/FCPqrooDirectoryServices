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
    {
    id: "posada-familia-briceno-2026",
    title: {
      es: "Posada Familia Briceño Tec",
      en: "Briceño Tec Family Posada",
    },
    description: {
      es: "Como cada año, la Familia Briceño Tec invita a toda la gente de Felipe Carrillo Puerto a celebrar el nacimiento del Niño Dios: juguetes de regalo para los niños, dulces, comida y muchas sorpresas. Todos son bienvenidos.",
      en: "As every year, the Briceño Tec family invites everyone in Felipe Carrillo Puerto to celebrate the birth of the Christ Child: gift toys for the children, candy, food and many more surprises. Everyone is welcome.",
    },
    startAt: "2026-12-25T12:00:00-05:00",
    endAt: "2026-12-25",
    venue: {
      name: {
        es: "Colonia Leona Vicario, calle 83 entre 56 y 58",
        en: "Leona Vicario neighborhood, 83rd Street between 56 and 58",
      },
      latitude: 19.587333333333333,
      longitude: -88.04869444444444,
    },
    category: "culture",
    image: {
      url: "/img/eventos/posada-familia-briceno-2026.webp",
      aspectRatio: "756 / 1344",
      alt: {
        es: "Invitación de la Familia Briceño Tec a la posada navideña del 25 de diciembre en Felipe Carrillo Puerto",
        en: "Briceño Tec family invitation to the Christmas posada on December 25 in Felipe Carrillo Puerto",
      },
    },
    contactNote: "Organizer-supplied invitation and flyer received December 2026. Source: Familia Briceño Tec Facebook invitation. The supplied DMS coordinates 19°35'14.4\"N 88°02'55.3\"W convert to 19.587333333333333, -88.04869444444444 and match the Leona Vicario area. No fee or registration process was published.",
    sourceUrl: "https://www.facebook.com/share/p/1Jnw4uEkxm/",
    status: "published",
    lastUpdated: "2026-12-25",
  },
  {
    id: "mercado-comunitario-maya-kaan-2026",
    title: {
      es: "Mercado Comunitario Maya Ka'an",
      en: "Maya Ka'an Community Market",
    },
    description: {
      es: "Mercado artesanal instalado en el Parque del Medio Ambiente, a un costado de la Dirección de Turismo de Felipe Carrillo Puerto. Productores y creadores locales exhiben piezas de bejuco, salsas, chiles, galletas artesanales, textiles y derivados apícolas (miel, jabones y cremas) desde Yaxley. El espacio está abierto a quien desee comercializar, siempre que los productos sean artesanales y hechos por integrantes de la comunidad. Horario del 22 al 31 de diciembre: 10:00 a 17:00 (10:00 a 14:00 los días 24 y 31); no hay actividades del 25 al 27 de diciembre. Se proyecta mantener el mercado vinculado al módulo de información turística durante 2027.",
      en: "Artisan market set up at Parque del Medio Ambiente, next to the Felipe Carrillo Puerto Tourism Office. Local producers exhibit bejuco pieces, salsas, chiles, artisanal cookies, textiles and beekeeping products (honey, soaps and creams) from Yaxley. The space is open to anyone who wishes to sell, as long as products are handmade by community members. Hours from December 22 to 31: 10:00 to 17:00 (10:00 to 14:00 on the 24th and 31st); no activities from December 25 to 27. The market is planned to continue alongside the tourist information module through 2027.",
    },
    startAt: "2026-12-22T10:00:00-05:00",
    endAt: "2026-12-31",
    venue: {
      name: {
        es: "Parque del Medio Ambiente, a un costado de la Dirección de Turismo",
        en: "Parque del Medio Ambiente, next to the Tourism Office",
      },
      latitude: 19.576466908495277,
      longitude: -88.04437968877505,
    },
    category: "culture",
    image: {
      url: "/img/eventos/mercado-comunitario-maya-kaan-2026.webp",
      aspectRatio: "4 / 3",
      alt: {
        es: "Puesto del mercado comunitario Maya Ka'an con artesanías de bejuco en Felipe Carrillo Puerto",
        en: "Maya Ka'an community market stall with bejuco crafts in Felipe Carrillo Puerto",
      },
    },
    contactNote: "Details from the municipal Tourism Office announcement (director Zendy Euán) via Facebook, December 2026. Schedule per the official announcement: Dec 22-23 and Dec 28-30 from 10:00 to 17:00, Dec 24 and Dec 31 from 10:00 to 14:00, closed Dec 25-27; the listing spans Dec 22-31 with the pause documented here. Coordinates from the organizer-supplied Google Maps pin. No admission fee is charged; product prices are set by each producer.",
    sourceUrl: "https://www.facebook.com/share/1AKHEQhT5p/",
    status: "published",
    lastUpdated: "2026-12-25",
  },
    {
    id: "polis-mtb-3er-aniversario-2027",
    title: {
      es: "3er Aniversario Polis MTB — Rodada Recreativa",
      en: "Polis MTB 3rd Anniversary — Group Ride",
    },
    description: {
      es: "El club Polis MTB celebra su tercer aniversario con una rodada recreativa: «Todos juntos comenzamos, todos juntos terminamos». Salida de Expomor en José María Morelos. La cuota de recuperación de $150.00 incluye hidratación y comida. La hora de salida no fue publicada; confirma al inscribirte.",
      en: "The Polis MTB club celebrates its third anniversary with a recreational group ride: 'We all start together, we all finish together.' Departing from Expomor in José María Morelos. The $150.00 recovery fee includes hydration and food. The start time was not published; confirm when registering.",
    },
    startAt: "2027-01-10",
    // No start time was published by the organizers.
    endAt: "2027-01-10",
    venue: {
      name: {
        es: "Expomor, José María Morelos",
        en: "Expomor, José María Morelos",
      },
      latitude: 19.749342393814878,
      longitude: -88.70857417112671,
    },
    category: "culture",
    image: {
      url: "/img/eventos/polis-mtb-3er-aniversario-2027.webp",
      aspectRatio: "526 / 702",
      alt: {
        es: "Cartel de la rodada recreativa del 3er Aniversario Polis MTB del 10 de enero de 2027",
        en: "Poster for the Polis MTB 3rd Anniversary recreational ride on January 10, 2027",
      },
    },
    contactNote: "Organizer-supplied flyer and brief received December 2026. Source: Polis MTB Facebook announcement. The $150.00 recovery fee includes hydration and food; registration is by transfer with receipt, full name, club and photo sent to the organizer's phone (997 141 1930) — payment details intentionally omitted from the listing. Venue coordinates from the organizer's Expomor pin in José María Morelos, outside the FCP map area. No start time was published.",
    sourceUrl: "https://www.facebook.com/share/1ChLS2i7Wv/",
    status: "published",
    lastUpdated: "2026-12-25",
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
