import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, sep } from "node:path";
import test from "node:test";
import events from "../app/events.mjs";
import { UI_TEXT } from "../app/i18n.mjs";
import {
  entryKind,
  eventChipDate,
  eventEndMs,
  eventImage,
  eventJsonLd,
  eventMarkerPosition,
  eventStartMs,
  eventVenueView,
  formatEventRange,
  isUpcomingEvent,
  parseCancunDateTime,
  premiumPromotions,
  promotedEvents,
  upcomingEvents,
} from "../app/event-utils.mjs";
import { CATEGORIES } from "../app/place-index.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const readApp = (root, relative) => readFileSync(join(root, relative), "utf8");
const places = JSON.parse(read("../public/data/places-index.json"));
const placesById = new Map(places.map((place) => [place.id, place]));

function collectSources(dir, root, acc = []) {
  for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
    const relative = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      collectSources(relative, root, acc);
    } else if (/\.(js|mjs)$/.test(entry.name)) {
      acc.push(relative);
    }
  }
  return acc;
}

test("events data validates: required bilingual fields, venue references, categories", () => {
  const categoryIds = new Set(CATEGORIES.map(({ id }) => id));
  const seen = new Set();
  for (const event of events) {
    assert.match(event.id, /^[a-z0-9][a-z0-9-]*$/, `${event.id}: id must be a safe slug`);
    assert.ok(!seen.has(event.id), `${event.id}: duplicate id`);
    seen.add(event.id);

    assert.ok(
      ["event", "offer"].includes(event.kind ?? "event"),
      `${event.id}: kind must be "event" or "offer" (absent kind validates as "event")`,
    );

    for (const language of ["es", "en"]) {
      assert.ok(
        typeof event.title?.[language] === "string" && event.title[language].trim() !== "",
        `${event.id}: title.${language} required`,
      );
      assert.ok(
        typeof event.description?.[language] === "string" && event.description[language].trim() !== "",
        `${event.id}: description.${language} required`,
      );
    }

    assert.ok(eventStartMs(event) !== null, `${event.id}: startAt must parse`);
    if (event.endAt) {
      assert.ok(parseCancunDateTime(event.endAt) !== null, `${event.id}: endAt must parse`);
      assert.ok(eventEndMs(event) >= eventStartMs(event), `${event.id}: effective end must not precede startAt`);
    }

    assert.ok(event.venue && typeof event.venue === "object", `${event.id}: venue required`);
    if (event.venue.placeId) {
      assert.ok(placesById.has(event.venue.placeId), `${event.id}: venue.placeId must exist in the directory`);
      assert.ok(event.venue.latitude === undefined, `${event.id}: coordinates belong on free-text venues`);
    } else {
      for (const language of ["es", "en"]) {
        assert.ok(
          typeof event.venue.name?.[language] === "string" && event.venue.name[language].trim() !== "",
          `${event.id}: free-text venue needs name.${language}`,
        );
      }
      if (event.venue.latitude !== undefined || event.venue.longitude !== undefined) {
        assert.ok(
          Number.isFinite(event.venue.latitude) && Number.isFinite(event.venue.longitude),
          `${event.id}: venue coordinates must be finite numbers`,
        );
      }
    }

    assert.ok(categoryIds.has(event.category) && event.category !== "all", `${event.id}: category must be a directory category`);
    if (event.cost) {
      assert.ok(typeof event.cost.es === "string" && event.cost.es.trim() !== "", `${event.id}: cost.es`);
    }
  }
});

test("optional event flyer images: same-origin /img/eventos/ urls, bilingual non-empty alt", () => {
  // The flyer field is optional; when present it must be a same-origin WebP
  // under /img/eventos/ (no external hotlinks — offline + performance) with
  // real alt text in both languages.
  for (const event of events) {
    if (!event.image) continue;
    assert.match(
      event.image.url,
      /^\/img\/eventos\/[a-z0-9][a-z0-9-]*\.webp$/,
      `${event.id}: image.url must be a same-origin /img/eventos/<slug>.webp path`,
    );
    for (const language of ["es", "en"]) {
      assert.ok(
        typeof event.image.alt?.[language] === "string" && event.image.alt[language].trim() !== "",
        `${event.id}: image.alt.${language} required`,
      );
    }
  }
});

test("kind separates events from offers; missing kind validates as event", () => {
  assert.equal(entryKind({ id: "x" }), "event", "absent kind defaults to event");
  assert.equal(entryKind({ id: "x", kind: "offer" }), "offer");
  assert.equal(entryKind({ id: "x", kind: "event" }), "event");

  const byId = new Map(events.map((event) => [event.id, event]));
  for (const id of ["promo-balam-nah", "selva-morena"]) {
    assert.equal(byId.get(id).kind, "offer", `${id} is an offer, not an event`);
  }
  const someEvent = events.find((e) => entryKind(e) === "event");
  assert.ok(someEvent, "the data holds at least one event");
  assert.equal(someEvent.promoted, undefined, "a normal event is un-promoted");
  assert.equal(entryKind(someEvent), "event", "normal records stay plain EVENTS (default kind)");
});

test("committed EVENTS are all still upcoming (offers have campaign windows and are exempt)", () => {
  const eventRecords = events.filter((event) => entryKind(event) === "event");
  assert.ok(
    upcomingEvents(eventRecords, Date.now()).length === eventRecords.length,
    "an event in app/events.mjs has already ended; remove or extend it",
  );
  // Offers only need a parseable startAt (their campaign window start);
  // their window may already have ended without tripping the event hygiene.
  for (const offer of events.filter((event) => entryKind(event) === "offer")) {
    assert.ok(eventStartMs(offer) !== null, `${offer.id}: offers still need startAt to parse`);
  }
});

