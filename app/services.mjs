// ============================================================================
// app/services.mjs — the services directory: people you can hire (drivers,
// plumbers, electricians, health...) rather than places you visit. Mirrors the
// events honesty contract with one deliberate difference: SERVICES ARE
// CONTACT-FIRST, so a phone or email is required and sourceUrl is optional —
// many service providers have no public page; the operator contact IS the
// source. A location is optional (most services come to you): when present
// it may be a linked place ({ placeId }) or free-text with coordinates.
//
// Schema (per record):
//   id          unique slug (also the image filename base).
//   title       bilingual { es, en }.
//   description bilingual { es, en } — what they do, rates, rules.
//   trade       one of TRADES below.
//   phone       international format, digits kept (wa.me links derive from it).
//   whatsapp    optional; defaults are derived from phone when absent.
//   email       optional.
//   availability  bilingual free text (schedule), optional.
//   serviceArea   bilingual free text (where they work), optional.
//   location    optional { placeId } or { name, latitude, longitude }.
//   image       optional { url, alt: { es, en } } — /img/servicios/<slug>.webp
//               (WebP, <=150 KB, <=1600 px; guarded like the other galleries).
//   tour        optional true — the services record IS a bookable experience;
//               the /tours page lists it until it graduates to a place (coordinates).
//   sourceUrl   optional public link; when present must be https.
//   status      "verified" | "unverified" — field-verified by the team only.
//   contactNote INTERNAL ONLY — operational notes; never rendered.
//   lastUpdated ISO date.
// ============================================================================

export const TRADES = [
  { id: "transporte", label: { es: "Transporte", en: "Transport" } },
  { id: "plomeria", label: { es: "Plomería", en: "Plumbing" } },
  { id: "electricista", label: { es: "Electricista", en: "Electrician" } },
  { id: "salud", label: { es: "Salud", en: "Health" } },
  { id: "veterinaria", label: { es: "Veterinaria", en: "Veterinary" } },
  { id: "herreria", label: { es: "Herrería y soldadura", en: "Metalwork & welding" } },
  { id: "mecanica", label: { es: "Mecánica", en: "Auto repair" } },
  { id: "belleza", label: { es: "Belleza", en: "Beauty" } },
  { id: "otros", label: { es: "Otros", en: "Other" } },
];

