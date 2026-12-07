{
  id: "plomero-juan-perez",
  title: { es: "…", en: "…" },           // or name
  description: { es: "…", en: "…" },
  trade: "plomeria",                      // taxonomy: transporte, plomeria,
                                          // electricista, salud, veterinaria,
                                          // herreria, mecanica, belleza, …
  phone / whatsapp / email: "…",          // the point of a services dir
  serviceArea: { es: "A domicilio en el centro", en: "…" },  // where they work
  hours: { es: "…", en: "…" },            // optional
  location: { placeId? } | { name, lat, lon } | absent,   // OPTIONAL, as you said
  sourceUrl, status, lastUpdated,         // same honesty contract as events
}