test("upcoming/past is decided at runtime on America/Cancun time (UTC-5, no DST)", () => {
  // Offset-less endAt is read as Cancun wall time: 2026-10-11T23:59:59 in Cancun
  // equals 2026-10-12T04:59:59Z. If it were read as UTC it would end hours earlier.
  const event = { id: "x", startAt: "2026-10-10T20:00:00", endAt: "2026-10-11T23:59:59" };
  assert.ok(isUpcomingEvent(event, Date.parse("2026-10-12T04:59:58Z")), "still open a second before close");
  assert.ok(!isUpcomingEvent(event, Date.parse("2026-10-12T05:00:00Z")), "closed once Cancun passes midnight");

  // A legacy whole-day end date means the END of that day in Cancun.
  const legacy = { id: "y", startAt: "2026-10-01T00:00:00-05:00", dateEnd: "2026-10-11" };
  assert.ok(isUpcomingEvent(legacy, Date.parse("2026-10-12T04:59:59Z")));
  assert.ok(!isUpcomingEvent(legacy, Date.parse("2026-10-12T05:00:00Z")));

  // Past events never appear, and sorting follows startAt regardless of input order.
  const sorted = upcomingEvents(
    [
      { id: "later", startAt: "2026-11-01T10:00:00-05:00" },
      { id: "past", startAt: "2025-01-01T09:00:00-05:00", endAt: "2025-01-01T12:00:00-05:00" },
      { id: "sooner", startAt: "2026-10-20T10:00:00-05:00" },
    ],
    Date.parse("2026-10-11T12:00:00Z"),
  );
  assert.deepEqual(sorted.map((event) => event.id), ["sooner", "later"]);
});

test("a date-only endAt runs through the end of that day in Cancun", () => {
  // Same-day shape (the Desfile / Nov-1 night incidents): a date-only endAt used
  // to parse as 00:00, expiring the event at the start of its own day.
  const sameDay = { id: "desfile", startAt: "2026-10-31T21:00:00", endAt: "2026-10-31" };
  assert.ok(isUpcomingEvent(sameDay, Date.parse("2026-11-01T04:59:59Z")), "open a second before the day ends");
  assert.ok(!isUpcomingEvent(sameDay, Date.parse("2026-11-01T05:00:00Z")), "closed once Cancun passes midnight");

  // Multi-day span, mirroring the legacy dateEnd handling exactly.
  const span = { id: "congreso", startAt: "2026-12-18", endAt: "2026-12-19" };
  assert.ok(isUpcomingEvent(span, Date.parse("2026-12-20T04:59:59Z")));
  assert.ok(!isUpcomingEvent(span, Date.parse("2026-12-20T05:00:00Z")));

  // An explicit datetime endAt keeps its exact instant — no end-of-day shift.
  const timed = { id: "timed", startAt: "2026-10-31T20:00:00", endAt: "2026-10-31T22:00:00" };
  assert.ok(!isUpcomingEvent(timed, Date.parse("2026-11-01T04:00:00Z")), "ended at 22:00 Cancun, hours before midnight");
});

test("venue resolution: linked places win; free-text venues only get markers with coordinates", () => {
  const linked = events.find((event) => event.venue?.placeId);
  assert.ok(linked, "fixture: expected a linked-venue event");
  const place = placesById.get(linked.venue.placeId);
  assert.deepEqual(eventMarkerPosition(linked, placesById), [place.latitude, place.longitude]);

  const view = eventVenueView(linked, "es", placesById);
  assert.equal(view.placeId, place.id);
  assert.equal(view.href, `/?lugar=${encodeURIComponent(place.id)}`);

  const freeText = { id: "z", venue: { name: { es: "Un parque", en: "A park" } } };
  assert.equal(eventMarkerPosition(freeText, placesById), null, "no coordinates → no marker");
  assert.equal(eventVenueView(freeText, "en", placesById).href, null);
  assert.equal(eventVenueView(freeText, "en", placesById).name, "A park");

  const withCoords = { id: "w", venue: { name: { es: "Un parque", en: "A park" }, latitude: 19.5, longitude: -88.05 } };
  assert.deepEqual(eventMarkerPosition(withCoords, placesById), [19.5, -88.05]);
});

test("schema.org/Event JSON-LD: name, startDate, endDate, location, description; internal notes never leak", () => {
  // JSON-LD is emitted for kind === "event" only — fixture must be an event.
  const linked = {
    id: "fixture-linked",
    title: { es: "Feria de prueba", en: "Fixture fair" },
    description: { es: "Evento de prueba con sede enlazada.", en: "Fixture event with a linked venue." },
    startAt: "2026-11-01T10:00:00-05:00",
    endAt: "2026-11-01T14:00:00-05:00",
    venue: { placeId: "mercado-felipe-carrillo-puerto" },
  };
  const data = eventJsonLd(linked, placesById);
  assert.equal(data["@type"], "Event");
  assert.equal(data.name, linked.title.es);
  assert.equal(data.startDate, linked.startAt);
  assert.equal(data.endDate, linked.endAt);
  assert.equal(data.location["@type"], "Place");
  assert.equal(data.location.name, placesById.get(linked.venue.placeId).name.es);
  assert.ok(typeof data.description === "string" && data.description.length > 0);

  const serialized = JSON.stringify(data);
  assert.ok(!serialized.includes("contactNote"), "internal field must not reach JSON-LD");
  for (const event of events) {
    if (event.contactNote) {
      assert.ok(!serialized.includes(event.contactNote), "contactNote must never be rendered");
    }
  }

  const openEnded = eventJsonLd({ id: "open", title: { es: "X" }, startAt: "2026-11-01T10:00:00-05:00", venue: { name: { es: "Y", en: "Y" } } }, placesById);
  assert.ok(!("endDate" in openEnded), "endDate omitted when the event has no endAt");
});

test("eventImage: localized alt with title fallback; null without an image", () => {
  const flyer = {
    id: "fixture-flyer",
    title: { es: "Feria de prueba", en: "Fixture fair" },
    image: {
      url: "/img/eventos/feria-de-prueba.webp",
      alt: { es: "Cartel de la feria", en: "Fair poster" },
    },
  };
  assert.deepEqual(eventImage(flyer, "es"), { url: "/img/eventos/feria-de-prueba.webp", alt: "Cartel de la feria" });
  assert.deepEqual(eventImage(flyer, "en"), { url: "/img/eventos/feria-de-prueba.webp", alt: "Fair poster" });

  // Alt falls back to the localized title when the record omits it, so the
  // <img> always carries a usable text alternative.
  const titleFallback = { id: "x", title: { es: "Feria", en: "Fair" }, image: { url: "/img/eventos/x.webp" } };
  assert.equal(eventImage(titleFallback, "es").alt, "Feria");
  assert.equal(eventImage(titleFallback, "en").alt, "Fair");

  // No image → null, so callers render exactly as before the feature existed.
  assert.equal(eventImage({ id: "no-image", title: { es: "X" } }, "es"), null);
  assert.equal(eventImage({ id: "blank-url", image: { url: "   " } }, "es"), null);
  assert.equal(eventImage({}, "en"), null);
});

