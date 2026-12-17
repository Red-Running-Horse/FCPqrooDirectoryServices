import assert from "node:assert/strict";
import { closeSync, existsSync, openSync, readFileSync, readSync, statSync } from "node:fs";
import test from "node:test";

// /guia contract — bilingual by design ("el español guía"): Spanish renders as
// the primary copy, English as a clearly secondary muted span (.guide-es /
// .guide-en); place mentions deep-link into the map (/?lugar=<place-id>);
// external links sanitize; images are lazy, rounded, bilingual-alt.
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

const page = read("../app/guia/page.js");
const theme = read("../app/maya-theme.css");

test("bilingual differentiation: ES primary, EN muted secondary in its own span", () => {
  // Every language span carries its class and lang attribute.
  assert.match(page, /const Es = \(\{ children \}\) => <span className="guide-es l10n-es" lang="es">/, "ES span component (gated — one language per toggle state)");
  assert.match(page, /const En = \(\{ children \}\) => <span className="guide-en l10n-en" lang="en">/, "EN span component (gated)");

  // The muted treatment: charcoal-soft, ~88% size, compact leading.
  const en = theme.match(/\.guide-en\s*\{([^}]*)\}/)?.[1];
  assert.ok(en, ".guide-en rule exists");
  assert.match(en, /color:\s*var\(--charcoal-soft\)/, "EN reads muted");
  assert.match(en, /font-size:\s*0\.8[0-9]em/, "EN ~85–90% of the ES size");
  assert.match(en, /line-height:\s*1\.5/, "compact leading");
  const es = theme.match(/\.guide-es\s*\{([^}]*)\}/)?.[1];
  assert.match(es, /color:\s*var\(--charcoal\)/, "ES stays charcoal, full size");

  // EN appears throughout the copy — headings, paragraphs, captions.
  const enUses = (page.match(/<En>/g) ?? []).length;
  assert.ok(enUses >= 15, `structured EN segments across the guide (found ${enUses})`);

  // The old mashed "ES / EN" single-paragraph pattern is gone: headings no
  // longer join both languages with " / " inside one text node.
  assert.doesNotMatch(page, /\?\s*\/\s*Why visit/, "no more slash-mashed headings");
});

test("place mentions deep-link into the map with verified ids", () => {
  const ids = [
    // the original six
    "mercado-felipe-carrillo-puerto",
    "el-tekaxeno-mercado-fcp",
    "restaurante-epico",
    "selva-morena",
    "casa-saastal",
    "hotel-tihosuco-colonial",
    // guide revision v2 (2026-11-22): every directory mention is now linked
    "santuario-de-la-cruz-parlante-fcp",
    "museo-de-la-ciudad-felipe-carrillo-puerto",
    "casa-de-la-cultura-felipe-carrillo-puerto",
    "iglesia-de-san-servacio-felipe-carrillo-puerto",
    "pila-de-los-azotes-felipe-carrillo-puerto",
    "zona-arqueologica-muyil-chunyaxche",
    "laguna-muyil-flotador-sian-kaan",
    "reserva-much-kanan-kaax-siijil-noh-ha",
    "kantemo-cueva-de-las-serpientes-colgantes",
    "museo-de-la-guerra-de-castas-tihosuco",
    "estacion-tren-maya-felipe-carrillo-puerto",
    "terminal-ado-felipe-carrillo-puerto",
    "balam-nah-felipe-carrillo-puerto",
    "tumben-chankaj",
    "hotel-aldea-cruzoob",
    "hotel-salome",
    "camino-al-mar-hotel",
  ];
  for (const id of ids) {
    assert.ok(page.includes(`{placeLink("${id}",`), `${id} deep link wired`);
  }
  const deepLinks = page.match(/\/?\?lugar=\$\{id\}/g) ?? [];
  assert.equal(deepLinks.length, 1, "one placeLink helper builds all deep links");
  // Revision v2 (2026-11-22): the community tour and the live season are linked too.
  assert.match(page, /href="\/tours\/tulum-noj-kaaj"/, "the Noj Kaaj community tour is linked");
  assert.ok(page.includes("Festival CICLOS"), "current-season events named with dates");
});