const services = [
  {
    id: "turismoquintanaroofcp-transporte",
    title: {
      es: "Turismo Quintana Roo FCP — Transporte privado",
      en: "Turismo Quintana Roo FCP — Private transport",
    },
    description: {
      es: "Transporte privado con Ananías Balam May, conductor principal con base en Felipe Carrillo Puerto. Rutas y tarifas por viaje sencillo (auto privado, se divide entre pasajeros): Cancún $3,500 MXN (~3.5 h), Playa del Carmen $2,500 (~2.5 h), Tulum $1,500 (~2 h), Felipe Carrillo Puerto $500 (~1 h). Tarifa en USD disponible. Recogidas los miércoles, sábados y domingos; +$25 USD por pasajero adicional y $10 USD por parada extra. Para recogida el mismo día: aterrizar en Cancún antes de las 3:00 pm o en Tulum antes de las 5:00 pm — el aeropuerto de Tulum es la opción recomendada (más corta y económica). El transporte no está incluido en paquetes de retiro; se cobra por reserva.",
      en: "Private transport with Ananías Balam May, lead driver based in Felipe Carrillo Puerto. Routes and one-way fares (private car, split among passengers): Cancún MX$3,500 (~3.5 h), Playa del Carmen MX$2,500 (~2.5 h), Tulum MX$1,500 (~2 h), Felipe Carrillo Puerto MX$500 (~1 h). USD fares available. Pickups on Wednesdays, Saturdays and Sundays; +US$25 per additional passenger and US$10 per extra stop. For same-day pickup: land in Cancún before 3:00 PM or Tulum before 5:00 PM — Tulum's airport is the recommended option (shorter and cheaper). Transport is not included in retreat packages; charged per booking.",
    },
    trade: "transporte",
    phone: "+52 1 983 332 5399",
    email: "turismoquintanaroofcp@gmail.com",
    availability: { es: "Recogidas: miércoles, sábados y domingos", en: "Pickups: Wednesdays, Saturdays, Sundays" },
    serviceArea: { es: "Cancún · Playa del Carmen · Tulum · Felipe Carrillo Puerto y la Zona Maya", en: "Cancún · Playa del Carmen · Tulum · Felipe Carrillo Puerto and the Zona Maya" },
    image: {
      url: "/img/servicios/turismoquintanaroofcp-transporte.webp",
      alt: { es: "Ananías Balam May junto a su taxi en el aeropuerto de Tulum", en: "Ananías Balam May with his taxi at Tulum airport" },
    },
    status: "unverified",
    contactNote: "Operator: Ananías Balam May (WhatsApp profile 'Ananias Transporte, Masajes, Hayahuasca' — the profile advertises additional services; this record covers TRANSPORT only until scope is confirmed). Lead driver for the Camino a la Sanación center ~1 h inland from FCP (see the camino-a-la-sanacion record — same operator). Fares confirmed on the operator's live pricing page; not published: vehicle type/capacity, luggage limits, insurance, or whether he holds a passenger concesión — confirm before sending a deposit. Pickup days (Wed/Sat/Sun) align with the center's Sun/Wed arrival requirement; land CUN by 3 pm or Tulum by 5 pm for same-day pickup. Worked example from the operator: Cancún round trip US$390.",
    lastUpdated: "2026-12-07",
  },
  {
    id: "camino-a-la-sanacion",
    tour: true,
    title: {
      es: "Camino a la Sanación — Experiencias de sanación ancestral",
      en: "Camino a la Sanación — Ancestral Healing Experiences",
    },
    description: {
      es: "Programa de sanación ancestral de cinco experiencias: (1) Taller de camino a la sanación — bienvenida y exposición del rescate cultural y terapéutico maya, 40 min, $250 MXN por persona; (2) Conexión espiritual y altares mayas — vela intencionada y depósito en uno de los 3 altares mayas, aportación voluntaria; (3) Ofrenda en la Cruz Parlante — llegar antes del mediodía: ofrenda de flores, copal, atole de maíz, miel, frutas, semillas o incienso, y visita guiada a la iglesia de la Cruz Parlante tras la ofrenda (aportación voluntaria, mantenimiento del centro ceremonial); (4) Comida ancestral — experiencia de la milpa: preparar los alimentos y comer en comunidad, 2 h, $380 MXN por persona; (5) Terapias de sanación ancestral — diagnóstico, limpieza y canalización personalizados (40 min, aportación voluntaria), masaje ancestral (40 min, $300 MXN) y sanación energética ancestral (2 h, aportación voluntaria).",
      en: "A five-part ancestral healing program: (1) Path to Healing workshop — welcome and exposition of rescued Maya cultural and therapeutic heritage, 40 min, MX$250 per person; (2) Spiritual connection and Maya altars — an intentional candle and offering at one of the 3 Maya altars, voluntary contribution; (3) Offering at the Talking Cross — arrive before noon: an offering of flowers, copal, corn atole, honey, fruit, seeds or incense, plus a guided visit to the Talking Cross church after the offering (voluntary contribution, supports the ceremonial center); (4) Ancestral meal — the milpa experience: preparing food and eating as a community, 2 h, MX$380 per person; (5) Ancestral healing therapies — personalized diagnosis, cleansing and channeling (40 min, voluntary), ancestral massage (40 min, MX$300) and ancestral energetic healing (2 h, voluntary).",
    },
    trade: "salud",
    phone: "+52 1 983 332 5399",
    email: "turismoquintanaroofcp@gmail.com",
    serviceArea: { es: "Centro ceremonial a ~1 h de Felipe Carrillo Puerto (ubicación exacta al reservar)", en: "Ceremonial center ~1 h from Felipe Carrillo Puerto (exact location when booking)" },
    image: {
      url: "/img/servicios/camino-a-la-sanacion.webp",
      alt: { es: "Taller Camino a la Sanación en sesión con Ananías Balam May", en: "Camino a la Sanación workshop in session with Ananías Balam May" },
    },
    status: "unverified",
    contactNote: "Operated by Ananías Balam May — same operator as turismoquintanaroofcp-transporte; this IS the center he drives for. tour: true — listed on /tours, hidden from /servicios until it graduates to a place (coordinates pending). Menu/poster and session photo provided by the operator (Dec 2026). His WhatsApp profile also advertises 'Hayahuasca', which is NOT part of the provided materials — do not list it until he confirms and materials exist. The Talking Cross offering requires arriving before noon; the mass visit follows the offering.",
    lastUpdated: "2026-12-08",
  },
];

export default services;