test("event JSON-LD carries an absolute image URL only for image-carrying events", () => {
  const withImage = {
    id: "fixture-image",
    title: { es: "Feria de prueba", en: "Fixture fair" },
    startAt: "2026-11-01T10:00:00-05:00",
    venue: { placeId: "mercado-felipe-carrillo-puerto" },
    image: { url: "/img/eventos/feria-de-prueba.webp", alt: { es: "Cartel", en: "Poster" } },
  };
  assert.deepEqual(eventJsonLd(withImage, placesById).image, ["https://fcpqroo.mx/img/eventos/feria-de-prueba.webp"]);
  assert.deepEqual(
    eventJsonLd(withImage, placesById, "https://example.org").image,
    ["https://example.org/img/eventos/feria-de-prueba.webp"],
    "custom origin honored",
  );

  const bare = { id: "open", title: { es: "X" }, startAt: "2026-11-01T10:00:00-05:00", venue: { name: { es: "Y", en: "Y" } } };
  assert.ok(!("image" in eventJsonLd(bare, placesById)), "no image key when the event has no flyer");
});

test("event date ranges are formatted bilingually in Cancun wall time", () => {
  const sameDay = { id: "d", startAt: "2026-10-15T18:00:00-05:00", endAt: "2026-10-15T22:00:00-05:00" };
  const es = formatEventRange(sameDay, "es");
  const en = formatEventRange(sameDay, "en");
  assert.match(es, /oct/);
  assert.match(en, /Oct/);
  assert.ok(es.includes("–") && en.includes("–"), "same-day range shows a time span");

  const span = { id: "m", startAt: "2026-10-15T18:00:00-05:00", endAt: "2026-12-31T18:00:00-05:00" };
  assert.ok(formatEventRange(span, "es").includes("–"), "multi-day range shows both dates");

  const startOnly = { id: "s", startAt: "2026-10-15T18:00:00-05:00" };
  assert.ok(!formatEventRange(startOnly, "en").includes("–"), "no endAt → single date and time");
});

test("date-only endAt formats without a fabricated end time", () => {
  // Same-day whole-day end: shows the start date and time only, never "–00:00".
  const sameDay = { id: "d", startAt: "2026-10-31T21:00:00", endAt: "2026-10-31" };
  assert.ok(!formatEventRange(sameDay, "es").includes("–"), "no range marker on a same-day whole-day end");
  assert.match(formatEventRange(sameDay, "es"), /oct/);

  // Multi-day whole-day end: shows the date span, like an explicit datetime span.
  const span = { id: "m", startAt: "2026-11-19", endAt: "2026-11-22" };
  const es = formatEventRange(span, "es");
  assert.ok(es.includes("–"), "multi-day whole-day end shows both dates");
  assert.match(es, /nov/);
});

test("/eventos filters at runtime, includes PROMOTED events and never offers, with JSON-LD for events only", () => {
  const page = read("../app/eventos/page.js");
  assert.match(page, /useEffect\(\(\) => setNow\(new Date\(\)\), \[\]\)/);
  assert.match(page, /upcomingEvents\(events, now\.getTime\(\)\)/, "runtime filtering, not build time");
  assert.match(page, /!now \? \(/, "nothing renders until the browser clock is known");
  assert.match(page, /entryKind\(ev\) === "event"/, "listing is events only — offers never appear");
  assert.doesNotMatch(page, /!ev\.promoted/, "promoted EVENTS belong in the listing");
  assert.match(page, /<details>/, "expandable entries");
  assert.match(page, /application\/ld\+json/);
  assert.match(page, /eventJsonLd\(event, placesById\)/, "JSON-LD rides on the event-filtered entry");
  assert.match(page, /<span className="l10n-es">\s*Próximamente —/, "empty state renders the active language (ES)");
  assert.match(page, /<span className="l10n-en">\s*Coming soon — /, "empty state EN variant");
  assert.match(page, /<span className="l10n-es">Cargando eventos…<\/span>/);
  assert.match(page, /<span className="l10n-en">Loading events…<\/span>/);
  assert.ok(!page.includes("contactNote"), "internal note must never render");
});

test("/eventos renders the optional flyer behind the CSS language gate, with a CLS-safe box", () => {
  const page = read("../app/eventos/page.js");
  assert.match(page, /eventImage\(event, "es"\)/, "the localized image drives the render");
  assert.match(page, /imageAltDiffers/, "identical alts render once, ungated (L10n rule)");
  // Bilingual alt: the gated spans wrap the <img>; a fixed aspect-ratio box
  // reserves space before decode (CLS). The shared default is 3:2, while an
  // exact portrait ratio can preserve the whole flyer without stretching it.
  assert.match(page, /<span className="l10n-es">\s*<img/s);
  assert.match(page, /<span className="l10n-en">\s*<img/s);
  assert.doesNotMatch(
    page,
    /className="l10n-(?:es|en)"[^>]*style=/,
    "no inline display on the gated spans — inline style would override the CSS language gate",
  );
  assert.match(page, /DEFAULT_FLYER_ASPECT_RATIO = "3 \/ 2"/, "the default CLS-safe box remains 3:2");
  assert.match(page, /event\.image\?\.aspectRatio \?\? DEFAULT_FLYER_ASPECT_RATIO/, "an exact source ratio can protect portrait flyers");
  assert.match(page, /objectFit:\s*"cover"/, "flyers fit their box, never stretch");
  assert.match(page, /loading="lazy"/);
  assert.match(page, /decoding="async"/);
});

test("/eventos share links: the URL hash opens the event; a copy-link button sits in the details body (user directive)", () => {
  const page = read("../app/eventos/page.js");
  // Hash-open: a fragment alone only scrolls — the page must open the
  // target <details> once the runtime filter has rendered the list.
  assert.match(page, /window\.location\.hash/, "reads the shared hash");
  assert.match(page, /querySelector\("details"\)/, "finds the target <details>");
  assert.match(page, /details\.open = true/, "opens it, not just scrolls");
  assert.match(page, /scrollIntoView/, "brings the shared event into view");
  assert.match(page, /\}, \[now\]\);/, "waits for the runtime-rendered list");
  assert.match(page, /scrollMarginTop/, "anchor lands clear of the sticky header");
  // Copy affordance: canonical /eventos#<id> URL, bilingual gated labels,
  // transient copied feedback, clipboard API with a legacy fallback.
  assert.match(page, /navigator\.clipboard\.writeText/, "copies the share URL");
  assert.match(page, /\/eventos#\$\{id\}/, "canonical share URL shape");
  assert.match(page, /className="l10n-es">copiar enlace</, "ES label");
  assert.match(page, /className="l10n-en">copy link</, "EN label");
  assert.match(page, /enlace copiado/, "ES copied feedback");
  assert.match(page, /link copied/, "EN copied feedback");
  // The share control never sits in the summary — a click there would
  // toggle the details shut.
  const summaries = page.match(/<summary[\s\S]*?<\/summary>/g) ?? [];
  assert.ok(summaries.length > 0, "summary template present");
  for (const s of summaries) assert.ok(!s.includes("copyEventLink"), "no share control inside <summary>");
});