test("external links are sanitized (new tab, noopener) and internal ones same-tab", () => {
  const externals = page.match(/<a\b[^>]*href="https?:\/\/[^>]*>/g) ?? [];
  assert.ok(externals.length >= 2, "external sites and the shared map-link component");
  for (const tag of externals) {
    assert.match(tag, /target="_blank"/, `${tag} opens a new tab`);
    assert.match(tag, /rel="noopener noreferrer"/, `${tag} drops the opener`);
  }
  const internals = page.match(/<a\s+href="\/[^"]*"[^>]*>/g) ?? [];
  assert.ok(internals.length >= 2, "back link + /eventos stay in the tab");
  for (const tag of internals) {
    assert.doesNotMatch(tag, /target="_blank"/, `${tag} internal links stay in the tab`);
  }
});

// Minimal WebP dimension reader (VP8 / VP8L / VP8X), no dependencies.
function webpSize(url) {
  const fd = openSync(url);
  try {
    const head = Buffer.alloc(64);
    readSync(fd, head, 0, 64, 0);
    assert.equal(head.toString("latin1", 0, 4), "RIFF", "RIFF container");
    assert.equal(head.toString("latin1", 8, 12), "WEBP", "WebP payload");
    const fourcc = head.toString("latin1", 12, 16);
    if (fourcc === "VP8X") {
      return {
        width: 1 + (head[24] | (head[25] << 8) | (head[26] << 16)),
        height: 1 + (head[27] | (head[28] << 8) | (head[29] << 16)),
      };
    }
    if (fourcc === "VP8 ") {
      return { width: head[26] | ((head[27] & 0x3f) << 8), height: head[28] | ((head[29] & 0x3f) << 8) };
    }
    if (fourcc === "VP8L") {
      const bits = head.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    throw new Error(`unknown webp chunk ${fourcc}`);
  } finally {
    closeSync(fd);
  }
}

test("guide images: lazy, sized, bilingual alt, rounded like the cards, on disk", () => {
  const imgs = page.match(/<img[\s\S]*?\/>/g) ?? [];
  const guideImgs = imgs.filter((tag) => tag.includes('src="/img/guia/'));
  assert.equal(guideImgs.length, 4, "two visitor-guide images plus the Playa route map and FCP terminal");

  const figure = theme.match(/\.guide-figure img\s*\{([^}]*)\}/)?.[1];
  assert.match(figure, /border-radius:\s*var\(--radius-card\)/, "corners match the cards");
  assert.doesNotMatch(page, /<img(?:(?!\/>)[\s\S])*?(selva_morena|FCP_events_places)/, "sources come from public/img/guia, not the repo folders");

  for (const tag of guideImgs) {
    assert.match(tag, /loading="lazy"/, "lazy-loaded");
    assert.match(tag, /decoding="async"/);
    assert.match(tag, /alt="[^"]* \/ [^"]*"/, "bilingual alt text (ES / EN)");
    const src = tag.match(/src="(\/img\/guia\/[^"]+)"/)?.[1];
    assert.ok(src, "img has a guia src");
    assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), `${src} exists on disk`);
    const width = Number(tag.match(/width=\{(\d+)\}/)?.[1]);
    const height = Number(tag.match(/height=\{(\d+)\}/)?.[1]);
    const actual = webpSize(new URL(`../public${src}`, import.meta.url));
    assert.equal(width, actual.width, `${src} width attr matches the file`);
    assert.equal(height, actual.height, `${src} height attr matches the file`);
    assert.ok(actual.width <= 1200, `${src} ~1200px wide or narrower`);
    assert.ok(statSync(new URL(`../public${src}`, import.meta.url)).size <= 250_000, `${src} stays within the 250 KB guide-image budget`);
  }
});