test("the map events layer reuses the layer-group pattern without touching the scroll-trap markup", () => {
  const map = read("../app/highway-map.js");
  assert.match(map, /const eventLayer = useRef\(null\);/);
  assert.match(map, /upcomingEvents\(events, Date\.now\(\)\)/, "markers are filtered at runtime");
  assert.match(map, /entryKind\(event\) === "event"/, "offers never get an event marker");
  assert.match(map, /eventMarkerPosition\(event, placesById\)/);
  assert.match(map, /const \[showEvents, setShowEvents\] = useState\(true\)/, "events layer on by default");
  assert.match(map, /aria-pressed=\{showEvents\}/, "the events control toggles the layer (restored)");
  assert.match(map, /className="category-filters__events"/);

  // The category filter still owns its own group untouched…
  assert.match(map, /current\.group\.clearLayers\(\);/);
  // …and the mobile scroll-trap structure is byte-identical in shape.
  const initialMarkup = map.slice(map.indexOf('      <div className="map-container map-workspace">'));
  assert.match(initialMarkup, /<div className="map-workspace__map">\s*<div className="map-wrapper">\s*<div ref=\{container\} className="map"/);
  assert.match(initialMarkup, /map-mobile-overlay/);
});


test("the list-cluster filter row is not sticky (user directive v5)", () => {
  const css = read("../app/style.css");
  assert.match(css, /\.category-filters--list\s*\{[^}]*position:\s*static/, "only the above-map row sticks");
});

test("category chips wrap instead of scrolling, at compact size (user directive)", () => {
  const css = read("../app/style.css");
  const nav = css.match(/\.category-filters\s*\{[^}]*\}/s)?.[0] ?? "";
  assert.match(nav, /flex-wrap:\s*wrap/, "chips wrap to new lines — every category visible without scrolling");
  assert.doesNotMatch(nav, /overflow-x/, "no horizontal scroll on the chip row");
  const btn = css.match(/\.category-filters button\s*\{[^}]*\}/s)?.[0] ?? "";
  assert.match(btn, /padding:\s*0\.3rem 0\.7rem/, "compact chip padding");
  assert.match(btn, /font-size:\s*0\.85rem/, "smaller chip text for mobile screens");
});

test("events UI strings exist in both languages", () => {
  for (const key of [
    "eventsLayer",
    "eventPopupWhen",
    "eventPopupVenue",
    "eventPopupPlace",
    "promotedBadge",
    "promoPrevious",
    "promoNext",
    "promoSlide",
    "upcomingHeading",
    "upcomingAllEvents",
    "upcomingPrevious",
    "upcomingNext",
  ]) {
    assert.ok(typeof UI_TEXT.es[key] === "string" && UI_TEXT.es[key].length > 0, `es.${key}`);
    assert.ok(typeof UI_TEXT.en[key] === "string" && UI_TEXT.en[key].length > 0, `en.${key}`);
  }
  // The strip heading is one inline-bilingual string in both languages
  // (es primary, en secondary) — it promises no specific day.
  assert.equal(UI_TEXT.es.upcomingHeading, "Eventos / Events");
  assert.equal(UI_TEXT.en.upcomingHeading, "Eventos / Events");
});

test("/sugerir-evento is unlisted: noindex, no public links, no sitemap entry", () => {
  const page = read("../app/sugerir-evento/page.js");
  assert.match(page, /robots:\s*\{[^}]*index:\s*false[^}]*follow:\s*false/s, "robots metadata must noindex");

  const root = new URL("../app/", import.meta.url).pathname;
  for (const relative of collectSources(".", root)) {
    if (relative.startsWith(`sugerir-evento${sep}`)) continue;
    assert.ok(!readApp(root, relative).includes("/sugerir-evento"), `${relative} must not link /sugerir-evento`);
  }
  assert.ok(!read("../app/sitemap.js").includes("sugerir"), "sitemap must not list the page");
});

test("the submission form posts to the relay or falls back to mailto gracefully", () => {
  const form = read("../app/sugerir-evento/suggest-event-form.js");
  assert.match(form, /process\.env\.NEXT_PUBLIC_EVENT_FORM_ENDPOINT/);
  assert.match(form, /method:\s*"POST"/);
  assert.match(form, /mailto:/);
  assert.match(form, /no está configurado por el momento/, "graceful fallback when the endpoint is unset");
  assert.match(form, /solo después de la revis/i, "thank-you states the review gate");
  for (const name of ["name", "start", "venue", "category", "contact"]) {
    assert.ok(form.includes(`"${name}"`) || form.includes(`name="${name}"`), `form field ${name}`);
  }
});

test("promotion tiers: MAX_PROMOTED caps every promoted record; the banner rotates exactly those three premium promos", () => {
  const promoted = promotedEvents(events);
  const premium = premiumPromotions(events);

  assert.deepEqual(
    promoted.map((event) => event.id).sort(),
    ["promo-balam-nah", "selva-morena"],
    "promoted tier: every promoted record, capped by MAX_PROMOTED",
  );
  assert.equal(promoted.length, 2, "exactly MAX_PROMOTED records are promoted");
  assert.deepEqual(
    premium.map((event) => event.id).sort(),
    ["promo-balam-nah", "selva-morena"],
    "banner rotation covers all three premium promotions",
  );
  assert.ok(
    premium.length === promoted.length,
    "the promoted tier is entirely premium — the old base tier no longer exists",
  );

  const byId = new Map(events.map((event) => [event.id, event]));
  const anyPlainEvent = events.find((event) => entryKind(event) === "event" && !event.promoted);
  assert.ok(anyPlainEvent, "at least one normal, un-promoted event exists");
  for (const event of premium) {
    assert.equal(event.promoted, true);
    assert.equal(event.promotion?.mediaType, "image");
    assert.ok(typeof event.promotion.mediaUrl === "string", "the banner slices need a media image");
  }
});

test("the FeaturedPartners banner renders only premium entries", () => {
  const source = read("../app/featured-partners.js");
  assert.match(source, /premiumPromotions\(events\)/, "banner filters to the premium tier");
  assert.doesNotMatch(source, /events\.filter\(\(e\) => e\.promoted\)/, "only the premium filter may feed the banner");
});

test("the partners-row card grid below the banner is gone; zero premium promotions render nothing", () => {
  const source = read("../app/featured-partners.js");
  assert.doesNotMatch(source, /partners-row/, "no card grid markup");
  assert.doesNotMatch(source, /partner-card/, "no card grid markup");
  assert.match(
    source,
    /if \(partners\.length === 0\) return null;/,
    "an empty promoted tier renders nothing — no empty grid",
  );
  const css = read("../app/featured-partners.css");
  assert.doesNotMatch(css, /partners-row|partner-card/, "card grid styles removed");
});

test("the premium banner is a rotating ad space: N promos cycle, one renders static, reduced-motion disables auto-rotation only", () => {
  const source = read("../app/featured-partners.js");
  assert.match(source, /HOLD_MS = 6000/, "auto-advance about every 6 seconds");
  assert.match(source, /setInterval/);
  assert.match(source, /partners\.length >= 2/, "one promo → static frame, no rotation UI");
  assert.match(source, /rotating && \(/, "controls only when rotation exists");
  assert.match(source, /onMouseEnter=\{\(\) => setPaused\(true\)\}/, "pause on hover");
  assert.match(source, /onFocus=\{\(\) => setPaused\(true\)\}/, "pause on focus");
  assert.match(source, /prefers-reduced-motion: reduce/);
  assert.match(source, /reduceMotion\.current\)/, "auto-rotation disabled under reduced motion; manual controls stay");
  assert.match(source, /onKeyDown=/, "keyboard accessible");
  assert.match(source, /ArrowLeft/);
  assert.match(source, /ArrowRight/);
  assert.match(source, /aria-label=\{text\.promoPrevious\}/);
  assert.match(source, /aria-label=\{text\.promoNext\}/);
  assert.match(source, /aria-label=\{`\$\{text\.promoSlide\} \$\{i \+ 1\}`\}/);
  assert.match(source, /aria-current=/, "dots expose the active promotion");
  const css = read("../app/featured-partners.css");
  assert.match(css, /\.attract__controls/);
  assert.match(css, /\.attract__dot/);
  assert.match(css, /prefers-reduced-motion/, "slice transition falls back to an instant swap");
});

test("/promo/<id> landings stay kind-agnostic: every promoted record gets one, offers included", () => {
  const source = read("../app/promo/[id]/page.js");
  assert.match(
    source,
    /promotedEvents\(events\)\.map\(\(e\) => \(\{ id: e\.id \}\)\)/,
    "generateStaticParams covers promoted offers and promoted events alike",
  );
});

test("the card-based promoted strip is fully gone from the homepage", () => {
  assert.ok(!existsSync(new URL("../app/promoted-events.js", import.meta.url)), "component deleted");
  const page = read("../app/page.js");
  assert.doesNotMatch(page, /PromotedEvents/, "no import, no mount");
  const css = read("../app/style.css");
  assert.doesNotMatch(css, /promoted-strip|promoted-card/, "strip styles removed");
});

test("useSiteLanguage lives in one shared module and both the banner and the community strip follow <html lang>", () => {
  const hook = read("../app/site-language.js");
  assert.match(hook, /export function useSiteLanguage\(\)/);
  assert.match(hook, /MutationObserver/, "follows the <html lang> attribute the map hero publishes");

  const banner = read("../app/featured-partners.js");
  assert.match(banner, /import \{ useSiteLanguage \} from "\.\/site-language";/);
  assert.doesNotMatch(banner, /function useSiteLanguage/, "no second copy of the hook");

  const upcoming = read("../app/upcoming-events.js");
  assert.match(upcoming, /import \{ useSiteLanguage \} from "\.\/site-language";/);
});