test("complete door-to-door chapter: eleven sections, direct maps and verification limits", () => {
  const sections = page.match(/<TransportSection\s+number=\{(\d+)\}/g) ?? [];
  assert.equal(sections.length, 11, "all eleven PDF sections live on the webpage");
  for (let number = 1; number <= 11; number += 1) {
    const id = `transporte-${String(number).padStart(2, "0")}`;
    assert.ok(page.includes(`href="#${id}"`), `${id} contents link`);
    assert.ok(page.includes(`number={${number}}`), `${id} section component`);
  }

  const mapLinks = [
    "https://maps.app.goo.gl/oa66tPpRXsnRp2tq8",
    "https://maps.app.goo.gl/zuqAdXBmnZLmzczV9",
    "https://www.google.com/maps/dir/?api=1&origin=20.62267152878581,-87.07517192296496&destination=20.626859745504778,-87.08425375966083&travelmode=walking",
    "https://www.google.com/maps/dir/?api=1&origin=20.62937,-87.07427&destination=20.626859745504778,-87.08425375966083&travelmode=walking",
    "https://maps.app.goo.gl/4nnakQ9siG5vQbjo9",
    "https://maps.app.goo.gl/7QQcZbV6J8teWY9h7",
    "https://maps.app.goo.gl/78G9M9u1hCRv98ut7",
  ];
  for (const href of mapLinks) {
    assert.ok(page.includes(href), `${href} replaces the PDF QR workflow`);
  }

  for (const coordinates of [
    "21.0447736457381, −86.87513306308603",
    "20.62267152878581, −87.07517192296496",
    "20.62937, −87.07427",
    "20.626859745504778, −87.08425375966083",
    "20.210061155857158, −87.46669607561219",
    "19.581804192821913, −88.04358682917619",
  ]) {
    assert.ok(page.includes(coordinates), `${coordinates} retained`);
  }

  assert.match(page, /La Carretera 307 es la decisión de seguridad crítica/);
  assert.match(page, /Highway 307 is the critical safety decision/);
  assert.match(page, /1,189\.3 m y 951\.7 segundos/);
  assert.match(page, /1,523\.8 m y 1,219\.3 segundos/);
  assert.match(page, /no son precio, horario ni espera máxima actuales/);
  assert.match(page, /not a current price, timetable or maximum wait/);
  assert.match(page, /Lista de confirmación para el mismo día/);
  assert.match(page, /Same-day confirmation checklist/);
  assert.match(page, /Esta página contiene la guía puerta a puerta completa/);
  assert.match(page, /This page contains the complete door-to-door guide/);
  assert.match(page, /Los PDF son copias opcionales/);
  assert.match(page, /The PDFs are optional copies/);
  assert.doesNotMatch(page, /src="[^"]*qr[^"]*"/i, "no QR-code images on the link-based webpage");

  assert.match(theme, /\.guide-transport__toc[\s\S]*?position:\s*sticky/, "desktop contents rail is sticky");
  assert.match(theme, /@media \(max-width: 35rem\)[\s\S]*?\.guide-transport__toc ol\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\)/, "mobile contents returns to one column");
  assert.match(theme, /\.guide-map-link\s*\{[^}]*min-height:\s*44px/, "map links have mobile-sized targets");
  assert.equal((page.match(/className="guide-table-hint"/g) ?? []).length, 2, "both wide tables explain mobile horizontal scrolling");
});