test("the community strip lists ALL upcoming EVENTS at runtime as date-first rows linking uniformly to /eventos#<id>", () => {
  const source = read("../app/upcoming-events.js");
  assert.match(
    source,
    /const upcoming = now\s*\?\s*upcomingEvents\(events, now\.getTime\(\)\)\.filter\(\(event\) => entryKind\(event\) === "event"\)\s*: \[\]/,
    "runtime filtering in Cancun time, events only — promotion status and kind both orthogonal",
  );
  assert.match(source, /if \(upcoming\.length === 0\) return null;/, "no empty section");
  // Date-first agenda rows: chip + full title — still no venues or costs.
  assert.doesNotMatch(source, /event\.venue/, "no venues");
  assert.doesNotMatch(source, /event\.cost/, "no costs");
  // Uniform /eventos#<id> hrefs — the tiered promoted → /promo/<id> logic is gone.
  assert.match(source, /href=\{`\/eventos#\$\{event\.id\}`\}/, "every row jumps to its /eventos entry");
  assert.doesNotMatch(source, /\/promo\/\$\{event\.id\}/, "promoted events use the same /eventos anchor");
  // Category color now paints the DATE CHIP (it absorbed the old 4px bar).
  assert.match(source, /import \{ categoryColor \} from "\.\/category-colors\.mjs";/);
  assert.match(source, /className="upcoming-row__date"/, "date chip renders on the row");
  assert.match(source, /className="upcoming-row__day"/, "day number renders");
  assert.match(source, /className="upcoming-row__month"/, "month renders");
  assert.match(source, /eventChipDate\(event, language\)/, "chip date comes from the shared Cancun-time formatter");
  assert.match(source, /style=\{\{ background: categoryColor\(event\.category\) \}\}/, "chip background is the category color");
  assert.doesNotMatch(source, /upcoming-row__bar/, "the 4px bar is gone — the chip absorbed it");
  assert.match(source, /className="upcoming-row__title"/, "row title still renders");
  // Promoted entries keep the (minimal) sponsored marker.
  assert.match(source, /text\.promotedBadge/, "paid entries stay labeled");
  const css = read("../app/style.css");
  assert.match(css, /\.upcoming-row/, "compact row styles exist");
  // Row height sits inside the roomier 64–72px date-first band, pinned to
  // the three-line title geometry. An exact border-box height (never
  // min-height) so content can't inflate the row.
  const rowRule = css.match(/\.upcoming-row\s*\{([^}]*)\}/s)?.[1];
  assert.ok(rowRule, "row rule exists");
  const rowHeight = Number(rowRule.match(/height:\s*(\d+(?:\.\d+)?)px/)?.[1]);
  assert.ok(rowHeight >= 64 && rowHeight <= 72, `row height ${rowHeight}px inside the 64–72px band`);
  assert.match(rowRule, /box-sizing:\s*border-box;/, "height includes the 1px border");
  assert.doesNotMatch(rowRule, /min-height/, "exact height, not min-height");
  // Titles wrap to THREE lines max and are never ellipsized: -webkit-line-
  // clamp is banned here — Chromium appends an ellipsis on its own — so the
  // clamp is a plain max-height of three line-heights (a clip after the
  // third line, not an ellipsis before it).
  const titleRule = css.match(/\.upcoming-row__title\s*\{([^}]*)\}/s)?.[1];
  assert.ok(titleRule, "title rule exists");
  assert.doesNotMatch(titleRule, /text-overflow:\s*ellipsis/, "no ellipsis on titles");
  assert.doesNotMatch(titleRule, /white-space:\s*nowrap/, "titles wrap");
  assert.doesNotMatch(titleRule, /\bline-clamp\s*:/, "no line-clamp declaration — Chromium would render its own ellipsis");
  const titleLineHeight = Number(titleRule.match(/line-height:\s*([\d.]+)/)?.[1]);
  const titleMaxHeight = Number(titleRule.match(/max-height:\s*([\d.]+)em/)?.[1]);
  assert.ok(
    Math.abs(titleMaxHeight - 3 * titleLineHeight) < 0.01,
    "max-height clamps the title to exactly three lines",
  );
  const titleFontSize = Number(titleRule.match(/font-size:\s*([\d.]+)rem/)?.[1]);
  assert.ok(titleFontSize >= 1 && titleFontSize <= 1.15, `title is the larger ~1.05rem size (${titleFontSize}rem)`);
  // The chip stacks day over month on the category color.
  const chipRule = css.match(/\.upcoming-row__date\s*\{([^}]*)\}/s)?.[1];
  assert.match(chipRule, /flex-direction:\s*column/, "chip is a day-over-month column");
  assert.match(chipRule, /color:\s*#fff/, "chip text is white on the category color");
  const dayRule = css.match(/\.upcoming-row__day\s*\{([^}]*)\}/s)?.[1];
  const monthRule = css.match(/\.upcoming-row__month\s*\{([^}]*)\}/s)?.[1];
  assert.ok(
    Number(dayRule.match(/font-size:\s*([\d.]+)rem/)?.[1]) > Number(monthRule.match(/font-size:\s*([\d.]+)rem/)?.[1]),
    "day is prominent, month is small",
  );
  assert.ok(
    Number(dayRule.match(/font-size:\s*([\d.]+)rem/)?.[1]) >= 1.1,
    "chip day scaled up with the roomier row",
  );
  assert.match(css, /\.upcoming-row:hover\s*\{[^}]*border-color/s, "hover border stays");
  // Vertical list (user directive): rows stack full width in a capped
  // column — no fixed-width cards, no horizontal overflow.
  assert.doesNotMatch(css, /\.upcoming-strip__scroller > li/, "no fixed-width card columns");
  assert.match(
    css,
    /\.upcoming-strip__scroller\s*\{[^}]*flex-direction:\s*column/s,
    "rows stack in a vertical column",
  );
  assert.doesNotMatch(css, /upcoming-strip__hint|upcoming-strip__header-actions/, "hint styles removed");
  assert.match(
    css,
    /\.upcoming-strip__header\s*\{[^}]*justify-content:\s*space-between/s,
    "one flex row: heading left, link right",
  );
  // One prominent button replaces the heading + text link (user directive).
  const all = css.match(/\.upcoming-strip__all\s*\{([^}]*)\}/s)?.[1] ?? "";
  assert.match(all, /border:\s*2px solid/, "heavy border");
  assert.match(all, /background:\s*#fef3c7/, "amber fill");
  assert.match(all, /font-weight:\s*700/, "bold type");
  assert.match(css, /\.upcoming-strip__heading\s*\{[^}]*clip:/s, "heading kept for screen readers");
  const stripSource = read("../app/upcoming-events.js");
  assert.match(stripSource, /className="l10n-es">Todos los eventos/, "ES button label");
  assert.match(stripSource, /className="l10n-en">All events/, "EN button label");
});

test("eventChipDate: day + month in Cancun wall time, bilingual, year omitted, null on garbage", () => {
  // Fixed instant: 2026-11-02T12:00 in Cancun.
  const stamped = { startAt: "2026-11-02T12:00:00-05:00" };
  assert.deepEqual(eventChipDate(stamped, "es"), { day: "2", month: "nov" });
  assert.deepEqual(eventChipDate(stamped, "en"), { day: "2", month: "Nov" });
  // Offset-less datetime = Cancun wall time, even where UTC already flipped
  // the calendar day (23:30 Cancun = 04:30 UTC the NEXT day).
  assert.deepEqual(eventChipDate({ startAt: "2026-11-02T23:30:00" }, "es"), { day: "2", month: "nov" });
  // Whole-day legacy start date.
  assert.deepEqual(eventChipDate({ startAt: "2026-12-18" }, "es"), { day: "18", month: "dic" });
  assert.deepEqual(eventChipDate({ startAt: "2026-12-18" }, "en"), { day: "18", month: "Dec" });
  // No parseable start → null (the chip renders its neutral placeholder).
  assert.equal(eventChipDate({ startAt: "próximamente" }, "es"), null);
  assert.equal(eventChipDate({}, "en"), null);
});

test("the community strip is a vertical fading list — swipe-free (user directive)", () => {
  const source = read("../app/upcoming-events.js");
  // The horizontal carousel machinery is gone: no wheel translation, paging,
  // chevrons, desktop-only chrome, or edge-fade state.
  assert.doesNotMatch(source, /addEventListener\("wheel"/, "no wheel translation");
  assert.doesNotMatch(source, /scrollBy|scrollLeft|scrollPage|canScrollLeft|canScrollRight|atStart|atEnd/, "no paging machinery");
  assert.doesNotMatch(source, /matchMedia/, "no desktop-only chrome");
  assert.doesNotMatch(source, /onTouchStart|onTouchMove|onWheel=/, "touch behavior untouched");
  assert.doesNotMatch(source, /upcoming-strip__(nav|ribbon|fade)/, "no chevron/fade chrome in markup");
  // Vertical column with a bottom fade in CSS — the "more below" affordance
  // that replaces the undiscoverable swipe gesture.
  const css = read("../app/style.css");
  const scroller = css.match(/\.upcoming-strip__scroller\s*\{[^}]*\}/s)?.[0] ?? "";
  assert.match(scroller, /flex-direction:\s*column/, "the scroller is a vertical column");
  assert.match(scroller, /overflow:\s*hidden/, "capped, not scrollable");
  assert.match(scroller, /mask-image:\s*linear-gradient\(to bottom/, "bottom fade mask");
  assert.match(scroller, /-webkit-mask-image/, "prefixed mask for Safari");
  assert.doesNotMatch(scroller, /overflow-x|scroll-snap/, "no horizontal machinery in the scroller rule");
  assert.doesNotMatch(css, /\.upcoming-strip__(nav|ribbon|fade)/, "chevron/fade styles gone");
  // The rows contract survives: date chip + title + sponsored marker rows,
  // every row linking uniformly to /eventos#<id>.
  assert.match(source, /href=\{`\/eventos#\$\{event\.id\}`\}/, "rows still deep-link into /eventos");
});

test("/eventos entries carry anchor ids that the homepage strip targets", () => {
  const page = read("../app/eventos/page.js");
  assert.match(page, /<li style=\{card\} id=\{event\.id\}>/, "every upcoming entry is a jump target");
  const upcoming = read("../app/upcoming-events.js");
  assert.match(upcoming, /`\/eventos#\$\{event\.id\}`/);
});

test("the homepage mounts the sections in order: banner, then map → ribbon inside it", () => {
  const page = read("../app/page.js");
  assert.doesNotMatch(page, /PromotedEvents/, "promoted card strip is gone");
  assert.ok(
    page.indexOf("<FeaturedPartners />") < page.indexOf("<main>"),
    "rotating banner before (and outside) the padded main column",
  );
  assert.ok(
    page.indexOf("<HighwayMap") < page.indexOf("<UpcomingEvents />"),
    "the map component mounts first; the community strip renders INSIDE it, below the map (children slot)",
  );

  // Full-bleed: the banner renders before <main> — outside both the 90rem
  // padded page column and the 60rem content wrapper — so it spans the
  // viewport edge to edge, like the site header above it. The strip keeps
  // its centered wrapper as the map component's children.
  const wrapper = page.indexOf('maxWidth: "60rem"');
  assert.ok(
    page.indexOf("<UpcomingEvents />") > wrapper && wrapper > page.indexOf("<HighwayMap"),
    "the 60rem wrapper (with the strip inside) nests within HighwayMap's children",
  );

  // The band full-bleeds by structure, not by viewport units — so the
  // vertical scrollbar can never trigger horizontal overflow.
  const css = read("../app/featured-partners.css");
  assert.doesNotMatch(css, /100vw/, "no viewport-width unit in the banner styles");
  assert.doesNotMatch(css, /border-radius:\s*12px/, "full-bleed band drops the card corners");
  assert.match(css, /border-top:\s*2px solid var\(--marigold\)/, "the marigold top rule survives the bleed");
});

test("the events surface is consolidated: one loud link to /eventos, no jump link (user directive)", () => {
  const map = read("../app/highway-map.js");
  const css = read("../app/style.css");
  assert.doesNotMatch(map, /events-jump/, "no jump anchor anywhere");
  assert.match(map, /renderCategoryFilters\(" category-filters--list", false\)/, "list row renders without the control");
  assert.equal((map.match(/category-filters__events/g) ?? []).length, 1, "one events control");
  assert.match(map, /aria-pressed=\{showEvents\}/, "it toggles the events layer again");
    assert.match(map, /useState\(true\)/, "events layer on by default");
  const rule = css.match(/\.category-filters__events \{([^}]*)\}/)?.[1] ?? "";
  assert.match(rule, /font-weight:\s*700/, "bold type");
  assert.match(rule, /border:\s*2px solid/, "heavy border");
  assert.match(rule, /background:\s*#fef3c7/, "amber fill");
  const hover = css.match(/\.category-filters__events:hover[\s\S]*?\{([^}]*)\}/)?.[1] ?? "";
  assert.match(hover, /background:\s*#b45309/, "hover inverts to dark amber");
});

test("the in-map event popup links to the event's own detail card (user directive)", () => {
  const source = read("../app/highway-map.js");
  assert.match(source, /detail\.href = `\/eventos#\$\{event\.id\}`;/, "popup links to the event anchor");
  assert.match(source, /detailEs\.textContent = "Ver evento";/, "ES label via the CSS language gate");
  assert.match(source, /detailEn\.textContent = "View event";/, "EN label via the CSS language gate");
  assert.match(source, /detailEs\.className = "l10n-es";/, "ES span gated");
  assert.match(source, /detailEn\.className = "l10n-en";/, "EN span gated");
});

test("the list-cluster filter row glides the results into view (user directive)", () => {
  const source = read("../app/highway-map.js");
  assert.match(source, /scrollIntoView\(\{ behavior: "smooth", block: "start" \}\)/, "glides to the places list");
  assert.match(source, /extraClassName\.includes\("--list"\)/, "only the second bar scrolls — the above-map row doesn't");
});

test("event cards link to the map and the map deep-link opens the event (user directive)", () => {
  const page = read("../app/eventos/page.js");
  assert.match(page, /eventMarkerPosition\(event, placesById\)/, "the card checks for a marker");
  assert.match(page, /href=\{\`\/\?evento=\$\{event\.id\}\`\}/, "view-on-map link");
  assert.match(page, /className="l10n-es">ver en el mapa</, "ES label");
  assert.match(page, /className="l10n-en">view on map</, "EN label");
  const map = read("../app/highway-map.js");
  assert.match(map, /URLSearchParams\(window\.location\.search\)\.get\("evento"\)/, "the map reads the evento param");
  assert.match(map, /setShowEvents\(true\)/, "events layer forced on");
  assert.match(map, /entry\.marker\.openPopup\(\)/, "the popup opens on the deep link");
});

test("the map legend stays removed — the chips are the only category index (user directive)", () => {
  const map = read("../app/highway-map.js");
  assert.doesNotMatch(map, /className="legend"/, "no legend row on the map");
});

test("the servicios page follows the language toggle (user directive)", () => {
  const page = read("../app/servicios/page.js");
  assert.match(page, /useSiteLanguage\(\)/, "the page reads the site language");
  assert.doesNotMatch(page, /const language = "es";/, "no Spanish-locked language fallback");
  assert.match(page, /service\.title\[language\]/, "JSON-LD follows the toggle too");
});

test("the tours index lists every tour experience (user directive)", () => {
  const page = read("../app/tours/page.js");
  assert.match(page, /import \{ attractions \} from "\.\.\/attractions\.mjs";/, "data-driven from the directory");
  assert.match(page, /place\.category === "tours"/, "primary tours included");
  assert.match(page, /secondaryCategories \?\? \[\]\)\.includes\("tours"\)/, "secondary tours included");
    assert.match(page, /tourPage\?\.url/, "prefers the dedicated tour page when one exists");
  assert.match(page, /lugar=\$\{tour\.id\}/, "falls back to the place deep link");
  assert.match(page, /import services from "\.\.\/services\.mjs";/, "experiences come from services.mjs");
  assert.match(page, /service\.tour === true/, "only tour-flagged services are listed");
  assert.match(page, /const photo = tour\.photos\?\.\[0\]/, "place-backed tours use their first supplied photo");
  assert.match(page, /className="service-card__media"/, "tour cards share the healing-experience image treatment");
  assert.match(page, /loading="lazy"/, "card images are lazy loaded");
  assert.match(page, /decoding="async"/, "card images decode asynchronously");
  const css = read("../app/style.css");
  const actionRule = css.match(/\.service-actions a \{([^}]*)\}/)?.[1] ?? "";
  assert.match(actionRule, /min-height:\s*44px/, "tour and experience actions meet the mobile tap-target minimum");
});

test("homepage section order (user directive v7): the owner order", () => {
  const map = read("../app/highway-map.js");
  const at = (n) => { const i = map.indexOf(n); assert.ok(i > -1, "missing: " + n); return i; };
  const order = ["<div className=\"map-container map-workspace\">", "<div className=\"offline-quickbar\" role=\"region\"", "<details className=\"places-dropdown\"", "{renderCategoryFilters(\" category-filters--list\", false)}", "<div className=\"map-search\" role=\"search\">", "{children}", "id=\"offline-management\"", "<section className=\"business-cta\""].map(at);
  for (let i = 1; i < order.length; i++) assert.ok(order[i] > order[i - 1], "section " + (i + 1) + " must follow " + i);
  assert.ok(at("<section className=\"hero\"") > order[order.length - 1], "hero sits at the bottom");
  assert.equal(map.split("{renderCategoryFilters(").length - 1, 2, "filters render twice");
});



test("Ruta del Jaguar is a sourced bilingual 12K event with the organizer's flyer and pin", () => {
  const race = events.find((event) => event.id === "ruta-del-jaguar-fin-de-ano-2026");
  assert.ok(race, "the year-end race is committed");
  assert.equal(entryKind(race), "event", "it is an event, not an offer or promotion");
  assert.equal(race.startAt, "2026-12-31T07:00:00-05:00");
  assert.equal(race.endAt, "2026-12-31", "no finish time is invented; remain listed through the event day");
  assert.match(race.title.es, /Ruta del Jaguar/);
  assert.match(race.title.en, /Jaguar Route/);
  assert.match(race.description.es, /Un kilómetro por cada mes del año/);
  assert.match(race.description.en, /One kilometre for each month of the year/);
  assert.equal(race.venue.latitude, 19.58386111111111);
  assert.equal(race.venue.longitude, -88.03030555555556);
  assert.deepEqual(eventMarkerPosition(race, placesById), [19.58386111111111, -88.03030555555556]);
  assert.equal(race.image.url, "/img/eventos/ruta-del-jaguar-fin-de-ano-2026.webp");
  assert.equal(race.image.aspectRatio, "526 / 934", "the complete portrait flyer is preserved");
  assert.ok(race.image.alt.es && race.image.alt.en, "bilingual flyer alt text");
  assert.equal(race.cost, undefined, "no fee is invented");
  assert.equal(race.promoted, undefined, "no paid promotion is implied");
  assert.equal(race.sourceUrl, "https://www.facebook.com/share/p/1E92YFJYHG/");
  assert.ok(isUpcomingEvent(race, Date.parse("2026-12-31T17:00:00Z")), "listed during the race morning");
  assert.ok(isUpcomingEvent(race, Date.parse("2027-01-01T04:59:59.999Z")), "listed through the end of December 31 in Cancun");
  assert.equal(isUpcomingEvent(race, Date.parse("2027-01-01T05:00:00Z")), false, "expires when December 31 ends in Cancun");
});