test("route media: click-to-play video, matching poster, and both PDF guides on disk", () => {
  const videos = page.match(/<video[\s\S]*?<\/video>/g) ?? [];
  assert.equal(videos.length, 1, "one native route video");
  const video = videos[0];
  const openingTag = video.match(/<video[\s\S]*?>/)?.[0] ?? "";

  assert.match(openingTag, /className="guide-route-video"/);
  assert.match(openingTag, /\scontrols(?:\s|>)/, "native playback controls");
  assert.match(openingTag, /preload="none"/, "MP4 is not downloaded before play");
  assert.match(openingTag, /\splaysInline(?:\s|>)/, "mobile playback stays inline");
  assert.doesNotMatch(openingTag, /\sautoPlay(?:\s|=|>)/i, "no autoplay");
  assert.match(openingTag, /poster="\/media\/cancun-fcp-terminal-poster\.webp"/);
  assert.match(openingTag, /aria-label="[^"]+ \/ [^"]+"/, "bilingual accessible name");
  assert.match(video, /<source src="\/media\/cancun-fcp-terminal-map\.mp4" type="video\/mp4" \/>/);

  const media = [
    "/media/cancun-fcp-terminal-map.mp4",
    "/media/cancun-fcp-terminal-poster.webp",
    "/docs/cancun-fcp-transport-guide-es.pdf",
    "/docs/cancun-fcp-transport-guide-en.pdf",
  ];
  for (const path of media) {
    const file = new URL(`../public${path}`, import.meta.url);
    assert.ok(existsSync(file), `${path} exists on disk`);
    assert.ok(statSync(file).size > 0, `${path} is not empty`);
  }

  const poster = webpSize(new URL("../public/media/cancun-fcp-terminal-poster.webp", import.meta.url));
  assert.deepEqual(poster, { width: 960, height: 540 }, "poster matches the 16:9 web video box");

  for (const path of ["/docs/cancun-fcp-transport-guide-es.pdf", "/docs/cancun-fcp-transport-guide-en.pdf"]) {
    assert.ok(page.includes(`href="${path}"`), `${path} is linked from the guide`);
    const pdf = readFileSync(new URL(`../public${path}`, import.meta.url));
    assert.equal(pdf.subarray(0, 5).toString("ascii"), "%PDF-", `${path} is a valid PDF file`);
  }

  const videoCss = theme.match(/\.guide-route-video\s*\{([^}]*)\}/)?.[1];
  assert.match(videoCss, /width:\s*100%/, "video is responsive");
  assert.match(videoCss, /aspect-ratio:\s*16 \/ 9/, "poster reserves the playback box");
  const downloadCss = theme.match(/\.guide-route-media__download\s*\{([^}]*)\}/)?.[1];
  assert.match(downloadCss, /min-height:\s*44px/, "download links have mobile-sized tap targets");
  assert.match(theme, /\.guide-route-media__download:focus-visible/, "keyboard focus remains visible");
});

test("one toggle site-wide, owned by the layout-level provider; <html lang> contract intact", () => {
  const language = read("../app/site-language.js");
  const layout = read("../app/layout.js");
  const header = read("../app/site-header.js");
  const map = read("../app/highway-map.js");

  // Single source: the toggle markup string appears exactly once in app source.
  for (const source of [page, header, map, layout]) {
    assert.doesNotMatch(source, /className="language-toggle"/, "no toggle markup outside site-language.js");
  }
  assert.equal((language.match(/className="language-toggle"/g) ?? []).length, 1, "exactly one toggle component");

  // Provider lifts state to the layout level and publishes on <html lang>.
  assert.match(layout, /<SiteLanguageProvider>/, "layout wraps the site in the provider");
  assert.match(language, /export function SiteLanguageProvider\(\{ children \}\)/);
  assert.match(language, /document\.documentElement\.lang = language;/, "<html lang> stays the publication channel");
  assert.match(language, /export function useSiteLanguage\(\)/, "the follower hook survives untouched");

  // The map follows the provider (no local state, no own toggle) and still
  // mirrors the language for its imperative Leaflet code.
  assert.match(map, /const \{ language \} = useSiteLanguageState\(\)/, "map consumes the shared state");
  assert.match(map, /selectedLanguage\.current = language;/, "imperative mirror kept in sync");
});
